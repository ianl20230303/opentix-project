from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.dummy_operator import DummyOperator
from airflow.operators.python_operator import PythonOperator, BranchPythonOperator

# 引入我們已經模組化並驗證成功的函式
from crawler.fetcher import fetch_all_tickets
from crawler.db import save_to_mysql, get_unnotified_watchlist_releases
from crawler.notifier import notify_watchlist_releases

default_args = {
    "owner": "data-team",
    "depends_on_past": False,
    "email_on_failure": False,
    "email_on_retry": False,
    "retries": 1,
    "retry_delay": timedelta(minutes=2),
}

def crawl_and_save_task(**context):
    """任務 1：爬取全站票況並寫入 MySQL，將釋票筆數傳給 XCom"""
    print("=== 開始執行 OPENTIX 全站票況爬取 ===")
    records = fetch_all_tickets()
    release_count = save_to_mysql(records)
    print(f"寫入完成：共 {len(records)} 筆票況，偵測到 {release_count} 筆釋票")
    
    # 將釋票筆數存入 XCom 供後續任務參考
    return release_count

def decide_notification_branch(**context):
    """任務 2 (Branch)：檢查是否有符合追蹤清單且尚未通知的釋票"""
    releases = get_unnotified_watchlist_releases()
    if releases:
        print(f"偵測到 {len(releases)} 筆追蹤節目釋票 ➔ 走向發送通知分支")
        return "send_notification"
    else:
        print("沒有符合追蹤節目的新釋票 ➔ 走向略過通知分支")
        return "skip_notification"

def send_notification_task(**context):
    """任務 3：發送釋票通知，並更新通知狀態"""
    print("=== 執行追蹤節目釋票通知 ===")
    notified_count = notify_watchlist_releases()
    print(f"通知發送完畢，本次共處理 {notified_count} 筆通知")
    return notified_count

with DAG(
    dag_id="opentix_ticket_monitor_dag",
    default_args=default_args,
    description="OPENTIX 票況監控與特定節目釋票通知排程",
    schedule_interval="*/5 * * * *",  # 每 5 分鐘自動執行一次
    start_date=datetime(2025, 1, 1),
    catchup=False,                     # 關閉補跑歷史排程，避免瞬間灌爆資料庫
    max_active_runs=1,                 # 嚴格限制同時只有一個執行個體，保護 latest 表
    tags=["opentix", "crawler", "monitor"],
) as dag:

    start = DummyOperator(task_id="start")

    run_crawler_db = PythonOperator(
        task_id="crawl_and_save_db",
        python_callable=crawl_and_save_task,
    )

    check_branch = BranchPythonOperator(
        task_id="check_watchlist_releases",
        python_callable=decide_notification_branch,
    )

    send_notify = PythonOperator(
        task_id="send_notification",
        python_callable=send_notification_task,
    )

    skip_notify = DummyOperator(task_id="skip_notification")

    end = DummyOperator(
        task_id="end",
        trigger_rule="none_failed_min_one_success",  # 只要其中一條分支成功、無失敗即正常收尾
    )

    # 串接工作流
    start >> run_crawler_db >> check_branch
    check_branch >> send_notify >> end
    check_branch >> skip_notify >> end
