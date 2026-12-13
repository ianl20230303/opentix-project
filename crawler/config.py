import os
from dotenv import load_dotenv

# 讀取專案根目錄的 .env 檔案
# 注意：load_dotenv() 預設「不會」覆蓋系統既有環境變數
# 因此本機跑會讀 .env (DB_HOST=localhost)，上 Airflow 容器時會自動吃 docker-compose 注入的 DB_HOST=mysql
load_dotenv()

# MySQL 連線設定
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", 3306)),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "1234"),
    "database": os.getenv("DB_NAME", "opentix_db"),
    "charset": "utf8mb4",
}

# OPENTIX API 與爬蟲設定
OPENTIX_LIST_URL = "https://csm.api.opentix.life/programs"
OPENTIX_DETAIL_URL = "https://csm.api.opentix.life/programs/{prog_id}"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_5) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/76.0.3809.132 Safari/537.36"
    ),
    "Referer": "https://www.opentix.life/",
}

ROW_COUNT = 50        # 每頁節目數量
MAX_WORKERS = 5       # 多執行緒併發數
REQUEST_TIMEOUT = 10  # API 逾時秒數
LIST_SLEEP = 0.2      # 清單翻頁間隔秒數
DETAIL_SLEEP = 0.15   # 單一節目請求間隔秒數