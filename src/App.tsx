import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Hono } from 'hono'
import './style.css'
import { assessExpiry, localDate } from './core/expiry'

type Ingredient = {id:string, name:string, aliases:string[]}
type Item = {id:string, ingredientId:string|null, name:string, qtyLabel:string, expiryDate?:string}
const key = 'marvella.pantry.v1'
const local = new Hono().get('/catalog', async c => {
  const response = await fetch('./data/ingredient_catalog.json')
  if (!response.ok) return c.text('Catalog unavailable', 503)
  return c.json(await response.json())
})

const BrandMark = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <circle cx="20" cy="20" r="18" fill="#245C43"/>
    <path d="M20 9 C14 14, 14 22, 20 28 C26 22, 26 14, 20 9 Z" fill="#D9ED92"/>
    <path d="M20 12 L20 26" stroke="#173D2C" strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M16 18 Q20 16, 24 18" stroke="#173D2C" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
    <path d="M16 22 Q20 20, 24 22" stroke="#173D2C" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
  </svg>
);

function App() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [qty, setQty] = useState('')
  const [expiry, setExpiry] = useState('')
  const [editing, setEditing] = useState<string|null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (!Array.isArray(saved) || !saved.every(i => i && typeof i.id === 'string' && typeof i.name === 'string' && typeof i.qtyLabel === 'string' && (i.ingredientId === null || typeof i.ingredientId === 'string'))) throw Error()
      setItems(saved)
      setReady(true)
    } catch { setMessage('Saved pantry could not be read. Your stored data is preserved.') }
    Promise.resolve(local.request('/catalog')).then(r => r.json()).then(rows => {
      if (!Array.isArray(rows) || !rows.every(i => i && typeof i.id === 'string' && typeof i.name === 'string' && Array.isArray(i.aliases) && i.aliases.every((x:unknown) => typeof x === 'string'))) throw Error()
      setIngredients(rows)
    }).catch(() => setMessage('Catalog unavailable. Custom items are available.'))
  }, [])
  function save(next:Item[]) {
    try { localStorage.setItem(key, JSON.stringify(next)); setItems(next); setMessage('Pantry saved.'); return true }
    catch { setMessage('Could not save changes. Check browser storage.'); return false }
  }
  return <div className="shell"><aside><a className="brand" href="#overview"><BrandMark/>Marvella</a><nav aria-label="Pantry navigation"><a href="#overview">Overview</a><a href="#intake">Quick Add</a><a href="#inventory">Pantry Inventory</a></nav></aside><section className="workspace"><header id="overview" className="hero"><div><p>Pantry Triage</p><h1>Marvella Pantry</h1><p>{items.length} pantry {items.length === 1 ? 'item' : 'items'}</p></div>
    <figure><img src='/produce-photo.png' alt='Tomatoes, eggs and carrots'/><figcaption>AI-generated ingredient illustration</figcaption></figure></header><div className="panel"><h2 id="intake">{editing ? "Edit ingredient" : "Quick Add"}</h2><form onSubmit={e => {
      e.preventDefault()
      if (!ready || !name.trim()) return
      const match = ingredients.find(i => i.aliases.some(a => a.toLowerCase() === name.trim().toLowerCase()))
      const item = {id:editing ?? crypto.randomUUID(), ingredientId:match?.id ?? null, name:match?.name ?? name.trim(), qtyLabel:qty.trim(), expiryDate:expiry}
      if (save(editing ? items.map(i => i.id === editing ? item : i) : [...items,item])) {setEditing(null); setName(''); setQty(''); setExpiry('')}
    }}>
      <label>Ingredient<input required list="names" value={name} onChange={e => setName(e.target.value)}/></label>
      <datalist id="names">{ingredients.flatMap(i => [...new Set(i.aliases)].map(a => <option key={i.id+a} value={a}/>))}</datalist>
      <label>Quantity<input value={qty} onChange={e => setQty(e.target.value)}/></label>
      <label>Expiry date (optional)<input type="date" value={expiry} onChange={e => setExpiry(e.target.value)}/></label>
      <button disabled={!ready}>{editing ? 'Save changes' : 'Add item'}</button>
    </form><p role="status">{message}</p></div><div className="panel"><h2 id="inventory">Pantry Inventory</h2><p>Dates are reminders, not a guarantee of food safety.</p>
    {items.length === 0 && <p>No pantry items yet.</p>}
    {items.map(i => <article key={i.id}><strong>{i.name}</strong> {i.qtyLabel} <span className="urgency">{assessExpiry(i.expiryDate ?? '', localDate())}</span>
      <button onClick={() => {setEditing(i.id);setName(i.name);setQty(i.qtyLabel);setExpiry(i.expiryDate ?? '')}}>Edit</button>
      <button onClick={() => { if (save(items.filter(row => row.id !== i.id)) && editing === i.id) { setEditing(null); setName(''); setQty(''); setExpiry('') } }}>Remove</button></article>)}</div></section></div>
}
createRoot(document.getElementById('root')!).render(<App/>)
