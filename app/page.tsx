'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import GuideAngel from './GuideAngel'

// Section anchor ids, in page order. The angel hops to the top of each one.
const SECTIONS = ['home', 'about', 'approach', 'day', 'gallery', 'cta']

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/events', label: 'Events' },
]

const APPROACH = [
  { icon: '🌱', title: 'Play-based learning', desc: 'Joyful, structured play builds language, numeracy and confidence at each child’s own pace.', tone: 'sun' },
  { icon: '🤍', title: 'Safe & inclusive', desc: 'Every child is seen, celebrated and cared for exactly as they are.', tone: 'sky' },
  { icon: '🤝', title: 'Family partnership', desc: 'Open, honest, regular communication, because parents are our partners.', tone: 'leaf' },
  { icon: '🎓', title: 'Qualified educators', desc: 'A trained, certified and genuinely passionate team looks after your child.', tone: 'rose' },
]

const DAY = [
  { time: 'Morning', title: 'Welcome & circle time', desc: 'Greetings, songs and stories to ease into the day.' },
  { time: 'Mid-morning', title: 'Learning through play', desc: 'Hands-on activities in language, number and creativity.' },
  { time: 'Midday', title: 'Outdoor adventures', desc: 'Fresh air, movement and plenty of room to explore.' },
  { time: 'Afternoon', title: 'Quiet time & wind-down', desc: 'Rest, calm activities and reflection before home time.' },
]

const GALLERY = [
  { label: 'Classroom activities', cls: 'g1' },
  { label: 'Outdoor play', cls: 'g2' },
  { label: 'Arts & crafts', cls: 'g3' },
  { label: 'Story time', cls: 'g4' },
  { label: 'Sports day', cls: 'g5' },
]

export default function Home() {
  const [year, setYear] = useState(2026)
useEffect(() => { setYear(new Date().getFullYear()) }, []) 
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

  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <div className="page">
      <GuideAngel sections={SECTIONS} />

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
                className={`nav-link${n.href === '/' ? ' active' : ''}`}
                aria-current={n.href === '/' ? 'page' : undefined}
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

      {/* ── Hero ── */}
      <section id="home" className="hero">
        <div className="shape shape-a" />
        <div className="shape shape-b" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill"><i /> Now enrolling for 2027</span>
            <h1 className="hero-h1">
              A happy first step into <span className="hl">learning.</span>
            </h1>
            <p className="hero-p">
              Little Angels Academy is a warm, nurturing early learning environment where
              curiosity is celebrated and every child is seen for who they truly are.
            </p>
            <div className="hero-actions">
              <Link href="/contact" className="btn btn-sun">Enquire about enrolment</Link>
              <Link href="/about" className="btn btn-line">Our story</Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="photo photo-main"><span>Your school photo here</span></div>
            <div className="photo photo-small"><span>Photo</span></div>
            <div className="badge badge-1">✨ Play-based</div>
            <div className="badge badge-2">🌈 Inclusive</div>
          </div>
        </div>

        <div className="container">
          <div className="stats">
            <div className="stat"><b>6+</b><span>Years of care</span></div>
            <div className="stat"><b>36+</b><span>Happy learners</span></div>
            <div className="stat"><b>4+</b><span>Qualified teachers</span></div>
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="section about">
        <div className="container about-grid">
          <div className="about-visual reveal">
            <div className="photo photo-tall"><span>Your school photo here</span></div>
            <div className="sticker">Built on <b>love</b>,<br />guided by <b>learning</b></div>
          </div>
          <div className="about-text reveal">
            <span className="eyebrow">Our story</span>
            <h2 className="h2">Where the first years feel like home.</h2>
            <p className="lead">
              Little Angels Academy was founded on a single belief: the first years of a
              child’s life set the foundation for everything that follows.
            </p>
            <p className="body">
              We combine structured early-childhood education with the warmth of a nurturing
              home environment. Every activity is designed to build confidence, language and
              social skills, one happy day at a time.
            </p>
            <Link href="/about" className="btn btn-navy">Read our story</Link>
          </div>
        </div>
      </section>

      {/* ── Approach ── */}
      <section id="approach" className="section approach">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">What we stand for</span>
            <h2 className="h2">Our approach to early learning.</h2>
          </div>
          <div className="approach-grid">
            {APPROACH.map((a, i) => (
              <article key={a.title} className={`card tone-${a.tone} reveal`} style={{ transitionDelay: `${i * 0.08}s` }}>
                <div className="card-icon">{a.icon}</div>
                <h3>{a.title}</h3>
                <p>{a.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── A day ── */}
      <section id="day" className="section day">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">A day at Little Angels</span>
            <h2 className="h2">Gentle rhythms, happy children.</h2>
          </div>
          <ol className="timeline">
            {DAY.map((d, i) => (
              <li key={d.title} className="step reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
                <span className="step-num">{i + 1}</span>
                <span className="step-time">{d.time}</span>
                <h3>{d.title}</h3>
                <p>{d.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Gallery ── */}
      <section id="gallery" className="section gallery">
        <div className="container">
          <div className="section-head row reveal">
            <div>
              <span className="eyebrow">Gallery</span>
              <h2 className="h2">Life inside Little Angels.</h2>
            </div>
            <Link href="/gallery" className="btn btn-line">View full gallery</Link>
          </div>
          <div className="gallery-grid reveal">
            {GALLERY.map(g => (
              <div key={g.label} className={`tile ${g.cls}`}>
                <span>{g.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section id="cta" className="section cta">
        <div className="container">
          <div className="cta-card reveal">
            <div>
              <h2 className="cta-h">Ready to enrol your child?</h2>
              <p className="cta-p">Visit us in person or send a message. We’d love to show you around.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact" className="btn btn-sun">Get in touch</Link>
              <Link href="/about" className="btn btn-ghost-light">Learn more</Link>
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

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600&family=Nunito+Sans:wght@400;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .page {
          --navy: #1B2A4A; --ink: #2B3550; --muted: #5B6478;
          --cream: #FFF8EE; --white: #FFFFFF;
          --sun: #FFB938; --sun-d: #F29E0B;
          --sky: #CFE8FF; --leaf: #D5F0D2; --rose: #FFDCE3; --butter: #FFF0C2;
          min-height: 100vh; width: 100%; max-width: 100vw; overflow-x: hidden;
          font-family: 'Nunito Sans', sans-serif; color: var(--ink); background: var(--cream);
        }
        .container { max-width: 1140px; margin: 0 auto; padding: 0 1.5rem; }

        /* Reveal */
        .reveal { opacity: 0; transform: translateY(28px); transition: opacity .6s ease, transform .6s ease; }
        .reveal.visible { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }

        /* Buttons */
        .btn {
          display: inline-block; padding: .85rem 1.7rem; border-radius: 999px;
          font-weight: 700; font-size: .95rem; text-decoration: none; cursor: pointer;
          border: 2px solid transparent; transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
        }
        .btn:hover { transform: translateY(-3px); }
        .btn-sm { padding: .55rem 1.2rem; font-size: .88rem; }
        .btn-sun { background: var(--sun); color: var(--navy); box-shadow: 0 6px 0 var(--sun-d); }
        .btn-sun:hover { box-shadow: 0 9px 0 var(--sun-d); }
        .btn-navy { background: var(--navy); color: #fff; margin-top: 1.5rem; }
        .btn-navy:hover { box-shadow: 0 10px 24px rgba(27,42,74,.25); }
        .btn-line { background: transparent; color: var(--navy); border-color: var(--navy); }
        .btn-line:hover { background: var(--navy); color: #fff; }
        .btn-ghost-light { background: transparent; color: #fff; border-color: rgba(255,255,255,.7); }
        .btn-ghost-light:hover { background: rgba(255,255,255,.15); }

        /* Nav (always high-contrast: dark text on white) */
        .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,255,255,.94); backdrop-filter: blur(12px); transition: box-shadow .3s ease; }
        .nav.scrolled { box-shadow: 0 6px 24px rgba(27,42,74,.12); }
        .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: .7rem; text-decoration: none; }
        .brand-logo { flex: none; display: block; height: 54px; width: auto; border-radius: 12px; }
        .brand-name { font-family: 'Fraunces', serif; font-weight: 700; font-size: 1.1rem; color: var(--navy); }
        .brand-name em { font-style: normal; color: var(--sun-d); }
        .nav-links { display: flex; align-items: center; gap: 2rem; }
        .nav-link { color: var(--navy); font-weight: 700; font-size: .95rem; text-decoration: none; position: relative; padding: .25rem 0; }
        .nav-link::after { content: ''; position: absolute; left: 0; bottom: -2px; height: 3px; width: 0; background: var(--sun); border-radius: 3px; transition: width .25s ease; }
        .nav-link:hover::after { width: 100%; }
        .nav-link.active::after { width: 100%; }
        .burger { display: none; flex-direction: column; justify-content: center; gap: 5px; width: 44px; height: 44px; padding: 0 11px; background: var(--cream); border: 2px solid var(--navy); border-radius: 12px; cursor: pointer; }
        .burger span { display: block; height: 2px; background: var(--navy); border-radius: 2px; transition: all .3s ease; }
        .burger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .burger.open span:nth-child(2) { opacity: 0; }
        .burger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        .scrim { position: fixed; inset: 0; background: rgba(27,42,74,.5); z-index: 150; opacity: 0; pointer-events: none; transition: opacity .3s; }
        .scrim.visible { opacity: 1; pointer-events: all; }
        .drawer { position: fixed; top: 0; right: 0; width: min(85vw, 320px); height: 100vh; z-index: 200; background: #fff; padding: 1.5rem; display: flex; flex-direction: column; gap: .25rem; transform: translateX(110%); transition: transform .35s cubic-bezier(.4,0,.2,1); box-shadow: -10px 0 40px rgba(27,42,74,.25); }
        .drawer.open { transform: none; }
        .drawer-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 1.25rem; margin-bottom: .5rem; border-bottom: 2px solid var(--cream); }
        .drawer-close { width: 38px; height: 38px; border-radius: 10px; border: 2px solid var(--navy); background: transparent; color: var(--navy); font-size: 1.4rem; cursor: pointer; }
        .drawer-link { font-family: 'Fraunces', serif; font-size: 1.3rem; font-weight: 700; color: var(--navy); text-decoration: none; padding: .85rem .25rem; border-bottom: 1px solid #F0E8DA; }
        .drawer-cta { margin-top: 1.25rem; text-align: center; }

        /* Hero */
        .hero { position: relative; padding: 8.5rem 0 3rem; overflow: hidden; background: linear-gradient(180deg, var(--butter) 0%, var(--cream) 100%); }
        .shape { position: absolute; border-radius: 50%; pointer-events: none; }
        .shape-a { width: 420px; height: 420px; right: -120px; top: -100px; background: var(--sky); opacity: .7; }
        .shape-b { width: 260px; height: 260px; left: -90px; bottom: 40px; background: var(--rose); opacity: .7; }
        .hero-grid { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; gap: 3rem; align-items: center; }
        .pill { display: inline-flex; align-items: center; gap: .5rem; padding: .4rem 1rem; border-radius: 999px; background: #fff; border: 2px solid var(--sun); color: var(--navy); font-weight: 700; font-size: .8rem; margin-bottom: 1.5rem; }
        .pill i { width: 8px; height: 8px; border-radius: 50%; background: var(--sun-d); animation: pulse 2s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(.6); opacity: .5; } }
        .hero-h1 { font-family: 'Fraunces', serif; font-weight: 800; color: var(--navy); font-size: clamp(2.6rem, 6vw, 4.5rem); line-height: 1.05; letter-spacing: -.02em; margin-bottom: 1.5rem; }
        .hl { position: relative; display: inline-block; z-index: 0; }
        .hl::after { content: ''; position: absolute; left: -4px; right: -4px; bottom: 4px; height: 38%; background: var(--sun); border-radius: 8px; z-index: -1; transform: rotate(-1deg); }
        .hero-p { font-size: 1.1rem; line-height: 1.75; color: var(--muted); max-width: 30rem; margin-bottom: 2rem; }
        .hero-actions { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }

        .hero-visual { position: relative; min-height: 440px; }
        .photo { display: grid; place-items: center; text-align: center; color: rgba(27,42,74,.45); font-family: 'Fraunces', serif; font-size: .95rem; background: linear-gradient(135deg, var(--sky), #AFD3F5); border: 6px solid #fff; box-shadow: 0 20px 50px rgba(27,42,74,.15); }
        .photo-main { position: absolute; top: 0; right: 0; width: 82%; height: 380px; border-radius: 40px 40px 40px 120px; }
        .photo-small { position: absolute; bottom: 0; left: 0; width: 44%; height: 190px; border-radius: 32px; background: linear-gradient(135deg, var(--leaf), #B6E3B1); transform: rotate(-4deg); }
        .badge { position: absolute; background: #fff; color: var(--navy); font-weight: 700; font-size: .85rem; padding: .55rem 1rem; border-radius: 999px; box-shadow: 0 10px 24px rgba(27,42,74,.15); animation: bob 5s ease-in-out infinite; }
        .badge-1 { top: 36px; left: 4%; }
        .badge-2 { bottom: 50px; right: 4%; animation-delay: -2.5s; }
        @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

        .stats { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 3.5rem; background: #fff; border-radius: 28px; padding: 1.5rem; box-shadow: 0 16px 40px rgba(27,42,74,.1); }
        .stat { text-align: center; padding: .25rem; }
        .stat + .stat { border-left: 2px dashed #F0E1C4; }
        .stat b { display: block; font-family: 'Fraunces', serif; font-size: 2.4rem; color: var(--navy); line-height: 1.1; }
        .stat span { font-size: .85rem; color: var(--muted); font-weight: 600; }

        /* Sections */
        .section { padding: 6rem 0; }
        .eyebrow { display: inline-block; font-weight: 700; font-size: .78rem; letter-spacing: .12em; text-transform: uppercase; color: var(--sun-d); margin-bottom: .75rem; }
        .h2 { font-family: 'Fraunces', serif; font-weight: 800; color: var(--navy); font-size: clamp(1.9rem, 4vw, 2.9rem); line-height: 1.15; letter-spacing: -.01em; }
        .section-head { margin-bottom: 3rem; }
        .section-head.row { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }

        .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5rem; align-items: center; }
        .about-visual { position: relative; }
        .photo-tall { aspect-ratio: 4/5; border-radius: 120px 28px 28px 28px; background: linear-gradient(135deg, var(--rose), #FFC4D0); }
        .sticker { position: absolute; right: -1rem; bottom: 2rem; background: var(--sun); color: var(--navy); font-family: 'Fraunces', serif; line-height: 1.3; padding: 1rem 1.4rem; border-radius: 20px; transform: rotate(4deg); box-shadow: 0 14px 30px rgba(242,158,11,.35); font-size: 1rem; }
        .lead { font-size: 1.2rem; line-height: 1.6; color: var(--navy); margin: 1.25rem 0 1rem; font-weight: 600; }
        .body { font-size: 1rem; line-height: 1.8; color: var(--muted); }

        .approach { background: #fff; border-radius: 48px 48px 0 0; }
        .approach-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
        .card { padding: 1.75rem 1.5rem; border-radius: 28px; transition: transform .3s ease, box-shadow .3s ease; }
        .card:hover { transform: translateY(-8px) rotate(-1deg); box-shadow: 0 18px 40px rgba(27,42,74,.12); }
        .tone-sun { background: var(--butter); } .tone-sky { background: var(--sky); } .tone-leaf { background: var(--leaf); } .tone-rose { background: var(--rose); }
        .card-icon { width: 54px; height: 54px; border-radius: 18px; background: #fff; display: grid; place-items: center; font-size: 1.6rem; margin-bottom: 1.1rem; }
        .card h3 { font-family: 'Fraunces', serif; font-size: 1.2rem; color: var(--navy); margin-bottom: .5rem; }
        .card p { font-size: .92rem; line-height: 1.7; color: var(--ink); }

        .day { background: #fff; padding-top: 2rem; }
        .timeline { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; position: relative; }
        .timeline::before { content: ''; position: absolute; top: 22px; left: 5%; right: 5%; border-top: 3px dashed #F0D9A8; }
        .step { position: relative; padding-top: 3.5rem; }
        .step-num { position: absolute; top: 0; left: 0; width: 46px; height: 46px; border-radius: 50%; background: var(--sun); color: var(--navy); font-family: 'Fraunces', serif; font-weight: 800; display: grid; place-items: center; box-shadow: 0 0 0 6px #fff; }
        .step-time { display: block; font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--sun-d); margin-bottom: .35rem; }
        .step h3 { font-family: 'Fraunces', serif; font-size: 1.15rem; color: var(--navy); margin-bottom: .4rem; }
        .step p { font-size: .92rem; line-height: 1.65; color: var(--muted); }

        .gallery { background: var(--cream); }
        .gallery-grid { display: grid; grid-template-columns: 2fr 1fr 1fr; grid-template-rows: 220px 220px; gap: 1rem; }
        .tile { border-radius: 26px; border: 5px solid #fff; box-shadow: 0 10px 28px rgba(27,42,74,.1); display: flex; align-items: flex-end; padding: 1rem 1.2rem; font-weight: 700; color: var(--navy); font-size: .9rem; transition: transform .3s ease; }
        .tile:hover { transform: scale(1.03) rotate(-1deg); }
        .tile:first-child { grid-row: 1 / 3; }
        .g1 { background: linear-gradient(135deg, var(--sky), #AFD3F5); }
        .g2 { background: linear-gradient(135deg, var(--leaf), #B6E3B1); }
        .g3 { background: linear-gradient(135deg, var(--butter), #FFE08A); }
        .g4 { background: linear-gradient(135deg, var(--rose), #FFC4D0); }
        .g5 { background: linear-gradient(135deg, #E4DAFF, #C9B8F5); }

        .cta { padding-top: 1rem; background: var(--cream); }
        .cta-card { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; background: var(--navy); border-radius: 36px; padding: 3.25rem; position: relative; overflow: hidden; }
        .cta-card::before { content: ''; position: absolute; right: -60px; top: -80px; width: 260px; height: 260px; border-radius: 50%; background: var(--sun); opacity: .18; }
        .cta-h { font-family: 'Fraunces', serif; color: #fff; font-size: clamp(1.7rem, 3.2vw, 2.4rem); line-height: 1.2; margin-bottom: .5rem; }
        .cta-p { color: rgba(255,255,255,.75); font-size: 1rem; }
        .cta-actions { position: relative; display: flex; gap: 1rem; flex-wrap: wrap; }

        .footer { background: var(--navy); padding: 2.75rem 0 2rem; }
        .footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }
        .footer-brand { font-family: 'Fraunces', serif; font-weight: 700; font-size: 1.2rem; color: #fff; }
        .footer-brand span { color: var(--sun); }
        .footer-tag { font-size: .8rem; color: rgba(255,255,255,.6); margin-top: .2rem; }
        .footer-links { display: flex; gap: 1.75rem; flex-wrap: wrap; }
        .footer-link { color: rgba(255,255,255,.8); font-size: .9rem; font-weight: 600; text-decoration: none; }
        .footer-link:hover { color: var(--sun); }
        .footer-copy { font-size: .78rem; color: rgba(255,255,255,.5); }

        @media (max-width: 1024px) {
          .nav-links { display: none; } .burger { display: flex; }
          .approach-grid { grid-template-columns: repeat(2, 1fr); }
          .timeline { grid-template-columns: repeat(2, 1fr); row-gap: 2.5rem; }
          .timeline::before { display: none; }
        }
        @media (max-width: 820px) {
          .hero { padding-top: 7rem; }
          .hero-grid, .about-grid { grid-template-columns: 1fr; gap: 2.5rem; }
          .hero-visual { min-height: 380px; }
          .photo-main { height: 320px; }
          .about-visual { max-width: 380px; }
          .section { padding: 4.5rem 0; }
          .gallery-grid { grid-template-columns: 1fr 1fr; grid-template-rows: 170px 170px 170px; }
          .tile:first-child { grid-row: auto; }
          .tile.g5 { display: none; }
          .cta-card { padding: 2.25rem; }
        }
        @media (max-width: 560px) {
          .brand-logo { height: 46px; }
          .container { padding: 0 1.1rem; }
          .approach-grid, .timeline { grid-template-columns: 1fr; }
          .stats { padding: 1rem .5rem; }
          .stat b { font-size: 1.8rem; }
          .stat span { font-size: .72rem; }
          .gallery-grid { grid-template-rows: 150px 150px 150px; }
          .footer-inner { flex-direction: column; align-items: flex-start; }
          .sticker { right: 0; }
        }
      `}</style>
    </div>
  )
}