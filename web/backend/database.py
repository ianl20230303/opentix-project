from contextlib import contextmanager
from datetime import datetime
from typing import Any, Dict, List, Optional

import pymysql
from pymysql.cursors import DictCursor

from config import DB_CONFIG

PRICE_BUCKETS = [
    "免費/索票",
    "500以下",
    "501~1000",
    "1001~2000",
    "2001~3000",
    "3000以上",
]


def get_connection():
    """建立 MySQL 連線，明確指定 charset='utf8mb4' 以避免中文亂碼。"""
    return pymysql.connect(
        host=DB_CONFIG["host"],
        port=DB_CONFIG["port"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database=DB_CONFIG["database"],
        charset="utf8mb4",
        cursorclass=DictCursor,
        connect_timeout=5,
        read_timeout=15,
        write_timeout=15,
        autocommit=False,
    )


@contextmanager
def db_cursor():
    conn = get_connection()
    cursor = conn.cursor()
    try:
        yield conn, cursor
    finally:
        cursor.close()
        conn.close()


def _format_dt(value: Any) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d %H:%M:%S")
    return str(value)


def ensure_watchlist_table() -> None:
    """確保追蹤清單表存在，避免首次啟動時缺表報錯。"""
    sql = """
        CREATE TABLE IF NOT EXISTS opentix_watchlist (
            ID INT AUTO_INCREMENT PRIMARY KEY,
            KEYWORD VARCHAR(100) NOT NULL,
            MAX_PRICE INT DEFAULT NULL,
            IS_ACTIVE TINYINT(1) NOT NULL DEFAULT 1,
            CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """
    with db_cursor() as (conn, cursor):
        cursor.execute(sql)
        conn.commit()


def check_db_health() -> bool:
    with db_cursor() as (_, cursor):
        cursor.execute("SELECT 1 AS ok")
        row = cursor.fetchone()
        return bool(row and row.get("ok") == 1)


def fetch_summary() -> Dict[str, Any]:
    with db_cursor() as (_, cursor):
        cursor.execute(
            """
            SELECT
                COUNT(DISTINCT EVENT_NAME) AS total_events,
                COUNT(*) AS total_sections,
                MAX(UPDATED_AT) AS last_updated_at
            FROM opentix_tickets_latest
            """
        )
        latest_stats = cursor.fetchone() or {}

        cursor.execute(
            """
            SELECT
                COUNT(*) AS total_releases,
                MAX(DETECTED_AT) AS last_release_at
            FROM opentix_ticket_releases
            """
        )
        release_stats = cursor.fetchone() or {}

        cursor.execute(
            """
            SELECT COUNT(*) AS active_watchlist_count
            FROM opentix_watchlist
            WHERE IS_ACTIVE = 1
            """
        )
        watchlist_stats = cursor.fetchone() or {}

    last_updated = latest_stats.get("last_updated_at") or release_stats.get("last_release_at")
    return {
        "total_events": int(latest_stats.get("total_events") or 0),
        "total_sections": int(latest_stats.get("total_sections") or 0),
        "total_releases": int(release_stats.get("total_releases") or 0),
        "active_watchlist_count": int(watchlist_stats.get("active_watchlist_count") or 0),
        "last_updated_at": _format_dt(last_updated),
    }


def fetch_releases(
    keyword: Optional[str] = None,
    max_price: Optional[int] = None,
    watchlist_only: bool = False,
    limit: int = 20,
) -> Dict[str, Any]:
    where_clauses: List[str] = []
    params: List[Any] = []

    if keyword and keyword.strip():
        like_term = f"%{keyword.strip()}%"
        where_clauses.append("(EVENT_NAME LIKE %s OR SECTION_NAME LIKE %s)")
        params.extend([like_term, like_term])

    if max_price is not None:
        where_clauses.append("PRICE <= %s")
        params.append(max_price)

    if watchlist_only:
        where_clauses.append(
            """
            EXISTS (
                SELECT 1
                FROM opentix_watchlist w
                WHERE w.IS_ACTIVE = 1
                  AND TRIM(w.KEYWORD) <> ''
                  AND opentix_ticket_releases.EVENT_NAME LIKE CONCAT(%s, TRIM(w.KEYWORD), %s)
                  AND (w.MAX_PRICE IS NULL OR opentix_ticket_releases.PRICE <= w.MAX_PRICE)
            )
            """
        )
        params.extend(["%", "%"])

    where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""

    with db_cursor() as (_, cursor):
        cursor.execute(
            """
            SELECT ID, KEYWORD, MAX_PRICE
            FROM opentix_watchlist
            WHERE IS_ACTIVE = 1
            """
        )
        active_watchlist = cursor.fetchall()

        cursor.execute(
            f"SELECT COUNT(*) AS total FROM opentix_ticket_releases {where_sql}",
            tuple(params),
        )
        total_row = cursor.fetchone() or {}
        total = int(total_row.get("total") or 0)

        cursor.execute(
            f"""
            SELECT
                ID,
                SECTION_ID,
                EVENT_NAME,
                EVENT_TIME,
                SECTION_NAME,
                PRICE,
                PREV_SEATS,
                CURR_SEATS,
                RELEASED_COUNT,
                RELEASE_TYPE,
                IS_NOTIFIED,
                DETECTED_AT
            FROM opentix_ticket_releases
            {where_sql}
            ORDER BY DETECTED_AT DESC, ID DESC
            LIMIT %s
            """,
            tuple(params + [limit]),
        )
        rows = cursor.fetchall()

    items: List[Dict[str, Any]] = []
    for row in rows:
        event_name = row.get("EVENT_NAME") or ""
        event_name_lower = event_name.lower()
        price = int(row.get("PRICE") or 0)

        matched_keywords: List[str] = []
        for watch in active_watchlist:
            kw = (watch.get("KEYWORD") or "").strip()
            if not kw:
                continue
            w_max_price = watch.get("MAX_PRICE")
            if kw.lower() in event_name_lower and (w_max_price is None or price <= int(w_max_price)):
                if kw not in matched_keywords:
                    matched_keywords.append(kw)

        items.append(
            {
                "id": int(row["ID"]),
                "section_id": row["SECTION_ID"],
                "event_name": event_name,
                "event_time": row.get("EVENT_TIME") or "",
                "section_name": row.get("SECTION_NAME") or "未命名票區",
                "price": price,
                "prev_seats": int(row.get("PREV_SEATS") or 0),
                "curr_seats": int(row.get("CURR_SEATS") or 0),
                "released_count": int(row.get("RELEASED_COUNT") or 0),
                "release_type": row.get("RELEASE_TYPE") or "餘票增加",
                "is_notified": bool(row.get("IS_NOTIFIED")),
                "detected_at": _format_dt(row.get("DETECTED_AT")),
                "is_watchlist_hit": len(matched_keywords) > 0,
                "matched_keywords": matched_keywords,
            }
        )

    return {"items": items, "total": total}


def fetch_top_events(limit: int = 10) -> List[Dict[str, Any]]:
    with db_cursor() as (_, cursor):
        cursor.execute(
            """
            SELECT
                EVENT_NAME AS event_name,
                COALESCE(SUM(REMAIN_SEATS), 0) AS total_remain_seats,
                COUNT(*) AS section_count,
                MIN(PRICE) AS min_price,
                MAX(PRICE) AS max_price
            FROM opentix_tickets_latest
            GROUP BY EVENT_NAME
            ORDER BY total_remain_seats DESC, section_count DESC
            LIMIT %s
            """,
            (limit,),
        )
        rows = cursor.fetchall()

    return [
        {
            "event_name": row["event_name"],
            "total_remain_seats": int(row["total_remain_seats"] or 0),
            "section_count": int(row["section_count"] or 0),
            "min_price": int(row["min_price"] or 0),
            "max_price": int(row["max_price"] or 0),
        }
        for row in rows
    ]


def fetch_price_distribution() -> List[Dict[str, Any]]:
    with db_cursor() as (_, cursor):
        cursor.execute(
            """
            SELECT
                CASE
                    WHEN PRICE <= 0 THEN '免費/索票'
                    WHEN PRICE <= 500 THEN '500以下'
                    WHEN PRICE <= 1000 THEN '501~1000'
                    WHEN PRICE <= 2000 THEN '1001~2000'
                    WHEN PRICE <= 3000 THEN '2001~3000'
                    ELSE '3000以上'
                END AS price_range,
                COUNT(*) AS section_count,
                COALESCE(SUM(REMAIN_SEATS), 0) AS remain_seats
            FROM opentix_tickets_latest
            GROUP BY price_range
            """
        )
        rows = cursor.fetchall()

    bucket_map = {
        row["price_range"]: {
            "section_count": int(row["section_count"] or 0),
            "remain_seats": int(row["remain_seats"] or 0),
        }
        for row in rows
    }

    return [
        {
            "price_range": bucket,
            "section_count": bucket_map.get(bucket, {}).get("section_count", 0),
            "remain_seats": bucket_map.get(bucket, {}).get("remain_seats", 0),
        }
        for bucket in PRICE_BUCKETS
    ]


def _serialize_watchlist(row: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": int(row["ID"]),
        "keyword": row["KEYWORD"],
        "max_price": int(row["MAX_PRICE"]) if row["MAX_PRICE"] is not None else None,
        "is_active": bool(row["IS_ACTIVE"]),
        "created_at": _format_dt(row.get("CREATED_AT")),
    }


def fetch_watchlist() -> List[Dict[str, Any]]:
    with db_cursor() as (_, cursor):
        cursor.execute(
            """
            SELECT ID, KEYWORD, MAX_PRICE, IS_ACTIVE, CREATED_AT
            FROM opentix_watchlist
            ORDER BY IS_ACTIVE DESC, CREATED_AT DESC, ID DESC
            """
        )
        rows = cursor.fetchall()
    return [_serialize_watchlist(row) for row in rows]


def create_watchlist_item(keyword: str, max_price: Optional[int]) -> Dict[str, Any]:
    cleaned_keyword = keyword.strip()
    with db_cursor() as (conn, cursor):
        cursor.execute(
            """
            INSERT INTO opentix_watchlist (KEYWORD, MAX_PRICE, IS_ACTIVE)
            VALUES (%s, %s, 1)
            """,
            (cleaned_keyword, max_price),
        )
        new_id = cursor.lastrowid
        conn.commit()

        cursor.execute(
            """
            SELECT ID, KEYWORD, MAX_PRICE, IS_ACTIVE, CREATED_AT
            FROM opentix_watchlist
            WHERE ID = %s
            """,
            (new_id,),
        )
        row = cursor.fetchone()
    return _serialize_watchlist(row)


def update_watchlist_item(item_id: int, is_active: bool) -> Optional[Dict[str, Any]]:
    with db_cursor() as (conn, cursor):
        cursor.execute(
            "UPDATE opentix_watchlist SET IS_ACTIVE = %s WHERE ID = %s",
            (1 if is_active else 0, item_id),
        )
        if cursor.rowcount == 0:
            cursor.execute("SELECT ID FROM opentix_watchlist WHERE ID = %s", (item_id,))
            if cursor.fetchone() is None:
                return None
        conn.commit()

        cursor.execute(
            """
            SELECT ID, KEYWORD, MAX_PRICE, IS_ACTIVE, CREATED_AT
            FROM opentix_watchlist
            WHERE ID = %s
            """,
            (item_id,),
        )
        row = cursor.fetchone()
    return _serialize_watchlist(row) if row else None


def delete_watchlist_item(item_id: int) -> bool:
    with db_cursor() as (conn, cursor):
        cursor.execute("DELETE FROM opentix_watchlist WHERE ID = %s", (item_id,))
        deleted = cursor.rowcount > 0
        conn.commit()
    return deleted
