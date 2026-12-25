# 🎭 OPENTIX 票況監控站（OPENTIX Ticket Monitoring Pipeline）

> **從全站 API 擷取、四表交易比對到雲端排程的自動化資料工程管線**  
> 本專題針對 OPENTIX 兩廳院文化生活售票平台，打造一套可 24 小時雲端自動運行的票況監控與即時釋票偵測系統，協助藝文愛好者即時捕捉完售演出的零星退票與餘票變化。

---

## 📌 開發邊界與分工說明

為聚焦資料工程核心能力，本專案明確區分以下兩層：
- **核心資料工程（親自逐步實作與驗證）**：後端 JSON API 逆向探勘、兩階段多執行緒爬蟲與 5 模組重構、MySQL 四表設計與單一交易（Transaction）控制、記憶體 $O(1)$ `dict` 釋票比對演算法、Apache Airflow 條件分支排程（DAG）、Metabase BI 數據驗證、Docker Compose 容器化與 GCP VM 雲端部署維運。
- **對外互動展示層（AI 工具輔助建置）**：在底層資料管線與 MySQL 四表完全跑通後，由團隊定義版面動線與「深酒紅絲絨 × 古典核桃木」劇院視覺規範，透過 AI 輔助開發工具（Antigravity）對接既有資料庫快速建置 FastAPI + React + Nginx 前端展示頁面，作為資料管線成果的產品化展示窗口。

---

## 🏗️ 系統架構圖

```mermaid
flowchart LR
    EXT["外部資料來源<br/>OPENTIX JSON API"]

    subgraph GCP["GCP Compute Engine : opentix-vm (asia-east1-b) ｜ Docker Network: opentix-net"]
        direction LR
        subgraph CORE["● 核心資料工程（親自實作）"]
            direction TB
            AF["Apache Airflow<br/>Scheduler (LocalExecutor)<br/>Webserver (:8081)<br/>+ airflow-postgres"]
            DB[("MySQL 8.0 (:3306)<br/>opentix_db 四張資料表<br/>utf8mb4 / +08:00")]
            PMA["phpMyAdmin (:8080)<br/>資料庫檢視與除錯"]
            MB["Metabase BI (:3000)<br/>內部數據探索與驗證"]
            AF -->|"每 10 分鐘排程<br/>呼叫 crawler/ 5 模組"| DB
            DB --- PMA
            DB --> MB
        end

        subgraph AI_UI["◆ AI 輔助延伸：對外展示層"]
            direction TB
            BE["FastAPI (:8000)<br/>讀取四表 / 寫入追蹤條件"]
            FE["React + Nginx (:80)<br/>劇院風互動監控站"]
            BE --> FE
        end

        DB -->|"唯讀票況 / 讀寫追蹤表"| BE
    end

    EXT -->|"HTTPS REST<br/>5 執行緒併發"| AF
    FE -->|"Port 80 (公開展示)"| USER(("使用者瀏覽器 / 手機"))
```

---

## 🔄 資料處理與釋票比對流程圖

```mermaid
flowchart TD
    S1["1. 節目清單擷取 (fetcher.py)<br/>GET /programs?page=N&rowCount=50<br/>動態翻頁直到 nextPage 為空 (約 670~765 檔)"]
    S2["2. 多執行緒票區擷取 (fetcher.py)<br/>ThreadPoolExecutor (5 workers, sleep 0.15s)<br/>GET /programs/{id} 約 85~100 秒抓完近萬票區"]
    S3["3. 巢狀 JSON 展開與清洗<br/>場館→場次→票區群組→個別票區<br/>萃取 19 位 SECTION_ID / 時間轉 +08:00 / utf8mb4"]
    S4["4. 舊基準表載入記憶體 (db.py)<br/>SELECT SECTION_ID, REMAIN_SEATS FROM latest<br/>建立 old_seats_map Python dict"]
    S5{"5. O(1) 釋票比對<br/>sec_id 存在舊表 且 新餘票 > 舊餘票 ?"}
    S6A["標記釋票類型<br/>舊=0 ➔ 完售釋票<br/>舊>0 ➔ 餘票增加"]
    S6B["無釋票異動<br/>僅更新票況快照"]
    S7["6. 單一資料庫交易寫入 (Transaction)<br/>① INSERT history (累積歷史)<br/>② DELETE + INSERT latest (可 Rollback)<br/>③ INSERT releases (寫入釋票)<br/>全成功 commit() / 失敗 rollback()"]
    S8{"7. Airflow 條件分支<br/>check_watchlist_releases<br/>是否命中 watchlist 且 IS_NOTIFIED=0 ?"}
    S9A["send_notification<br/>觸發通知並更新 IS_NOTIFIED=1"]
    S9B["skip_notification<br/>略過通知"]
    S10["8. end 收尾匯合<br/>trigger_rule='none_failed_min_one_success'"]

    S1 --> S2 --> S3 --> S4 --> S5
    S5 -- 是 --> S6A --> S7
    S5 -- 否 --> S6B --> S7
    S7 --> S8
    S8 -- 有命中 --> S9A --> S10
    S8 -- 無命中 --> S9B --> S10
```

---

## 🛠️ 核心技術選型與理由

| 架構層級 | 採用技術 | 選型理由（Why） |
| :--- | :--- | :--- |
| **資料擷取** | Python 3.12、`requests.Session`、`ThreadPoolExecutor (5)` | 直打後端 JSON API 取代肥重 Selenium；Session 重用 TCP 連線＋5 執行緒併發，將全站爬取壓縮至 **85～100 秒**。 |
| **套件與組態** | `uv`、`python-dotenv` (`.env`)、Git/GitHub | 確保跨機套件一致；敏感帳密抽離至 `.env`（加入 `.gitignore`），切換本機／容器／GCP 免改程式碼。 |
| **資料儲存** | MySQL 8.0 (`utf8mb4`)、phpMyAdmin、Docker Volumes | 支援完整 Transaction 控制（`DELETE` + `INSERT` 可 `rollback`）；Volume 確保容器重建資料不遺失。 |
| **排程編排** | Apache Airflow (`LocalExecutor`) + `airflow-postgres` | 貼合單站每 10 分鐘定時監控需求，提供視覺化 DAG、重試與分支控制；中繼庫與業務庫實體隔離。 |
| **雲端維運** | Docker Compose、GCP Compute Engine (`asia-east1-b`) | 一鍵管理 `opentix-net` 內網與台灣時區（`Asia/Taipei`）；搭配防火牆分離管理埠號與公開 80 埠。 |
| **視覺化呈現** | Metabase BI（自建）＋ FastAPI/React/Nginx（AI 輔助） | Metabase 快速驗證資料品質與 SQL 統計；劇院風監控站提供直覺的追蹤清單與釋票瀏覽體驗。 |

---

## 🗄️ 資料庫四表架構（`opentix_db`）

| 資料表名稱 | 寫入策略 | 設計目的與核心欄位 |
| :--- | :--- | :--- |
| `opentix_tickets_history` | Append（只增不刪） | 完整保存每輪票況快照（`CREATED_AT`），供後續分析銷售曲線與退票時段。 |
| `opentix_tickets_latest` | 覆蓋更新（`DELETE` + `INSERT`） | 僅保留當下最新一輪全站票況（`UPDATED_AT`），加速查詢並作為下輪比對基準表。 |
| `opentix_ticket_releases` | Diff 命中增量寫入 | 記錄「新餘票 > 舊餘票」事件（`PREV_SEATS`、`CURR_SEATS`、`RELEASE_TYPE`、`IS_NOTIFIED`）。 |
| `opentix_watchlist` | 規則獨立保存 | 保存追蹤條件（`KEYWORD`、`MAX_PRICE`、`IS_ACTIVE`），不受 `latest` 覆蓋影響。 |

---

## 📂 專案目錄結構

```text
opentix-project/
├── crawler/                     # 【親自實作】模組化爬蟲與資料核心（關注點分離）
│   ├── config.py                # 環境變數與 API / DB 參數管理
│   ├── fetcher.py               # OPENTIX 兩階段 JSON API 多執行緒擷取與展開
│   ├── db.py                    # O(1) dict 釋票比對與四表 Transaction 寫入
│   ├── notifier.py              # 命中追蹤檢查與 IS_NOTIFIED 狀態控管
│   └── main.py                  # 主流程串接入口（供終端機與 Airflow 呼叫）
├── airflow/                     # 【親自實作】Apache Airflow 排程設定與 DAG
│   └── dags/
│       └── opentix_ticket_monitor_dag.py
├── web/                         # 【AI 輔助建置】對外展示層（對接既有四表）
│   ├── backend/                 # FastAPI 查詢與追蹤清單 API
│   └── frontend/                # React + Nginx 劇院風互動監控站（支援 RWD）
├── opentix_db.sql               # MySQL 建庫與四表 Schema 定義（utf8mb4）
├── docker-compose.yml           # 完整容器編排設定（MySQL/Airflow/Metabase/Web）
├── pyproject.toml / uv.lock     # Python 套件依賴鎖定
└── .env.example                 # 環境變數範本（實際 .env 不進版控）
```

---

## 🚀 快速啟動指南

### 1. 環境準備
```bash
git clone https://github.com/ianl20230303/opentix-project.git
cd opentix-project
```
於專案根目錄建立 `.env`（可依實際環境調整）：
```env
DB_HOST=mysql
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=opentix_db
```

### 2. 啟動 Docker 服務並建立資料表
```bash
docker compose up -d --build
docker exec -i opentix-mysql sh -c 'mysql -u root -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4' < opentix_db.sql
```

### 3. 各服務存取位址（本機預設）
- **OPENTIX 票況監控站（對外展示）**：`http://localhost`
- **Apache Airflow Web UI**：`http://localhost:8081`
- **Metabase BI 儀表板**：`http://localhost:3000`
- **phpMyAdmin 資料庫管理**：`http://localhost:8080`

---

## 🧩 實作踩坑與排除紀錄

1. **API 分頁參數上限（400 錯誤）**：將 `rowCount` 調至 100 遭伺服器拒絕，調回安全值 `50` 並加上 `sleep(0.2)` 穩定抓取。
2. **中文亂碼與追蹤比對失效**：WSL 匯入 SQL 時觸發 `latin1` Double Encoding，全面於 SQL、匯入參數與 PyMySQL 統一 `utf8mb4` 根治。
3. **8 小時時差與更新斷線風險**：於 `docker-compose.yml` 鎖定 `TZ=Asia/Taipei`；將清空 `latest` 改為 `DELETE`（取代會自動提交的 `TRUNCATE`）並納入單一 Transaction。
4. **雲端 VM 記憶體與資安控管**：前端編譯時暫停 Metabase 避免 OOM；GCP 防火牆拆分 `allow-opentix-web`（3000/8080/8081 僅限白名單 IP）與 `allow-opentix-public-http`（80 埠公開）。

---

## 🔮 未來演進方向

- **短期**：將 `crawler/notifier.py` 串接 Discord / Telegram 與組員研究之 Line Bot Flex Message；補齊 `CITY`、`VENUE_NAME`、`PROGRAM_URL` 欄位並導入 HTTPS。
- **中期**：為累積至數十萬筆的 `opentix_tickets_history` 建立複合索引（`EVENT_NAME`, `CREATED_AT`），並導入 `pandas` 分析退票黃金時段。
- **長期**：擴充多售票平台（拓元、KKTIX），視併發需求升級 Airflow `CeleryExecutor + RabbitMQ`，並結合 LLM 支援自然語言查詢。
