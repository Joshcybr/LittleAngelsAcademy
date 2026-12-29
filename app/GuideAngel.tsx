'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

type Props = {
  /** Section element ids, in page order. The angel hops to the top of whichever is active. */
  sections: string[]
  /** Optional per-section greetings, keyed by section id. */
  messages?: Record<string, string>
  /** Horizontal stop per section, 0 = far left, 1 = far right. Repeats if shorter than sections. */
  path?: number[]
}

const DEFAULT_MESSAGES: Record<string, string> = {
  home: 'Welcome to Little Angels! Come on in.',
  about: 'This is where our story begins.',
  values: 'These four things guide everything we do.',
  teachers: 'Meet the people your little one will adore.',
  gallery: 'Peek at a day in our classrooms!',
  cta: 'Ready to say hello? We\u2019d love to meet you.',
}

const CLICK_LINES = [
  'Did you know? Story time is the most popular part of the day.',
  'Every child here learns at their own pace.',
  'Psst\u2026 the outdoor play area is my favourite spot.',
  'Our teachers know every child by name.',
  'Want a tour? Tap \u201CContact Us\u201D and we\u2019ll arrange one.',
]
const TICKLE_LINES = ['Hehe, that tickles!', 'Careful, you\u2019ll ruffle my wings!', 'Okay, okay, I\u2019m dizzy now!']

// Zig-zags across the page: right, left, right, centre, left, right
const DEFAULT_PATH = [0.9, 0.05, 0.92, 0.5, 0.06, 0.9]

type Burst = { id: number; items: { dx: number; dy: number; ch: string }[] }

export default function GuideAngel({ sections, messages = DEFAULT_MESSAGES, path = DEFAULT_PATH }: Props) {
  const [y, setY] = useState(80)
  const [fx, setFx] = useState(path[0] ?? 0.9)
  const [flying, setFlying] = useState(false)
  const [lean, setLean] = useState(0)
  const [anim, setAnim] = useState<'' | 'hop' | 'spin'>('')
  const [message, setMessage] = useState('')
  const [bubble, setBubble] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [scrolling, setScrolling] = useState(false)
  const [bursts, setBursts] = useState<Burst[]>([])

  const angelRef = useRef<HTMLDivElement>(null)
  const pupilsRef = useRef<SVGGElement>(null)
  const lastSection = useRef(-1)
  const lastY = useRef(80)
  const lastFx = useRef(path[0] ?? 0.9)
  const flyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const clicks = useRef(0)
  const clickReset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const say = (text: string, ms = 4000) => {
    setMessage(text)
    setBubble(true)
    clearTimeout(bubbleTimer.current)
    bubbleTimer.current = setTimeout(() => setBubble(false), ms)
  }

  // Follow sections as the page scrolls
  useEffect(() => {
    const onScroll = () => {
      setScrolling(true)
      clearTimeout(scrollTimer.current)
      scrollTimer.current = setTimeout(() => setScrolling(false), 180)

      let current = 0
      sections.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i
      })
      if (current === lastSection.current) return
      const first = lastSection.current === -1
      lastSection.current = current

      const el = document.getElementById(sections[current])
      if (!el) return
      const targetY = Math.max(80, Math.min(el.getBoundingClientRect().top + 24, window.innerHeight - 120))
      const nextFx = path[current % path.length] ?? 0.9
      const dx = nextFx - lastFx.current
      setLean(dx > 0.02 ? 14 : dx < -0.02 ? -14 : 0)
      lastY.current = targetY
      lastFx.current = nextFx
      setY(targetY)
      setFx(nextFx)
      if (!first) {
        setAnim('hop')
        setFlying(true)
        clearTimeout(flyTimer.current)
        flyTimer.current = setTimeout(() => { setFlying(false); setLean(0) }, 1100)
        setTimeout(() => setAnim(''), 700)
      }
      if (!first) say(messages[sections[current]] ?? '')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, path])

  // Eyes follow the cursor
  useEffect(() => {
    let raf = 0
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const box = angelRef.current?.getBoundingClientRect()
        const g = pupilsRef.current
        if (!box || !g) return
        const dx = e.clientX - (box.left + box.width / 2)
        const dy = e.clientY - (box.top + box.height * 0.32)
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 220)
        g.setAttribute('transform', `translate(${(dx / d) * 1.2 * k} ${(dy / d) * 0.9 * k})`)
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => () => {
    clearTimeout(bubbleTimer.current); clearTimeout(scrollTimer.current); clearTimeout(clickReset.current); clearTimeout(flyTimer.current)
  }, [])

  const onClick = () => {
    clicks.current += 1
    clearTimeout(clickReset.current)
    clickReset.current = setTimeout(() => { clicks.current = 0 }, 1800)

    setAnim('spin')
    setTimeout(() => setAnim(''), 750)

    const id = Date.now()
    const chars = ['\u2726', '\u2665', '\u2727', '\u2605']
    const items = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4
      const r = 46 + Math.random() * 30
      return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, ch: chars[i % chars.length] }
    })
    setBursts(b => [...b, { id, items }])
    setTimeout(() => setBursts(b => b.filter(x => x.id !== id)), 1000)

    if (clicks.current >= 4) {
      say(TICKLE_LINES[Math.floor(Math.random() * TICKLE_LINES.length)], 2600)
    } else {
      say(CLICK_LINES[Math.floor(Math.random() * CLICK_LINES.length)], 4200)
    }
  }

  const excited = hovered || scrolling || flying

  return (
    <div
      ref={angelRef}
      className={`angel ${fx < 0.5 ? 'left' : ''}`}
      style={{ top: y, left: `calc((100% - var(--w)) * ${fx})` }}
    >
      <div
        className={`bubble ${bubble && message ? 'show' : ''}`}
        role="status"
        aria-live="polite"
        onClick={() => setBubble(false)}
      >
        {message}
      </div>

      <div className="lean" style={{ transform: `rotate(${lean}deg)` }}>
        <button
          type="button"
          className="btn"
          aria-label="Little Angels guide. Activate for a tip."
          onClick={onClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          <svg
            viewBox="0 0 80 96"
            xmlns="http://www.w3.org/2000/svg"
            className={`art ${anim} ${excited ? 'excited' : ''}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="la-wing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#DCE8FA" />
              </linearGradient>
              <linearGradient id="la-robe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#EFE8D8" />
              </linearGradient>
              <linearGradient id="la-halo" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#F7D27A" />
                <stop offset="0.5" stopColor="#FFF0B8" />
                <stop offset="1" stopColor="#E8A838" />
              </linearGradient>
              <filter id="la-glow" x="-50%" y="-100%" width="200%" height="300%">
                <feGaussianBlur stdDeviation="1.8" />
              </filter>
            </defs>

            {/* Twinkles */}
            <path className="tw t1" fill="#F0C060" d="M8 12l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" />
            <path className="tw t2" fill="#F0C060" d="M71 20l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
            <path className="tw t3" fill="#FFFFFF" d="M70 66l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />

            {/* Wings (right is the mirrored left) */}
            <g className="wing wing-l"><WingShape /></g>
            <g transform="translate(80 0) scale(-1 1)"><g className="wing wing-r"><WingShape /></g></g>

            {/* Feet */}
            <ellipse cx="35" cy="87" rx="3.4" ry="1.9" fill="#FBD5B5" />
            <ellipse cx="45" cy="87" rx="3.4" ry="1.9" fill="#FBD5B5" />

            {/* Neck + robe */}
            <rect x="37" y="38" width="6" height="8" rx="2" fill="#F6C9A3" />
            <path d="M32 46 Q40 42.5 48 46 L54 83 Q40 89 26 83 Z" fill="url(#la-robe)" stroke="#E4DCCB" strokeWidth=".5" />
            <path d="M36 56 Q35 70 32.5 84" stroke="#E4DCCB" strokeWidth=".8" fill="none" strokeLinecap="round" />
            <path d="M44 56 Q45 70 47.5 84" stroke="#E4DCCB" strokeWidth=".8" fill="none" strokeLinecap="round" />
            <path d="M40 63 L40 87" stroke="#EBE4D3" strokeWidth=".8" fill="none" strokeLinecap="round" />
            <path d="M34 46.5 Q40 52.5 46 46.5" stroke="#E8A838" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            {/* Belt + bow */}
            <rect x="31" y="59" width="18" height="3.2" rx="1.6" fill="#E8A838" />
            <path d="M40 60.6 L35.5 57.6 L35.5 63.6 Z M40 60.6 L44.5 57.6 L44.5 63.6 Z" fill="#F0C060" />
            <circle cx="40" cy="60.6" r="1.6" fill="#C98A1E" />

            {/* Left arm */}
            <path d="M32.5 49 Q26 56 28 66" stroke="#FFFFFF" strokeWidth="5.2" fill="none" strokeLinecap="round" />
            <path d="M32.5 49 Q26 56 28 66" stroke="#E4DCCB" strokeWidth=".5" fill="none" strokeLinecap="round" transform="translate(-2.6 0)" opacity=".6" />
            <circle cx="28" cy="67.5" r="2.5" fill="#FBD5B5" />
            {/* Right arm (waves on hover) */}
            <g className="arm-r">
              <path d="M47.5 49 Q54 56 52 66" stroke="#FFFFFF" strokeWidth="5.2" fill="none" strokeLinecap="round" />
              <circle cx="52" cy="67.5" r="2.5" fill="#FBD5B5" />
            </g>

            {/* Hair back + side curls */}
            <circle cx="40" cy="27" r="12.4" fill="#D9962B" />
            <circle cx="29" cy="35" r="3.4" fill="#D9962B" />
            <circle cx="51" cy="35" r="3.4" fill="#D9962B" />
            {/* Face */}
            <circle cx="40" cy="29" r="10" fill="#FBD5B5" />
            {/* Fringe */}
            <path d="M29.6 27 Q31 16.4 40 16.2 Q49 16.4 50.4 27 Q46 21.5 41.5 22.8 Q37 20.4 33.5 24 Q31 24.8 29.6 27Z" fill="#F0B445" />
            <path d="M36 18.6 Q38 17.2 40 17.4" stroke="#FFE09A" strokeWidth=".9" fill="none" strokeLinecap="round" opacity=".8" />
            {/* Cheeks */}
            <circle cx="32.8" cy="34" r="2.1" fill="#F58F8F" opacity={excited ? 0.65 : 0.4} className="cheek" />
            <circle cx="47.2" cy="34" r="2.1" fill="#F58F8F" opacity={excited ? 0.65 : 0.4} className="cheek" />
            {/* Eyes */}
            <g className="eyes">
              <ellipse cx="35.5" cy="30" rx="2.3" ry="2.5" fill="#FFFFFF" />
              <ellipse cx="44.5" cy="30" rx="2.3" ry="2.5" fill="#FFFFFF" />
              <g ref={pupilsRef}>
                <circle cx="35.5" cy="30.2" r="1.55" fill="#0D1B3E" />
                <circle cx="44.5" cy="30.2" r="1.55" fill="#0D1B3E" />
                <circle cx="36" cy="29.5" r=".55" fill="#FFFFFF" />
                <circle cx="45" cy="29.5" r=".55" fill="#FFFFFF" />
              </g>
            </g>
            {/* Brows + mouth */}
            <path d="M33.2 26.6 Q35.5 25.6 37.8 26.6 M42.2 26.6 Q44.5 25.6 46.8 26.6" stroke="#B8761A" strokeWidth=".8" fill="none" strokeLinecap="round" />
            {excited ? (
              <path d="M36.6 34 Q40 40 43.4 34 Q40 35.4 36.6 34Z" fill="#C2504D" stroke="#C2504D" strokeWidth=".6" strokeLinejoin="round" />
            ) : (
              <path d="M37 34.5 Q40 37.4 43 34.5" stroke="#B5524F" strokeWidth="1" fill="none" strokeLinecap="round" />
            )}

            {/* Halo */}
            <g className="halo">
              <ellipse cx="40" cy="10.5" rx="12" ry="3.6" fill="none" stroke="#F0C060" strokeWidth="3.5" filter="url(#la-glow)" opacity=".8" />
              <ellipse cx="40" cy="10.5" rx="12" ry="3.6" fill="none" stroke="url(#la-halo)" strokeWidth="2.2" />
            </g>
          </svg>
        </button>

        {/* Click burst */}
        {bursts.map(b => (
          <div key={b.id} className="burst" aria-hidden="true">
            {b.items.map((p, i) => (
              <span
                key={i}
                className="p"
                style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${i * 12}ms` } as CSSProperties}
              >
                {p.ch}
              </span>
            ))}
          </div>
        ))}
      </div>

      <style jsx>{`
        .angel {
          --w: 104px;
          position: fixed; z-index: 300;
          width: var(--w); height: calc(var(--w) * 1.21);
          transition: top 0.8s cubic-bezier(0.34, 1.4, 0.64, 1), left 1.1s cubic-bezier(0.45, 0.05, 0.25, 1);
          pointer-events: none;
        }
        .lean { width: 100%; height: 100%; transition: transform 0.45s ease; position: relative; }
        .btn {
          all: unset; display: block; width: 100%; height: 100%;
          cursor: pointer; pointer-events: auto; border-radius: 16px;
          filter: drop-shadow(0 4px 14px rgba(232, 168, 56, 0.5));
          animation: idle 3.2s ease-in-out infinite;
          -webkit-tap-highlight-color: transparent;
        }
        .btn:focus-visible { outline: 2px solid #E8A838; outline-offset: 4px; }
        .art { width: 100%; height: 100%; display: block; overflow: visible; }
        .art.hop { animation: hop 0.6s ease-out; }
        .art.spin { animation: spin 0.7s cubic-bezier(0.4, 0, 0.2, 1); transform-origin: 50% 50%; }
        @keyframes idle {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          33% { transform: translateY(-7px) rotate(1.5deg); }
          66% { transform: translateY(-3px) rotate(-1deg); }
        }
        @keyframes hop {
          0% { transform: translateY(0) scale(1); }
          30% { transform: translateY(-16px) scale(1.1); }
          60% { transform: translateY(5px) scale(0.96); }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes spin {
          0% { transform: rotate(0) scale(1); }
          50% { transform: rotate(180deg) scale(1.18); }
          100% { transform: rotate(360deg) scale(1); }
        }

        /* Wings */
        .wing { animation: flap 2.6s ease-in-out infinite; transform-origin: 33px 50px; }
        .art.excited .wing { animation-duration: 0.38s; }
        @keyframes flap {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-9deg); }
        }

        /* Waving arm */
        .arm-r { transform-origin: 47.5px 49px; }
        .art.excited .arm-r { animation: wave 0.42s ease-in-out infinite alternate; }
        @keyframes wave {
          from { transform: rotate(-118deg); }
          to { transform: rotate(-150deg); }
        }

        /* Blink, halo, twinkle */
        .eyes { transform-origin: 40px 30px; animation: blink 4.6s infinite; }
        @keyframes blink {
          0%, 94%, 100% { transform: scaleY(1); }
          97% { transform: scaleY(0.08); }
        }
        .halo { animation: haloglow 2.8s ease-in-out infinite; transform-origin: 40px 10px; }
        @keyframes haloglow { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; } }
        .tw { animation: twinkle 2.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .t2 { animation-delay: 0.7s; }
        .t3 { animation-delay: 1.3s; }
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.6); }
          50% { opacity: 1; transform: scale(1.1); }
        }

        /* Speech bubble */
        .bubble {
          position: absolute; right: calc(var(--w) + 10px); top: 8px; width: max-content; max-width: 210px;
          background: #ffffff; color: #0D1B3E; font: 500 0.82rem/1.45 'Inter', sans-serif;
          padding: 0.65rem 0.9rem; border-radius: 14px 14px 4px 14px;
          box-shadow: 0 10px 30px rgba(13, 27, 62, 0.22);
          opacity: 0; transform: translateX(10px) scale(0.92); transform-origin: right center;
          transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.34, 1.5, 0.64, 1);
          pointer-events: none;
        }
        .angel.left .bubble {
          right: auto; left: calc(var(--w) + 10px);
          border-radius: 14px 14px 14px 4px; transform-origin: left center;
          transform: translateX(-10px) scale(0.92);
        }
        .bubble.show, .angel.left .bubble.show { opacity: 1; transform: none; pointer-events: auto; cursor: pointer; }

        /* Burst particles */
        .burst { position: absolute; left: 50%; top: 42%; pointer-events: none; }
        .p {
          position: absolute; font-size: 14px; color: #E8A838; line-height: 1;
          animation: burst 0.9s ease-out forwards; opacity: 0;
        }
        @keyframes burst {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(0.4); }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.15) rotate(40deg); }
        }

        @media (max-width: 1024px) {
          .angel { --w: 84px; }
          .bubble { max-width: 180px; }
        }
        @media (max-width: 560px) { .angel { display: none; } }
        @media (prefers-reduced-motion: reduce) {
          .btn, .wing, .halo, .eyes, .tw, .art.excited .arm-r, .art.hop, .art.spin { animation: none; }
          .angel, .lean, .bubble { transition: none; }
        }
      `}</style>
    </div>
  )
}

/** Layered feathered wing, drawn for the left side with the shoulder at (33, 50). */
function WingShape() {
  return (
    <>
      <path
        d="M33 50 C20 49 5 40 4 24 C4 18 9 16 12 20 C13 14 19 13 21 18 C23 13 29 15 29 21 C31 28 33 38 33 50Z"
        fill="url(#la-wing)" stroke="#D6E0F2" strokeWidth=".5" opacity=".92"
      />
      <path
        d="M33 52 C22 52 11 46 9 35 C9 31 13 30 15 33 C16 29 21 29 22 33 C25 33 29 40 33 52Z"
        fill="#FFFFFF" stroke="#DCE5F4" strokeWidth=".4" opacity=".95"
      />
      <path
        d="M33 53 C26 54 18 50 16 43 C17 41 20 41 21 43 C24 43 30 46 33 53Z"
        fill="#FFFFFF" stroke="#E4EBF7" strokeWidth=".4"
      />
      <path d="M32 48 C24 42 15 32 12 22 M31 52 C23 47 16 40 14 35" stroke="#C9D6EE" strokeWidth=".5" fill="none" strokeLinecap="round" opacity=".8" />
    </>
  )
}