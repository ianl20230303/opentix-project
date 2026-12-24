import React, { useEffect, useState } from 'react'

const CURTAIN_SESSION_KEY = 'opentix_theater_curtain_opened'
const CURTAIN_DURATION_MS = 1480

function shouldPlayInitialCurtain() {
  try {
    return window.sessionStorage.getItem(CURTAIN_SESSION_KEY) !== '1'
  } catch {
    return false
  }
}

export default function TheaterCurtains({ replaySignal = 0 }) {
  const [isOpening, setIsOpening] = useState(shouldPlayInitialCurtain)
  const [animationKey, setAnimationKey] = useState(0)

  // 首次進站播放一次，並標記 sessionStorage（同分頁重整不重複播）
  useEffect(() => {
    if (!isOpening) return undefined
    try {
      window.sessionStorage.setItem(CURTAIN_SESSION_KEY, '1')
    } catch {
      // ignore storage errors
    }
    const timer = setTimeout(() => {
      setIsOpening(false)
    }, CURTAIN_DURATION_MS)
    return () => clearTimeout(timer)
  }, [isOpening, animationKey])

  // 支援 Header「重播開幕」按鈕手動重播揭幕動畫
  useEffect(() => {
    if (replaySignal === 0) return
    setAnimationKey((prev) => prev + 1)
    setIsOpening(true)
  }, [replaySignal])

  return (
    <>
      {/* 頂部固定：深酒紅絲絨弧形垂墜帷幕 + 香檳金細滾邊 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-9 sm:h-10"
      >
        <svg
          viewBox="0 0 1440 46"
          preserveAspectRatio="none"
          className="h-full w-full drop-shadow-[0_8px_16px_rgba(8,2,4,0.82)]"
        >
          <defs>
            <linearGradient id="valanceVelvet" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#340910" />
              <stop offset="52%" stopColor="#5C1620" />
              <stop offset="100%" stopColor="#3A0B12" />
            </linearGradient>
            <linearGradient id="valanceGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8E7344" />
              <stop offset="25%" stopColor="#D2B47C" />
              <stop offset="50%" stopColor="#EAD2A0" />
              <stop offset="75%" stopColor="#D2B47C" />
              <stop offset="100%" stopColor="#8E7344" />
            </linearGradient>
            <pattern id="valanceFolds" width="72" height="46" patternUnits="userSpaceOnUse">
              <rect width="72" height="46" fill="url(#valanceVelvet)" />
              <rect x="0" width="16" height="46" fill="rgba(18, 2, 5, 0.34)" />
              <rect x="26" width="12" height="46" fill="rgba(165, 58, 72, 0.14)" />
              <rect x="50" width="14" height="46" fill="rgba(18, 2, 5, 0.28)" />
            </pattern>
          </defs>
          {/* 六段古典弧形垂墜絲絨布幕 */}
          <path
            d="M0,0 L1440,0 L1440,26 Q1320,44 1200,26 Q1080,44 960,26 Q840,44 720,26 Q600,44 480,26 Q360,44 240,26 Q120,44 0,26 Z"
            fill="url(#valanceFolds)"
          />
          {/* 香檳金細滾邊 */}
          <path
            d="M0,26 Q120,44 240,26 Q360,44 480,26 Q600,44 720,26 Q840,44 960,26 Q1080,44 1200,26 Q1320,44 1440,26"
            fill="none"
            stroke="url(#valanceGoldTrim)"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {/* 左右固定側幕：桌機寬螢幕 (xl 以上) 框住核桃木主舞台，完全不阻擋點擊 */}
      <div
        aria-hidden="true"
        className="velvet-curtain-left pointer-events-none fixed bottom-0 left-0 top-0 z-20 hidden xl:block xl:w-12 2xl:w-20"
      />
      <div
        aria-hidden="true"
        className="velvet-curtain-right pointer-events-none fixed bottom-0 right-0 top-0 z-20 hidden xl:block xl:w-12 2xl:w-20"
      />

      {/* 首次進站／重播開幕：約 1.4 秒深酒紅絲絨大布幕緩緩向左右拉開 */}
      {isOpening && (
        <div
          key={animationKey}
          data-testid="opening-curtain-overlay"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
          <div className="velvet-opening-panel-left animate-curtain-left absolute bottom-0 left-0 top-0 w-1/2" />
          <div className="velvet-opening-panel-right animate-curtain-right absolute bottom-0 right-0 top-0 w-1/2" />
          <div className="animate-curtain-crest absolute inset-0 flex items-center justify-center">
            <div className="border border-[#D2B47C]/55 bg-[#26070C]/90 px-8 py-4 text-center shadow-2xl">
              <p className="font-display text-xs italic tracking-[0.32em] text-[#D2B47C]/90 uppercase">
                Grand Stage Opening
              </p>
              <p className="mt-1 font-serif text-xl tracking-[0.24em] text-[#F3ECE1]">
                OPENTIX 票況監控站
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
