import React from 'react'
import { RefreshCw, Clock, Sparkles, Bell, BellRing, Volume2 } from 'lucide-react'

export default function Header({
  lastUpdatedAt,
  autoRefresh,
  onToggleAutoRefresh,
  countdown,
  isRefreshing,
  onManualRefresh,
  alertsEnabled,
  notificationMode,
  onToggleAlerts,
  onTestNotification,
}) {
  const isFallbackMode = notificationMode !== 'granted'
  const alertTooltip = !alertsEnabled
    ? '點擊開啟追蹤節目釋票即時通知（將解鎖音效並請求通知權限）'
    : isFallbackMode
      ? '目前為 HTTP 連線，已啟用站內彈窗＋音效＋分頁標題提醒'
      : '已啟用桌面推播＋站內彈窗＋音效＋分頁標題提醒'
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

          {/* 釋票提醒開關 + 測試通知按鈕 */}
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              role="switch"
              aria-checked={alertsEnabled}
              onClick={onToggleAlerts}
              title={alertTooltip}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                alertsEnabled
                  ? 'border-[#C9A86A]/75 bg-[#C9A86A]/18 text-[#EAD098] shadow-[0_0_16px_rgba(201,168,106,0.16)]'
                  : 'border-[rgba(201,168,106,0.25)] bg-[#1B1815] text-[#A69F93] hover:border-[#C9A86A]/55 hover:text-[#F4EFE6]'
              }`}
            >
              {alertsEnabled ? (
                <BellRing className="h-3.5 w-3.5 text-[#E0C58E]" />
              ) : (
                <Bell className="h-3.5 w-3.5 text-[#A69F93]" />
              )}
              <span>釋票提醒</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  alertsEnabled ? 'bg-[#C9A86A]' : 'bg-[#36312B]'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-[#12100E] transition-transform ${
                    alertsEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onTestNotification}
              title="發送一則示範通知（測試站內黑金彈窗、柔和鐘聲與桌面推播）"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(201,168,106,0.28)] bg-[#1B1815] px-2.5 py-1.5 text-xs text-[#C9A86A]/90 transition hover:border-[#C9A86A]/70 hover:bg-[#C9A86A]/15 hover:text-[#EAD098]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>測試通知</span>
            </button>
          </div>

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
