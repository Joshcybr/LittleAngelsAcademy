'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'
import { CATEGORIES } from '../../lib/categories'

type Photo = { id: string; created_at: string; path: string; url: string; caption: string | null; category: string }

// Shrinks big phone photos to max 1600px JPEG before uploading
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const w = Math.round(bmp.width * scale)
    const h = Math.round(bmp.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob(b => (b ? res(b) : rej(new Error('compress failed'))), 'image/jpeg', 0.82)
    )
  } catch {
    return file // fall back to the original if the browser can't read it
  }
}

export default function AdminPage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [caption, setCaption] = useState('')
  const [uploadCat, setUploadCat] = useState<string>(CATEGORIES[0].name)
  const [filter, setFilter] = useState<string>('All')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3000) }

  const load = useCallback(async () => {
    const { data } = await supabase.from('gallery_photos').select('*').order('created_at', { ascending: false })
    if (data) setPhotos(data as Photo[])
  }, [])

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.replace('/admin/login'); return }
      const { data: ok } = await supabase.rpc('is_admin')
      if (!ok) { await supabase.auth.signOut(); router.replace('/admin/login'); return }
      await load()
      setReady(true)
    })()
  }, [router, load])

  async function upload(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    let done = 0
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/') || file.size > 30 * 1024 * 1024) {
        flash(`${file.name}: images under 30 MB only`)
        continue
      }
      const blob = await shrink(file)
      const isJpg = blob.type === 'image/jpeg'
      const ext = isJpg ? 'jpg' : (file.name.split('.').pop() || 'jpg').toLowerCase()
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      const up = await supabase.storage.from('gallery').upload(path, blob, {
        cacheControl: '31536000',
        contentType: isJpg ? 'image/jpeg' : file.type,
      })
      if (up.error) { flash(up.error.message); continue }
      const { data } = supabase.storage.from('gallery').getPublicUrl(path)
      const ins = await supabase.from('gallery_photos').insert({
        path, url: data.publicUrl, caption: caption.trim() || null, category: uploadCat,
      })
      if (ins.error) { flash(ins.error.message); continue }
      done++
    }
    setCaption('')
    await load()
    setBusy(false)
    if (done) flash(`${done} photo${done > 1 ? 's' : ''} added to ${uploadCat}`)
  }

  async function moveCategory(p: Photo, category: string) {
    const { error } = await supabase.from('gallery_photos').update({ category }).eq('id', p.id)
    if (error) return flash(error.message)
    setPhotos(list => list.map(x => (x.id === p.id ? { ...x, category } : x)))
  }

  async function removePhoto(p: Photo) {
    if (!confirm('Delete this photo?')) return
    await supabase.storage.from('gallery').remove([p.path])
    const { error } = await supabase.from('gallery_photos').delete().eq('id', p.id)
    if (error) return flash(error.message)
    setPhotos(list => list.filter(x => x.id !== p.id))
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.replace('/admin/login')
  }

  if (!ready) {
    return (
      <>
        <style>{css}</style>
        <div className="ad ad-loading">Loading…</div>
      </>
    )
  }

  const shown = photos.filter(p => filter === 'All' || p.category === filter)

  return (
    <>
      <style>{css}</style>
      <div className="ad">
        <header className="ad-top">
          <div className="ad-top-in">
            <Link href="/admin" className="ad-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/little-angels-logo.jpg" alt="Little Angels Academy" />
              <span>Admin</span>
            </Link>

            <nav className="ad-nav" aria-label="Admin sections">
              <Link href="/admin" className="on" aria-current="page">Gallery</Link>
              <Link href="/admin/billing">Invoices &amp; receipts</Link>
            </nav>

            <div className="ad-right">
              <Link href="/" className="ad-text-btn">View site</Link>
              <button className="ad-text-btn" onClick={signOut}>Sign out</button>
            </div>
          </div>
        </header>

        <main className="ad-main">
          <div className="ad-title">
            <h1>Gallery</h1>
            <p>{photos.length} {photos.length === 1 ? 'photo' : 'photos'} · shown on the public Gallery page</p>
          </div>

          {/* Upload */}
          <section className="ad-card ad-upload" aria-label="Add photos">
            <div className="ad-field">
              <label htmlFor="ad-cat">Category</label>
              <select id="ad-cat" value={uploadCat} onChange={e => setUploadCat(e.target.value)}>
                {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="ad-field grow">
              <label htmlFor="ad-cap">Caption (optional)</label>
              <input id="ad-cap" type="text" value={caption} maxLength={80} placeholder="e.g. Sports day 2026" onChange={e => setCaption(e.target.value)} />
            </div>
            <label className={`ad-btn primary ad-file${busy ? ' disabled' : ''}`}>
              {busy ? 'Uploading…' : 'Add photos'}
              <input type="file" accept="image/*" multiple disabled={busy} onChange={e => { upload(e.target.files); e.target.value = '' }} />
            </label>
          </section>

          {/* Filter */}
          <div className="ad-chips" role="group" aria-label="Filter by category">
            {['All', ...CATEGORIES.map(c => c.name)].map(c => {
              const n = c === 'All' ? photos.length : photos.filter(p => p.category === c).length
              return (
                <button key={c} className={filter === c ? 'on' : ''} aria-pressed={filter === c} onClick={() => setFilter(c)}>
                  {c} <span>{n}</span>
                </button>
              )
            })}
          </div>

          {/* Photos */}
          {shown.length === 0 ? (
            <div className="ad-empty">
              <strong>No photos here yet</strong>
              <span>Choose a category above and tap “Add photos”.</span>
            </div>
          ) : (
            <div className="ad-grid">
              {shown.map(p => (
                <article key={p.id} className="ad-tile">
                  <div className="ad-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.caption || 'Gallery photo'} loading="lazy" />
                    <button className="ad-del" aria-label="Delete photo" onClick={() => removePhoto(p)}>×</button>
                  </div>
                  <div className="ad-tile-body">
                    {p.caption && <p>{p.caption}</p>}
                    <select value={p.category} aria-label="Move to category" onChange={e => moveCategory(p, e.target.value)}>
                      {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {toast && <div className="ad-toast" role="status">{toast}</div>}
      </div>
    </>
  )
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Nunito+Sans:wght@400;600;700&display=swap');

.ad { --navy:#1B2A4A; --ink:#2B3550; --muted:#5B6478; --cream:#FFF8EE; --sun:#FFB938; --sun-d:#F29E0B; --line:#E8DFCB; --red:#b3261e;
  min-height:100vh; background:var(--cream); color:var(--ink); font-family:'Nunito Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.ad, .ad *, .ad *::before, .ad *::after { box-sizing:border-box; }
.ad h1, .ad p { margin:0; }
.ad-loading { display:grid; place-items:center; color:var(--muted); }
.ad button, .ad select, .ad input { font:inherit; }
.ad a:focus-visible, .ad button:focus-visible, .ad select:focus-visible, .ad input:focus-visible, .ad-file:focus-within { outline:3px solid var(--sun-d); outline-offset:2px; }

/* top bar */
.ad-top { background:#fff; border-bottom:1px solid var(--line); position:sticky; top:0; z-index:20; }
.ad-top-in { max-width:1100px; margin:0 auto; padding:10px 20px; display:flex; align-items:center; gap:20px; flex-wrap:wrap; }
.ad-brand { display:flex; align-items:center; gap:12px; text-decoration:none; color:var(--navy); font-family:'Fraunces', Georgia, serif; font-weight:700; font-size:1.2rem; }
.ad-brand img { height:44px; width:auto; border-radius:10px; display:block; }
.ad-nav { display:flex; gap:6px; margin-right:auto; }
.ad-nav a { padding:9px 16px; border-radius:999px; text-decoration:none; font-weight:700; font-size:.95rem; color:var(--navy); border:2px solid transparent; }
.ad-nav a:hover { background:#fff3d9; }
.ad-nav a.on { background:var(--navy); color:#fff; }
.ad-right { display:flex; gap:4px; align-items:center; }
.ad-text-btn { background:none; border:0; padding:10px 12px; border-radius:10px; font-weight:700; font-size:.92rem; color:var(--navy); text-decoration:none; cursor:pointer; }
.ad-text-btn:hover { background:#f3ecdc; }

@media (max-width:700px) {
  .ad-top-in { padding:10px 14px; gap:10px; }
  .ad-right { margin-left:auto; }
  .ad-nav { order:3; width:100%; margin:0; }
  .ad-nav a { flex:1; text-align:center; }
}

/* page */
.ad-main { max-width:1100px; margin:0 auto; padding:28px 20px 64px; }
.ad-title { margin-bottom:20px; }
.ad-title h1 { font-family:'Fraunces', Georgia, serif; font-weight:800; color:var(--navy); font-size:clamp(1.7rem, 4vw, 2.2rem); line-height:1.15; }
.ad-title p { color:var(--muted); margin-top:4px; }

.ad-card { background:#fff; border:1px solid var(--line); border-radius:18px; padding:18px; }
.ad-upload { display:flex; gap:14px; align-items:flex-end; flex-wrap:wrap; margin-bottom:20px; }
.ad-field { display:flex; flex-direction:column; gap:6px; min-width:180px; }
.ad-field.grow { flex:1; min-width:220px; }
.ad-field label { font-size:.82rem; font-weight:700; color:var(--muted); }
.ad select, .ad input[type="text"] { height:46px; padding:0 12px; border:2px solid var(--line); border-radius:12px; background:#fff; color:var(--ink); width:100%; }
.ad select:hover, .ad input[type="text"]:hover { border-color:#d8cba9; }

.ad-btn { display:inline-flex; align-items:center; justify-content:center; height:46px; padding:0 22px; border-radius:999px; font-weight:700; cursor:pointer; border:2px solid transparent; position:relative; }
.ad-btn.primary { background:var(--sun); color:var(--navy); box-shadow:0 4px 0 var(--sun-d); }
.ad-btn.primary:active { transform:translateY(2px); box-shadow:0 2px 0 var(--sun-d); }
.ad-btn.disabled { opacity:.6; cursor:progress; box-shadow:none; }
.ad-file input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; font-size:0; }
.ad-file.disabled input { cursor:progress; }

@media (max-width:700px) { .ad-upload .ad-btn { width:100%; } .ad-field { min-width:100%; } }

/* filter chips */
.ad-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
.ad-chips button { height:42px; padding:0 16px; border-radius:999px; border:2px solid var(--line); background:#fff; color:var(--navy); font-weight:700; font-size:.9rem; cursor:pointer; }
.ad-chips button span { color:var(--muted); font-weight:600; margin-left:4px; }
.ad-chips button:hover { border-color:var(--sun); }
.ad-chips button.on { background:var(--navy); border-color:var(--navy); color:#fff; }
.ad-chips button.on span { color:rgba(255,255,255,.75); }

/* photo grid */
.ad-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:16px; }
.ad-tile { background:#fff; border:1px solid var(--line); border-radius:16px; overflow:hidden; display:flex; flex-direction:column; }
.ad-img { position:relative; aspect-ratio:1 / 1; background:#efe6d2; }
.ad-img img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
.ad-del { position:absolute; top:8px; right:8px; width:40px; height:40px; border-radius:50%; border:0; background:rgba(27,42,74,.82); color:#fff; font-size:1.4rem; line-height:1; cursor:pointer; display:grid; place-items:center; }
.ad-del:hover { background:var(--red); }
.ad-tile-body { padding:10px; display:flex; flex-direction:column; gap:8px; }
.ad-tile-body p { font-size:.88rem; font-weight:600; color:var(--ink); overflow-wrap:anywhere; }
.ad-tile-body select { height:40px; font-size:.88rem; }

@media (max-width:560px) { .ad-grid { grid-template-columns:repeat(2, 1fr); gap:10px; } .ad-main { padding:20px 14px 56px; } }

.ad-empty { display:flex; flex-direction:column; gap:4px; align-items:center; text-align:center; padding:48px 20px; background:#fff; border:2px dashed var(--line); border-radius:18px; color:var(--muted); }
.ad-empty strong { color:var(--navy); font-size:1.05rem; }

.ad-toast { position:fixed; left:50%; bottom:24px; transform:translateX(-50%); background:var(--navy); color:#fff; padding:12px 20px; border-radius:999px; font-weight:600; font-size:.92rem; box-shadow:0 10px 30px rgba(27,42,74,.3); z-index:50; max-width:calc(100vw - 32px); }
`