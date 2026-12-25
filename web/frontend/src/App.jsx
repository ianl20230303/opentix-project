import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import {
  fetchSummary,
  fetchReleases,
  fetchTopEvents,
  fetchPriceDistribution,
  fetchWatchlist,
  createWatchlistItem,
  updateWatchlistItem,
  deleteWatchlistItem,
} from './api/client'
import {
  getDesktopNotificationStatus,
  playTheaterChime,
  requestDesktopNotificationPermission,
  sendDesktopNotification,
  unlockAudio,
} from './utils/notifications'
import Header from './components/Header'
import KpiCards from './components/KpiCards'
import ReleasesTable from './components/ReleasesTable'
import ChartsSection from './components/ChartsSection'
import WatchlistManager from './components/WatchlistManager'
import NotificationToast from './components/NotificationToast'
import TheaterCurtains from './components/TheaterCurtains'

const REFRESH_INTERVAL_SECONDS = 60
const ALERTS_STORAGE_KEY = 'opentix_release_alerts_enabled'
const BASE_DOCUMENT_TITLE = 'OPENTIX 票況監控站'
const ALERT_DOCUMENT_TITLE = '【🔔 追蹤釋票！】OPENTIX 票況監控站'
const TOAST_AUTO_DISMISS_MS = 8000

function readStoredAlertsPreference() {
  try {
    return window.localStorage.getItem(ALERTS_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function getMatchedActiveKeywords(release, activeWatchlist) {
  const eventNameLower = (release.event_name || '').toLowerCase()
  const price = Number(release.price ?? 0)
  const matched = []

  for (const item of activeWatchlist) {
    if (!item.is_active) continue
    const kw = (item.keyword || '').trim()
    if (!kw) continue
    const withinBudget = item.max_price === null || item.max_price === undefined || price <= Number(item.max_price)
    if (eventNameLower.includes(kw.toLowerCase()) && withinBudget) {
      if (!matched.includes(kw)) {
        matched.push(kw)
      }
    }
  }
  return matched
}

export default function App() {
  const [summary, setSummary] = useState(null)
  const [releases, setReleases] = useState([])
  const [releasesTotal, setReleasesTotal] = useState(0)
  const [topEvents, setTopEvents] = useState([])
  const [priceDistribution, setPriceDistribution] = useState([])
  const [watchlist, setWatchlist] = useState([])

  const [keywordFilter, setKeywordFilter] = useState('')
  const [maxPriceFilter, setMaxPriceFilter] = useState('')
  const [watchlistOnly, setWatchlistOnly] = useState(false)

  const [initialLoading, setInitialLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [releasesLoading, setReleasesLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [autoRefresh, setAutoRefresh] = useState(true)
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL_SECONDS)

  // 四合一即時通知狀態
  const [alertsEnabled, setAlertsEnabled] = useState(readStoredAlertsPreference)
  const [notificationMode, setNotificationMode] = useState(getDesktopNotificationStatus)
  const [toasts, setToasts] = useState([])
  const [curtainReplayCount, setCurtainReplayCount] = useState(0)

  const filtersRef = useRef({ keyword: '', maxPrice: '', watchlistOnly: false })
  filtersRef.current = { keyword: keywordFilter, maxPrice: maxPriceFilter, watchlistOnly }

  const alertsEnabledRef = useRef(alertsEnabled)
  alertsEnabledRef.current = alertsEnabled

  // 追蹤已通知過的釋票 ID，避免首次載入或重複刷新轟炸
  const seenReleaseIdsRef = useRef(new Set())
  const hasSeededReleasesRef = useRef(false)

  // 分頁標題閃爍計時器與 Toast 計時器管理
  const titleFlashTimerRef = useRef(null)
  const toastTimersRef = useRef(new Map())
  const toastSeqRef = useRef(0)

  const stopTitleFlash = useCallback(() => {
    if (titleFlashTimerRef.current) {
      clearInterval(titleFlashTimerRef.current)
      titleFlashTimerRef.current = null
    }
    document.title = BASE_DOCUMENT_TITLE
  }, [])

  const startTitleFlash = useCallback(() => {
    if (!document.hidden) return
    if (titleFlashTimerRef.current) {
      clearInterval(titleFlashTimerRef.current)
    }
    let showAlertTitle = true
    document.title = ALERT_DOCUMENT_TITLE
    titleFlashTimerRef.current = setInterval(() => {
      showAlertTitle = !showAlertTitle
      document.title = showAlertTitle ? ALERT_DOCUMENT_TITLE : BASE_DOCUMENT_TITLE
    }, 1000)
  }, [])

  // 切回分頁時自動恢復原標題
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        stopTitleFlash()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', stopTitleFlash)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', stopTitleFlash)
      stopTitleFlash()
    }
  }, [stopTitleFlash])

  // 元件卸載時清理所有 Toast 計時器
  useEffect(() => {
    const timersMap = toastTimersRef.current
    return () => {
      timersMap.forEach((timerPair) => {
        clearTimeout(timerPair.fadeTimer)
        clearTimeout(timerPair.removeTimer)
      })
      timersMap.clear()
    }
  }, [])

  const dismissToast = useCallback((toastId) => {
    const existing = toastTimersRef.current.get(toastId)
    if (existing) {
      clearTimeout(existing.fadeTimer)
      clearTimeout(existing.removeTimer)
      toastTimersRef.current.delete(toastId)
    }
    setToasts((prev) =>
      prev.map((item) => (item.toastId === toastId ? { ...item, closing: true } : item))
    )
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.toastId !== toastId))
    }, 320)
  }, [])

  const enqueueToast = useCallback(
    (payload) => {
      toastSeqRef.current += 1
      const toastId = `toast-${Date.now()}-${toastSeqRef.current}`
      setToasts((prev) => [{ ...payload, toastId, closing: false }, ...prev].slice(0, 4))

      const fadeTimer = setTimeout(() => {
        setToasts((prev) =>
          prev.map((item) => (item.toastId === toastId ? { ...item, closing: true } : item))
        )
      }, TOAST_AUTO_DISMISS_MS)

      const removeTimer = setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.toastId !== toastId))
        toastTimersRef.current.delete(toastId)
      }, TOAST_AUTO_DISMISS_MS + 340)

      toastTimersRef.current.set(toastId, { fadeTimer, removeTimer })
    },
    []
  )

  const scrollToReleasesSection = useCallback(() => {
    const el = document.getElementById('releases-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  /**
   * 同步執行四合一通知：桌面通知 + 站內黑金 Toast + 雙音階鐘聲 + 背景分頁標題閃爍
   */
  const fireReleaseAlerts = useCallback(
    (alertItems) => {
      if (!alertItems || alertItems.length === 0) return

      playTheaterChime()
      startTitleFlash()

      alertItems.slice(0, 3).forEach((item) => {
        sendDesktopNotification(item, scrollToReleasesSection)
        enqueueToast({
          variant: 'release',
          ...item,
        })
      })
    },
    [enqueueToast, scrollToReleasesSection, startTitleFlash]
  )

  const loadAllData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsRefreshing(true)
      }
      setErrorMessage('')
      try {
        const { keyword, maxPrice, watchlistOnly: onlyHits } = filtersRef.current
        const hasActiveTableFilters = Boolean(keyword.trim() || maxPrice !== '' || onlyHits)

        const requests = [
          fetchSummary(),
          fetchReleases({ keyword, maxPrice, watchlistOnly: onlyHits, limit: 20 }),
          fetchTopEvents(10),
          fetchPriceDistribution(),
          fetchWatchlist(),
        ]
        // 若畫面套用了篩選條件，另外抓取未篩選的最新釋票以確保新釋票偵測不漏接
        if (hasActiveTableFilters) {
          requests.push(fetchReleases({ limit: 50 }))
        }

        const [
          summaryRes,
          releasesRes,
          topEventsRes,
          priceDistRes,
          watchlistRes,
          unfilteredReleasesRes,
        ] = await Promise.all(requests)

        const latestItemsForDetection =
          (hasActiveTableFilters ? unfilteredReleasesRes?.items : releasesRes?.items) || []
        const latestWatchlist = watchlistRes || []

        if (!hasSeededReleasesRef.current) {
          // 首次載入：僅記錄既有釋票 ID，不觸發舊資料通知
          latestItemsForDetection.forEach((item) => {
            if (item?.id !== undefined && item?.id !== null) {
              seenReleaseIdsRef.current.add(item.id)
            }
          })
          hasSeededReleasesRef.current = true
        } else {
          // 後續刷新：比對新出現且命中目前啟用中追蹤清單（含預算上限）的釋票
          const newlyMatchedHits = []
          latestItemsForDetection.forEach((item) => {
            if (item?.id === undefined || item?.id === null) return
            if (seenReleaseIdsRef.current.has(item.id)) return

            seenReleaseIdsRef.current.add(item.id)
            const matchedKeywords = getMatchedActiveKeywords(item, latestWatchlist)
            if (matchedKeywords.length > 0) {
              newlyMatchedHits.push({
                ...item,
                matched_keywords: matchedKeywords,
                is_watchlist_hit: true,
              })
            }
          })

          if (alertsEnabledRef.current && newlyMatchedHits.length > 0) {
            fireReleaseAlerts(newlyMatchedHits)
          }
        }

        setSummary(summaryRes)
        setReleases(releasesRes?.items || [])
        setReleasesTotal(releasesRes?.total ?? 0)
        setTopEvents(topEventsRes || [])
        setPriceDistribution(priceDistRes || [])
        setWatchlist(latestWatchlist)
        setCountdown(REFRESH_INTERVAL_SECONDS)
      } catch (err) {
        setErrorMessage(err.message || '無法連線至後端 API，請確認服務與資料庫狀態')
      } finally {
        setInitialLoading(false)
        setIsRefreshing(false)
      }
    },
    [fireReleaseAlerts]
  )

  // 初始載入
  useEffect(() => {
    loadAllData()
  }, [loadAllData])

  // 篩選條件防抖重新查詢釋票清單
  const didMountRef = useRef(false)
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const timer = setTimeout(async () => {
      setReleasesLoading(true)
      try {
        const res = await fetchReleases({
          keyword: keywordFilter,
          maxPrice: maxPriceFilter,
          watchlistOnly,
          limit: 20,
        })
        setReleases(res?.items || [])
        setReleasesTotal(res?.total ?? 0)
      } catch (err) {
        setErrorMessage(err.message || '查詢釋票紀錄失敗')
      } finally {
        setReleasesLoading(false)
      }
    }, 220)

    return () => clearTimeout(timer)
  }, [keywordFilter, maxPriceFilter, watchlistOnly])

  // 每 60 秒自動刷新計時器
  useEffect(() => {
    if (!autoRefresh) return undefined
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          loadAllData({ silent: true })
          return REFRESH_INTERVAL_SECONDS
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [autoRefresh, loadAllData])

  const handleToggleAlerts = async () => {
    const nextEnabled = !alertsEnabled
    setAlertsEnabled(nextEnabled)
    try {
      window.localStorage.setItem(ALERTS_STORAGE_KEY, String(nextEnabled))
    } catch {
      // 忽略瀏覽器隱私模式寫入失敗
    }

    if (!nextEnabled) {
      stopTitleFlash()
      return
    }

    // 使用者主動開啟時解鎖瀏覽器音效權限，並視環境請求桌面通知權限
    unlockAudio()
    const permissionResult = await requestDesktopNotificationPermission()
    setNotificationMode(permissionResult)

    if (permissionResult === 'granted') {
      enqueueToast({
        variant: 'info',
        title: '已開啟釋票即時提醒',
        message: '已啟用桌面推播＋站內彈窗＋音效＋分頁標題提醒，有新追蹤釋票將立即通知您。',
      })
    } else {
      enqueueToast({
        variant: 'info',
        title: '已開啟釋票即時提醒',
        message: '目前為 HTTP 連線，已啟用站內彈窗＋音效＋分頁標題提醒',
      })
    }
  }

  const handleTestNotification = () => {
    unlockAudio()
    const sample = releases[0]
    const demoItem = sample
      ? {
          id: sample.id,
          event_name: sample.event_name,
          section_name: sample.section_name,
          price: sample.price,
          released_count: sample.released_count,
          matched_keywords:
            sample.matched_keywords?.length > 0 ? sample.matched_keywords : ['追蹤示範'],
          isTest: true,
        }
      : {
          id: 'demo-preview',
          event_name: '國家交響樂團《經典之夜》年度音樂會',
          section_name: '1樓特區 1800元區',
          price: 1800,
          released_count: 2,
          matched_keywords: ['交響樂'],
          isTest: true,
        }

    fireReleaseAlerts([demoItem])
  }

  const syncAfterWatchlistMutation = useCallback(async () => {
    const { keyword, maxPrice, watchlistOnly: onlyHits } = filtersRef.current
    const [summaryRes, releasesRes, watchlistRes] = await Promise.all([
      fetchSummary(),
      fetchReleases({ keyword, maxPrice, watchlistOnly: onlyHits, limit: 20 }),
      fetchWatchlist(),
    ])
    setSummary(summaryRes)
    setReleases(releasesRes?.items || [])
    setReleasesTotal(releasesRes?.total ?? 0)
    setWatchlist(watchlistRes || [])
  }, [])

  const handleAddWatchlist = async ({ keyword, maxPrice }) => {
    await createWatchlistItem({ keyword, maxPrice })
    await syncAfterWatchlistMutation()
  }

  const handleToggleWatchlist = async (id, nextActive) => {
    await updateWatchlistItem(id, nextActive)
    await syncAfterWatchlistMutation()
  }

  const handleDeleteWatchlist = async (id) => {
    await deleteWatchlistItem(id)
    await syncAfterWatchlistMutation()
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden px-4 pb-10 pt-16 sm:px-6 sm:pt-24 lg:px-10 xl:px-24 2xl:px-36">
      <TheaterCurtains replaySignal={curtainReplayCount} />

      <NotificationToast
        toasts={toasts}
        onDismiss={dismissToast}
        onSelectToast={(toast) => {
          dismissToast(toast.toastId)
          scrollToReleasesSection()
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <Header
          lastUpdatedAt={summary?.last_updated_at}
          autoRefresh={autoRefresh}
          onToggleAutoRefresh={() => {
            setAutoRefresh((prev) => {
              const next = !prev
              if (next) setCountdown(REFRESH_INTERVAL_SECONDS)
              return next
            })
          }}
          countdown={countdown}
          isRefreshing={isRefreshing}
          onManualRefresh={() => loadAllData()}
          alertsEnabled={alertsEnabled}
          notificationMode={notificationMode}
          onToggleAlerts={handleToggleAlerts}
          onTestNotification={handleTestNotification}
          onReplayCurtain={() => setCurtainReplayCount((n) => n + 1)}
        />

        {errorMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-sm border border-[#8C2332]/80 bg-[#5C1620]/35 px-4 py-3 text-sm text-[#F4C2C8]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E57C88]" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => loadAllData()}
              className="shrink-0 rounded-sm border border-[#D2B47C]/50 px-3 py-1 text-xs text-[#F3ECE1] hover:bg-[#8C2332]/50"
            >
              重新嘗試
            </button>
          </div>
        )}

        <main className="space-y-8">
          {/* I. 票況總覽 */}
          <KpiCards summary={summary} loading={initialLoading} />

          {/* II. 追蹤清單管理 */}
          <WatchlistManager
            watchlist={watchlist}
            loading={initialLoading}
            onAdd={handleAddWatchlist}
            onToggle={handleToggleWatchlist}
            onDelete={handleDeleteWatchlist}
          />

          {/* III. 即時釋票異動 */}
          <ReleasesTable
            releases={releases}
            total={releasesTotal}
            loading={initialLoading || releasesLoading}
            keyword={keywordFilter}
            maxPrice={maxPriceFilter}
            watchlistOnly={watchlistOnly}
            onKeywordChange={setKeywordFilter}
            onMaxPriceChange={setMaxPriceFilter}
            onToggleWatchlistOnly={() => setWatchlistOnly((prev) => !prev)}
            onResetFilters={() => {
              setKeywordFilter('')
              setMaxPriceFilter('')
              setWatchlistOnly(false)
            }}
          />

          {/* IV. 票況數據分析 */}
          <ChartsSection
            topEvents={topEvents}
            priceDistribution={priceDistribution}
            loading={initialLoading}
          />
        </main>

        <footer className="mt-12 pb-4 text-center text-xs text-[#9C8B7B]">
          <div className="gold-hairline mx-auto mb-4 max-w-md opacity-70" />
          <p className="font-display italic tracking-[0.2em] text-[#D2B47C]/80">
            OPENTIX Grand Theater Observatory
          </p>
          <p className="mt-1 tracking-wider">OPENTIX 藝文票況監控專題 · OPENTIX 票況監控站</p>
        </footer>
      </div>
    </div>
  )
}
