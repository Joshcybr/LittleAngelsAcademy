'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/events', label: 'Events' },
]

const VALUES = [
  { icon: '🌱', title: 'Play-based learning', desc: 'Joyful, structured play builds language, numeracy and confidence at each child’s own pace.', tone: 'sun' },
  { icon: '🤍', title: 'Safe & inclusive', desc: 'Every child is seen, celebrated and cared for exactly as they are.', tone: 'sky' },
  { icon: '🤝', title: 'Family partnership', desc: 'Open, honest, regular communication, because parents are our partners.', tone: 'leaf' },
  { icon: '🎓', title: 'Qualified educators', desc: 'A trained, certified and genuinely passionate team looks after your child.', tone: 'rose' },
]

const STEPS = [
  { title: 'Get in touch', desc: 'Send us a message or give us a call and tell us a little about your child.' },
  { title: 'Visit & meet us', desc: 'Come and see our classrooms, meet our team and ask us anything.' },
  { title: 'Settle in', desc: 'We help your child ease into the routine, gently and at their own pace.' },
]

export default function About() {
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
                className={`nav-link ${n.href === '/about' ? 'active' : ''}`}
                aria-current={n.href === '/about' ? 'page' : undefined}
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
            <Link href="/">Home</Link> <span>/</span> <b>About</b>
          </nav>
          <h1 className="hero-h1">
            About <span className="hl">Little Angels.</span>
          </h1>
          <p className="hero-p">
            A warm, nurturing early learning environment where curiosity is celebrated
            and every child is seen for who they truly are.
          </p>
        </div>
      </section>

      {/* ── Story ── */}
      <section className="section story">
        <div className="container story-grid">
          <div className="story-visual reveal">
            <div className="photo photo-tall"><span>Your school photo here</span></div>
            <div className="sticker">Built on <b>love</b>,<br />guided by <b>learning</b></div>
          </div>
          <div className="story-text reveal">
            <span className="eyebrow">Our story</span>
            <h2 className="h2">Where the first years feel like home.</h2>
            <p className="lead">
              Little Angels Academy was founded on a single belief: the first years of a
              child’s life set the foundation for everything that follows.
            </p>
            <p className="body">
              We combine structured early-childhood education with the warmth of a nurturing
              home environment. Our approach is play-based and child-centred. Every activity is
              thoughtfully designed to build confidence, language and social skills at each
              child’s own pace.
            </p>
            <p className="body">
              For us, a school is more than a classroom. It’s a place where children feel safe,
              parents feel heard, and every small milestone is celebrated.
            </p>
          </div>
        </div>
      </section>

      {/* ── Mission & vision ── */}
      <section className="section mv">
        <div className="container mv-grid">
          <article className="mv-card mv-sun reveal">
            <span className="mv-icon">🎯</span>
            <h3>Our mission</h3>
            <p>
              To give every child a safe, joyful and stimulating start to learning, led by
              qualified educators and shaped by a true partnership with families.
            </p>
          </article>
          <article className="mv-card mv-sky reveal" style={{ transitionDelay: '.1s' }}>
            <span className="mv-icon">🌈</span>
            <h3>Our vision</h3>
            <p>
              A community where every child grows into a confident, curious and caring
              learner who is ready for the road ahead.
            </p>
          </article>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="section values">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">What we stand for</span>
            <h2 className="h2">Our approach to early learning.</h2>
          </div>
          <div className="values-grid">
            {VALUES.map((v, i) => (
              <article key={v.title} className={`card tone-${v.tone} reveal`} style={{ transitionDelay: `${i * 0.08}s` }}>
                <div className="card-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="stats-band">
        <div className="container">
          <div className="stats reveal">
            <div className="stat"><b>6+</b><span>Years of care</span></div>
            <div className="stat"><b>36+</b><span>Happy learners</span></div>
            <div className="stat"><b>4+</b><span>Qualified teachers</span></div>
          </div>
        </div>
      </section>

      {/* ── Joining ── */}
      <section className="section join">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">Joining our family</span>
            <h2 className="h2">Getting started is easy.</h2>
          </div>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section cta">
        <div className="container">
          <div className="cta-card reveal">
            <div>
              <h2 className="cta-h">Come and see us for yourself.</h2>
              <p className="cta-p">Visit in person or send a message. We’d love to show you around.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact" className="btn btn-sun">Get in touch</Link>
              <Link href="/gallery" className="btn btn-ghost-light">See the gallery</Link>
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
          <div className="footer-copy">© {new Date().getFullYear()} Little Angels Academy. All rights reserved.</div>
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

        .reveal { opacity: 0; transform: translateY(28px); transition: opacity .6s ease, transform .6s ease; }
        .reveal.visible { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }

        .btn { display: inline-block; padding: .85rem 1.7rem; border-radius: 999px; font-weight: 700; font-size: .95rem; text-decoration: none; cursor: pointer; border: 2px solid transparent; transition: transform .2s ease, box-shadow .2s ease, background .2s ease; }
        .btn:hover { transform: translateY(-3px); }
        .btn-sm { padding: .55rem 1.2rem; font-size: .88rem; }
        .btn-sun { background: var(--sun); color: var(--navy); box-shadow: 0 6px 0 var(--sun-d); }
        .btn-sun:hover { box-shadow: 0 9px 0 var(--sun-d); }
        .btn-ghost-light { background: transparent; color: #fff; border-color: rgba(255,255,255,.7); }
        .btn-ghost-light:hover { background: rgba(255,255,255,.15); }

        /* Nav */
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
        .nav-link:hover::after, .nav-link.active::after { width: 100%; }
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

        /* Page hero */
        .hero { position: relative; padding: 9.5rem 0 4.5rem; overflow: hidden; background: linear-gradient(180deg, var(--butter) 0%, var(--cream) 100%); }
        .shape { position: absolute; border-radius: 50%; pointer-events: none; }
        .shape-a { width: 380px; height: 380px; right: -110px; top: -90px; background: var(--sky); opacity: .7; }
        .shape-b { width: 220px; height: 220px; left: -70px; bottom: -40px; background: var(--rose); opacity: .7; }
        .hero-inner { position: relative; }
        .crumbs { font-size: .85rem; font-weight: 600; color: var(--muted); margin-bottom: 1.25rem; }
        .crumbs a { color: var(--navy); text-decoration: none; }
        .crumbs a:hover { color: var(--sun-d); }
        .crumbs span { margin: 0 .35rem; opacity: .5; }
        .crumbs b { color: var(--navy); }
        .hero-h1 { font-family: 'Fraunces', serif; font-weight: 800; color: var(--navy); font-size: clamp(2.6rem, 6vw, 4.2rem); line-height: 1.05; letter-spacing: -.02em; margin-bottom: 1.25rem; }
        .hl { position: relative; display: inline-block; z-index: 0; }
        .hl::after { content: ''; position: absolute; left: -4px; right: -4px; bottom: 4px; height: 38%; background: var(--sun); border-radius: 8px; z-index: -1; transform: rotate(-1deg); }
        .hero-p { font-size: 1.15rem; line-height: 1.7; color: var(--muted); max-width: 34rem; }

        .section { padding: 5.5rem 0; }
        .eyebrow { display: inline-block; font-weight: 700; font-size: .78rem; letter-spacing: .12em; text-transform: uppercase; color: var(--sun-d); margin-bottom: .75rem; }
        .h2 { font-family: 'Fraunces', serif; font-weight: 800; color: var(--navy); font-size: clamp(1.9rem, 4vw, 2.8rem); line-height: 1.15; letter-spacing: -.01em; }
        .section-head { margin-bottom: 3rem; }

        /* Story */
        .story { padding-top: 3rem; }
        .story-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5rem; align-items: center; }
        .story-visual { position: relative; }
        .photo { display: grid; place-items: center; text-align: center; color: rgba(27,42,74,.45); font-family: 'Fraunces', serif; font-size: .95rem; border: 6px solid #fff; box-shadow: 0 20px 50px rgba(27,42,74,.15); }
        .photo-tall { aspect-ratio: 4/5; border-radius: 120px 28px 28px 28px; background: linear-gradient(135deg, var(--rose), #FFC4D0); }
        .sticker { position: absolute; right: -1rem; bottom: 2rem; background: var(--sun); color: var(--navy); font-family: 'Fraunces', serif; line-height: 1.3; padding: 1rem 1.4rem; border-radius: 20px; transform: rotate(4deg); box-shadow: 0 14px 30px rgba(242,158,11,.35); }
        .lead { font-size: 1.2rem; line-height: 1.6; color: var(--navy); margin: 1.25rem 0 1rem; font-weight: 600; }
        .body { font-size: 1rem; line-height: 1.8; color: var(--muted); margin-bottom: 1rem; }

        /* Mission / vision */
        .mv { padding-top: 1rem; }
        .mv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .mv-card { border-radius: 32px; padding: 2.5rem; transition: transform .3s ease, box-shadow .3s ease; }
        .mv-card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(27,42,74,.12); }
        .mv-sun { background: var(--butter); } .mv-sky { background: var(--sky); }
        .mv-icon { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 18px; background: #fff; font-size: 1.7rem; margin-bottom: 1.25rem; }
        .mv-card h3 { font-family: 'Fraunces', serif; font-size: 1.5rem; color: var(--navy); margin-bottom: .6rem; }
        .mv-card p { font-size: 1.02rem; line-height: 1.75; color: var(--ink); }

        /* Values */
        .values { background: #fff; border-radius: 48px 48px 0 0; }
        .values-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
        .card { padding: 1.75rem 1.5rem; border-radius: 28px; transition: transform .3s ease, box-shadow .3s ease; }
        .card:hover { transform: translateY(-8px) rotate(-1deg); box-shadow: 0 18px 40px rgba(27,42,74,.12); }
        .tone-sun { background: var(--butter); } .tone-sky { background: var(--sky); } .tone-leaf { background: var(--leaf); } .tone-rose { background: var(--rose); }
        .card-icon { width: 54px; height: 54px; border-radius: 18px; background: #fff; display: grid; place-items: center; font-size: 1.6rem; margin-bottom: 1.1rem; }
        .card h3 { font-family: 'Fraunces', serif; font-size: 1.2rem; color: var(--navy); margin-bottom: .5rem; }
        .card p { font-size: .92rem; line-height: 1.7; color: var(--ink); }

        /* Stats */
        .stats-band { background: #fff; padding: 0 0 4rem; }
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; background: var(--navy); border-radius: 28px; padding: 2rem 1.5rem; }
        .stat { text-align: center; }
        .stat + .stat { border-left: 2px dashed rgba(255,255,255,.2); }
        .stat b { display: block; font-family: 'Fraunces', serif; font-size: 2.6rem; color: var(--sun); line-height: 1.1; }
        .stat span { font-size: .88rem; color: rgba(255,255,255,.8); font-weight: 600; }

        /* Joining */
        .join { background: #fff; padding-top: 2rem; }
        .steps { list-style: none; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; position: relative; }
        .steps::before { content: ''; position: absolute; top: 22px; left: 8%; right: 8%; border-top: 3px dashed #F0D9A8; }
        .step { position: relative; padding-top: 3.5rem; }
        .step-num { position: absolute; top: 0; left: 0; width: 46px; height: 46px; border-radius: 50%; background: var(--sun); color: var(--navy); font-family: 'Fraunces', serif; font-weight: 800; display: grid; place-items: center; box-shadow: 0 0 0 6px #fff; }
        .step h3 { font-family: 'Fraunces', serif; font-size: 1.2rem; color: var(--navy); margin-bottom: .4rem; }
        .step p { font-size: .95rem; line-height: 1.7; color: var(--muted); max-width: 20rem; }

        /* CTA */
        .cta { background: var(--cream); padding-top: 5rem; }
        .cta-card { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; background: var(--navy); border-radius: 36px; padding: 3.25rem; position: relative; overflow: hidden; }
        .cta-card::before { content: ''; position: absolute; right: -60px; top: -80px; width: 260px; height: 260px; border-radius: 50%; background: var(--sun); opacity: .18; }
        .cta-h { font-family: 'Fraunces', serif; color: #fff; font-size: clamp(1.7rem, 3.2vw, 2.4rem); line-height: 1.2; margin-bottom: .5rem; }
        .cta-p { color: rgba(255,255,255,.75); font-size: 1rem; }
        .cta-actions { position: relative; display: flex; gap: 1rem; flex-wrap: wrap; }

        /* Footer */
        .footer { background: var(--navy); padding: 2.75rem 0 2rem; border-top: 1px solid rgba(255,255,255,.06); }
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
          .values-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 820px) {
          .hero { padding: 8rem 0 3.5rem; }
          .story-grid, .mv-grid { grid-template-columns: 1fr; gap: 2.5rem; }
          .mv-grid { gap: 1.25rem; }
          .story-visual { max-width: 380px; }
          .section { padding: 4rem 0; }
          .steps { grid-template-columns: 1fr; row-gap: 2.5rem; }
          .steps::before { display: none; }
          .cta-card { padding: 2.25rem; }
        }
        @media (max-width: 560px) {
          .brand-logo { height: 46px; }
          .container { padding: 0 1.1rem; }
          .values-grid { grid-template-columns: 1fr; }
          .stats { padding: 1.5rem .5rem; }
          .stat b { font-size: 1.9rem; }
          .stat span { font-size: .72rem; }
          .mv-card { padding: 2rem 1.5rem; }
          .footer-inner { flex-direction: column; align-items: flex-start; }
          .sticker { right: 0; }
        }
      `}</style>
    </div>
  )
}