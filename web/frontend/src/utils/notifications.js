let sharedAudioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx()
  }
  return sharedAudioCtx
}

/**
 * 解鎖瀏覽器音效權限（需在使用者點擊事件中呼叫）
 */
export function unlockAudio() {
  try {
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
  } catch {
    // 忽略不支援 Web Audio API 的環境
  }
}

/**
 * 以 Web Audio API 合成優雅柔和的劇院雙音階鐘聲（E5 -> B5）
 */
export function playTheaterChime() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const playNotes = () => {
      const now = ctx.currentTime
      const notes = [
        { freq: 659.25, start: 0, duration: 0.55, peak: 0.13 }, // E5
        { freq: 987.77, start: 0.16, duration: 0.78, peak: 0.11 }, // B5
      ]

      notes.forEach(({ freq, start, duration, peak }) => {
        const osc = ctx.createOscillator()
        const overtone = ctx.createOscillator()
        const gain = ctx.createGain()
        const overtoneGain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + start)

        // 輕微高八度泛音，營造劇院鐘聲質感
        overtone.type = 'triangle'
        overtone.frequency.setValueAtTime(freq * 2, now + start)

        gain.gain.setValueAtTime(0.0001, now + start)
        gain.gain.exponentialRampToValueAtTime(peak, now + start + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration)

        overtoneGain.gain.setValueAtTime(0.0001, now + start)
        overtoneGain.gain.exponentialRampToValueAtTime(peak * 0.22, now + start + 0.02)
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration * 0.65)

        osc.connect(gain)
        overtone.connect(overtoneGain)
        overtoneGain.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + start)
        overtone.start(now + start)
        osc.stop(now + start + duration + 0.05)
        overtone.stop(now + start + duration + 0.05)
      })
    }

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(playNotes)
        .catch(() => {})
    } else {
      playNotes()
    }
  } catch {
    // 靜默失敗，不干擾主流程
  }
}

/**
 * 檢查目前環境的桌面通知能力
 * 回傳值：'granted' | 'denied' | 'default' | 'http_fallback'
 */
export function getDesktopNotificationStatus() {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) {
    return 'http_fallback'
  }
  return Notification.permission
}

/**
 * 在安全環境下向使用者請求原生桌面通知權限
 */
export async function requestDesktopNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) {
    return 'http_fallback'
  }
  if (Notification.permission === 'granted') {
    return 'granted'
  }
  if (Notification.permission === 'denied') {
    return 'denied'
  }
  try {
    const result = await Notification.requestPermission()
    return result
  } catch {
    return 'http_fallback'
  }
}

/**
 * 若已取得瀏覽器桌面推播授權，發送原生 Notification
 */
export function sendDesktopNotification(item, onFocus) {
  try {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !window.isSecureContext ||
      Notification.permission !== 'granted'
    ) {
      return false
    }

    const priceText =
      item.price === 0 ? '免費 / 索票' : `NT$ ${Number(item.price).toLocaleString('zh-TW')}`
    const prefix = item.isTest ? '【測試通知】' : '【追蹤釋票】'
    const title = `${prefix}${item.event_name}`
    const body = `${item.section_name}｜${priceText}｜釋出 +${item.released_count} 張`

    const notification = new Notification(title, {
      body,
      tag: item.isTest ? 'opentix-test-alert' : `opentix-release-${item.id}`,
    })

    notification.onclick = () => {
      window.focus()
      if (typeof onFocus === 'function') {
        onFocus()
      }
      notification.close()
    }

    return true
  } catch {
    return false
  }
}
