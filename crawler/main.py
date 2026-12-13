from crawler.fetcher import fetch_all_tickets
from crawler.db import save_to_mysql
from crawler.notifier import notify_watchlist_releases


def run_pipeline():
    """執行完整單次流程：爬取全站票況 ➔ 寫入 MySQL 三表 ➔ 檢查追蹤清單並通知"""
    print("=== 開始執行 OPENTIX 票況監控流程 ===")
    records = fetch_all_tickets()
    release_count = save_to_mysql(records)
    notified_count = notify_watchlist_releases()
    print(
        f"=== 流程結束：本次偵測 {release_count} 筆釋票，發送 {notified_count} 筆追蹤通知 ==="
    )
    return {
        "total_records": len(records),
        "release_count": release_count,
        "notified_count": notified_count,
    }


if __name__ == "__main__":
    run_pipeline()