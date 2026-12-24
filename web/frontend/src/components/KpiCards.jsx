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

      {/* 4 欄並排古典劇院票卡 */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_DEFINITIONS.map((item) => {
          const Icon = item.icon
          const value = summary?.[item.key] ?? 0
          return (
            <div
              key={item.key}
              className="stage-panel stage-panel-hover relative rounded-sm px-6 py-5"
            >
              {/* 頂部細緻香檳金細邊 */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D2B47C]/65 to-transparent" />

              {/* 左上阿拉伯編號 01~04 + 右上極細線條圖示（無厚重方框） */}
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-medium tracking-[0.22em] text-[#D2B47C]/85">
                  {item.index}
                </span>
                <Icon className="h-4 w-4 text-[#D2B47C]/75" strokeWidth={1.25} />
              </div>

              {/* 指標名稱 */}
              <p className="mt-3 text-xs tracking-[0.14em] text-[#B9AA9A]">{item.label}</p>

              {/* 宮廷花體大數字（保留充裕左右留白避免花體尾筆裁切）+ 細明體單位字 */}
              <div className="mt-2 flex items-end gap-1.5 overflow-visible">
                {loading && !summary ? (
                  <div className="my-2 h-12 w-28 animate-pulse rounded-sm bg-[#32241D]" />
                ) : (
                  <>
                    <span className="font-script inline-block px-2 pr-3 -ml-1 text-5xl leading-tight text-[#D2B47C] sm:text-6xl">
                      {Number(value).toLocaleString('zh-TW')}
                    </span>
                    <span className="pb-2 font-serif text-sm font-light tracking-widest text-[#B9AA9A]">
                      {item.unit}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 border-t border-[#C9A86A]/20 pt-2.5 text-xs font-light text-[#B9AA9A]/80">
                {item.sublabel}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
