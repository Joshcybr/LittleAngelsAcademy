'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { CATEGORIES } from '../../lib/categories'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/events', label: 'Events' },
]

type Tone = 'sky' | 'leaf' | 'sun' | 'rose' | 'lilac'
interface Photo { caption: string; src?: string }

// Shown only until the first real photo is uploaded from /admin
const placeholders = (n: number): Photo[] =>
  Array.from({ length: n }, (_, i) => ({ caption: `Photo ${i + 1}` }))

export default function Gallery() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [filter, setFilter] = useState<string>('All')
  const [open, setOpen] = useState<{ category: string; index: number } | null>(null)
  const [uploaded, setUploaded] = useState<Record<string, Photo[]>>({})
  const [year, setYear] = useState(2026)
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => { setYear(new Date().getFullYear()) }, [])

  // Load the photos uploaded from /admin
  useEffect(() => {
    supabase
      .from('gallery_photos')
      .select('category, url, caption')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!data) return
        const map: Record<string, Photo[]> = {}
        for (const p of data) {
          const c = p.category || CATEGORIES[0].name
          ;(map[c] ||= []).push({ src: p.url, caption: p.caption || c })
        }
        setUploaded(map)
      })
  }, [])

  const GALLERY = useMemo(() => {
    const hasReal = Object.keys(uploaded).length > 0
    return CATEGORIES
      .filter(c => !hasReal || uploaded[c.name]?.length)
      .map(c => ({
        category: c.name as string,
        tone: c.tone as Tone,
        photos: uploaded[c.name]?.length ? uploaded[c.name] : placeholders(6),
      }))
  }, [uploaded])

  const rows = filter === 'All' ? GALLERY : GALLERY.filter(g => g.category === filter)
  const openRow = open ? GALLERY.find(g => g.category === open.category) : undefined
  const current = open && openRow ? openRow.photos[open.index] : null

  const step = useCallback((dir: 1 | -1) => {
    setOpen(o => {
      if (!o) return o
      const row = GALLERY.find(g => g.category === o.category)
      if (!row) return o
      return { ...o, index: (o.index + dir + row.photos.length) % row.photos.length }
    })
  }, [GALLERY])

  const scrollRow = (category: string, dir: 1 | -1) => {
    const el = rowRefs.current[category]
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen || current ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen, current])

  useEffect(() => {
    if (!current) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, step])

  // If the chosen filter no longer exists (e.g. photos were deleted), go back to All
  useEffect(() => {
    if (filter !== 'All' && !GALLERY.some(g => g.category === filter)) setFilter('All')
  }, [GALLERY, filter])

  return (
    <div className="page">

      {/* ── Nav ── */}
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="brand-logo" src="/little-angels-logo.jpg" alt="" />
            <span className="brand-name">Little Angels <em>Academy</em></span>
          </Link>
          <nav className="nav-links">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={n.href}
                className={`nav-link ${n.href === '/gallery' ? 'active' : ''}`}
                aria-current={n.href === '/gallery' ? 'page' : undefined}
              >
                {n.label}
              </Link>
            ))}
            <Link href="/contact" className="btn btn-sun btn-sm">Contact Us</Link>
          </nav>
          <button className={`burger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
        </div>
      </header>

      <div className={`scrim ${menuOpen ? 'visible' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`drawer ${menuOpen ? 'open' : ''}`}>
        <div className="drawer-head">
          <span className="brand-name">Little Angels</span>
          <button className="drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button>
        </div>
        {NAV.map(n => (
          <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="drawer-link">{n.label}</Link>
        ))}
        <Link href="/contact" onClick={() => setMenuOpen(false)} className="btn btn-sun drawer-cta">Contact Us</Link>
      </aside>

      {/* ── Page hero ── */}
      <section className="hero">
        <div className="shape shape-a" />
        <div className="shape shape-b" />
        <div className="container hero-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <b>Gallery</b>
          </nav>
          <h1 className="hero-h1">
            Life inside <span className="hl">Little Angels.</span>
          </h1>
          <p className="hero-p">
            A peek into our days of play, learning, laughter and friendship. Swipe or scroll each row to see more.
          </p>
        </div>
      </section>

      {/* ── Filters + rows ── */}
      <section className="section">
        <div className="container">
          <div className="filters" role="tablist" aria-label="Gallery categories">
            {['All', ...GALLERY.map(g => g.category)].map(c => (
              <button
                key={c}
                role="tab"
                aria-selected={filter === c}
                className={`chip ${filter === c ? 'chip-active' : ''}`}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {rows.map(row => (
            <div key={row.category} className="row">
              <div className="row-head">
                <h2 className="row-title">
                  {row.category} <span>{row.photos.length} photos</span>
                </h2>
                <div className="row-arrows">
                  <button className="arrow" onClick={() => scrollRow(row.category, -1)} aria-label={`Scroll ${row.category} left`}>‹</button>
                  <button className="arrow" onClick={() => scrollRow(row.category, 1)} aria-label={`Scroll ${row.category} right`}>›</button>
                </div>
              </div>

              <div className="scroller" ref={el => { rowRefs.current[row.category] = el }}>
                {row.photos.map((p, i) => (
                  <button
                    key={i}
                    className={`thumb tone-${row.tone}`}
                    onClick={() => setOpen({ category: row.category, index: i })}
                    aria-label={`Open photo: ${p.caption}`}
                  >
                    {p.src
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={p.src} alt={p.caption} loading="lazy" />
                      : <span className="ph">Photo</span>}
                    <span className="cap">{p.caption}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section cta">
        <div className="container">
          <div className="cta-card">
            <div className="cta-copy">
              <h2 className="cta-h">Want to see it for yourself?</h2>
              <p className="cta-p">Book a visit and meet our team. We’d love to show you around.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact" className="btn btn-sun">Get in touch</Link>
              <Link href="/about" className="btn btn-ghost-light">About us</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <div className="footer-brand">Little <span>Angels</span> Academy</div>
            <div className="footer-tag">Nurturing little minds.</div>
          </div>
          <div className="footer-links">
            {NAV.map(n => <Link key={n.href} href={n.href} className="footer-link">{n.label}</Link>)}
            <Link href="/contact" className="footer-link">Contact</Link>
            <Link href="/admin/login" className="footer-link">Admin login</Link>
          </div>
          <div className="footer-copy">© {year} Little Angels Academy. All rights reserved.</div>
        </div>
      </footer>

      {/* ── Lightbox ── */}
      {current && open && openRow && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={current.caption} onClick={() => setOpen(null)}>
          <button className="lb-btn lb-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
          {openRow.photos.length > 1 && (
            <>
              <button className="lb-btn lb-prev" onClick={e => { e.stopPropagation(); step(-1) }} aria-label="Previous photo">‹</button>
              <button className="lb-btn lb-next" onClick={e => { e.stopPropagation(); step(1) }} aria-label="Next photo">›</button>
            </>
          )}
          <figure className="lb-fig" onClick={e => e.stopPropagation()}>
            <div className={`lb-media tone-${openRow.tone}`}>
              {current.src
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={current.src} alt={current.caption} />
                : <span className="ph">Your photo here</span>}
            </div>
            <figcaption>
              <small>{openRow.category}</small>
              {current.caption}
              <em>{open.index + 1} / {openRow.photos.length}</em>
            </figcaption>
          </figure>
        </div>
      )}

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600&family=Nunito+Sans:wght@400;600;700&display=swap');
        .page *, .page *::before, .page *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }

        .page {
          --navy: #1B2A4A; --ink: #2B3550; --muted: #5B6478;
          --cream: #FFF8EE;
          --sun: #FFB938; --sun-d: #F29E0B;
          --sky: #CFE8FF; --leaf: #D5F0D2; --rose: #FFDCE3; --butter: #FFF0C2; --lilac: #E4DAFF;
          min-height: 100vh; min-height: 100dvh; width: 100%; overflow-x: hidden; overflow-x: clip;
          font-family: 'Nunito Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: var(--ink); background: var(--cream);
          -webkit-text-size-adjust: 100%; text-size-adjust: 100%;
        }
        .page .container { max-width: 1140px; margin: 0 auto; padding: 0 1.5rem; }

        .page .btn { display: inline-flex; align-items: center; justify-content: center; text-align: center; min-height: 48px; padding: .85rem 1.7rem; border-radius: 999px; font-weight: 700; font-size: .95rem; text-decoration: none; cursor: pointer; border: 2px solid transparent; transition: transform .2s ease, box-shadow .2s ease, background .2s ease; touch-action: manipulation; }
        .page .btn:hover { transform: translateY(-3px); }
        .page .btn:active { transform: translateY(1px) scale(.98); }
        .page .btn-sm { min-height: 42px; padding: .55rem 1.2rem; font-size: .88rem; }
        .page .btn-sun { background: var(--sun); color: var(--navy); box-shadow: 0 6px 0 var(--sun-d); }
        .page .btn-sun:hover { box-shadow: 0 9px 0 var(--sun-d); }
        .page .btn-sun:active { box-shadow: 0 2px 0 var(--sun-d); }
        .page .btn-ghost-light { background: transparent; color: #fff; border-color: rgba(255,255,255,.7); }
        .page .btn-ghost-light:hover { background: rgba(255,255,255,.15); }

        /* Nav */
        .page .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,255,255,.94); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: box-shadow .3s ease; padding-top: env(safe-area-inset-top, 0px); }
        .page .nav.scrolled { box-shadow: 0 6px 24px rgba(27,42,74,.12); }
        .page .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .page .brand { display: flex; align-items: center; gap: .7rem; text-decoration: none; min-width: 0; }
        .page .brand-logo { flex: none; display: block; height: 54px; width: auto; border-radius: 12px; }
        .page .brand-name { font-family: 'Fraunces', Georgia, serif; font-weight: 700; font-size: 1.1rem; color: var(--navy); white-space: nowrap; }
        .page .brand-name em { font-style: normal; color: var(--sun-d); }
        .page .nav-links { display: flex; align-items: center; gap: 2rem; }
        .page .nav-link { color: var(--navy); font-weight: 700; font-size: .95rem; text-decoration: none; position: relative; padding: .25rem 0; }
        .page .nav-link::after { content: ''; position: absolute; left: 0; bottom: -2px; height: 3px; width: 0; background: var(--sun); border-radius: 3px; transition: width .25s ease; }
        .page .nav-link:hover::after, .page .nav-link.active::after { width: 100%; }
        .page .burger { display: none; flex: none; flex-direction: column; justify-content: center; gap: 5px; width: 46px; height: 46px; padding: 0 12px; background: var(--cream); border: 2px solid var(--navy); border-radius: 14px; cursor: pointer; }
        .page .burger span { display: block; height: 2px; background: var(--navy); border-radius: 2px; transition: all .3s ease; }
        .page .burger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .page .burger.open span:nth-child(2) { opacity: 0; }
        .page .burger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
        .page .scrim { position: fixed; inset: 0; background: rgba(27,42,74,.5); z-index: 150; opacity: 0; pointer-events: none; transition: opacity .3s; }
        .page .scrim.visible { opacity: 1; pointer-events: all; }
        .page .drawer { position: fixed; top: 0; right: 0; width: min(86vw, 340px); height: 100vh; height: 100dvh; z-index: 200; background: #fff; padding: calc(1.25rem + env(safe-area-inset-top, 0px)) 1.5rem calc(1.5rem + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: .25rem; transform: translateX(110%); visibility: hidden; transition: transform .35s cubic-bezier(.4,0,.2,1), visibility .35s; box-shadow: -10px 0 40px rgba(27,42,74,.25); overflow-y: auto; }
        .page .drawer.open { transform: none; visibility: visible; }
        .page .drawer-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 1.25rem; margin-bottom: .5rem; border-bottom: 2px solid var(--cream); }
        .page .drawer-close { width: 44px; height: 44px; border-radius: 12px; border: 2px solid var(--navy); background: transparent; color: var(--navy); font-size: 1.5rem; line-height: 1; cursor: pointer; }
        .page .drawer-link { font-family: 'Fraunces', Georgia, serif; font-size: 1.35rem; font-weight: 700; color: var(--navy); text-decoration: none; padding: 1rem .25rem; border-bottom: 1px solid #F0E8DA; }
        .page .drawer-cta { margin-top: 1.5rem; }

        /* Hero */
        .page .hero { position: relative; padding: 9rem 0 3.25rem; overflow: hidden; background: linear-gradient(180deg, var(--butter) 0%, var(--cream) 100%); }
        .page .shape { position: absolute; border-radius: 50%; pointer-events: none; }
        .page .shape-a { width: 380px; height: 380px; right: -110px; top: -90px; background: var(--sky); opacity: .7; }
        .page .shape-b { width: 220px; height: 220px; left: -70px; bottom: -40px; background: var(--rose); opacity: .7; }
        .page .hero-inner { position: relative; }
        .page .crumbs { font-size: .85rem; font-weight: 600; color: var(--muted); margin-bottom: 1.25rem; }
        .page .crumbs a { color: var(--navy); text-decoration: none; }
        .page .crumbs a:hover { color: var(--sun-d); }
        .page .crumbs span { margin: 0 .35rem; opacity: .5; }
        .page .crumbs b { color: var(--navy); }
        .page .hero-h1 { font-family: 'Fraunces', Georgia, serif; font-weight: 800; color: var(--navy); font-size: clamp(2.2rem, 5.5vw, 3.8rem); line-height: 1.07; letter-spacing: -.02em; margin-bottom: 1rem; }
        .page .hl { position: relative; display: inline-block; z-index: 0; }
        .page .hl::after { content: ''; position: absolute; left: -4px; right: -4px; bottom: 4px; height: 38%; background: var(--sun); border-radius: 8px; z-index: -1; transform: rotate(-1deg); }
        .page .hero-p { font-size: 1.1rem; line-height: 1.7; color: var(--muted); max-width: 36rem; }

        .page .section { padding: 2rem 0 4rem; }

        /* Filters */
        .page .filters { display: flex; flex-wrap: wrap; gap: .6rem; margin-bottom: 2rem; }
        .page .chip { font-family: inherit; font-weight: 700; font-size: .9rem; color: var(--navy); background: #fff; border: 2px solid #EADFC8; border-radius: 999px; min-height: 42px; padding: .5rem 1.15rem; cursor: pointer; transition: all .2s ease; }
        .page .chip:hover { border-color: var(--sun); transform: translateY(-2px); }
        .page .chip-active { background: var(--navy); color: #fff; border-color: var(--navy); }
        .page .chip-active:hover { border-color: var(--navy); }

        /* Side-scrolling rows */
        .page .row { margin-bottom: 2.25rem; }
        .page .row-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: .85rem; }
        .page .row-title { font-family: 'Fraunces', Georgia, serif; font-size: 1.35rem; font-weight: 700; color: var(--navy); }
        .page .row-title span { font-family: 'Nunito Sans', system-ui, sans-serif; font-size: .8rem; font-weight: 600; color: var(--muted); margin-left: .5rem; }
        .page .row-arrows { display: flex; gap: .5rem; }
        .page .arrow { width: 38px; height: 38px; border-radius: 50%; border: 2px solid var(--navy); background: #fff; color: var(--navy); font-size: 1.3rem; line-height: 1; cursor: pointer; display: grid; place-items: center; transition: background .2s, color .2s, transform .2s; }
        .page .arrow:hover { background: var(--sun); border-color: var(--sun); transform: scale(1.08); }

        .page .scroller {
          display: flex; gap: .75rem; overflow-x: auto; overflow-y: hidden;
          padding: .35rem .25rem 1rem; margin: 0 -.25rem;
          scroll-snap-type: x proximity; -webkit-overflow-scrolling: touch;
          scrollbar-width: thin; scrollbar-color: var(--sun) transparent;
        }
        .page .scroller::-webkit-scrollbar { height: 8px; }
        .page .scroller::-webkit-scrollbar-track { background: transparent; }
        .page .scroller::-webkit-scrollbar-thumb { background: var(--sun); border-radius: 8px; }

        .page .thumb { position: relative; flex: 0 0 auto; width: 150px; height: 150px; padding: 0; border: 4px solid #fff; border-radius: 20px; overflow: hidden; cursor: pointer; box-shadow: 0 6px 16px rgba(27,42,74,.1); scroll-snap-align: start; transition: transform .25s ease, box-shadow .25s ease; font-family: inherit; }
        .page .thumb:hover { transform: translateY(-5px) rotate(-1.5deg); box-shadow: 0 14px 28px rgba(27,42,74,.18); }
        .page .thumb:focus-visible { outline: 3px solid var(--sun-d); outline-offset: 2px; }
        .page .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .page .tone-sky { background: linear-gradient(135deg, var(--sky), #AFD3F5); }
        .page .tone-leaf { background: linear-gradient(135deg, var(--leaf), #B6E3B1); }
        .page .tone-sun { background: linear-gradient(135deg, var(--butter), #FFE08A); }
        .page .tone-rose { background: linear-gradient(135deg, var(--rose), #FFC4D0); }
        .page .tone-lilac { background: linear-gradient(135deg, var(--lilac), #C9B8F5); }
        .page .ph { position: absolute; inset: 0; display: grid; place-items: center; font-family: 'Fraunces', Georgia, serif; font-size: .85rem; color: rgba(27,42,74,.4); }
        .page .cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem .6rem .5rem; color: #fff; font-weight: 700; font-size: .72rem; text-align: left; background: linear-gradient(to top, rgba(27,42,74,.8), transparent); opacity: 0; transition: opacity .25s ease; }
        .page .thumb:hover .cap, .page .thumb:focus-visible .cap { opacity: 1; }

        /* CTA */
        .page .cta { padding-top: 1rem; }
        .page .cta-card { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; background: var(--navy); border-radius: 36px; padding: 3.25rem; position: relative; overflow: hidden; }
        .page .cta-card::before { content: ''; position: absolute; right: -60px; top: -80px; width: 260px; height: 260px; border-radius: 50%; background: var(--sun); opacity: .18; }
        .page .cta-copy { position: relative; }
        .page .cta-h { font-family: 'Fraunces', Georgia, serif; color: #fff; font-size: clamp(1.7rem, 3.2vw, 2.4rem); line-height: 1.2; margin-bottom: .5rem; }
        .page .cta-p { color: rgba(255,255,255,.8); font-size: 1rem; line-height: 1.6; }
        .page .cta-actions { position: relative; display: flex; gap: 1rem; flex-wrap: wrap; }

        /* Footer */
        .page .footer { background: var(--navy); padding: 2.75rem 0 calc(2rem + env(safe-area-inset-bottom, 0px)); border-top: 1px solid rgba(255,255,255,.06); }
        .page .footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }
        .page .footer-brand { font-family: 'Fraunces', Georgia, serif; font-weight: 700; font-size: 1.2rem; color: #fff; }
        .page .footer-brand span { color: var(--sun); }
        .page .footer-tag { font-size: .8rem; color: rgba(255,255,255,.7); margin-top: .2rem; }
        .page .footer-links { display: flex; gap: 1.75rem; flex-wrap: wrap; }
        .page .footer-link { color: rgba(255,255,255,.85); font-size: .9rem; font-weight: 600; text-decoration: none; padding: .5rem 0; }
        .page .footer-link:hover { color: var(--sun); }
        .page .footer-copy { font-size: .78rem; color: rgba(255,255,255,.6); }

        /* Lightbox */
        .page .lb { position: fixed; inset: 0; z-index: 300; background: rgba(27,42,74,.92); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 1.5rem; animation: lbin .25s ease; }
        @keyframes lbin { from { opacity: 0; } to { opacity: 1; } }
        .page .lb-fig { width: min(900px, 100%); }
        .page .lb-media { position: relative; width: 100%; aspect-ratio: 4/3; max-height: 72vh; border-radius: 24px; overflow: hidden; border: 6px solid #fff; }
        .page .lb-media img { width: 100%; height: 100%; object-fit: contain; background: #0f1a30; }
        .page figcaption { color: #fff; font-weight: 700; margin-top: 1rem; display: flex; align-items: baseline; gap: .75rem; flex-wrap: wrap; }
        .page figcaption small { font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; color: var(--sun); }
        .page figcaption em { margin-left: auto; font-style: normal; font-size: .85rem; color: rgba(255,255,255,.7); font-weight: 600; }
        .page .lb-btn { position: absolute; width: 48px; height: 48px; border-radius: 50%; border: 2px solid rgba(255,255,255,.6); background: rgba(255,255,255,.1); color: #fff; font-size: 1.8rem; line-height: 1; cursor: pointer; display: grid; place-items: center; transition: background .2s, transform .2s; }
        .page .lb-btn:hover { background: var(--sun); color: var(--navy); border-color: var(--sun); }
        .page .lb-close { top: calc(1.25rem + env(safe-area-inset-top, 0px)); right: 1.25rem; }
        .page .lb-prev { left: 1.25rem; top: 50%; transform: translateY(-50%); }
        .page .lb-next { right: 1.25rem; top: 50%; transform: translateY(-50%); }

        @media (max-width: 1024px) {
          .page .nav-links { display: none; }
          .page .burger { display: flex; }
        }
        @media (max-width: 820px) {
          .page .nav-inner { height: 66px; }
          .page .hero { padding: 7rem 0 2.5rem; }
          .page .cta-card { padding: 2.25rem; border-radius: 30px; }
        }
        @media (max-width: 560px) {
          .page .container { padding: 0 1.1rem; }
          .page .nav-inner { height: 62px; }
          .page .brand-logo { height: 46px; }
          .page .brand-name { font-size: 1rem; }
          .page .hero { padding-top: 6rem; }
          .page .hero-h1 { font-size: 2.2rem; }
          .page .hero-p { font-size: 1.02rem; }
          .page .filters { flex-wrap: nowrap; overflow-x: auto; margin-right: -1.1rem; padding-bottom: .5rem; scrollbar-width: none; }
          .page .filters::-webkit-scrollbar { display: none; }
          .page .chip { white-space: nowrap; flex-shrink: 0; }
          .page .row-arrows { display: none; }
          .page .thumb { width: 132px; height: 132px; border-radius: 16px; }
          .page .cap { display: none; }
          .page .lb { padding: 1rem; }
          .page .lb-prev { left: .5rem; }
          .page .lb-next { right: .5rem; }
          .page .lb-btn { width: 44px; height: 44px; }
          .page .cta { padding-top: 0; padding-bottom: 3rem; }
          .page .cta-card { padding: 2rem 1.4rem; border-radius: 28px; gap: 1.5rem; }
          .page .cta-actions { width: 100%; flex-direction: column; }
          .page .cta-actions .btn { width: 100%; }
          .page .footer-inner { flex-direction: column; align-items: flex-start; gap: 1.25rem; }
        }

        @media (hover: none) {
          .page .btn:hover { transform: none; }
          .page .btn-sun:hover { box-shadow: 0 6px 0 var(--sun-d); }
          .page .thumb:hover { transform: none; box-shadow: 0 6px 16px rgba(27,42,74,.1); }
          .page .chip:hover { transform: none; }
        }
      `}</style>
    </div>
  )
}