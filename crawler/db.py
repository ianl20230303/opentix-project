import pymysql
from crawler.config import DB_CONFIG


def get_connection(dict_cursor=False):
    """建立 MySQL 連線，dict_cursor=True 時查詢結果以 dict 格式回傳"""
    kwargs = DB_CONFIG.copy()
    if dict_cursor:
        kwargs["cursorclass"] = pymysql.cursors.DictCursor
    return pymysql.connect(**kwargs)


def save_to_mysql(records):
    """比對釋票、寫入歷史表、覆蓋最新表，並紀錄釋票異動，最後回傳本次釋票筆數"""
    if not records:
        print("沒有可寫入的票況資料")
        return 0

    conn = get_connection()
    cursor = conn.cursor()

    sql_history = """
        INSERT INTO opentix_tickets_history (SECTION_ID, EVENT_NAME, EVENT_TIME, SECTION_NAME, REMAIN_SEATS, PRICE)
        VALUES (%s, %s, %s, %s, %s, %s)
    """
    sql_latest = """
        INSERT INTO opentix_tickets_latest (SECTION_ID, EVENT_NAME, EVENT_TIME, SECTION_NAME, REMAIN_SEATS, PRICE)
        VALUES (%s, %s, %s, %s, %s, %s)
    """
    sql_release = """
        INSERT INTO opentix_ticket_releases
        (SECTION_ID, EVENT_NAME, EVENT_TIME, SECTION_NAME, PRICE, PREV_SEATS, CURR_SEATS, RELEASED_COUNT, RELEASE_TYPE)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
    """

    try:
        # 1. 讀取舊的最新表餘票，建立對照小抄
        cursor.execute("SELECT SECTION_ID, REMAIN_SEATS FROM opentix_tickets_latest")
        old_seats_map = dict(cursor.fetchall())

        release_records = []
        for sec_id, ev_name, ev_time, sec_name, curr_seats, price in records:
            if sec_id in old_seats_map:
                prev_seats = old_seats_map[sec_id]
                if curr_seats > prev_seats:
                    diff = curr_seats - prev_seats
                    rel_type = "完售釋票" if prev_seats == 0 else "餘票增加"
                    release_records.append(
                        (sec_id, ev_name, ev_time, sec_name, price, prev_seats, curr_seats, diff, rel_type)
                    )

        # 2. 寫入歷史表與更新最新表
        cursor.executemany(sql_history, records)
        cursor.execute("DELETE FROM opentix_tickets_latest")
        cursor.executemany(sql_latest, records)

        # 3. 若有偵測到釋票，寫入釋票紀錄表
        if release_records:
            cursor.executemany(sql_release, release_records)

        conn.commit()
        print(f"資料庫更新完成：寫入 {len(records)} 筆票況，偵測到 {len(release_records)} 筆釋票")
        return len(release_records)
    except Exception as e:
        conn.rollback()
        print(f"資料庫寫入失敗：{e}")
        raise
    finally:
        cursor.close()
        conn.close()


def get_unnotified_watchlist_releases():
    """查詢符合追蹤清單且尚未通知的釋票紀錄"""
    conn = get_connection(dict_cursor=True)
    cursor = conn.cursor()

    sql = """
        SELECT DISTINCT
            r.ID,
            r.EVENT_NAME,
            r.EVENT_TIME,
            r.SECTION_NAME,
            r.PRICE,
            r.PREV_SEATS,
            r.CURR_SEATS,
            r.RELEASED_COUNT,
            r.RELEASE_TYPE,
            r.DETECTED_AT
        FROM opentix_ticket_releases r
        INNER JOIN opentix_watchlist w
            ON w.IS_ACTIVE = 1
           AND r.EVENT_NAME LIKE CONCAT('%%', w.KEYWORD, '%%')
           AND (w.MAX_PRICE IS NULL OR r.PRICE <= w.MAX_PRICE)
        WHERE r.IS_NOTIFIED = 0
        ORDER BY r.DETECTED_AT ASC
    """

    try:
        cursor.execute(sql)
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()


def mark_releases_as_notified(release_ids):
    """將已發送通知的釋票紀錄標記為 IS_NOTIFIED = 1"""
    if not release_ids:
        return

    conn = get_connection()
    cursor = conn.cursor()

    placeholders = ", ".join(["%s"] * len(release_ids))
    sql = f"UPDATE opentix_ticket_releases SET IS_NOTIFIED = 1 WHERE ID IN ({placeholders})"

    try:
        cursor.execute(sql, tuple(release_ids))
        conn.commit()
        print(f"已將 {len(release_ids)} 筆釋票紀錄標記為已通知")
    except Exception as e:
        conn.rollback()
        print(f"更新通知狀態失敗：{e}")
        raise
    finally:
        cursor.close()
        conn.close()