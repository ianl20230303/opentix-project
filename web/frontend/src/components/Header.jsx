import React from 'react'
import { RefreshCw, Clock, Sparkles } from 'lucide-react'

export default function Header({
  lastUpdatedAt,
  autoRefresh,
  onToggleAutoRefresh,
  countdown,
  isRefreshing,
  onManualRefresh,
}) {
  return (
    <header className="mb-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        {/* 左側：古典劇院風格專題標題 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-xs tracking-[0.22em] text-[#C9A86A]/90 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#C9A86A]" />
            <span>OPENTIX 藝文票況即時情報中心</span>
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-wide text-[#F4EFE6] sm:text-4xl">
            <span className="text-[#C9A86A]">OPENTIX</span> 票況監控站
          </h1>

          <p className="text-sm text-[#A69F93]">
            即時追蹤全台演藝節目票區動態、釋票異動與個人化席次提醒
          </p>
        </div>

        {/* 右側：系統狀態、最後更新時間、60 秒自動刷新開關、立即重整按鈕 */}
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          {/* 系統監控中呼吸綠點 */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#34A876]/35 bg-[#34A876]/10 px-3.5 py-1.5 text-xs font-medium text-[#7AD9AF]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34A876] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#34A876]" />
            </span>
            <span>系統監控中</span>
          </div>

          {/* 資料最後更新時間 */}
          <div className="inline-flex items-center gap-2 rounded-lg border border-[rgba(201,168,106,0.2)] bg-[#1B1815] px-3 py-1.5 text-xs text-[#A69F93]">
            <Clock className="h-3.5 w-3.5 text-[#C9A86A]" />
            <span>最後更新：</span>
            <span className="font-medium tabular-nums text-[#F4EFE6]">
              {lastUpdatedAt || '尚無資料'}
            </span>
          </div>

          {/* 每 60 秒自動刷新開關 */}
          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            onClick={onToggleAutoRefresh}
            className="inline-flex items-center gap-2.5 rounded-lg border border-[rgba(201,168,106,0.25)] bg-[#1B1815] px-3 py-1.5 text-xs text-[#F4EFE6] transition hover:border-[#C9A86A]/60"
          >
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                autoRefresh ? 'bg-[#C9A86A]' : 'bg-[#36312B]'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-[#12100E] transition-transform ${
                  autoRefresh ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span className="text-[#A69F93]">
              每 60 秒自動刷新
              {autoRefresh && (
                <span className="ml-1.5 tabular-nums text-[#C9A86A]">({countdown}s)</span>
              )}
            </span>
          </button>

          {/* 立即重整按鈕 */}
          <button
            type="button"
            onClick={onManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C9A86A]/70 bg-[#C9A86A]/15 px-4 py-1.5 text-xs font-medium text-[#E5CE9A] transition hover:bg-[#C9A86A] hover:text-[#12100E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? '更新中...' : '立即重整'}</span>
          </button>
        </div>
      </div>

      {/* 古典金色細分隔線與菱形飾紋 */}
      <div className="relative mt-6 flex items-center">
        <div className="gold-hairline w-full" />
        <div className="absolute left-1/2 -translate-x-1/2 bg-[#12100E] px-3">
          <div className="h-2 w-2 rotate-45 border border-[#C9A86A]/80 bg-[#1B1815]" />
        </div>
      </div>
    </header>
  )
}
