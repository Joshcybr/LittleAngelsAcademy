'use client'

import '../admin.css'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabase'

// ─── Edit these once ────────────────────────────────────────────────
const SCHOOL = {
  name: 'Little Angels Academy',
  logo: '/little-angels-logo.jpg', // file lives in /public
  address: ['82 Kudu Avenue', 'Lotus River, 7941', 'Cape Town'],
  phone: '+27 62 450 2277',
  email: 'littleangelsacademy451@gmail.com',
  bank: {
    bank: 'Your Bank',
    holder: 'Little Angels Academy',
    account: '0000000000',
    branch: '000000',
  },
}
const CURRENCY = 'R'
const FOOTER = 'Thank you for trusting us with your child.'
// ────────────────────────────────────────────────────────────────────

type DocType = 'invoice' | 'receipt'
type Item = { id: number; description: string; qty: number; price: number }

const money = (n: number) =>
  `${CURRENCY} ${n.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const today = () => new Date().toISOString().slice(0, 10)
const addDays = (iso: string, d: number) => {
  const dt = new Date(iso)
  dt.setDate(dt.getDate() + d)
  return dt.toISOString().slice(0, 10)
}
const prettyDate = (iso: string) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

let uid = 1
const blankItem = (): Item => ({ id: uid++, description: '', qty: 1, price: 0 })

export default function AdminBilling() {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  const [type, setType] = useState<DocType>('invoice')
  const [issued, setIssued] = useState<string | null>(null) // set once a number is assigned
  const [issuing, setIssuing] = useState(false)
  const [error, setError] = useState('')
  const [date, setDate] = useState(today())
  const [dueDate, setDueDate] = useState(addDays(today(), 7))
  const [parent, setParent] = useState('')
  const [parentEmail, setParentEmail] = useState('')
  const [child, setChild] = useState('')
  const [items, setItems] = useState<Item[]>([{ id: uid++, description: 'Monthly school fees', qty: 1, price: 0 }])
  const [method, setMethod] = useState('EFT')
  const [notes, setNotes] = useState('')

  // Admin guard (same check as the login page)
  useEffect(() => {
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return router.replace('/admin/login')
      const { data: ok } = await supabase.rpc('is_admin')
      if (!ok) { await supabase.auth.signOut(); return router.replace('/admin/login') }
      setReady(true)
    })()
  }, [router])


  function updateItem(id: number, patch: Partial<Item>) {
    setItems(list => list.map(i => (i.id === id ? { ...i, ...patch } : i)))
  }

  function reset() {
    setIssued(null)
    setError('')
    setDate(today())
    setDueDate(addDays(today(), 7))
    setParent(''); setParentEmail(''); setChild(''); setNotes('')
    setItems([blankItem()])
  }

  // Assigns the next number on the server (atomic, never repeats), saves a copy, then prints.
  // Once issued the form locks, so printing again reuses the same number.
  async function issueAndPrint() {
    setError('')
    let num = issued
    if (!num) {
      if (!parent.trim()) return setError('Enter the parent’s name first.')
      if (total <= 0) return setError('Add at least one item with a price.')
      setIssuing(true)
      const { data, error: err } = await supabase.rpc('issue_document', {
        p_type: type,
        p_total: total,
        p_payload: { parent, parentEmail, child, date, dueDate, method, notes, items: rows },
      })
      setIssuing(false)
      if (err || !data) return setError('Could not create the number. Check your connection and try again.')
      num = data as string
      flushSync(() => setIssued(num))
    }
    const prev = document.title
    document.title = `${num} - ${parent}`
    window.print()
    document.title = prev
  }

  const total = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0)
  const isInvoice = type === 'invoice'
  const rows = items.filter(i => i.description.trim() || i.price)

  if (!ready) return <div className="adm"><p className="adm-sub" style={{ padding: 24 }}>Loading…</p></div>

  return (
    <div className="adm bill">
      <style>{css}</style>

      <header className="bill-top no-print">
        <div>
          <h1>Invoices &amp; receipts</h1>
          <p className="adm-sub">Fill in the details, check the preview, then print or save as PDF.</p>
        </div>
        <a className="adm-btn" href="/admin">Back to admin</a>
      </header>

      <div className="bill-layout">
        {/* ─── Form ─── */}
        <section className="bill-form no-print">
          {issued && (
            <div className="bill-issued">
              <strong>{issued}</strong> has been issued and saved. Fields are locked so the number always matches the document. Choose “Start new” to make another.
            </div>
          )}
          <fieldset disabled={!!issued} className="bill-fs">
          <div className="bill-seg" role="tablist" aria-label="Document type">
            <button role="tab" aria-selected={isInvoice} className={isInvoice ? 'on' : ''} onClick={() => setType('invoice')}>Invoice</button>
            <button role="tab" aria-selected={!isInvoice} className={!isInvoice ? 'on' : ''} onClick={() => setType('receipt')}>Receipt</button>
          </div>

          <div className="bill-grid">
            <label>Date
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </label>
            {isInvoice ? (
              <label>Due date
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </label>
            ) : (
              <label>Payment method
                <select value={method} onChange={e => setMethod(e.target.value)}>
                  <option>EFT</option><option>Cash</option><option>Card</option><option>SnapScan</option><option>Other</option>
                </select>
              </label>
            )}
          </div>

          <h2>Parent</h2>
          <div className="bill-grid">
            <label>Parent / guardian name
              <input value={parent} onChange={e => setParent(e.target.value)} autoComplete="off" />
            </label>
            <label>Email (optional)
              <input type="email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} />
            </label>
            <label>Child’s name
              <input value={child} onChange={e => setChild(e.target.value)} autoComplete="off" />
            </label>
          </div>

          <h2>Items</h2>
          <div className="bill-items">
            {items.map(i => (
              <div className="bill-item" key={i.id}>
                <label className="d">Description
                  <input value={i.description} onChange={e => updateItem(i.id, { description: e.target.value })} placeholder="e.g. School fees – March" />
                </label>
                <label className="q">Qty
                  <input type="number" min="0" inputMode="decimal" value={i.qty} onChange={e => updateItem(i.id, { qty: Number(e.target.value) })} />
                </label>
                <label className="p">Price ({CURRENCY})
                  <input type="number" min="0" step="0.01" inputMode="decimal" value={i.price || ''} onChange={e => updateItem(i.id, { price: Number(e.target.value) })} />
                </label>
                <button className="bill-x" aria-label="Remove item" disabled={items.length === 1} onClick={() => setItems(l => l.filter(x => x.id !== i.id))}>×</button>
              </div>
            ))}
          </div>
          <button className="adm-btn" onClick={() => setItems(l => [...l, blankItem()])}>Add item</button>

          <label className="bill-notes">Notes (optional)
            <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Fees cover March 2026" />
          </label>

          </fieldset>

          <p className="bill-hint">The {isInvoice ? 'invoice' : 'receipt'} number is assigned automatically when you issue it.</p>
          {error && <div className="adm-error">{error}</div>}

          <div className="bill-actions">
            <button className="adm-btn adm-btn-primary" disabled={issuing} onClick={issueAndPrint}>
              {issuing ? 'Issuing…' : issued ? 'Print again' : 'Issue and print'}
            </button>
            <button className="adm-btn" onClick={reset}>Start new</button>
          </div>
        </section>

        {/* ─── Preview (this is what prints) ─── */}
        <section className="bill-preview">
          <article className="bill-paper" id="bill-paper">
            <div className="bp-head">
              <div className="bp-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="bp-logo" src={SCHOOL.logo} alt={`${SCHOOL.name} logo`} />
                <div>
                  <strong>{SCHOOL.name}</strong>
                  {SCHOOL.address.map(l => <div key={l}>{l}</div>)}
                  <div>{SCHOOL.phone}</div>
                  <div>{SCHOOL.email}</div>
                </div>
              </div>
              <div className="bp-title">
                <h2>{isInvoice ? 'Invoice' : 'Receipt'}</h2>
                <dl>
                  <dt>Number</dt><dd>{issued || 'Assigned on issue'}</dd>
                  <dt>Date</dt><dd>{prettyDate(date)}</dd>
                  {isInvoice && <><dt>Due</dt><dd>{prettyDate(dueDate)}</dd></>}
                </dl>
              </div>
            </div>

            <div className="bp-to">
              <div className="bp-label">{isInvoice ? 'Billed to' : 'Received from'}</div>
              <strong>{parent || 'Parent name'}</strong>
              {parentEmail && <div>{parentEmail}</div>}
              {child && <div>Child: {child}</div>}
            </div>

            <table className="bp-table">
              <thead>
                <tr><th>Description</th><th className="r">Qty</th><th className="r">Price</th><th className="r">Amount</th></tr>
              </thead>
              <tbody>
                {(rows.length ? rows : [{ id: 0, description: '—', qty: 0, price: 0 }]).map(i => (
                  <tr key={i.id}>
                    <td>{i.description}</td>
                    <td className="r">{i.qty || ''}</td>
                    <td className="r">{i.price ? money(i.price) : ''}</td>
                    <td className="r">{i.price ? money((i.qty || 0) * i.price) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bp-total">
              <div>{isInvoice ? 'Total due' : 'Total received'}</div>
              <div>{money(total)}</div>
            </div>

            {!isInvoice && (
              <div className="bp-paid">
                <span>Paid in full</span> by {method.toLowerCase()} on {prettyDate(date)}
              </div>
            )}

            {isInvoice && (
              <div className="bp-bank">
                <div className="bp-label">Payment details</div>
                <div>{SCHOOL.bank.bank} · Account name: {SCHOOL.bank.holder}</div>
                <div>Account number: {SCHOOL.bank.account} · Branch code: {SCHOOL.bank.branch}</div>
                <div>Reference: {issued || 'Invoice number'}</div>
              </div>
            )}

            {notes && <div className="bp-notes">{notes}</div>}

            <div className="bp-foot">{FOOTER}</div>
          </article>
        </section>
      </div>
    </div>
  )
}

const css = `
.bill { padding: 20px; max-width: 1280px; margin: 0 auto; }
.bill-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:20px; flex-wrap:wrap; }
.bill-top h1 { margin:0 0 2px; font-size:1.4rem; }
.bill-layout { display:grid; grid-template-columns: minmax(0,420px) minmax(0,1fr); gap:24px; align-items:start; }
@media (max-width: 960px) { .bill-layout { grid-template-columns: 1fr; } }

.bill-form { background:#fff; border:1px solid #e3e6ea; border-radius:12px; padding:18px; }
.bill-fs { border:0; padding:0; margin:0; min-width:0; }
.bill-fs:disabled { opacity:.65; }
.bill-issued { background:#e8f5ee; border:1px solid #b9dfc9; color:#1b4d33; border-radius:8px; padding:10px 12px; font-size:.85rem; margin-bottom:14px; }
.bill-hint { font-size:.8rem; color:#667280; margin:14px 0 0; }
.bill-form h2 { font-size:.95rem; margin:20px 0 8px; }
.bill-form label { display:flex; flex-direction:column; gap:4px; font-size:.8rem; color:#4a5560; }
.bill-form input, .bill-form select, .bill-form textarea { font:inherit; font-size:.95rem; padding:9px 10px; border:1px solid #cfd5db; border-radius:8px; background:#fff; color:#111; width:100%; box-sizing:border-box; }
.bill-form input:focus-visible, .bill-form select:focus-visible, .bill-form textarea:focus-visible { outline:2px solid #2b5fd9; outline-offset:1px; }
.bill-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.bill-grid label:first-child:nth-last-child(3) { grid-column: 1 / -1; }
.bill-seg { display:grid; grid-template-columns:1fr 1fr; background:#eef0f3; padding:4px; border-radius:10px; margin-bottom:16px; }
.bill-seg button { border:0; background:transparent; padding:9px; border-radius:7px; font:inherit; font-weight:600; cursor:pointer; color:#4a5560; }
.bill-seg button.on { background:#fff; color:#111; box-shadow:0 1px 3px rgba(0,0,0,.15); }
.bill-items { display:flex; flex-direction:column; gap:10px; margin-bottom:10px; }
.bill-item { display:grid; grid-template-columns: 1fr 64px 96px 32px; gap:8px; align-items:end; }
.bill-item .d { grid-column: 1 / 4; }
.bill-item .q { grid-column: 1; max-width:100px; }
.bill-item .p { grid-column: 2 / 4; }
.bill-item .bill-x { grid-column: 4; grid-row: 1; }
.bill-x { height:38px; border:1px solid #cfd5db; background:#fff; border-radius:8px; font-size:1.2rem; cursor:pointer; color:#8a3b3b; }
.bill-x:disabled { opacity:.35; cursor:not-allowed; }
.bill-notes { margin-top:16px; }
.bill-actions { display:flex; gap:10px; margin-top:18px; flex-wrap:wrap; }

.bill-preview { overflow-x:auto; }
.bill-paper { background:#fff; color:#1b2430; width:100%; max-width:794px; min-height:560px; margin:0 auto; padding:44px 48px; box-sizing:border-box; border:1px solid #e3e6ea; border-radius:4px; box-shadow:0 8px 30px rgba(20,30,50,.08); font-size:13px; line-height:1.5; }
.bp-head { display:flex; justify-content:space-between; gap:24px; padding-bottom:22px; border-bottom:2px solid #1b2430; }
.bp-brand { display:flex; gap:18px; align-items:center; }
.bp-brand strong { font-size:15px; }
.bp-logo { width:112px; height:auto; flex:none; align-self:flex-start; object-fit:contain; }
.bp-title { text-align:right; }
.bp-title h2 { margin:0 0 6px; font-size:28px; font-weight:700; letter-spacing:.5px; }
.bp-title dl { display:grid; grid-template-columns:auto auto; gap:2px 14px; margin:0; justify-content:end; }
.bp-title dt { color:#667280; text-align:right; }
.bp-title dd { margin:0; font-weight:600; text-align:right; }
.bp-label { color:#667280; font-size:12px; margin-bottom:3px; }
.bp-to { margin:24px 0; }
.bp-to strong { font-size:15px; }
.bp-table { width:100%; border-collapse:collapse; }
.bp-table th { text-align:left; font-weight:600; padding:9px 8px; background:#f2f4f7; border-bottom:1px solid #d6dbe1; }
.bp-table td { padding:10px 8px; border-bottom:1px solid #e8ebef; vertical-align:top; }
.bp-table .r { text-align:right; white-space:nowrap; }
.bp-total { display:flex; justify-content:space-between; margin:18px 0 0 auto; width:min(300px,100%); padding:12px 10px; background:#1b2430; color:#fff; font-weight:700; font-size:15px; border-radius:4px; }
.bp-paid { margin-top:16px; text-align:right; color:#4a5560; }
.bp-paid span { color:#1f7a4d; font-weight:700; }
.bp-bank { margin-top:28px; padding:12px 14px; background:#f2f4f7; border-radius:4px; }
.bp-notes { margin-top:20px; white-space:pre-wrap; color:#4a5560; }
.bp-foot { margin-top:36px; padding-top:14px; border-top:1px solid #e3e6ea; text-align:center; color:#667280; }

@media (max-width: 600px) { .bill-paper { padding:24px 18px; } .bp-head { flex-direction:column; } .bp-title { text-align:left; } .bp-title dl { justify-content:start; } .bp-title dt, .bp-title dd { text-align:left; } }

@media print {
  @page { size: A4; margin: 14mm; }
  body * { visibility: hidden !important; }
  .bill-paper, .bill-paper * { visibility: visible !important; }
  .bill-paper { position: absolute; left:0; top:0; width:100%; max-width:none; margin:0; padding:0; border:0; box-shadow:none; border-radius:0; }
  .no-print { display:none !important; }
  .bp-logo, .bp-total, .bp-table th, .bp-bank { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`