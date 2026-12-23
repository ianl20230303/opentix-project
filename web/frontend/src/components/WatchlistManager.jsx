import React, { useState } from 'react'
import { Plus, X, Bookmark, Pause, Play, AlertCircle } from 'lucide-react'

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
    <section aria-label="追蹤清單互動管理" className="theater-card rounded-xl px-5 py-4">
      {/* 上排：精簡標題列 + 單行橫向新增表單 */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Bookmark className="h-4 w-4 text-[#C9A86A]" />
          <h2 className="font-serif text-lg font-semibold tracking-wide text-[#F4EFE6]">
            追蹤清單互動管理
          </h2>
          <span className="rounded-full border border-[rgba(201,168,106,0.3)] bg-[#C9A86A]/10 px-2.5 py-0.5 text-xs tabular-nums text-[#C9A86A]">
            啟用 {activeCount} / 共 {watchlist.length} 組
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center xl:max-w-2xl xl:justify-end"
        >
          <input
            id="watchlist-keyword"
            type="text"
            maxLength={100}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="輸入節目關鍵字（如：交響樂、雲門、果陀）..."
            aria-label="節目關鍵字"
            className="theater-input flex-1 rounded-lg px-3 py-1.5 text-sm"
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
            className="theater-input w-full rounded-lg px-3 py-1.5 text-sm tabular-nums sm:w-48"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#C9A86A] px-4 py-1.5 text-sm font-semibold text-[#12100E] transition hover:bg-[#DFC38B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{submitting ? '新增中...' : '新增追蹤'}</span>
          </button>
        </form>
      </div>

      {/* 錯誤訊息 */}
      {errorMsg && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#9E2A2B]/60 bg-[#9E2A2B]/15 px-3 py-1.5 text-xs text-[#F2B5B6]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 下排：精緻金框標籤膠囊橫向排列 */}
      <div className="mt-3.5 border-t border-[rgba(201,168,106,0.14)] pt-3">
        {loading && watchlist.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-8 w-36 animate-pulse rounded-full bg-[#24201C]" />
            ))}
          </div>
        ) : watchlist.length === 0 ? (
          <p className="text-xs text-[#8D867B]">
            目前尚未建立追蹤關鍵字。於上方輸入感興趣的節目名稱後，下方釋票清單將自動標示金色「命中追蹤」徽章。
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {watchlist.map((item) => {
              const isBusy = busyId === item.id
              return (
                <div
                  key={item.id}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition ${
                    item.is_active
                      ? 'border-[rgba(201,168,106,0.45)] bg-[#151310] text-[#F4EFE6] shadow-[inset_0_1px_0_rgba(201,168,106,0.14)]'
                      : 'border-[rgba(201,168,106,0.18)] bg-[#141210]/70 text-[#8E877C]'
                  }`}
                >
                  {/* 狀態圓點 */}
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      item.is_active ? 'bg-[#34A876]' : 'bg-[#6F685E]'
                    }`}
                    title={item.is_active ? '啟用中' : '已暫停'}
                  />

                  {/* 關鍵字與預算上限 */}
                  <span className="font-medium">{item.keyword}</span>
                  <span className="text-[11px] tabular-nums text-[#C9A86A]/85">
                    {item.max_price === null
                      ? '不限預算'
                      : `≤ NT$ ${item.max_price.toLocaleString('zh-TW')}`}
                  </span>

                  <span className="h-3 w-px bg-[rgba(201,168,106,0.22)]" />

                  {/* 一鍵切換啟用／暫停 */}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggle(item)}
                    title={item.is_active ? '暫停此追蹤規則' : '啟用此追蹤規則'}
                    className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium transition disabled:opacity-50 ${
                      item.is_active
                        ? 'text-[#C9A86A] hover:bg-[#C9A86A]/15'
                        : 'text-[#7AD9AF] hover:bg-[#34A876]/15'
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
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[#A69F93] transition hover:bg-[#9E2A2B]/35 hover:text-[#F2B5B6] disabled:opacity-50"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
