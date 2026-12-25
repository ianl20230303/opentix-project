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
      className="pointer-events-none fixed left-4 right-4 top-14 z-50 flex w-[calc(100vw-2rem)] flex-col gap-3 sm:left-auto sm:right-6 sm:top-20 sm:w-96"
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
            className={`pointer-events-auto relative overflow-hidden rounded-sm border bg-[#241A15]/95 shadow-[0_22px_48px_-14px_rgba(6,2,3,0.92),0_0_24px_rgba(140,35,50,0.28)] ring-1 ring-inset ring-[#D2B47C]/30 backdrop-blur-md transition ${
              toast.closing ? 'animate-toast-out' : 'animate-toast-in'
            } ${
              isInfo
                ? 'border-[#8C2332]/75'
                : 'cursor-pointer border-[#8C2332]/90 hover:ring-[#D2B47C]/65'
            }`}
          >
            {/* 劇院邀請卡頂部酒紅絲絨金邊飾帶 */}
            <div className="flex items-center justify-between border-b border-[#D2B47C]/35 bg-gradient-to-r from-[#340910] via-[#5C1620] to-[#340910] px-4 py-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-[#F0DFB6]">
                {isInfo ? (
                  <>
                    <Info className="h-3 w-3 text-[#D2B47C]" strokeWidth={1.5} />
                    <span className="font-display italic tracking-[0.2em]">THEATER NOTICE</span>
                  </>
                ) : (
                  <>
                    <BellRing className="h-3 w-3 text-[#D2B47C]" strokeWidth={1.5} />
                    <span>{toast.isTest ? '測試通知預覽' : '追蹤節目新釋票'}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                aria-label={isInfo ? '關閉提示' : '關閉通知'}
                onClick={(e) => {
                  e.stopPropagation()
                  onDismiss(toast.toastId)
                }}
                className="rounded-sm p-0.5 text-[#DFC8A2] transition hover:bg-[#D2B47C]/20 hover:text-[#F3ECE1]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-4">
              {isInfo ? (
                <div>
                  <p className="font-serif text-sm font-medium tracking-wide text-[#D2B47C]">
                    {toast.title || '釋票提醒已啟用'}
                  </p>
                  <p className="mt-1 text-xs font-light leading-relaxed text-[#E7DDD0]">
                    {toast.message}
                  </p>
                </div>
              ) : (
                <div>
                  {toast.matched_keywords?.length > 0 && (
                    <div className="mb-1.5">
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#D2B47C]/55 bg-[#D2B47C]/12 px-2 py-0.5 text-[10px] font-medium tracking-wider text-[#F0DFB6]">
                        <Sparkles className="h-2.5 w-2.5 text-[#D2B47C]" />
                        命中關鍵字：{toast.matched_keywords[0]}
                      </span>
                    </div>
                  )}

                  {/* 節目名稱 */}
                  <p className="line-clamp-2 font-serif text-sm font-medium leading-snug text-[#F3ECE1]">
                    {toast.event_name}
                  </p>

                  {/* 票區、票價、釋出張數 */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#C9A86A]/20 pt-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-1.5 text-[#B9AA9A]">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-[#D2B47C]" strokeWidth={1.4} />
                      <span className="truncate text-[#E7DDD0]">{toast.section_name}</span>
                      <span className="text-[#8E7C6C]">·</span>
                      <span className="shrink-0 tabular-nums text-[#F3ECE1]">
                        {formatPrice(toast.price)}
                      </span>
                    </div>

                    <span className="shrink-0 rounded-sm border border-[#4AA87C]/45 bg-[#4AA87C]/15 px-2 py-0.5 font-semibold tabular-nums text-[#4AA87C]">
                      +{Number(toast.released_count).toLocaleString('zh-TW')} 張
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] font-light text-[#B9AA9A]/85">
                    點擊邀請卡即可快速定位至即時釋票異動清單
                  </p>
                </div>
              )}
            </div>

            {/* 底部 8 秒香檳金倒數進度線 */}
            <div className="h-[2px] w-full bg-[#C9A86A]/15">
              <div className="animate-toast-progress h-full w-full bg-gradient-to-r from-[#8E7344] via-[#D2B47C] to-[#F0DFB6]" />
            </div>
          </div>
        )
      })}
    </aside>
  )
}
