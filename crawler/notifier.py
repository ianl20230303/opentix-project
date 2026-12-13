from crawler.db import get_unnotified_watchlist_releases, mark_releases_as_notified


def format_release_message(release):
    """將單筆釋票資料整理成可讀的通知文案"""
    return (
        f"【OPENTIX 釋票通知｜{release['RELEASE_TYPE']}】\n"
        f"節目：{release['EVENT_NAME']}\n"
        f"場次：{release['EVENT_TIME']}\n"
        f"票區：{release['SECTION_NAME']}（${release['PRICE']}）\n"
        f"餘票變化：{release['PREV_SEATS']} ➔ {release['CURR_SEATS']}（+{release['RELEASED_COUNT']} 張）\n"
        f"偵測時間：{release['DETECTED_AT']}"
    )


def send_console_notification(message):
    """目前啟用：終端機印出模擬通知"""
    print("=" * 50)
    print(message)
    print("=" * 50)


def send_browser_notification(title, message):
    """預留介面：未來串接瀏覽器推播（如 Web Push API / 前端輪詢通知）"""
    # TODO: 之後接上瀏覽器通知服務（例如打向 FastAPI 推播端點或 Web Push）
    pass


def send_line_bot_notification(message):
    """預留介面：未來串接 LINE Messaging API（LINE Bot Push Message）"""
    # TODO: 之後從 config.py 讀取 LINE_CHANNEL_ACCESS_TOKEN 與 LINE_USER_ID
    # 呼叫 https://api.line.me/v2/bot/message/push 發送推播
    pass


def dispatch_notification(release):
    """統一派發入口：未來要開啟瀏覽器或 LINE Bot，只需在這裡加一行呼叫"""
    message = format_release_message(release)

    # 目前先走終端機模擬
    send_console_notification(message)

    # 未來啟用時取消註解即可：
    # send_browser_notification(f"OPENTIX 釋票：{release['EVENT_NAME']}", message)
    # send_line_bot_notification(message)


def notify_watchlist_releases():
    """檢查追蹤清單釋票、發送通知，並將已通知紀錄標記為 IS_NOTIFIED = 1"""
    releases = get_unnotified_watchlist_releases()

    if not releases:
        print("目前沒有符合追蹤清單的新釋票，略過通知。")
        return 0

    notified_ids = []
    for release in releases:
        try:
            dispatch_notification(release)
            notified_ids.append(release["ID"])
        except Exception as e:
            print(f"通知發送失敗 (Release ID: {release['ID']})：{e}")

    if notified_ids:
        mark_releases_as_notified(notified_ids)

    return len(notified_ids)