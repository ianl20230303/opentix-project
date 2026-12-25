import React from 'react'
import { Theater, Ticket, BellRing, BookmarkCheck } from 'lucide-react'

const KPI_DEFINITIONS = [
  {
    index: '01',
    key: 'total_events',
    label: '監控節目總數',
    unit: '檔',
    sublabel: '最新票況涵蓋演藝節目',
    icon: Theater,
  },
  {
    index: '02',
    key: 'total_sections',
    label: '監控票區總數',
    unit: '區',
    sublabel: '即時追蹤場次與席次區域',
    icon: Ticket,
  },
  {
    index: '03',
    key: 'total_releases',
    label: '累計偵測釋票次數',
    unit: '筆',
    sublabel: '完售釋票與餘票回流紀錄',
    icon: BellRing,
  },
  {
    index: '04',
    key: 'active_watchlist_count',
    label: '啟用中追蹤關鍵字數',
    unit: '組',
    sublabel: '目前啟用的自動比對規則',
    icon: BookmarkCheck,
  },
]

export default function KpiCards({ summary, loading }) {
  return (
    <section aria-label="I. 票況總覽">
      {/* 區塊主標題（羅馬數字 I.） */}
      <div className="mb-4 flex items-center gap-3">
        <span className="font-display text-2xl italic font-medium tracking-wider text-[#D2B47C]">
          I.
        </span>
        <h2 className="font-serif text-lg font-medium tracking-[0.16em] text-[#F3ECE1] sm:text-xl">
          票況總覽
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-[#C9A86A]/35 to-transparent" />
      </div>

      {/* 4 欄並排古典劇院票卡（手機版 2 欄並排） */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {KPI_DEFINITIONS.map((item) => {
          const Icon = item.icon
          const value = summary?.[item.key] ?? 0
          return (
            <div
              key={item.key}
              className="stage-panel stage-panel-hover relative min-w-0 rounded-sm px-3.5 py-4 sm:px-6 sm:py-5"
            >
              {/* 頂部細緻香檳金細邊 */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D2B47C]/65 to-transparent" />

              {/* 左上阿拉伯編號 01~04 + 右上極細線條圖示（無厚重方框） */}
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-medium tracking-[0.2em] text-[#D2B47C]/85 sm:text-sm sm:tracking-[0.22em]">
                  {item.index}
                </span>
                <Icon className="h-3.5 w-3.5 text-[#D2B47C]/75 sm:h-4 sm:w-4" strokeWidth={1.25} />
              </div>

              {/* 指標名稱 */}
              <p className="mt-2.5 text-[11px] tracking-[0.08em] text-[#B9AA9A] sm:mt-3 sm:text-xs sm:tracking-[0.14em]">
                {item.label}
              </p>

              {/* 宮廷花體大數字（保留充裕左右留白避免花體尾筆裁切）+ 細明體單位字 */}
              <div className="mt-1.5 flex items-end gap-1 overflow-visible sm:mt-2 sm:gap-1.5">
                {loading && !summary ? (
                  <div className="my-2 h-9 w-20 animate-pulse rounded-sm bg-[#32241D] sm:h-12 sm:w-28" />
                ) : (
                  <>
                    <span className="font-script inline-block -ml-1 px-1.5 pr-2.5 text-[2.25rem] leading-tight text-[#D2B47C] sm:px-2 sm:pr-3 sm:text-6xl">
                      {Number(value).toLocaleString('zh-TW')}
                    </span>
                    <span className="shrink-0 pb-1.5 font-serif text-xs font-light tracking-wider text-[#B9AA9A] sm:pb-2 sm:text-sm sm:tracking-widest">
                      {item.unit}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 border-t border-[#C9A86A]/20 pt-2 text-[11px] font-light leading-relaxed text-[#B9AA9A]/80 sm:pt-2.5 sm:text-xs">
                {item.sublabel}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
