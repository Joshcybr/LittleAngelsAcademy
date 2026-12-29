'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

// ─── Edit these if anything changes ─────────────────────────────────
const SCHOOL = {
  name: 'Little Angels Academy',
  whatsapp: '27624502277', // international format, no + or spaces
  phoneDisplay: '+27 62 450 2277',
  email: 'littleangelsacademy451@gmail.com',
  address: ['82 Kudu Avenue', 'Lotus River, 7941', 'Cape Town'],
}
const MESSAGE = 'Hi Little Angels Academy, I have a question.'
// ────────────────────────────────────────────────────────────────────

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SCHOOL.address.join(', '))}`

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

export default function ContactPage() {
  const waUrl = `https://wa.me/${SCHOOL.whatsapp}?text=${encodeURIComponent(MESSAGE)}`

  return (
    <>
    <SiteHeader current="/contact" />
    <main className="ct">
      <style>{css}</style>

      <header className="ct-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/little-angels-logo.jpg" alt={SCHOOL.name} />
        <div>
          <h1>Get in touch</h1>
          <p>The quickest way to reach us is on WhatsApp.</p>
        </div>
      </header>

      <section className="ct-main" aria-label="WhatsApp">
        <a className="ct-wa" href={waUrl} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          Chat on WhatsApp
        </a>
        <p className="ct-note">This opens WhatsApp with a message ready to send.</p>
      </section>

      <section className="ct-more" aria-label="Other ways to reach us">
        <a className="ct-tile" href={`tel:+${SCHOOL.whatsapp}`}>
          <h3>Call us</h3>
          <p>{SCHOOL.phoneDisplay}</p>
        </a>
        <a className="ct-tile" href={`mailto:${SCHOOL.email}`}>
          <h3>Email us</h3>
          <p>{SCHOOL.email}</p>
        </a>
        <a className="ct-tile" href={mapsUrl} target="_blank" rel="noopener noreferrer">
          <h3>Visit us</h3>
          <p>{SCHOOL.address.join(', ')}</p>
          <span>Open in Maps</span>
        </a>
      </section>
    </main>
    </>
  )
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Nunito:wght@400;600;700&display=swap');

.ct { --blue:#1f9bc4; --blue-dk:#0f6f92; --gold:#c9a227; --ink:#1c2b36; --mute:#5d6b76; --line:#dfe7ec; --wa:#0f7a45;
  min-height:100vh; padding:28px 20px 56px; background:#f2f8fb; color:var(--ink);
  font-family:'Nunito', system-ui, -apple-system, 'Segoe UI', sans-serif; box-sizing:border-box; }
.ct *, .ct *::before, .ct *::after { box-sizing:border-box; }
.ct h1, .ct h2, .ct h3 { font-family:'Baloo 2', 'Trebuchet MS', system-ui, sans-serif; margin:0; line-height:1.15; }
.ct a:focus-visible, .ct button:focus-visible { outline:3px solid var(--gold); outline-offset:2px; }

.ct-head, .ct-main, .ct-more { max-width:760px; margin-left:auto; margin-right:auto; }
.ct-head { display:flex; align-items:center; gap:18px; margin-bottom:22px; }
.ct-head img { width:84px; height:auto; border-radius:12px; background:#fff; flex:none; }
.ct-head h1 { font-size:clamp(1.7rem, 5vw, 2.3rem); color:var(--blue-dk); }
.ct-head p { margin:4px 0 0; color:var(--mute); }

.ct-main { background:#fff; border-radius:20px; padding:22px; box-shadow:0 10px 30px rgba(31,100,130,.10); }

.ct-wa { display:flex; align-items:center; justify-content:center; gap:12px; width:100%; padding:18px 20px; border-radius:14px; background:var(--wa); color:#fff;
  font-family:'Baloo 2', system-ui, sans-serif; font-weight:700; font-size:1.3rem; text-decoration:none; }
.ct-wa:hover { background:#0b6338; }
.ct-note { margin:10px 0 0; text-align:center; color:var(--mute); font-size:.9rem; }

.ct-more { display:grid; grid-template-columns:repeat(3, 1fr); gap:14px; margin-top:18px; }
@media (max-width: 680px) { .ct-more { grid-template-columns:1fr; } .ct { padding:18px 14px 40px; } .ct-main { padding:16px; } .ct-head img { width:64px; } }
.ct-tile { display:flex; flex-direction:column; gap:4px; padding:18px; background:#fff; border-radius:16px; border:2px solid transparent; text-decoration:none; color:var(--ink); box-shadow:0 6px 20px rgba(31,100,130,.08); min-width:0; }
.ct-tile:hover { border-color:var(--blue); }
.ct-tile h3 { font-size:1.1rem; color:var(--blue-dk); }
.ct-tile p { margin:0; overflow-wrap:anywhere; }
.ct-tile span { margin-top:4px; font-weight:700; color:var(--blue-dk); text-decoration:underline; }

@media (prefers-reduced-motion: no-preference) { .ct-wa, .ct-tile, 
/* leave room for the fixed header */
.ct { padding-top:104px; }
@media (max-width: 820px) { .ct { padding-top:92px; } }
@media (max-width: 560px) { .ct { padding-top:84px; } }
`