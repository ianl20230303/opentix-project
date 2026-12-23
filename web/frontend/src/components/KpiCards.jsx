import React from 'react'
import { Theater, Ticket, BellRing, BookmarkCheck } from 'lucide-react'

const KPI_DEFINITIONS = [
  {
    key: 'total_events',
    label: '監控節目總數',
    unit: '檔',
    sublabel: '最新票況涵蓋演藝節目',
    icon: Theater,
  },
  {
    key: 'total_sections',
    label: '監控票區總數',
    unit: '區',
    sublabel: '即時追蹤場次與席次區域',
    icon: Ticket,
  },
  {
    key: 'total_releases',
    label: '累計偵測釋票次數',
    unit: '筆',
    sublabel: '完售釋票與餘票回流紀錄',
    icon: BellRing,
  },
  {
    key: 'active_watchlist_count',
    label: '啟用中追蹤關鍵字數',
    unit: '組',
    sublabel: '目前啟用的自動比對規則',
    icon: BookmarkCheck,
  },
]

export default function KpiCards({ summary, loading }) {
  return (
    <section aria-label="核心指標總覽" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {KPI_DEFINITIONS.map((item) => {
        const Icon = item.icon
        const value = summary?.[item.key] ?? 0
        return (
          <div
            key={item.key}
            className="theater-card theater-card-hover relative overflow-hidden rounded-xl p-5"
          >
            {/* 頂部細緻古銅金飾線 */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A86A]/65 to-transparent" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#A69F93]">{item.label}</p>
                <div className="mt-3 flex items-baseline gap-2">
                  {loading && !summary ? (
                    <div className="h-10 w-24 animate-pulse rounded bg-[#2A2520]" />
                  ) : (
                    <>
                      <span className="font-serif text-4xl font-semibold tracking-tight tabular-nums text-[#C9A86A]">
                        {Number(value).toLocaleString('zh-TW')}
                      </span>
                      <span className="text-sm text-[#A69F93]">{item.unit}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[rgba(201,168,106,0.28)] bg-[#C9A86A]/10 text-[#C9A86A]">
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <p className="mt-3 border-t border-[rgba(201,168,106,0.12)] pt-2.5 text-xs text-[#8D867B]">
              {item.sublabel}
            </p>
          </div>
        )
      })}
    </section>
  )
}
