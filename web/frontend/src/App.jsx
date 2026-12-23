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
import Header from './components/Header'
import KpiCards from './components/KpiCards'
import ReleasesTable from './components/ReleasesTable'
import ChartsSection from './components/ChartsSection'
import WatchlistManager from './components/WatchlistManager'

const REFRESH_INTERVAL_SECONDS = 60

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

  const filtersRef = useRef({ keyword: '', maxPrice: '', watchlistOnly: false })
  filtersRef.current = { keyword: keywordFilter, maxPrice: maxPriceFilter, watchlistOnly }

  const loadAllData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsRefreshing(true)
    }
    setErrorMessage('')
    try {
      const { keyword, maxPrice, watchlistOnly: onlyHits } = filtersRef.current
      const [summaryRes, releasesRes, topEventsRes, priceDistRes, watchlistRes] =
        await Promise.all([
          fetchSummary(),
          fetchReleases({ keyword, maxPrice, watchlistOnly: onlyHits, limit: 20 }),
          fetchTopEvents(10),
          fetchPriceDistribution(),
          fetchWatchlist(),
        ])

      setSummary(summaryRes)
      setReleases(releasesRes?.items || [])
      setReleasesTotal(releasesRes?.total ?? 0)
      setTopEvents(topEventsRes || [])
      setPriceDistribution(priceDistRes || [])
      setWatchlist(watchlistRes || [])
      setCountdown(REFRESH_INTERVAL_SECONDS)
    } catch (err) {
      setErrorMessage(err.message || '無法連線至後端 API，請確認服務與資料庫狀態')
    } finally {
      setInitialLoading(false)
      setIsRefreshing(false)
    }
  }, [])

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
    <div className="min-h-screen px-4 py-7 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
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
        />

        {errorMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#9E2A2B]/65 bg-[#9E2A2B]/20 px-4 py-3 text-sm text-[#F4C2C2]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E57373]" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => loadAllData()}
              className="shrink-0 rounded-md border border-[#F4C2C2]/40 px-3 py-1 text-xs hover:bg-[#9E2A2B]/40"
            >
              重新嘗試
            </button>
          </div>
        )}

        <main className="space-y-5">
          {/* 第一排：KPI 總覽卡片 */}
          <KpiCards summary={summary} loading={initialLoading} />

          {/* 第二排：追蹤清單互動管理（緊湊金框膠囊版） */}
          <WatchlistManager
            watchlist={watchlist}
            loading={initialLoading}
            onAdd={handleAddWatchlist}
            onToggle={handleToggleWatchlist}
            onDelete={handleDeleteWatchlist}
          />

          {/* 第三排：即時釋票異動清單 */}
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

          {/* 第四排：數據視覺化圖表區 */}
          <ChartsSection
            topEvents={topEvents}
            priceDistribution={priceDistribution}
            loading={initialLoading}
          />
        </main>

        <footer className="mt-10 pb-4 text-center text-xs text-[#6F685E]">
          <div className="gold-hairline mx-auto mb-4 max-w-md opacity-60" />
          <p>OPENTIX 藝文票況監控專題 · OPENTIX 票況監控站</p>
        </footer>
      </div>
    </div>
  )
}
