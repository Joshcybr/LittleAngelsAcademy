'use client'

import '../admin.css'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabase'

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

export default function AdminLogin() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError('Wrong email or password.'); setLoading(false); return }
    const { data: ok } = await supabase.rpc('is_admin')
    if (!ok) {
      await supabase.auth.signOut()
      setError('This account does not have admin access.')
      setLoading(false)
      return
    }
    router.replace('/admin')
  }

  return (
    <>
      <SiteHeader current="" />
      {/* extra top space so the card clears the fixed menu bar */}
      <div className="adm adm-login" style={{ paddingTop: 'calc(72px + 24px)' }}>
        <form className="adm-login-card" onSubmit={submit}>
          <div className="adm-logo">LA</div>
          <h1>Admin sign in</h1>
          <p className="adm-sub">Little Angels Academy</p>
          <label>Email
            <input type="email" inputMode="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label>Password
            <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <div className="adm-error">{error}</div>}
          <button className="adm-btn adm-btn-primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </>
  )
}