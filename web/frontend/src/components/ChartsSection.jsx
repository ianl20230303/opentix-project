import React, { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from 'recharts'
import { BarChart3 } from 'lucide-react'

function truncateLabel(text, maxLength = 11) {
  if (!text) return ''
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
}

function TopEventsTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const data = payload[0].payload
  const priceLabel =
    data.min_price === data.max_price
      ? data.min_price === 0
        ? '免費 / 索票'
        : `NT$ ${data.min_price.toLocaleString('zh-TW')}`
      : `NT$ ${data.min_price.toLocaleString('zh-TW')} ~ ${data.max_price.toLocaleString('zh-TW')}`

  return (
    <div className="max-w-xs rounded-sm border border-[#D2B47C]/50 bg-[#1B130F]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-serif font-medium leading-snug text-[#F3ECE1]">{data.event_name}</p>
      <div className="mt-2 space-y-1 border-t border-[#C9A86A]/20 pt-2 text-[#B9AA9A]">
        <p className="flex justify-between gap-4">
          <span>剩餘總票數</span>
          <span className="font-semibold tabular-nums text-[#D2B47C]">
            {data.total_remain_seats.toLocaleString('zh-TW')} 張
          </span>
        </p>
        <p className="flex justify-between gap-4">
          <span>監控票區數</span>
          <span className="tabular-nums text-[#F3ECE1]">{data.section_count} 區</span>
        </p>
        <p className="flex justify-between gap-4">
          <span>票價區間</span>
          <span className="tabular-nums text-[#F3ECE1]">{priceLabel}</span>
        </p>
      </div>
    </div>
  )
}

function PriceDistributionTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const data = payload[0].payload
  return (
    <div className="rounded-sm border border-[#D2B47C]/50 bg-[#1B130F]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-serif text-sm font-medium text-[#D2B47C]">{data.price_range}</p>
      <div className="mt-2 space-y-1 border-t border-[#C9A86A]/20 pt-2 text-[#B9AA9A]">
        <p className="flex justify-between gap-5">
          <span>票區數量</span>
          <span className="font-semibold tabular-nums text-[#F3ECE1]">
            {data.section_count.toLocaleString('zh-TW')} 區
          </span>
        </p>
        <p className="flex justify-between gap-5">
          <span>剩餘總票數</span>
          <span className="font-semibold tabular-nums text-[#4AA87C]">
            {data.remain_seats.toLocaleString('zh-TW')} 張
          </span>
        </p>
      </div>
    </div>
  )
}

export default function ChartsSection({ topEvents, priceDistribution, loading }) {
  const [priceMetric, setPriceMetric] = useState('section_count')
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const handleChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [])

  const formattedTopEvents = (topEvents || []).map((item) => ({
    ...item,
    short_name: truncateLabel(item.event_name, isMobile ? 7 : 11),
  }))

  return (
    <section aria-label="IV. 票況數據分析">
      {/* 區塊主標題（羅馬數字 IV.） */}
      <div className="mb-4 flex items-center gap-3">
        <span className="font-display text-2xl italic font-medium tracking-wider text-[#D2B47C]">
          IV.
        </span>
        <h2 className="font-serif text-lg font-medium tracking-[0.16em] text-[#F3ECE1] sm:text-xl">
          票況數據分析
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-[#C9A86A]/35 to-transparent" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 左圖：剩餘票數前 10 檔節目（保留香檳金金屬漸層橫向長條圖） */}
        <div className="stage-panel min-w-0 rounded-sm p-4 sm:p-6">
          <div className="mb-4 border-b border-[#C9A86A]/20 pb-4">
            <h3 className="font-serif text-base font-medium tracking-wider text-[#F3ECE1] sm:text-lg">
              剩餘票數前 10 檔節目
            </h3>
            <p className="mt-1 text-xs font-light text-[#B9AA9A]">
              依據最新票況彙總各節目剩餘席次（滑鼠移至長條可檢視完整節目名稱與價位）
            </p>
          </div>

          {loading && formattedTopEvents.length === 0 ? (
            <div className="h-[340px] animate-pulse rounded-sm bg-[#32241D] sm:h-[360px]" />
          ) : formattedTopEvents.length === 0 ? (
            <div className="flex h-[340px] flex-col items-center justify-center rounded-sm border border-dashed border-[#C9A86A]/25 text-center text-[#B9AA9A] sm:h-[360px]">
              <BarChart3 className="mb-2 h-6 w-6 text-[#D2B47C]/70" strokeWidth={1.3} />
              <p className="text-sm">尚無最新票況資料可供繪製圖表</p>
            </div>
          ) : (
            <div className="h-[340px] w-full sm:h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={formattedTopEvents}
                  layout="vertical"
                  margin={
                    isMobile
                      ? { top: 6, right: 44, left: 0, bottom: 6 }
                      : { top: 6, right: 58, left: 6, bottom: 6 }
                  }
                >
                  <defs>
                    <linearGradient id="champagneGoldHorizontal" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#7C5E2D" stopOpacity={0.9} />
                      <stop offset="45%" stopColor="#B89352" stopOpacity={0.95} />
                      <stop offset="80%" stopColor="#D2B47C" stopOpacity={0.98} />
                      <stop offset="100%" stopColor="#F0DFB6" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(210, 180, 124, 0.1)"
                    strokeDasharray="3 4"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tickCount={isMobile ? 4 : undefined}
                    tick={{ fill: '#B9AA9A', fontSize: isMobile ? 10 : 11 }}
                    axisLine={{ stroke: 'rgba(201, 168, 106, 0.25)' }}
                    tickLine={false}
                    tickFormatter={(val) => Number(val).toLocaleString('zh-TW')}
                  />
                  <YAxis
                    type="category"
                    dataKey="short_name"
                    width={isMobile ? 100 : 158}
                    tick={{ fill: '#F3ECE1', fontSize: isMobile ? 11 : 12 }}
                    axisLine={{ stroke: 'rgba(201, 168, 106, 0.25)' }}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<TopEventsTooltip />}
                    cursor={{ fill: 'rgba(210, 180, 124, 0.08)' }}
                  />
                  <Bar
                    dataKey="total_remain_seats"
                    fill="url(#champagneGoldHorizontal)"
                    radius={[0, 2, 2, 0]}
                    barSize={isMobile ? 16 : 19}
                  >
                    <LabelList
                      dataKey="total_remain_seats"
                      position="right"
                      formatter={(val) => Number(val).toLocaleString('zh-TW')}
                      style={{ fill: '#E5CFA0', fontSize: isMobile ? 10 : 11, fontWeight: 500 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 右圖：全站票價區間分布（保留香檳金金屬漸層垂直長條圖與切換鈕） */}
        <div className="stage-panel min-w-0 rounded-sm p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#C9A86A]/20 pb-4">
            <div>
              <h3 className="font-serif text-base font-medium tracking-wider text-[#F3ECE1] sm:text-lg">
                全站票價區間分布
              </h3>
              <p className="mt-1 text-xs font-light text-[#B9AA9A]">
                依六大票價級距統計全台演藝節目票區與剩餘席次結構
              </p>
            </div>

            <div className="inline-flex rounded-sm border border-[#C9A86A]/30 bg-[#140E0B]/85 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPriceMetric('section_count')}
                className={`rounded-sm px-2.5 py-1 transition ${
                  priceMetric === 'section_count'
                    ? 'bg-[#D2B47C] font-medium text-[#140E0B]'
                    : 'text-[#B9AA9A] hover:text-[#F3ECE1]'
                }`}
              >
                依票區數
              </button>
              <button
                type="button"
                onClick={() => setPriceMetric('remain_seats')}
                className={`rounded-sm px-2.5 py-1 transition ${
                  priceMetric === 'remain_seats'
                    ? 'bg-[#D2B47C] font-medium text-[#140E0B]'
                    : 'text-[#B9AA9A] hover:text-[#F3ECE1]'
                }`}
              >
                依剩餘票數
              </button>
            </div>
          </div>

          {loading && (!priceDistribution || priceDistribution.length === 0) ? (
            <div className="h-[340px] animate-pulse rounded-sm bg-[#32241D] sm:h-[360px]" />
          ) : (
            <div className="h-[340px] w-full sm:h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={priceDistribution}
                  margin={
                    isMobile
                      ? { top: 20, right: 8, left: -8, bottom: 16 }
                      : { top: 22, right: 16, left: 4, bottom: 8 }
                  }
                >
                  <defs>
                    <linearGradient id="champagneGoldVertical" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F0DFB6" stopOpacity={1} />
                      <stop offset="35%" stopColor="#D2B47C" stopOpacity={0.96} />
                      <stop offset="75%" stopColor="#A68244" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#6B4F24" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(210, 180, 124, 0.1)"
                    strokeDasharray="3 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="price_range"
                    interval={0}
                    angle={isMobile ? -30 : 0}
                    textAnchor={isMobile ? 'end' : 'middle'}
                    height={isMobile ? 54 : 30}
                    dy={isMobile ? 4 : 0}
                    tick={{ fill: '#F3ECE1', fontSize: isMobile ? 10 : 12 }}
                    axisLine={{ stroke: 'rgba(201, 168, 106, 0.25)' }}
                    tickLine={false}
                  />
                  <YAxis
                    width={isMobile ? 44 : 60}
                    tick={{ fill: '#B9AA9A', fontSize: isMobile ? 10 : 11 }}
                    axisLine={{ stroke: 'rgba(201, 168, 106, 0.25)' }}
                    tickLine={false}
                    tickFormatter={(val) => Number(val).toLocaleString('zh-TW')}
                  />
                  <Tooltip
                    content={<PriceDistributionTooltip />}
                    cursor={{ fill: 'rgba(210, 180, 124, 0.08)' }}
                  />
                  <Bar
                    dataKey={priceMetric}
                    fill="url(#champagneGoldVertical)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={isMobile ? 32 : 46}
                  >
                    <LabelList
                      dataKey={priceMetric}
                      position="top"
                      formatter={(val) => Number(val).toLocaleString('zh-TW')}
                      style={{ fill: '#E5CFA0', fontSize: isMobile ? 10 : 11, fontWeight: 500 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
