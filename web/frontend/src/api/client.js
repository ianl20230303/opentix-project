async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    let message = `請求失敗 (HTTP ${response.status})`
    try {
      const errData = await response.json()
      if (errData?.detail) {
        message = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail)
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return null
  }
  return response.json()
}

export function fetchSummary() {
  return request('/api/summary')
}

export function fetchReleases({ keyword = '', maxPrice = '', watchlistOnly = false, limit = 20 } = {}) {
  const params = new URLSearchParams()
  params.set('limit', String(limit))
  if (keyword && keyword.trim()) {
    params.set('keyword', keyword.trim())
  }
  if (maxPrice !== '' && maxPrice !== null && maxPrice !== undefined) {
    const numeric = Number(maxPrice)
    if (!Number.isNaN(numeric) && numeric >= 0) {
      params.set('max_price', String(Math.floor(numeric)))
    }
  }
  if (watchlistOnly) {
    params.set('watchlist_only', 'true')
  }
  return request(`/api/releases?${params.toString()}`)
}

export function fetchTopEvents(limit = 10) {
  return request(`/api/charts/top-events?limit=${limit}`)
}

export function fetchPriceDistribution() {
  return request('/api/charts/price-distribution')
}

export function fetchWatchlist() {
  return request('/api/watchlist')
}

export function createWatchlistItem({ keyword, maxPrice }) {
  const payload = {
    keyword: keyword.trim(),
    max_price:
      maxPrice === '' || maxPrice === null || maxPrice === undefined
        ? null
        : Math.floor(Number(maxPrice)),
  }
  return request('/api/watchlist', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateWatchlistItem(id, isActive) {
  return request(`/api/watchlist/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active: Boolean(isActive) }),
  })
}

export function deleteWatchlistItem(id) {
  return request(`/api/watchlist/${id}`, {
    method: 'DELETE',
  })
}
