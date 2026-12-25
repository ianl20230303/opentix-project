import React, { useState } from 'react'
import { Plus, X, Pause, Play, AlertCircle } from 'lucide-react'

export default function WatchlistManager({
  watchlist,
  loading,
  onAdd,
  onToggle,
  onDelete,
}) {
  const [keyword, setKeyword] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = keyword.trim()
    if (!trimmed) {
      setErrorMsg('請輸入欲追蹤的節目關鍵字')
      return
    }
    if (maxPrice !== '' && (Number.isNaN(Number(maxPrice)) || Number(maxPrice) < 0)) {
      setErrorMsg('預算上限請輸入大於或等於 0 的數字，或留空代表不限')
      return
    }

    setErrorMsg('')
    setSubmitting(true)
    try {
      await onAdd({ keyword: trimmed, maxPrice })
      setKeyword('')
      setMaxPrice('')
    } catch (err) {
      setErrorMsg(err.message || '新增追蹤項目失敗')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggle = async (item) => {
    setErrorMsg('')
    setBusyId(item.id)
    try {
      await onToggle(item.id, !item.is_active)
    } catch (err) {
      setErrorMsg(err.message || '更新追蹤狀態失敗')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (item) => {
    setErrorMsg('')
    setBusyId(item.id)
    try {
      await onDelete(item.id)
    } catch (err) {
      setErrorMsg(err.message || '刪除追蹤項目失敗')
    } finally {
      setBusyId(null)
    }
  }

  const activeCount = watchlist.filter((w) => w.is_active).length

  return (
    <section aria-label="II. 追蹤清單管理">
      {/* 區塊主標題（羅馬數字 II.） */}
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="font-display text-2xl italic font-medium tracking-wider text-[#D2B47C]">
          II.
        </span>
        <h2 className="font-serif text-lg font-medium tracking-[0.16em] text-[#F3ECE1] sm:text-xl">
          追蹤清單管理
        </h2>
        <span className="rounded-sm border border-[#C9A86A]/35 bg-[#D2B47C]/10 px-2.5 py-0.5 text-xs tabular-nums text-[#D2B47C]">
          啟用 {activeCount} / 共 {watchlist.length} 組
        </span>
        <div className="hidden h-px flex-1 bg-gradient-to-r from-[#C9A86A]/35 to-transparent sm:block" />
      </div>

      <div className="stage-panel rounded-sm px-4 py-4 sm:px-5">
        {/* 新增表單：手機垂直滿寬堆疊，平板以上橫向單行 */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <input
            id="watchlist-keyword"
            type="text"
            maxLength={100}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="輸入節目關鍵字（如：交響樂、雲門、果陀）..."
            aria-label="節目關鍵字"
            className="stage-input w-full rounded-sm px-3.5 py-2.5 text-sm sm:flex-1 sm:py-2"
          />
          <input
            id="watchlist-max-price"
            type="number"
            min="0"
            step="100"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="預算上限 NT$（留空不限）"
            aria-label="預算上限"
            className="stage-input w-full rounded-sm px-3.5 py-2.5 text-sm tabular-nums sm:w-52 sm:py-2"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-sm border border-[#D2B47C] bg-[#D2B47C] px-4 py-2.5 text-sm font-medium tracking-wider text-[#140E0B] transition hover:bg-[#E2C896] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            <span>{submitting ? '新增中...' : '新增追蹤'}</span>
          </button>
        </form>

        {/* 錯誤訊息 */}
        {errorMsg && (
          <div className="mt-2.5 flex items-center gap-2 rounded-sm border border-[#8C2332]/75 bg-[#8C2332]/20 px-3 py-1.5 text-xs text-[#F2BFC5]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 下排：精緻金框標籤膠囊橫向排列 */}
        <div className="mt-3.5 border-t border-[#C9A86A]/20 pt-3">
          {loading && watchlist.length === 0 ? (
            <div className="flex flex-wrap gap-2">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="h-8 w-36 animate-pulse rounded-full bg-[#32241D]" />
              ))}
            </div>
          ) : watchlist.length === 0 ? (
            <p className="text-xs font-light text-[#B9AA9A]">
              目前尚未建立追蹤關鍵字。於上方輸入感興趣的節目名稱後，下方釋票清單將自動置頂並標示金色「命中追蹤」徽章。
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {watchlist.map((item) => {
                const isBusy = busyId === item.id
                return (
                  <div
                    key={item.id}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs transition ${
                      item.is_active
                        ? 'border-[#D2B47C]/55 bg-[#1B120E]/90 text-[#F3ECE1] shadow-[inset_0_1px_0_rgba(210,180,124,0.16)]'
                        : 'border-[#C9A86A]/20 bg-[#18100C]/65 text-[#9B8D7E]'
                    }`}
                  >
                    {/* 狀態圓點 */}
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        item.is_active ? 'bg-[#4AA87C]' : 'bg-[#7A6B5E]'
                      }`}
                      title={item.is_active ? '啟用中' : '已暫停'}
                    />

                    {/* 關鍵字與預算上限 */}
                    <span className="font-medium tracking-wide">{item.keyword}</span>
                    <span className="text-[11px] tabular-nums text-[#D2B47C]/90">
                      {item.max_price === null
                        ? '不限預算'
                        : `≤ NT$ ${item.max_price.toLocaleString('zh-TW')}`}
                    </span>

                    <span className="h-3 w-px bg-[#C9A86A]/25" />

                    {/* 一鍵切換啟用／暫停 */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggle(item)}
                      title={item.is_active ? '暫停此追蹤規則' : '啟用此追蹤規則'}
                      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium transition disabled:opacity-50 ${
                        item.is_active
                          ? 'text-[#D2B47C] hover:bg-[#D2B47C]/15'
                          : 'text-[#7CD3A8] hover:bg-[#4AA87C]/15'
                      }`}
                    >
                      {item.is_active ? (
                        <>
                          <Pause className="h-2.5 w-2.5" />
                          <span>暫停</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-2.5 w-2.5" />
                          <span>啟用</span>
                        </>
                      )}
                    </button>

                    {/* 刪除鈕 */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item)}
                      aria-label={`刪除關鍵字 ${item.keyword}`}
                      title={`刪除「${item.keyword}」`}
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[#B9AA9A] transition hover:bg-[#8C2332]/45 hover:text-[#F5C5CB] disabled:opacity-50"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
