import time
from datetime import datetime, timezone, timedelta
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests

from crawler.config import (
    OPENTIX_LIST_URL,
    OPENTIX_DETAIL_URL,
    HEADERS,
    ROW_COUNT,
    MAX_WORKERS,
    REQUEST_TIMEOUT,
    LIST_SLEEP,
    DETAIL_SLEEP,
)


def create_session():
    """建立帶有預設標頭的 HTTP Session"""
    session = requests.Session()
    session.headers.update(HEADERS)
    return session


def fetch_all_programs(session=None):
    """分頁取得 OPENTIX 全站節目清單"""
    session = session or create_session()
    page = 1
    all_programs = []

    print("開始收集節目清單...")
    while True:
        params = {"page": page, "rowCount": ROW_COUNT}
        res = session.get(OPENTIX_LIST_URL, params=params, timeout=REQUEST_TIMEOUT)

        if res.status_code != 200:
            print(f"第 {page} 頁清單讀取失敗 (HTTP {res.status_code})")
            break

        result = res.json().get("result", {})
        programs = result.get("data", [])
        if not programs:
            break

        all_programs.extend(programs)
        print(f"第 {page} 頁讀取完成，累計 {len(all_programs)} 檔節目")

        if not result.get("nextPage"):
            break
        page += 1
        time.sleep(LIST_SLEEP)

    return all_programs


def fetch_program_tickets(prog, session=None):
    """取得單一節目的各場次與票區資訊"""
    session = session or create_session()
    prog_id = prog["id"]
    prog_name = prog["name"]
    detail_url = OPENTIX_DETAIL_URL.format(prog_id=prog_id)
    prog_records = []

    try:
        res = session.get(detail_url, timeout=REQUEST_TIMEOUT)
        if res.status_code == 200:
            detail_data = res.json().get("result", {})
            for venue in detail_data.get("eventVenues", []):
                for event in venue.get("events", []):
                    start_ts = event.get("startDateTime")
                    event_time_str = (
                        datetime.fromtimestamp(start_ts, tz=timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
                        if start_ts
                        else "未定"
                    )

                    for sections in event.get("groupSections", {}).values():
                        for sec in sections:
                            sec_id = str(sec.get("id", ""))
                            sec_name = sec.get("name", "")
                            price = sec.get("price", 0)
                            remain_seats = sec.get("quantity", {}).get("remainingQuantity", 0)
                            prog_records.append(
                                (sec_id, prog_name, event_time_str, sec_name, remain_seats, price)
                            )
        else:
            print(f"[{prog_name}] 請求失敗 (HTTP {res.status_code})")
    except Exception as e:
        print(f"[{prog_name}] 爬取異常：{e}")

    time.sleep(DETAIL_SLEEP)
    return prog_records


def fetch_all_tickets():
    """執行完整爬取流程：先拿節目清單，再多執行緒抓取所有票區資料"""
    start_time = time.time()
    session = create_session()

    all_programs = fetch_all_programs(session)
    print(f"\n開始爬取 {len(all_programs)} 檔節目票況...")
    all_records = []

    if all_programs:
        with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
            futures = [
                executor.submit(fetch_program_tickets, prog, session)
                for prog in all_programs
            ]

            for idx, future in enumerate(as_completed(futures), 1):
                all_records.extend(future.result())
                if idx % 50 == 0 or idx == len(all_programs):
                    print(f"爬取進度：{idx}/{len(all_programs)}")

    elapsed = time.time() - start_time
    print(f"\n爬取結束，總耗時 {elapsed:.2f} 秒，共取得 {len(all_records)} 筆票區資料")
    return all_records
