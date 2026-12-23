import React, { useState } from 'react'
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
    <div className="max-w-xs rounded-lg border border-[#C9A86A]/45 bg-[#161310]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-medium leading-snug text-[#F4EFE6]">{data.event_name}</p>
      <div className="mt-2 space-y-1 border-t border-[rgba(201,168,106,0.18)] pt-2 text-[#A69F93]">
        <p className="flex justify-between gap-4">
          <span>剩餘總票數</span>
          <span className="font-semibold tabular-nums text-[#C9A86A]">
            {data.total_remain_seats.toLocaleString('zh-TW')} 張
          </span>
        </p>
        <p className="flex justify-between gap-4">
          <span>監控票區數</span>
          <span className="tabular-nums text-[#F4EFE6]">{data.section_count} 區</span>
        </p>
        <p className="flex justify-between gap-4">
          <span>票價區間</span>
          <span className="tabular-nums text-[#F4EFE6]">{priceLabel}</span>
        </p>
      </div>
    </div>
  )
}

function PriceDistributionTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const data = payload[0].payload
  return (
    <div className="rounded-lg border border-[#C9A86A]/45 bg-[#161310]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-serif text-sm font-medium text-[#C9A86A]">{data.price_range}</p>
      <div className="mt-2 space-y-1 border-t border-[rgba(201,168,106,0.18)] pt-2 text-[#A69F93]">
        <p className="flex justify-between gap-5">
          <span>票區數量</span>
          <span className="font-semibold tabular-nums text-[#F4EFE6]">
            {data.section_count.toLocaleString('zh-TW')} 區
          </span>
        </p>
        <p className="flex justify-between gap-5">
          <span>剩餘總票數</span>
          <span className="font-semibold tabular-nums text-[#34A876]">
            {data.remain_seats.toLocaleString('zh-TW')} 張
          </span>
        </p>
      </div>
    </div>
  )
}

export default function ChartsSection({ topEvents, priceDistribution, loading }) {
  const [priceMetric, setPriceMetric] = useState('section_count')

  const formattedTopEvents = (topEvents || []).map((item) => ({
    ...item,
    short_name: truncateLabel(item.event_name, 11),
  }))

  return (
    <section aria-label="數據視覺化圖表區" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 左圖：剩餘總票數最多的前 10 檔節目（橫向長條圖） */}
      <div className="theater-card rounded-xl p-6">
        <div className="mb-4 border-b border-[rgba(201,168,106,0.18)] pb-4">
          <h2 className="font-serif text-xl font-semibold tracking-wide text-[#F4EFE6]">
            剩餘總票數前 10 檔節目
          </h2>
          <p className="mt-1 text-xs text-[#A69F93]">
            依據最新票況彙總各節目剩餘席次（滑鼠移至長條可檢視完整節目名稱與價位）
          </p>
        </div>

        {loading && formattedTopEvents.length === 0 ? (
          <div className="h-[360px] animate-pulse rounded-lg bg-[#24201C]" />
        ) : formattedTopEvents.length === 0 ? (
          <div className="flex h-[360px] flex-col items-center justify-center rounded-lg border border-dashed border-[rgba(201,168,106,0.2)] text-center text-[#A69F93]">
            <BarChart3 className="mb-2 h-6 w-6 text-[#C9A86A]/70" />
            <p className="text-sm">尚無最新票況資料可供繪製圖表</p>
          </div>
        ) : (
          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={formattedTopEvents}
                layout="vertical"
                margin={{ top: 6, right: 56, left: 6, bottom: 6 }}
              >
                <defs>
                  <linearGradient id="champagneGoldHorizontal" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8A6E3B" stopOpacity={0.85} />
                    <stop offset="55%" stopColor="#C9A86A" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#E6CC96" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(201, 168, 106, 0.1)"
                  strokeDasharray="3 4"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: '#A69F93', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(201, 168, 106, 0.22)' }}
                  tickLine={false}
                  tickFormatter={(val) => Number(val).toLocaleString('zh-TW')}
                />
                <YAxis
                  type="category"
                  dataKey="short_name"
                  width={158}
                  tick={{ fill: '#E8E0D4', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(201, 168, 106, 0.22)' }}
                  tickLine={false}
                />
                <Tooltip
                  content={<TopEventsTooltip />}
                  cursor={{ fill: 'rgba(201, 168, 106, 0.08)' }}
                />
                <Bar
                  dataKey="total_remain_seats"
                  fill="url(#champagneGoldHorizontal)"
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                >
                  <LabelList
                    dataKey="total_remain_seats"
                    position="right"
                    formatter={(val) => Number(val).toLocaleString('zh-TW')}
                    style={{ fill: '#DFC38C', fontSize: 11, fontWeight: 500 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 右圖：全站票價區間分布（垂直長條圖） */}
      <div className="theater-card rounded-xl p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(201,168,106,0.18)] pb-4">
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-wide text-[#F4EFE6]">
              全站票價區間分布
            </h2>
            <p className="mt-1 text-xs text-[#A69F93]">
              依六大票價級距統計全台演藝節目票區與剩餘席次結構
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[rgba(201,168,106,0.25)] bg-[#141210] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPriceMetric('section_count')}
              className={`rounded-md px-2.5 py-1 transition ${
                priceMetric === 'section_count'
                  ? 'bg-[#C9A86A] font-medium text-[#12100E]'
                  : 'text-[#A69F93] hover:text-[#F4EFE6]'
              }`}
            >
              依票區數
            </button>
            <button
              type="button"
              onClick={() => setPriceMetric('remain_seats')}
              className={`rounded-md px-2.5 py-1 transition ${
                priceMetric === 'remain_seats'
                  ? 'bg-[#C9A86A] font-medium text-[#12100E]'
                  : 'text-[#A69F93] hover:text-[#F4EFE6]'
              }`}
            >
              依剩餘票數
            </button>
          </div>
        </div>

        {loading && (!priceDistribution || priceDistribution.length === 0) ? (
          <div className="h-[360px] animate-pulse rounded-lg bg-[#24201C]" />
        ) : (
          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priceDistribution}
                margin={{ top: 22, right: 16, left: 4, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="champagneGoldVertical" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E6CC96" stopOpacity={1} />
                    <stop offset="55%" stopColor="#C9A86A" stopOpacity={0.92} />
                    <stop offset="100%" stopColor="#7A5F31" stopOpacity={0.82} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(201, 168, 106, 0.1)"
                  strokeDasharray="3 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="price_range"
                  interval={0}
                  tick={{ fill: '#E8E0D4', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(201, 168, 106, 0.22)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#A69F93', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(201, 168, 106, 0.22)' }}
                  tickLine={false}
                  tickFormatter={(val) => Number(val).toLocaleString('zh-TW')}
                />
                <Tooltip
                  content={<PriceDistributionTooltip />}
                  cursor={{ fill: 'rgba(201, 168, 106, 0.08)' }}
                />
                <Bar
                  dataKey={priceMetric}
                  fill="url(#champagneGoldVertical)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={48}
                >
                  <LabelList
                    dataKey={priceMetric}
                    position="top"
                    formatter={(val) => Number(val).toLocaleString('zh-TW')}
                    style={{ fill: '#DFC38C', fontSize: 11, fontWeight: 500 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  )
}
