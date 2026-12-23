import React, { useMemo } from 'react'
import {
  Search,
  X,
  ArrowRight,
  Sparkles,
  Flame,
  TrendingUp,
  CircleDollarSign,
  Inbox,
} from 'lucide-react'

function formatPrice(price) {
  if (price === 0) return '免費 / 索票'
  return `NT$ ${Number(price).toLocaleString('zh-TW')}`
}

export default function ReleasesTable({
  releases,
  total,
  loading,
  keyword,
  maxPrice,
  watchlistOnly,
  onKeywordChange,
  onMaxPriceChange,
  onToggleWatchlistOnly,
  onResetFilters,
}) {
  const hasFilters = Boolean(keyword.trim() || maxPrice !== '' || watchlistOnly)

  const sortedReleases = useMemo(() => {
    return [...releases].sort((a, b) => {
      const hitDiff = Number(Boolean(b.is_watchlist_hit)) - Number(Boolean(a.is_watchlist_hit))
      if (hitDiff !== 0) return hitDiff
      const timeDiff = (b.detected_at || '').localeCompare(a.detected_at || '')
      if (timeDiff !== 0) return timeDiff
      return (b.id ?? 0) - (a.id ?? 0)
    })
  }, [releases])

  return (
    <section
      id="releases-section"
      aria-label="即時釋票異動清單"
      className="theater-card rounded-xl p-6"
    >
      {/* 標題與篩選列 */}
      <div className="flex flex-col gap-4 border-b border-[rgba(201,168,106,0.18)] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-xl font-semibold tracking-wide text-[#F4EFE6]">
              即時釋票異動清單
            </h2>
            <span className="rounded-full border border-[rgba(201,168,106,0.3)] bg-[#C9A86A]/10 px-2.5 py-0.5 text-xs tabular-nums text-[#C9A86A]">
              顯示最新 {releases.length} 筆{total > releases.length ? ` / 共 ${total} 筆` : ''}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A69F93]">
            命中追蹤之節目將自動置頂，其餘依最新偵測時間排序
          </p>
        </div>

        {/* 實用篩選工具：關鍵字搜尋 + 票價上限 + 只看命中追蹤 */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A69F93]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder="搜尋節目名稱或票區..."
              aria-label="搜尋釋票節目關鍵字"
              className="theater-input w-full rounded-lg py-2 pl-9 pr-8 text-sm sm:w-52"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => onKeywordChange('')}
                aria-label="清除搜尋關鍵字"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A69F93] hover:text-[#F4EFE6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative">
            <CircleDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A86A]" />
            <input
              type="number"
              min="0"
              step="100"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="票價上限 (元)"
              aria-label="票價上限篩選"
              className="theater-input w-full rounded-lg py-2 pl-9 pr-7 text-sm tabular-nums sm:w-48"
            />
            {maxPrice !== '' && (
              <button
                type="button"
                onClick={() => onMaxPriceChange('')}
                aria-label="清除票價上限"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A69F93] hover:text-[#F4EFE6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 只看命中追蹤切換開關 */}
          <button
            type="button"
            role="switch"
            aria-checked={watchlistOnly}
            onClick={onToggleWatchlistOnly}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              watchlistOnly
                ? 'border-[#C9A86A]/75 bg-[#C9A86A]/15 text-[#EAD098]'
                : 'border-[rgba(201,168,106,0.28)] bg-[#141210] text-[#A69F93] hover:border-[#C9A86A]/55 hover:text-[#F4EFE6]'
            }`}
          >
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                watchlistOnly ? 'bg-[#C9A86A]' : 'bg-[#36312B]'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-[#12100E] transition-transform ${
                  watchlistOnly ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <Sparkles className={`h-3.5 w-3.5 ${watchlistOnly ? 'text-[#E0C58E]' : 'text-[#A69F93]'}`} />
            <span>只看命中追蹤</span>
          </button>
        </div>
      </div>

      {/* 內容區：載入 / 空狀態 / 表格 */}
      <div className="mt-4">
        {loading && releases.length === 0 ? (
          <div className="space-y-3 py-6">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-lg bg-[#24201C]" />
            ))}
          </div>
        ) : releases.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[rgba(201,168,106,0.22)] bg-[#151310]/80 px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(201,168,106,0.3)] bg-[#C9A86A]/10 text-[#C9A86A]">
              <Inbox className="h-5 w-5" />
            </div>
            <p className="font-serif text-lg text-[#F4EFE6]">
              {watchlistOnly && !keyword.trim() && maxPrice === ''
                ? '目前沒有命中啟用中追蹤清單的釋票紀錄'
                : hasFilters
                  ? '找不到符合篩選條件的釋票紀錄'
                  : '目前尚無釋票異動，系統持續監控中'}
            </p>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A69F93]">
              {watchlistOnly && !keyword.trim() && maxPrice === ''
                ? '請確認上方追蹤清單是否已建立並啟用關鍵字，或關閉「只看命中追蹤」檢視所有釋票紀錄。'
                : hasFilters
                  ? '建議放寬票價上限、關閉只看命中追蹤或調整搜尋關鍵字，以檢視更多即時釋票異動。'
                  : '排程持續比對全台演藝節目剩餘席次，一旦偵測到完售釋票或餘票回流，將即時呈現於此清單。'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-4 rounded-lg border border-[#C9A86A]/60 px-4 py-1.5 text-xs font-medium text-[#C9A86A] transition hover:bg-[#C9A86A] hover:text-[#12100E]"
              >
                清除篩選條件
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(201,168,106,0.22)] text-xs font-medium tracking-wider text-[#A69F93]">
                  <th className="border-l-[3px] border-l-transparent py-3 pl-3 pr-4">偵測時間</th>
                  <th className="py-3 pr-4">釋票類型</th>
                  <th className="py-3 pr-4">節目名稱</th>
                  <th className="py-3 pr-4">票區</th>
                  <th className="py-3 pr-4 text-right">票價</th>
                  <th className="py-3 pr-4 text-center">上次餘票 → 目前餘票</th>
                  <th className="py-3 pl-2 pr-3 text-right">釋出張數</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(201,168,106,0.1)]">
                {sortedReleases.map((row) => {
                  const isSoldOutRelease = row.release_type === '完售釋票'
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        row.is_watchlist_hit
                          ? 'bg-[#C9A86A]/[0.07] hover:bg-[#C9A86A]/[0.11]'
                          : 'hover:bg-[#231F1B]'
                      }`}
                    >
                      {/* 偵測時間 */}
                      <td
                        className={`whitespace-nowrap border-l-[3px] py-3.5 pl-3 pr-4 text-xs tabular-nums ${
                          row.is_watchlist_hit
                            ? 'border-l-[#C9A86A] text-[#D7C39A]'
                            : 'border-l-transparent text-[#A69F93]'
                        }`}
                      >
                        {row.detected_at || '—'}
                      </td>

                      {/* 釋票類型標籤 */}
                      <td className="whitespace-nowrap py-3.5 pr-4">
                        {isSoldOutRelease ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9E2A2B]/70 bg-[#9E2A2B]/25 px-2.5 py-0.5 text-xs font-medium text-[#F2B5B6]">
                            <Flame className="h-3 w-3 text-[#E06D6E]" />
                            完售釋票
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34A876]/45 bg-[#34A876]/15 px-2.5 py-0.5 text-xs font-medium text-[#7AD9AF]">
                            <TrendingUp className="h-3 w-3 text-[#34A876]" />
                            {row.release_type}
                          </span>
                        )}
                      </td>

                      {/* 節目名稱 + 命中追蹤徽章 */}
                      <td className="max-w-[340px] py-3.5 pr-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#F4EFE6]">{row.event_name}</span>
                          {row.is_watchlist_hit && (
                            <span
                              title={`命中追蹤關鍵字：${row.matched_keywords.join('、')}`}
                              className="inline-flex items-center gap-1 rounded-full border border-[#C9A86A] bg-gradient-to-r from-[#C9A86A]/25 to-[#E0C58E]/20 px-2 py-0.5 text-[11px] font-semibold text-[#EAD098] shadow-[0_0_12px_rgba(201,168,106,0.25)]"
                            >
                              <Sparkles className="h-3 w-3 text-[#E0C58E]" />
                              命中追蹤
                            </span>
                          )}
                        </div>
                        {row.event_time && (
                          <p className="mt-0.5 text-xs text-[#8D867B]">{row.event_time}</p>
                        )}
                      </td>

                      {/* 票區 */}
                      <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-[#D5CEC3]">
                        {row.section_name}
                      </td>

                      {/* 票價 */}
                      <td className="whitespace-nowrap py-3.5 pr-4 text-right text-xs font-medium tabular-nums text-[#E4D8C5]">
                        {formatPrice(row.price)}
                      </td>

                      {/* 上次餘票 → 目前餘票 */}
                      <td className="whitespace-nowrap py-3.5 pr-4 text-center text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-[#A69F93]">
                          <span>{row.prev_seats.toLocaleString('zh-TW')}</span>
                          <ArrowRight className="h-3 w-3 text-[#C9A86A]/70" />
                          <span className="font-medium text-[#F4EFE6]">
                            {row.curr_seats.toLocaleString('zh-TW')}
                          </span>
                        </span>
                      </td>

                      {/* 釋出張數 */}
                      <td className="whitespace-nowrap py-3.5 pl-2 pr-3 text-right">
                        <span className="inline-flex items-center rounded-md bg-[#34A876]/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#34A876]">
                          +{row.released_count.toLocaleString('zh-TW')} 張
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
