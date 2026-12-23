import React from 'react'
import { BellRing, Sparkles, X, Info, Ticket } from 'lucide-react'

function formatPrice(price) {
  if (price === 0) return '免費 / 索票'
  return `NT$ ${Number(price).toLocaleString('zh-TW')}`
}

export default function NotificationToast({ toasts, onDismiss, onSelectToast }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <aside
      aria-label="即時釋票通知"
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6"
    >
      {toasts.map((toast) => {
        const isInfo = toast.variant === 'info'
        return (
          <div
            key={toast.toastId}
            role="status"
            onClick={() => {
              if (!isInfo && typeof onSelectToast === 'function') {
                onSelectToast(toast)
              }
            }}
            className={`pointer-events-auto relative overflow-hidden rounded-xl border bg-[#1B1815]/95 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.9),0_0_24px_rgba(201,168,106,0.2)] backdrop-blur-md transition ${
              toast.closing ? 'animate-toast-out' : 'animate-toast-in'
            } ${
              isInfo
                ? 'border-[rgba(201,168,106,0.45)]'
                : 'cursor-pointer border-[#C9A86A]/70 hover:border-[#E0C58E]'
            }`}
          >
            {/* 頂部細緻香檳金流光邊 */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E0C58E] to-transparent" />

            <div className="p-4">
              {isInfo ? (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C9A86A]/45 bg-[#C9A86A]/15 text-[#E0C58E]">
                    <Info className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-sm font-semibold text-[#EAD098]">
                      {toast.title || '釋票提醒已啟用'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#D5CEC3]">{toast.message}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="關閉提示"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDismiss(toast.toastId)
                    }}
                    className="rounded-md p-1 text-[#A69F93] transition hover:bg-[#C9A86A]/15 hover:text-[#F4EFE6]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div>
                  {/* 卡片頂列：標籤 + 關閉鈕 */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#EAD098]">
                      <BellRing className="h-3.5 w-3.5 text-[#C9A86A]" />
                      <span>{toast.isTest ? '測試通知預覽' : '追蹤節目新釋票'}</span>
                      {toast.matched_keywords?.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A86A]/55 bg-[#C9A86A]/15 px-2 py-0.5 text-[10px] font-medium text-[#EAD098]">
                          <Sparkles className="h-2.5 w-2.5" />
                          {toast.matched_keywords[0]}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label="關閉通知"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDismiss(toast.toastId)
                      }}
                      className="rounded-md p-1 text-[#A69F93] transition hover:bg-[#C9A86A]/15 hover:text-[#F4EFE6]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* 節目名稱 */}
                  <p className="mt-2 line-clamp-2 font-serif text-sm font-semibold leading-snug text-[#F4EFE6]">
                    {toast.event_name}
                  </p>

                  {/* 票區、票價、釋出張數 */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[rgba(201,168,106,0.16)] pt-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-1.5 text-[#A69F93]">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-[#C9A86A]/85" />
                      <span className="truncate text-[#D5CEC3]">{toast.section_name}</span>
                      <span className="text-[#6F685E]">·</span>
                      <span className="shrink-0 tabular-nums text-[#E4D8C5]">
                        {formatPrice(toast.price)}
                      </span>
                    </div>

                    <span className="shrink-0 rounded-md border border-[#34A876]/45 bg-[#34A876]/15 px-2 py-0.5 font-semibold tabular-nums text-[#34A876]">
                      +{Number(toast.released_count).toLocaleString('zh-TW')} 張
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] text-[#8D867B]">
                    點擊卡片即可快速定位至即時釋票清單
                  </p>
                </div>
              )}
            </div>

            {/* 底部 8 秒自動淡出進度細線 */}
            <div className="h-[2px] w-full bg-[#C9A86A]/15">
              <div className="animate-toast-progress h-full w-full bg-gradient-to-r from-[#8E7344] via-[#C9A86A] to-[#E6CC96]" />
            </div>
          </div>
        )
      })}
    </aside>
  )
}
