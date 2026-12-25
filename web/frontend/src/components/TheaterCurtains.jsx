import React, { useEffect, useState } from 'react'

const CURTAIN_SESSION_KEY = 'opentix_theater_curtain_opened'
const CURTAIN_DURATION_MS = 1620

function shouldPlayInitialCurtain() {
  try {
    return window.sessionStorage.getItem(CURTAIN_SESSION_KEY) !== '1'
  } catch {
    return false
  }
}

/**
 * 單側優雅束腰垂墜絲絨大幕（左側為基準，右側直接水平鏡射）
 * 頂部寬幅承接上帷幕 -> 中上段金色束繩收腰與垂墜流蘇 -> 下方重磅絲絨層疊垂落
 */
function SideTieBackCurtain({ side }) {
  const isRight = side === 'right'
  const idPrefix = isRight ? 'curtainRight' : 'curtainLeft'

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-0 top-0 z-20 hidden xl:block xl:w-28 2xl:w-36 ${
        isRight ? 'right-0' : 'left-0'
      }`}
    >
      <svg
        viewBox="0 0 180 900"
        preserveAspectRatio="none"
        className={`h-full w-full overflow-visible ${isRight ? '-scale-x-100' : ''}`}
      >
        <defs>
          <clipPath id={`${idPrefix}Clip`}>
            <path d="M0,0 L176,0 C142,88 104,195 72,344 C69,356 69,366 74,378 C100,478 112,670 116,900 L0,900 Z" />
          </clipPath>

          {/* 基礎深酒紅至暗櫻桃紅絲絨縱向漸層 */}
          <linearGradient id={`${idPrefix}Base`} x1="0%" y1="0%" x2="100%" y2="25%">
            <stop offset="0%" stopColor="#1E0307" />
            <stop offset="38%" stopColor="#58111C" />
            <stop offset="72%" stopColor="#7A1A28" />
            <stop offset="100%" stopColor="#3B0911" />
          </linearGradient>

          {/* 舞台上方暖光斜照至底部沉降陰影 */}
          <linearGradient id={`${idPrefix}StageLight`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(16, 2, 4, 0.42)" />
            <stop offset="18%" stopColor="rgba(228, 178, 114, 0.16)" />
            <stop offset="44%" stopColor="rgba(196, 62, 78, 0.08)" />
            <stop offset="78%" stopColor="rgba(14, 2, 4, 0.24)" />
            <stop offset="100%" stopColor="rgba(10, 2, 4, 0.62)" />
          </linearGradient>

          {/* 香檳金滾邊與束繩漸層 */}
          <linearGradient id={`${idPrefix}Gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8E6C36" />
            <stop offset="35%" stopColor="#D6B474" />
            <stop offset="65%" stopColor="#F4E0B0" />
            <stop offset="100%" stopColor="#9A763C" />
          </linearGradient>

          {/* 柔化絲絨褶皺光影濾鏡 */}
          <filter id={`${idPrefix}SoftFold`} x="-15%" y="-5%" width="130%" height="110%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>

          {/* 投影至核桃木舞台的深景深陰影 */}
          <filter id={`${idPrefix}CastShadow`} x="-10%" y="0%" width="145%" height="100%">
            <feDropShadow dx="10" dy="6" stdDeviation="10" floodColor="#070102" floodOpacity="0.82" />
          </filter>
        </defs>

        {/* 主布幕輪廓（附舞台投影） */}
        <path
          d="M0,0 L176,0 C142,88 104,195 72,344 C69,356 69,366 74,378 C100,478 112,670 116,900 L0,900 Z"
          fill={`url(#${idPrefix}Base)`}
          filter={`url(#${idPrefix}CastShadow)`}
        />

        {/* 布幕內部立體流線折景：由頂部匯聚至束腰點，再順重力垂落展開 */}
        <g clipPath={`url(#${idPrefix}Clip)`}>
          {/* 暗部深折谷 */}
          <g filter={`url(#${idPrefix}SoftFold)`} fill="none">
            <path
              d="M22,0 C18,125 18,245 14,358 C18,520 18,710 16,900"
              stroke="#140204"
              strokeWidth="16"
              opacity="0.82"
            />
            <path
              d="M66,0 C55,128 44,248 34,358 C44,515 48,708 46,900"
              stroke="#190206"
              strokeWidth="15"
              opacity="0.78"
            />
            <path
              d="M114,0 C92,126 70,245 50,358 C68,512 76,705 78,900"
              stroke="#1C0307"
              strokeWidth="14"
              opacity="0.74"
            />
            <path
              d="M156,0 C126,118 92,235 64,358 C88,505 100,700 104,900"
              stroke="#240409"
              strokeWidth="11"
              opacity="0.65"
            />

            {/* 亮部絲絨高光折脊（暗櫻桃紅與暖側光） */}
            <path
              d="M42,0 C36,125 30,248 24,358 C30,520 32,710 30,900"
              stroke="#8B2030"
              strokeWidth="11"
              opacity="0.68"
            />
            <path
              d="M90,0 C74,126 56,245 42,358 C56,515 62,708 62,900"
              stroke="#982536"
              strokeWidth="11"
              opacity="0.74"
            />
            <path
              d="M138,0 C110,122 82,240 58,358 C78,508 90,702 93,900"
              stroke="#A32B3D"
              strokeWidth="9"
              opacity="0.72"
            />
            <path
              d="M168,0 C136,105 98,225 69,356 C94,490 107,685 112,900"
              stroke="#C87E62"
              strokeWidth="4.5"
              opacity="0.34"
            />
          </g>

          {/* 束腰處收攏陰影 */}
          <ellipse cx="44" cy="360" rx="46" ry="26" fill="rgba(14, 2, 4, 0.42)" filter={`url(#${idPrefix}SoftFold)`} />

          {/* 舞台光影縱向過渡 */}
          <rect x="0" y="0" width="180" height="900" fill={`url(#${idPrefix}StageLight)`} />
        </g>

        {/* 內緣香檳金滾邊線（沿優雅 S 型拉幕邊緣） */}
        <path
          d="M175,0 C141,88 103,195 71,344 C68,356 68,366 73,378 C99,478 111,670 115,900"
          fill="none"
          stroke={`url(#${idPrefix}Gold)`}
          strokeWidth="2.1"
          opacity="0.88"
        />
        <path
          d="M171,0 C137,88 99,195 67,344 C64,356 64,366 69,378 C95,478 107,670 111,900"
          fill="none"
          stroke="rgba(20, 3, 6, 0.55)"
          strokeWidth="1.2"
        />

        {/* 金色編織束腰繩結 + 自然垂墜流蘇（對應影片中兩側經典金色拉幕流蘇） */}
        <g>
          {/* 束繩陰影 */}
          <path
            d="M0,342 Q38,352 75,363"
            fill="none"
            stroke="rgba(10, 2, 4, 0.72)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* 金色雙股編織束繩 */}
          <path
            d="M0,339 Q38,349 74,360"
            fill="none"
            stroke={`url(#${idPrefix}Gold)`}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M0,339 Q38,349 74,360"
            fill="none"
            stroke="rgba(110, 78, 30, 0.7)"
            strokeWidth="4.4"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <path
            d="M0,344 Q38,354 73,364"
            fill="none"
            stroke="#B6904E"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* 流蘇繩結與金球頭 */}
          <circle cx="71" cy="363" r="5.5" fill={`url(#${idPrefix}Gold)`} stroke="#5B4119" strokeWidth="1" />
          <ellipse cx="70" cy="375" rx="6.2" ry="7.8" fill={`url(#${idPrefix}Gold)`} stroke="#6A4D1E" strokeWidth="0.9" />
          <rect x="63.5" y="381" width="13" height="3.2" rx="1.2" fill="#F2DC9E" stroke="#6A4D1E" strokeWidth="0.6" />

          {/* 流蘇多股金色絲穗 */}
          <path
            d="M64,384 L58,434 Q70,441 82,434 L76,384 Z"
            fill={`url(#${idPrefix}Gold)`}
            opacity="0.95"
          />
          <g stroke="#6E4F1F" strokeWidth="0.85" opacity="0.68">
            <line x1="66" y1="385" x2="62" y2="435" />
            <line x1="68.5" y1="385" x2="66.5" y2="437" />
            <line x1="71" y1="385" x2="71" y2="438" />
            <line x1="73.5" y1="385" x2="75.5" y2="437" />
            <line x1="75.5" y1="385" x2="79.5" y2="435" />
          </g>
        </g>
      </svg>
    </div>
  )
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
      {/* 舞台頂端暖金聚光燈景深層（柔和向下擴散，不影響點擊與文字可讀性） */}
      <div
        aria-hidden="true"
        className="stage-spotlight-layer pointer-events-none fixed inset-0 z-0"
      />

      {/* 左右立體束腰拉幕（桌機 xl 以上，含金色編織束繩與垂墜流蘇） */}
      <SideTieBackCurtain side="left" />
      <SideTieBackCurtain side="right" />

      {/* 頂部固定：三大段豪華弧形垂墜深酒紅→暗櫻桃紅絲絨帷幕 + 同心折景 + 金色滾邊與流蘇 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-12 overflow-x-clip sm:h-20 xl:h-24"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <defs>
            {/* 背層深酒紅陰影帷幕 */}
            <linearGradient id="grandValanceBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#170205" />
              <stop offset="55%" stopColor="#380810" />
              <stop offset="100%" stopColor="#200307" />
            </linearGradient>

            {/* 主垂幕深酒紅 → 暗櫻桃紅立體漸層 */}
            <linearGradient id="grandValanceFront" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#240409" />
              <stop offset="32%" stopColor="#5D121E" />
              <stop offset="68%" stopColor="#821C2C" />
              <stop offset="100%" stopColor="#3A0912" />
            </linearGradient>

            {/* 中央舞台頂光反射至主帷幕 */}
            <radialGradient id="valanceCenterSheen" cx="50%" cy="28%" r="46%">
              <stop offset="0%" stopColor="rgba(232, 180, 120, 0.22)" />
              <stop offset="55%" stopColor="rgba(176, 52, 70, 0.1)" />
              <stop offset="100%" stopColor="rgba(16, 2, 4, 0.35)" />
            </radialGradient>

            {/* 香檳金滾邊金屬漸層 */}
            <linearGradient id="grandValanceGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8E6C36" />
              <stop offset="18%" stopColor="#D6B474" />
              <stop offset="50%" stopColor="#F6E4BA" />
              <stop offset="82%" stopColor="#D6B474" />
              <stop offset="100%" stopColor="#8E6C36" />
            </linearGradient>

            {/* 柔化弧形折景陰影 */}
            <filter id="valanceFoldBlur" x="-5%" y="-10%" width="110%" height="125%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>

            {/* 帷幕整體向下投影 */}
            <filter id="valanceDropShadow" x="-5%" y="0%" width="110%" height="145%">
              <feDropShadow dx="0" dy="9" stdDeviation="8" floodColor="#070102" floodOpacity="0.88" />
            </filter>

            {/* 裁切至三大段弧形垂幕內 */}
            <clipPath id="threeSwagsClip">
              <path d="M0,0 L1440,0 L1440,56 Q1210,114 975,46 Q720,104 465,46 Q230,114 0,56 Z" />
            </clipPath>
          </defs>

          {/* 第一層：背層寬幅深陰影帷幕 */}
          <path
            d="M0,0 L1440,0 L1440,68 Q1280,92 1120,66 Q975,92 840,64 Q720,88 600,64 Q465,92 320,66 Q160,92 0,68 Z"
            fill="url(#grandValanceBack)"
            opacity="0.96"
          />

          {/* 第二層：主三段寬幅豪華垂墜絲絨帷幕（左、中、右三道大圓弧） */}
          <path
            d="M0,0 L1440,0 L1440,56 Q1210,114 975,46 Q720,104 465,46 Q230,114 0,56 Z"
            fill="url(#grandValanceFront)"
            filter="url(#valanceDropShadow)"
          />

          {/* 內部同心圓弧絲絨立體折景（左、中、右三道大垂幕各有深谷與亮脊） */}
          <g clipPath="url(#threeSwagsClip)">
            <g filter="url(#valanceFoldBlur)" fill="none">
              {/* 左大垂幕同心折景 (0 ~ 465) */}
              <path d="M-20,4 Q230,66 475,2" stroke="#180205" strokeWidth="11" opacity="0.72" />
              <path d="M-15,18 Q230,82 472,16" stroke="#9A2436" strokeWidth="9" opacity="0.65" />
              <path d="M-10,34 Q230,96 470,30" stroke="#1C0307" strokeWidth="10" opacity="0.72" />
              <path d="M-5,47 Q230,106 468,40" stroke="#A62B3D" strokeWidth="7" opacity="0.62" />

              {/* 中央主大垂幕同心折景 (465 ~ 975) */}
              <path d="M455,2 Q720,58 985,2" stroke="#180205" strokeWidth="11" opacity="0.7" />
              <path d="M458,15 Q720,74 982,15" stroke="#9F2739" strokeWidth="9" opacity="0.68" />
              <path d="M460,29 Q720,88 980,29" stroke="#1C0307" strokeWidth="10" opacity="0.72" />
              <path d="M462,40 Q720,98 978,40" stroke="#AF3043" strokeWidth="7" opacity="0.66" />

              {/* 右大垂幕同心折景 (975 ~ 1440) */}
              <path d="M965,2 Q1210,66 1460,4" stroke="#180205" strokeWidth="11" opacity="0.72" />
              <path d="M968,16 Q1210,82 1455,18" stroke="#9A2436" strokeWidth="9" opacity="0.65" />
              <path d="M970,30 Q1210,96 1450,34" stroke="#1C0307" strokeWidth="10" opacity="0.72" />
              <path d="M972,40 Q1210,106 1445,47" stroke="#A62B3D" strokeWidth="7" opacity="0.62" />
            </g>

            {/* 中央聚光微亮與兩端深景深壓暗 */}
            <rect x="0" y="0" width="1440" height="120" fill="url(#valanceCenterSheen)" />
          </g>

          {/* 下緣微弱金色流蘇虛線飾邊 */}
          <path
            d="M0,60 Q230,118 465,50 Q720,108 975,50 Q1210,118 1440,60"
            fill="none"
            stroke="rgba(218, 184, 120, 0.56)"
            strokeWidth="4.2"
            strokeDasharray="1.8 3.6"
          />

          {/* 下緣香檳金雙線滾邊 */}
          <path
            d="M0,56 Q230,114 465,46 Q720,104 975,46 Q1210,114 1440,56"
            fill="none"
            stroke="url(#grandValanceGold)"
            strokeWidth="2.4"
          />
          <path
            d="M0,53 Q230,110 465,43 Q720,100 975,43 Q1210,110 1440,53"
            fill="none"
            stroke="rgba(24, 4, 8, 0.65)"
            strokeWidth="1"
          />

          {/* 兩處主垂幕交會處：古典金結與垂墜流蘇墜飾 */}
          {[465, 975].map((vx) => (
            <g key={vx}>
              <circle cx={vx} cy={46} r={5.2} fill="url(#grandValanceGold)" stroke="#4C3412" strokeWidth="1" />
              <path
                d={`M${vx - 3.5},51 L${vx - 6.5},74 Q${vx},78 ${vx + 6.5},74 L${vx + 3.5},51 Z`}
                fill="url(#grandValanceGold)"
                opacity="0.92"
              />
              <line x1={vx} y1={52} x2={vx} y2={76} stroke="#6A4D1E" strokeWidth="0.9" opacity="0.7" />
            </g>
          ))}
        </svg>
      </div>

      {/* 首次進站／重播開幕：帶絲絨收攏阻尼感的左右拉開大布幕 */}
      {isOpening && (
        <div
          key={animationKey}
          data-testid="opening-curtain-overlay"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
          <div className="velvet-opening-panel-left animate-curtain-left absolute bottom-0 left-0 top-0 w-1/2" />
          <div className="velvet-opening-panel-right animate-curtain-right absolute bottom-0 right-0 top-0 w-1/2" />
          <div className="animate-curtain-crest absolute inset-0 flex items-center justify-center px-4">
            <div className="max-w-full border border-[#D2B47C]/60 bg-[#26060C]/92 px-5 py-3.5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.85)] sm:px-8 sm:py-4">
              <p className="font-display text-[11px] italic tracking-[0.22em] text-[#D2B47C]/90 uppercase sm:text-xs sm:tracking-[0.32em]">
                Grand Stage Opening
              </p>
              <p className="mt-1 font-serif text-lg tracking-[0.16em] text-[#F3ECE1] sm:text-xl sm:tracking-[0.24em]">
                OPENTIX 票況監控站
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
