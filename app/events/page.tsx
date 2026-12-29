'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'

type Category = 'event' | 'meeting' | 'closed' | 'holiday'
type EventRow = {
  id: string
  title: string
  start_date: string
  end_date: string | null
  start_time: string | null
  end_time: string | null
  category: Category
  location: string | null
  description: string | null
}

const CATS: Record<Category, { label: string; color: string; tint: string }> = {
  event: { label: 'School event', color: '#1f9bc4', tint: '#e2f4fb' },
  meeting: { label: 'Parents’ meeting', color: '#6d55c4', tint: '#ece8fa' },
  closed: { label: 'School closed', color: '#d4455c', tint: '#fde8ec' },
  holiday: { label: 'Public holiday', color: '#b8860b', tint: '#fbf1d4' },
}
const cat = (e: EventRow) => CATS[e.category] || CATS.event
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Dates are handled as plain YYYY-MM-DD strings so time zones can never shift an event to the wrong day.
const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`
const parse = (s: string) => new Date(s + 'T00:00:00')
const todayIso = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }
const covers = (e: EventRow, d: string) => e.start_date <= d && d <= (e.end_date || e.start_date)
const longDate = (s: string) => parse(s).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })
const shortDate = (s: string) => parse(s).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })
const dateRange = (e: EventRow) =>
  e.end_date && e.end_date !== e.start_date ? `${shortDate(e.start_date)} – ${shortDate(e.end_date)}` : shortDate(e.start_date)
const timeText = (e: EventRow) =>
  e.start_time ? `${e.start_time.slice(0, 5)}${e.end_time ? ' – ' + e.end_time.slice(0, 5) : ''}` : 'All day'

// ─── Site header (same look as the Home, About and Gallery pages) ───
const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/events', label: 'Events' },
]

function SiteHeader({ current }: { current: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <style>{headerCss}</style>
      <header className={`la-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="la-inner">
          <Link href="/" className="la-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="la-logo" src="/little-angels-logo.jpg" alt="" />
            <span className="la-name">Little Angels <em>Academy</em></span>
          </Link>
          <nav className="la-links" aria-label="Main">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={n.href}
                className={`la-link ${n.href === current ? 'active' : ''}`}
                aria-current={n.href === current ? 'page' : undefined}
              >
                {n.label}
              </Link>
            ))}
            <Link href="/contact" className="la-btn">Contact Us</Link>
          </nav>
          <button className={`la-burger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
        </div>
      </header>

      <div className={`la-scrim ${menuOpen ? 'visible' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`la-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="la-drawer-head">
          <span className="la-name">Little Angels</span>
          <button className="la-drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button>
        </div>
        {NAV.map(n => (
          <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="la-drawer-link">{n.label}</Link>
        ))}
        <Link href="/contact" onClick={() => setMenuOpen(false)} className="la-btn la-drawer-cta">Contact Us</Link>
      </aside>
    </>
  )
}

const headerCss = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Nunito+Sans:wght@600;700&display=swap');
.la-nav, .la-nav *, .la-drawer, .la-drawer * { box-sizing:border-box; }
.la-nav { position:fixed; top:0; left:0; right:0; z-index:100; background:rgba(255,255,255,.94); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); transition:box-shadow .3s ease; padding-top:env(safe-area-inset-top,0px); font-family:'Nunito Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.la-nav.scrolled { box-shadow:0 6px 24px rgba(27,42,74,.12); }
.la-inner { max-width:1140px; margin:0 auto; padding:0 1.5rem; display:flex; align-items:center; justify-content:space-between; height:72px; }
.la-brand { display:flex; align-items:center; gap:.7rem; text-decoration:none; min-width:0; }
.la-logo { flex:none; display:block; height:54px; width:auto; border-radius:12px; }
.la-name { font-family:'Fraunces', Georgia, serif; font-weight:700; font-size:1.1rem; color:#1B2A4A; white-space:nowrap; }
.la-name em { font-style:normal; color:#F29E0B; }
.la-links { display:flex; align-items:center; gap:2rem; }
.la-link { color:#1B2A4A; font-weight:700; font-size:.95rem; text-decoration:none; position:relative; padding:.25rem 0; }
.la-link::after { content:''; position:absolute; left:0; bottom:-2px; height:3px; width:0; background:#FFB938; border-radius:3px; transition:width .25s ease; }
.la-link:hover::after, .la-link.active::after { width:100%; }
.la-btn { display:inline-flex; align-items:center; justify-content:center; min-height:42px; padding:.55rem 1.2rem; border-radius:999px; background:#FFB938; color:#1B2A4A; font-weight:700; font-size:.88rem; text-decoration:none; border:2px solid transparent; box-shadow:0 6px 0 #F29E0B; transition:transform .2s ease, box-shadow .2s ease; }
.la-btn:hover { transform:translateY(-3px); box-shadow:0 9px 0 #F29E0B; }
.la-link:focus-visible, .la-btn:focus-visible, .la-burger:focus-visible, .la-brand:focus-visible, .la-drawer a:focus-visible, .la-drawer button:focus-visible { outline:3px solid #F29E0B; outline-offset:3px; }
.la-burger { display:none; flex:none; flex-direction:column; justify-content:center; gap:5px; width:46px; height:46px; padding:0 12px; background:#FFF8EE; border:2px solid #1B2A4A; border-radius:14px; cursor:pointer; }
.la-burger span { display:block; height:2px; background:#1B2A4A; border-radius:2px; transition:all .3s ease; }
.la-burger.open span:nth-child(1) { transform:translateY(7px) rotate(45deg); }
.la-burger.open span:nth-child(2) { opacity:0; }
.la-burger.open span:nth-child(3) { transform:translateY(-7px) rotate(-45deg); }
.la-scrim { position:fixed; inset:0; background:rgba(27,42,74,.5); z-index:150; opacity:0; pointer-events:none; transition:opacity .3s; }
.la-scrim.visible { opacity:1; pointer-events:all; }
.la-drawer { position:fixed; top:0; right:0; width:min(86vw, 340px); height:100vh; height:100dvh; z-index:200; background:#fff; padding:calc(1.25rem + env(safe-area-inset-top,0px)) 1.5rem calc(1.5rem + env(safe-area-inset-bottom,0px)); display:flex; flex-direction:column; gap:.25rem; transform:translateX(110%); visibility:hidden; transition:transform .35s cubic-bezier(.4,0,.2,1), visibility .35s; box-shadow:-10px 0 40px rgba(27,42,74,.25); overflow-y:auto; }
.la-drawer.open { transform:none; visibility:visible; }
.la-drawer-head { display:flex; align-items:center; justify-content:space-between; padding-bottom:1.25rem; margin-bottom:.5rem; border-bottom:2px solid #FFF8EE; }
.la-drawer-close { width:44px; height:44px; border-radius:12px; border:2px solid #1B2A4A; background:transparent; color:#1B2A4A; font-size:1.5rem; line-height:1; cursor:pointer; }
.la-drawer-link { font-family:'Fraunces', Georgia, serif; font-size:1.35rem; font-weight:700; color:#1B2A4A; text-decoration:none; padding:1rem .25rem; border-bottom:1px solid #F0E8DA; }
.la-drawer-cta { margin-top:1.5rem; }
@media (max-width:1024px) { .la-links { display:none; } .la-burger { display:flex; } }
@media (max-width:820px) { .la-inner { height:66px; } }
@media (max-width:560px) { .la-inner { height:62px; padding:0 1.1rem; } .la-logo { height:46px; } .la-name { font-size:1rem; } }
`

export default function EventsPage() {
  const now = new Date()
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [selected, setSelected] = useState<string | null>(null)
  const [events, setEvents] = useState<EventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const today = todayIso()

  useEffect(() => {
    ;(async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('start_date')
        .order('start_time', { nullsFirst: true })
      if (error) setFailed(true)
      else setEvents((data || []) as EventRow[])
      setLoading(false)
    })()
  }, [])

  const cells = useMemo(() => {
    const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7 // weeks start on Monday
    const days = new Date(view.y, view.m + 1, 0).getDate()
    const total = Math.ceil((lead + days) / 7) * 7
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(view.y, view.m, 1 - lead + i)
      return { iso: iso(d.getFullYear(), d.getMonth(), d.getDate()), day: d.getDate(), inMonth: d.getMonth() === view.m }
    })
  }, [view])

  const monthStart = iso(view.y, view.m, 1)
  const monthEnd = iso(view.y, view.m, new Date(view.y, view.m + 1, 0).getDate())
  const monthEvents = events.filter(e => e.start_date <= monthEnd && (e.end_date || e.start_date) >= monthStart)
  const panelEvents = selected ? events.filter(e => covers(e, selected)) : monthEvents
  const monthName = new Date(view.y, view.m, 1).toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })

  function go(delta: number) {
    const d = new Date(view.y, view.m + delta, 1)
    setView({ y: d.getFullYear(), m: d.getMonth() })
    setSelected(null)
  }
  function goToday() {
    setView({ y: now.getFullYear(), m: now.getMonth() })
    setSelected(today)
  }
  function pick(c: { iso: string; inMonth: boolean }) {
    if (!c.inMonth) { const d = parse(c.iso); setView({ y: d.getFullYear(), m: d.getMonth() }) }
    setSelected(c.iso === selected ? null : c.iso)
  }

  return (
    <>
    <SiteHeader current="/events" />
    <main className="ev">
      <style>{css}</style>

      <header className="ev-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/little-angels-logo.jpg" alt="Little Angels Academy" />
        <div>
          <h1>Events and term dates</h1>
          <p>Everything coming up at Little Angels Academy.</p>
        </div>
      </header>

      {failed && <div className="ev-error" role="alert">We couldn’t load the events right now. Please refresh the page or try again later.</div>}

      <div className="ev-layout">
        <section className="cal" aria-label="Calendar">
          <div className="cal-bar">
            <button className="cal-nav" onClick={() => go(-1)} aria-label="Previous month">‹</button>
            <h2 aria-live="polite">{monthName}</h2>
            <button className="cal-nav" onClick={() => go(1)} aria-label="Next month">›</button>
            <button className="cal-today" onClick={goToday}>Today</button>
          </div>

          <div className="cal-week" aria-hidden="true">{WEEKDAYS.map(d => <span key={d}>{d}</span>)}</div>

          <div className="cal-grid">
            {cells.map(c => {
              const evs = events.filter(e => covers(e, c.iso))
              return (
                <button
                  key={c.iso}
                  className={`cell${c.inMonth ? '' : ' out'}${c.iso === today ? ' today' : ''}${c.iso === selected ? ' sel' : ''}`}
                  onClick={() => pick(c)}
                  aria-pressed={c.iso === selected}
                  aria-label={`${longDate(c.iso)}${evs.length ? `, ${evs.length} event${evs.length > 1 ? 's' : ''}` : ''}`}
                >
                  <span className="num">{c.day}</span>
                  <span className="chips">
                    {evs.slice(0, 2).map(e => (
                      <span key={e.id} className="chip" style={{ borderColor: cat(e).color, background: cat(e).tint }}>{e.title}</span>
                    ))}
                    {evs.length > 2 && <span className="more">+{evs.length - 2} more</span>}
                  </span>
                  <span className="dots">
                    {evs.slice(0, 4).map(e => <i key={e.id} style={{ background: cat(e).color }} />)}
                  </span>
                </button>
              )
            })}
          </div>

          <ul className="cal-legend">
            {Object.entries(CATS).map(([k, v]) => (
              <li key={k}><i style={{ background: v.color }} />{v.label}</li>
            ))}
          </ul>
        </section>

        <aside className="panel" aria-live="polite">
          <div className="panel-head">
            <h2>{selected ? longDate(selected) : `${new Date(view.y, view.m, 1).toLocaleDateString('en-ZA', { month: 'long' })} events`}</h2>
            {selected && <button className="link" onClick={() => setSelected(null)}>Show whole month</button>}
          </div>

          {loading && <p className="muted">Loading events…</p>}
          {!loading && panelEvents.length === 0 && (
            <p className="muted">{selected ? 'Nothing planned for this day.' : 'No events planned for this month yet.'}</p>
          )}

          <ul className="list">
            {panelEvents.map(e => (
              <li key={e.id} className="card" style={{ borderLeftColor: cat(e).color }}>
                <div className="card-top">
                  <span className="badge" style={{ background: cat(e).tint }}>{cat(e).label}</span>
                  <span className="when">{dateRange(e)} · {timeText(e)}</span>
                </div>
                <h3>{e.title}</h3>
                {e.location && <p className="where">{e.location}</p>}
                {e.description && <p className="desc">{e.description}</p>}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <footer className="ev-foot">
        <Link href="/admin/login">Admin login</Link>
      </footer>
    </main>
    </>
  )
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Nunito:wght@400;600;700&display=swap');

.ev { --blue:#1f9bc4; --blue-dk:#0f6f92; --gold:#c9a227; --ink:#1c2b36; --mute:#5d6b76; --line:#dfe7ec;
  min-height:100vh; padding:28px 20px 56px; background:#f2f8fb; color:var(--ink);
  font-family:'Nunito', system-ui, -apple-system, 'Segoe UI', sans-serif; box-sizing:border-box; }
.ev *, .ev *::before, .ev *::after { box-sizing:border-box; }
.ev h1, .ev h2, .ev h3 { font-family:'Baloo 2', 'Trebuchet MS', system-ui, sans-serif; margin:0; line-height:1.15; }
.ev button { font:inherit; color:inherit; cursor:pointer; }
.ev button:focus-visible { outline:3px solid var(--gold); outline-offset:2px; }

.ev-head { max-width:1180px; margin:0 auto 22px; display:flex; align-items:center; gap:18px; }
.ev-head img { width:84px; height:auto; flex:none; border-radius:12px; background:#fff; }
.ev-head h1 { font-size:clamp(1.6rem, 4vw, 2.3rem); color:var(--blue-dk); }
.ev-head p { margin:4px 0 0; color:var(--mute); }
.ev-foot { max-width:1180px; margin:36px auto 0; text-align:center; font-size:.85rem; }
.ev-foot a { color:var(--mute); text-decoration:underline; padding:8px; display:inline-block; }
.ev-error { max-width:1180px; margin:0 auto 16px; padding:12px 16px; border-radius:10px; background:#fde8ec; color:#8a2236; }

.ev-layout { max-width:1180px; margin:0 auto; display:grid; grid-template-columns:minmax(0,1fr) 360px; gap:24px; align-items:start; }
@media (max-width: 980px) { .ev-layout { grid-template-columns:1fr; } }

/* calendar */
.cal { background:#fff; border-radius:20px; padding:20px; box-shadow:0 10px 30px rgba(31,100,130,.10); }
.cal-bar { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
.cal-bar h2 { flex:1; font-size:clamp(1.4rem, 3.5vw, 1.9rem); text-align:center; text-transform:capitalize; }
.cal-nav { width:42px; height:42px; border-radius:50%; border:1px solid var(--line); background:#fff; font-size:1.5rem; line-height:1; }
.cal-nav:hover, .cal-today:hover { background:#eaf6fb; }
.cal-today { padding:9px 16px; border-radius:999px; border:1px solid var(--blue); background:#fff; color:var(--blue-dk); font-weight:700; }
.cal-week { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; margin-bottom:6px; text-align:center; font-weight:700; font-size:.82rem; color:var(--mute); }
.cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; }

.cell { min-height:104px; padding:8px 7px; border-radius:12px; border:2px solid transparent; background:#f6fafc; text-align:left;
  display:flex; flex-direction:column; gap:5px; min-width:0; overflow:hidden; }
.cell:hover { background:#e9f5fa; }
.cell.out { background:transparent; color:#9aa7b0; }
.cell.sel { border-color:var(--gold); background:#fffaf0; }
.num { width:28px; height:28px; display:grid; place-items:center; border-radius:50%; font-weight:700; font-size:.92rem; }
.cell.today .num { background:var(--blue); color:#fff; }
.chips { display:flex; flex-direction:column; gap:3px; min-width:0; }
.chip { display:block; padding:2px 6px; border-left:4px solid; border-radius:4px; font-size:.74rem; font-weight:600; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cell.out .chip { opacity:.6; }
.more { font-size:.72rem; font-weight:700; color:var(--mute); padding-left:4px; }
.dots { display:none; gap:3px; flex-wrap:wrap; }
.dots i { width:7px; height:7px; border-radius:50%; display:block; }

.cal-legend { list-style:none; margin:18px 0 0; padding:14px 0 0; border-top:1px solid var(--line); display:flex; flex-wrap:wrap; gap:8px 20px; font-size:.86rem; color:var(--mute); }
.cal-legend li { display:flex; align-items:center; gap:7px; }
.cal-legend i { width:12px; height:12px; border-radius:4px; display:block; }

@media (max-width: 640px) {
  .ev { padding:18px 12px 40px; }
  .ev-head img { width:64px; }
  .cal { padding:14px 10px; border-radius:16px; }
  .cal-grid, .cal-week { gap:3px; }
  .cell { min-height:56px; padding:5px 3px; align-items:center; border-radius:10px; }
  .chips { display:none; }
  .dots { display:flex; justify-content:center; }
  .num { width:26px; height:26px; font-size:.85rem; }
}

/* side panel */
.panel { background:#fff; border-radius:20px; padding:20px; box-shadow:0 10px 30px rgba(31,100,130,.10); }
.panel-head { display:flex; justify-content:space-between; align-items:baseline; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
.panel-head h2 { font-size:1.35rem; text-transform:capitalize; }
.link { border:0; background:none; padding:2px 0; color:var(--blue-dk); font-weight:700; text-decoration:underline; }
.muted { color:var(--mute); margin:6px 0; }
.list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
.card { padding:12px 14px 14px; border:1px solid var(--line); border-left:6px solid var(--blue); border-radius:12px; }
.card-top { display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:6px; }
.badge { padding:2px 9px; border-radius:999px; font-size:.76rem; font-weight:700; }
.when { font-size:.84rem; color:var(--mute); font-weight:600; }
.card h3 { font-size:1.15rem; }
.where, .desc { margin:6px 0 0; font-size:.93rem; }
.where { color:var(--mute); }

@media (prefers-reduced-motion: no-preference) {
  .cell, .cal-nav, .cal-today { transition:background .15s, border-color .15s; }
}

/* leave room for the fixed header */
.ev { padding-top:104px; }
@media (max-width: 820px) { .ev { padding-top:92px; } }
@media (max-width: 560px) { .ev { padding-top:84px; } }
`