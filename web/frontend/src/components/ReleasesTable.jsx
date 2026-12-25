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
    <section id="releases-section" aria-label="III. 即時釋票異動">
      {/* 區塊主標題（羅馬數字 III.） */}
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="font-display text-2xl italic font-medium tracking-wider text-[#D2B47C]">
          III.
        </span>
        <h2 className="font-serif text-lg font-medium tracking-[0.16em] text-[#F3ECE1] sm:text-xl">
          即時釋票異動
        </h2>
        <span className="rounded-sm border border-[#C9A86A]/35 bg-[#D2B47C]/10 px-2.5 py-0.5 text-xs tabular-nums text-[#D2B47C]">
          顯示最新 {releases.length} 筆{total > releases.length ? ` / 共 ${total} 筆` : ''}
        </span>
        <div className="hidden h-px flex-1 bg-gradient-to-r from-[#C9A86A]/35 to-transparent sm:block" />
      </div>

      <div className="stage-panel min-w-0 rounded-sm p-4 sm:p-6">
        {/* 副標題與篩選列 */}
        <div className="flex flex-col gap-4 border-b border-[#C9A86A]/20 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs font-light tracking-wide text-[#B9AA9A]">
            命中追蹤之節目將自動置頂，其餘依最新偵測時間排序
          </p>

          {/* 實用篩選工具：關鍵字搜尋 + 票價上限 (保留加寬不截斷) + 只看命中追蹤 */}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B9AA9A]"
                strokeWidth={1.4}
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => onKeywordChange(e.target.value)}
                placeholder="搜尋節目名稱或票區..."
                aria-label="搜尋釋票節目關鍵字"
                className="stage-input w-full rounded-sm py-2 pl-9 pr-8 text-sm sm:w-52"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => onKeywordChange('')}
                  aria-label="清除搜尋關鍵字"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#B9AA9A] hover:text-[#F3ECE1]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <CircleDollarSign
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D2B47C]"
                strokeWidth={1.4}
              />
              <input
                type="number"
                min="0"
                step="100"
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)}
                placeholder="票價上限 (元)"
                aria-label="票價上限篩選"
                className="stage-input w-full rounded-sm py-2 pl-9 pr-7 text-sm tabular-nums sm:w-48"
              />
              {maxPrice !== '' && (
                <button
                  type="button"
                  onClick={() => onMaxPriceChange('')}
                  aria-label="清除票價上限"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#B9AA9A] hover:text-[#F3ECE1]"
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
              className={`inline-flex w-full items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition sm:w-auto ${
                watchlistOnly
                  ? 'border-[#D2B47C]/75 bg-[#8C2332]/30 text-[#F3ECE1]'
                  : 'border-[#C9A86A]/28 bg-[#140E0B]/80 text-[#B9AA9A] hover:border-[#D2B47C]/55 hover:text-[#F3ECE1]'
              }`}
            >
              <span
                className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors ${
                  watchlistOnly ? 'bg-[#D2B47C]' : 'bg-[#3F3128]'
                }`}
              >
                <span
                  className={`inline-block h-2.5 w-2.5 transform rounded-full bg-[#140E0B] transition-transform ${
                    watchlistOnly ? 'translate-x-3' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <Sparkles
                className={`h-3.5 w-3.5 ${watchlistOnly ? 'text-[#D2B47C]' : 'text-[#B9AA9A]'}`}
                strokeWidth={1.4}
              />
              <span>只看命中追蹤</span>
            </button>
          </div>
        </div>

        {/* 內容區：載入 / 空狀態 / 表格 */}
        <div className="mt-4">
          {loading && releases.length === 0 ? (
            <div className="space-y-3 py-6">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="h-12 animate-pulse rounded-sm bg-[#32241D]" />
              ))}
            </div>
          ) : releases.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-[#C9A86A]/25 bg-[#18110D]/70 px-6 py-14 text-center">
              <Inbox className="mb-3 h-6 w-6 text-[#D2B47C]/75" strokeWidth={1.25} />
              <p className="font-serif text-lg text-[#F3ECE1]">
                {watchlistOnly && !keyword.trim() && maxPrice === ''
                  ? '目前沒有命中啟用中追蹤清單的釋票紀錄'
                  : hasFilters
                    ? '找不到符合篩選條件的釋票紀錄'
                    : '目前尚無釋票異動，系統持續監控中'}
              </p>
              <p className="mt-1.5 max-w-md text-xs font-light leading-relaxed text-[#B9AA9A]">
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
                  className="mt-4 rounded-sm border border-[#D2B47C]/65 px-4 py-1.5 text-xs font-medium text-[#D2B47C] transition hover:bg-[#D2B47C] hover:text-[#140E0B]"
                >
                  清除篩選條件
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="mb-2 text-[11px] font-light text-[#B9AA9A]/80 sm:hidden">
                左右滑動表格以檢視完整釋票明細 →
              </p>
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#C9A86A]/25 text-xs font-medium tracking-[0.12em] text-[#B9AA9A]">
                    <th className="border-l-[3px] border-l-transparent py-3 pl-3 pr-4">偵測時間</th>
                    <th className="py-3 pr-4">釋票類型</th>
                    <th className="py-3 pr-4">節目名稱</th>
                    <th className="py-3 pr-4">票區</th>
                    <th className="py-3 pr-4 text-right">票價</th>
                    <th className="py-3 pr-4 text-center">上次餘票 → 目前餘票</th>
                    <th className="py-3 pl-2 pr-3 text-right">釋出張數</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A86A]/15">
                  {sortedReleases.map((row) => {
                    const isSoldOutRelease = row.release_type === '完售釋票'
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${
                          row.is_watchlist_hit
                            ? 'bg-[#D2B47C]/[0.08] hover:bg-[#D2B47C]/[0.13]'
                            : 'hover:bg-[#2F221B]/65'
                        }`}
                      >
                        {/* 偵測時間（命中列附左側香檳金邊框） */}
                        <td
                          className={`whitespace-nowrap border-l-[3px] py-3.5 pl-3 pr-4 text-xs tabular-nums ${
                            row.is_watchlist_hit
                              ? 'border-l-[#D2B47C] text-[#E6CE9E]'
                              : 'border-l-transparent text-[#B9AA9A]'
                          }`}
                        >
                          {row.detected_at || '—'}
                        </td>

                        {/* 釋票類型標籤 */}
                        <td className="whitespace-nowrap py-3.5 pr-4">
                          {isSoldOutRelease ? (
                            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#8C2332]/85 bg-[#8C2332]/30 px-2.5 py-0.5 text-xs font-medium text-[#F4C2C8]">
                              <Flame className="h-3 w-3 text-[#E57C88]" strokeWidth={1.5} />
                              完售釋票
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#4AA87C]/45 bg-[#4AA87C]/15 px-2.5 py-0.5 text-xs font-medium text-[#84D8B0]">
                              <TrendingUp className="h-3 w-3 text-[#4AA87C]" strokeWidth={1.5} />
                              {row.release_type}
                            </span>
                          )}
                        </td>

                        {/* 節目名稱 + 命中追蹤徽章 */}
                        <td className="max-w-[340px] py-3.5 pr-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-[#F3ECE1]">{row.event_name}</span>
                            {row.is_watchlist_hit && (
                              <span
                                title={`命中追蹤關鍵字：${row.matched_keywords.join('、')}`}
                                className="inline-flex items-center gap-1 rounded-sm border border-[#D2B47C] bg-gradient-to-r from-[#8C2332]/45 via-[#C9A86A]/25 to-[#D2B47C]/25 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#F3DFB4] shadow-[0_0_12px_rgba(210,180,124,0.2)]"
                              >
                                <Sparkles className="h-3 w-3 text-[#E6CE9E]" strokeWidth={1.5} />
                                命中追蹤
                              </span>
                            )}
                          </div>
                          {row.event_time && (
                            <p className="mt-0.5 text-xs tabular-nums text-[#A59484]">
                              {row.event_time}
                            </p>
                          )}
                        </td>

                        {/* 票區 */}
                        <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-[#DFD3C3]">
                          {row.section_name}
                        </td>

                        {/* 票價 */}
                        <td className="whitespace-nowrap py-3.5 pr-4 text-right text-xs font-medium tabular-nums text-[#EDE2D3]">
                          {formatPrice(row.price)}
                        </td>

                        {/* 上次餘票 → 目前餘票 */}
                        <td className="whitespace-nowrap py-3.5 pr-4 text-center text-xs tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-[#B9AA9A]">
                            <span>{row.prev_seats.toLocaleString('zh-TW')}</span>
                            <ArrowRight className="h-3 w-3 text-[#D2B47C]/75" />
                            <span className="font-medium text-[#F3ECE1]">
                              {row.curr_seats.toLocaleString('zh-TW')}
                            </span>
                          </span>
                        </td>

                        {/* 釋出張數 */}
                        <td className="whitespace-nowrap py-3.5 pl-2 pr-3 text-right">
                          <span className="inline-flex items-center rounded-sm border border-[#4AA87C]/35 bg-[#4AA87C]/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#4AA87C]">
                            +{row.released_count.toLocaleString('zh-TW')} 張
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
