import React from 'react'
import {
  RefreshCw,
  Clock,
  Sparkles,
  Bell,
  BellRing,
  Volume2,
  RotateCcw,
} from 'lucide-react'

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
  onReplayCurtain,
}) {
  const isFallbackMode = notificationMode !== 'granted'
  const alertTooltip = !alertsEnabled
    ? '點擊開啟追蹤節目釋票即時通知（將解鎖音效並請求通知權限）'
    : isFallbackMode
      ? '目前為 HTTP 連線，已啟用站內彈窗＋音效＋分頁標題提醒'
      : '已啟用桌面推播＋站內彈窗＋音效＋分頁標題提醒'

  return (
    <header className="mb-8 sm:mb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-5 xl:flex-nowrap">
        {/* 左側：劇院節目冊風格主標題 */}
        <div className="min-w-0 space-y-1.5 sm:space-y-2 xl:shrink-0">
          <div className="flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#D2B47C]/90 uppercase sm:gap-2.5 sm:text-xs sm:tracking-[0.26em]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D2B47C]" strokeWidth={1.35} />
            <span className="font-display italic tracking-[0.14em] sm:tracking-[0.22em]">
              Grand Theater Ticketing Observatory
            </span>
          </div>

          <h1 className="font-serif text-2xl font-medium tracking-[0.06em] text-[#F3ECE1] sm:whitespace-nowrap sm:text-4xl sm:tracking-[0.12em]">
            <span className="font-display font-semibold tracking-[0.08em] text-[#D2B47C] sm:tracking-[0.1em]">
              OPENTIX
            </span>{' '}
            票況監控站
          </h1>

          <p className="text-xs font-light leading-relaxed tracking-wide text-[#B9AA9A] sm:text-sm">
            即時追蹤全台演藝節目票區動態、釋票異動與個人化席次提醒
          </p>
        </div>

        {/* 右側：劇院風格細框控制列 */}
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto xl:max-w-[660px] xl:justify-end">
          {/* 系統監控中呼吸綠點 */}
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#4AA87C]/40 bg-[#4AA87C]/10 px-3 py-1.5 text-xs tracking-wider text-[#84D8B0]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4AA87C] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4AA87C]" />
            </span>
            <span>系統監控中</span>
          </div>

          {/* 資料最後更新時間 */}
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#C9A86A]/25 bg-[#241A15]/80 px-3 py-1.5 text-xs text-[#B9AA9A]">
            <Clock className="h-3.5 w-3.5 text-[#D2B47C]" strokeWidth={1.35} />
            <span>最後更新：</span>
            <span className="font-medium tabular-nums text-[#F3ECE1]">
              {lastUpdatedAt || '尚無資料'}
            </span>
          </div>

          {/* 每 60 秒自動刷新開關 */}
          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            onClick={onToggleAutoRefresh}
            className="inline-flex items-center gap-2 rounded-sm border border-[#C9A86A]/25 bg-[#241A15]/80 px-3 py-1.5 text-xs text-[#F3ECE1] transition hover:border-[#D2B47C]/60"
          >
            <span
              className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors ${
                autoRefresh ? 'bg-[#D2B47C]' : 'bg-[#3F3128]'
              }`}
            >
              <span
                className={`inline-block h-2.5 w-2.5 transform rounded-full bg-[#140E0B] transition-transform ${
                  autoRefresh ? 'translate-x-3' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span className="text-[#B9AA9A]">
              每 60 秒自動刷新
              {autoRefresh && (
                <span className="ml-1.5 tabular-nums text-[#D2B47C]">({countdown}s)</span>
              )}
            </span>
          </button>

          {/* 釋票提醒開關 + 測試通知按鈕 */}
          <div className="inline-flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              role="switch"
              aria-checked={alertsEnabled}
              onClick={onToggleAlerts}
              title={alertTooltip}
              className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
                alertsEnabled
                  ? 'border-[#D2B47C]/75 bg-[#8C2332]/30 text-[#F3ECE1]'
                  : 'border-[#C9A86A]/25 bg-[#241A15]/80 text-[#B9AA9A] hover:border-[#D2B47C]/55 hover:text-[#F3ECE1]'
              }`}
            >
              {alertsEnabled ? (
                <BellRing className="h-3.5 w-3.5 text-[#D2B47C]" strokeWidth={1.4} />
              ) : (
                <Bell className="h-3.5 w-3.5 text-[#B9AA9A]" strokeWidth={1.4} />
              )}
              <span>釋票提醒</span>
              <span
                className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors ${
                  alertsEnabled ? 'bg-[#D2B47C]' : 'bg-[#3F3128]'
                }`}
              >
                <span
                  className={`inline-block h-2.5 w-2.5 transform rounded-full bg-[#140E0B] transition-transform ${
                    alertsEnabled ? 'translate-x-3' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onTestNotification}
              title="發送一則示範通知（測試站內劇院邀請卡、柔和鐘聲與桌面推播）"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#C9A86A]/30 bg-[#241A15]/80 px-2.5 py-1.5 text-xs text-[#D2B47C] transition hover:border-[#D2B47C]/75 hover:bg-[#D2B47C]/15 hover:text-[#F3ECE1]"
            >
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.4} />
              <span>測試通知</span>
            </button>
          </div>

          {/* 重播開幕（低調精緻 Demo 按鈕） */}
          <button
            type="button"
            onClick={onReplayCurtain}
            title="重播紅絲絨大布幕開幕動畫"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#8C2332]/65 bg-[#5C1620]/30 px-2.5 py-1.5 text-xs text-[#E4C9C9] transition hover:border-[#D2B47C]/70 hover:bg-[#8C2332]/45 hover:text-[#F3ECE1]"
          >
            <RotateCcw className="h-3 w-3 text-[#D2B47C]" strokeWidth={1.4} />
            <span>重播開幕</span>
          </button>

          {/* 立即重整按鈕 */}
          <button
            type="button"
            onClick={onManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-sm border border-[#D2B47C]/70 bg-[#D2B47C]/15 px-3.5 py-1.5 text-xs font-medium text-[#F3ECE1] transition hover:bg-[#D2B47C] hover:text-[#140E0B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
            <span>{isRefreshing ? '更新中...' : '立即重整'}</span>
          </button>
        </div>
      </div>

      {/* 古典金色細分隔線與菱形飾紋 */}
      <div className="relative mt-6 flex items-center sm:mt-7">
        <div className="gold-hairline w-full" />
        <div className="absolute left-1/2 -translate-x-1/2 bg-[#1A120F] px-3">
          <div className="h-2 w-2 rotate-45 border border-[#D2B47C]/80 bg-[#5C1620]" />
        </div>
      </div>
    </header>
  )
}
