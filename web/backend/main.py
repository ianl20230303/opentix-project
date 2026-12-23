from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
import pymysql

import database
from schemas import (
    PriceDistributionItem,
    ReleasesResponse,
    SummaryResponse,
    TopEventItem,
    WatchlistCreateRequest,
    WatchlistItem,
    WatchlistUpdateRequest,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        database.ensure_watchlist_table()
    except pymysql.MySQLError as exc:
        print(f"[startup] 無法初始化 opentix_watchlist 資料表: {exc}")
    yield


app = FastAPI(
    title="OPENTIX 票況監控戰情室 API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _handle_db_error(exc: Exception) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=f"資料庫連線或查詢失敗：{exc}",
    )


@app.get("/api/health")
def health_check():
    try:
        ok = database.check_db_health()
        return {"status": "ok" if ok else "degraded", "database": ok}
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.get("/api/summary", response_model=SummaryResponse)
def get_summary():
    try:
        return database.fetch_summary()
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.get("/api/releases", response_model=ReleasesResponse)
def get_releases(
    keyword: Optional[str] = Query(default=None, max_length=100),
    max_price: Optional[int] = Query(default=None, ge=0),
    watchlist_only: bool = Query(default=False),
    limit: int = Query(default=20, ge=1, le=100),
):
    try:
        return database.fetch_releases(
            keyword=keyword,
            max_price=max_price,
            watchlist_only=watchlist_only,
            limit=limit,
        )
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.get("/api/charts/top-events", response_model=List[TopEventItem])
def get_top_events(limit: int = Query(default=10, ge=1, le=30)):
    try:
        return database.fetch_top_events(limit=limit)
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.get("/api/charts/price-distribution", response_model=List[PriceDistributionItem])
def get_price_distribution():
    try:
        return database.fetch_price_distribution()
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.get("/api/watchlist", response_model=List[WatchlistItem])
def list_watchlist():
    try:
        return database.fetch_watchlist()
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.post("/api/watchlist", response_model=WatchlistItem, status_code=status.HTTP_201_CREATED)
def add_watchlist(payload: WatchlistCreateRequest):
    try:
        return database.create_watchlist_item(payload.keyword, payload.max_price)
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)


@app.patch("/api/watchlist/{item_id}", response_model=WatchlistItem)
def toggle_watchlist(item_id: int, payload: WatchlistUpdateRequest):
    try:
        updated = database.update_watchlist_item(item_id, payload.is_active)
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)

    if updated is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="找不到指定的追蹤項目")
    return updated


@app.delete("/api/watchlist/{item_id}")
def remove_watchlist(item_id: int):
    try:
        deleted = database.delete_watchlist_item(item_id)
    except pymysql.MySQLError as exc:
        raise _handle_db_error(exc)

    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="找不到指定的追蹤項目")
    return {"deleted": True, "id": item_id}
