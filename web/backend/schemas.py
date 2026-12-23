from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class SummaryResponse(BaseModel):
    total_events: int
    total_sections: int
    total_releases: int
    active_watchlist_count: int
    last_updated_at: Optional[str] = None


class ReleaseItem(BaseModel):
    id: int
    section_id: str
    event_name: str
    event_time: str
    section_name: str
    price: int
    prev_seats: int
    curr_seats: int
    released_count: int
    release_type: str
    is_notified: bool
    detected_at: Optional[str] = None
    is_watchlist_hit: bool
    matched_keywords: List[str] = Field(default_factory=list)


class ReleasesResponse(BaseModel):
    items: List[ReleaseItem]
    total: int


class TopEventItem(BaseModel):
    event_name: str
    total_remain_seats: int
    section_count: int
    min_price: int
    max_price: int


class PriceDistributionItem(BaseModel):
    price_range: str
    section_count: int
    remain_seats: int


class WatchlistItem(BaseModel):
    id: int
    keyword: str
    max_price: Optional[int] = None
    is_active: bool
    created_at: Optional[str] = None


class WatchlistCreateRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=100)
    max_price: Optional[int] = Field(default=None, ge=0)

    @field_validator("keyword")
    @classmethod
    def validate_keyword(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("節目關鍵字不可為空白")
        return cleaned


class WatchlistUpdateRequest(BaseModel):
    is_active: bool
