import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Hono } from 'hono'
import './style.css'
import { fetchCloudCatalog,signIn,signUp,signOut,uploadPantry,downloadPantry,askRecipeAssistant,type Session } from './core/cloud'
import {matchRecipes,substitutions,recipes} from './core/recipes'
import { localDate } from './core/expiry'

import { matchIngredient, parseIntake, markOpened, itemUrgency, validatePantry, type Ingredient, type Item } from './core/pantry'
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
  const [page,setPage]=useState('overview')
  const [dark,setDark]=useState(false)
  const [listView,setListView]=useState(false)
  const [sortName,setSortName]=useState(false)
  const [selected,setSelected]=useState<string[]>([])
  const [cliff,setCliff]=useState<Item|null>(null)
  const [jsonBackup,setJsonBackup]=useState('')
  const [csvRows,setCsvRows]=useState<Item[]>([])
  const [pipQuestion,setPipQuestion]=useState('')
  const [pipReply,setPipReply]=useState('')
  function offlinePip(q:string){setPipQuestion(q);const urgent=items.filter(i=>["critical","warning","review"].includes(itemUrgency(i,localDate())));setPipReply(/why|kenapa|opened/i.test(q)?"Opened items require manual review when no verified storage rule applies.":/first|dulu|prioritas/i.test(q)?(urgent.map(i=>i.name).join(", ")||"Nothing urgent right now."):(matchRecipes(items).map(r=>r.name).join(", ")||"Add ingredients to see matching recipes."))}
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [ready, setReady] = useState(false)
  const [session,setSession]=useState<Session|null>(null)
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [busy,setBusy]=useState(false)
  const [cloudMessage,setCloudMessage]=useState('')
  const [aiAnswer,setAiAnswer]=useState('')
  const [backup,setBackup]=useState<Item[]|null>(null)
  async function cloudAction(action:()=>Promise<void>){setBusy(true);setCloudMessage('');try{await action()}catch(e){setCloudMessage(e instanceof Error?e.message:'Cloud operation failed')}finally{setBusy(false)}}
  const [message, setMessage] = useState('')
  const [intake, setIntake] = useState('')
  const [preview, setPreview] = useState(false)
  const [filter,setFilter]=useState('all')
  const [search,setSearch]=useState('')
  const [name, setName] = useState('')
  const [qty, setQty] = useState('')
  const [expiry, setExpiry] = useState('')
  const [editing, setEditing] = useState<string|null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (!validatePantry(saved)) throw Error()
      setItems(saved)
      setReady(true)
    } catch { setMessage('Saved pantry could not be read. Your stored data is preserved.') }
    fetchCloudCatalog().catch(()=>Promise.resolve(local.request('/catalog')).then(r=>r.json())).then(rows => {
      if (!Array.isArray(rows) || !rows.every(i => i && typeof i.id === 'string' && typeof i.name === 'string' && Array.isArray(i.aliases) && i.aliases.every((x:unknown) => typeof x === 'string'))) throw Error()
      setIngredients(rows)
    }).catch(() => setMessage('Catalog unavailable. Custom items are available.'))
  }, [])
  function save(next:Item[]) {
    try { localStorage.setItem(key, JSON.stringify(next)); setItems(next); setMessage('Pantry saved.'); return true }
    catch { setMessage('Could not save changes. Check browser storage.'); return false }
  }
  return <div className="shell"><aside><a className="brand" href="#overview"><BrandMark/><span>Marvella</span></a><nav aria-label="Pantry navigation">{[['overview','Overview'],['inventory','My Freezer'],['intake','+ Add'],['rescue','Recipes'],['pip','Ask Pip'],['cloud','Settings']].map(([id,label])=><button key={id} className={page===id?'active':''} onClick={()=>setPage(id)}>{label}</button>)}</nav></aside><section className="workspace" data-page={page}><div className="release-bar"><span>MARVELLA</span><small>Freezer & recipes</small></div><header id="overview" className="hero"><div><p>RESCUE MORE · WASTE LESS</p><h1>Marvella</h1><h2>Let’s rescue something delicious.</h2><p>Make the most of what you already have.</p><p>{items.length} pantry {items.length === 1 ? 'item' : 'items'}</p></div>
    <div className="hero-art" aria-hidden="true"><img src="/produce-photo.png" alt="Fresh ingredients"/></div></header><div className="quick-actions"><button onClick={()=>setPage("intake")}>+ Add ingredients</button><button onClick={()=>setPage("inventory")}>View pantry</button><button onClick={()=>setPage("rescue")}>Find recipes</button></div><div className="metrics">{["critical","warning","stable","unknown"].map(status=><div key={status}><span>{status}</span><strong>{items.filter(i=>itemUrgency(i,localDate())===status).length}</strong></div>)}</div><section className="panel" id="cloud"><h2>Settings</h2><div className="settings-tools"><button onClick={()=>setDark(!dark)}>{dark?"Use light theme":"Use dark theme"}</button><button onClick={()=>setJsonBackup(JSON.stringify(items,null,2))}>Export pantry</button><button disabled={!ready} onClick={()=>{if(window.confirm("Clear the whole pantry?"))save([])}}>Clear pantry</button><textarea aria-label="Pantry JSON backup" value={jsonBackup} onChange={e=>setJsonBackup(e.target.value)}/><button disabled={!ready||!jsonBackup} onClick={()=>{try{const data=JSON.parse(jsonBackup);if(!validatePantry(data))throw Error();if(window.confirm("Replace pantry with this backup?"))save(data)}catch{setMessage("Invalid pantry backup")}}}>Import backup</button><p role="status">{message}</p></div><h2>Cloud account</h2><p>Local pantry stays on this device. Cloud backup is optional and only happens when you request it.</p>{!session?<form onSubmit={e=>{e.preventDefault();void cloudAction(async()=>{setSession(await signIn(email,password));setPassword('');setCloudMessage('Signed in successfully.')})}}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label>Password<input type="password" required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label><button disabled={busy}>Sign in</button><button type="button" disabled={busy||!email||password.length<6} onClick={()=>void cloudAction(async()=>{await signUp(email,password);setPassword('');setCloudMessage('Registration requested. Check your email before signing in.')})}>Register</button></form>:<div><p>Signed in as {session.user.email??'account'}</p><button disabled={busy||!ready} onClick={()=>{if(window.confirm('Replace your cloud backup with this device pantry?'))void cloudAction(async()=>{await uploadPantry(session,items);setCloudMessage('Cloud backup saved successfully.')})}}>Upload backup</button><button disabled={busy} onClick={()=>void cloudAction(async()=>{const data=await downloadPantry(session);setBackup(data);setCloudMessage(data?'Backup loaded. Review before restoring.':'No cloud backup yet.')})}>Download backup</button><button disabled={busy} onClick={()=>void cloudAction(async()=>{try{await signOut(session)}finally{setSession(null);setBackup(null);setPassword('')}})}>Sign out</button>{backup!==null&&<div><p>{backup.length} items in cloud backup.</p><button disabled={!ready||busy} onClick={()=>{if(window.confirm('Replace local pantry with downloaded backup?')&&save(backup)){setBackup(null);setCloudMessage('Backup restored successfully.')}}}>Restore to device</button><button onClick={()=>setBackup(null)}>Cancel</button></div>}</div>}<p role="status">{cloudMessage}</p></section><div className="panel intake-panel"><h2>Smart Intake</h2><details><summary>CSV import</summary><p>Header: name,quantity,storage,expiry (YYYY-MM-DD). Simple unquoted CSV only; storage is not imported.</p><input type="file" accept=".csv,text/csv" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;const rows=(await f.text()).trim().split(/\r?\n/).slice(1).map(line=>{const [name,qty,storage,expiry]=line.split(",").map(s=>s.trim());const m=matchIngredient(ingredients,name);return {id:crypto.randomUUID(),ingredientId:m?.id??null,name:m?.name??name,qtyLabel:qty??"",expiryDate:expiry??""}});if(!validatePantry(rows)){setMessage("Invalid CSV. Check names and dates.");setCsvRows([])}else setCsvRows(rows)}}/>{csvRows.map(i=><p key={i.id}>{i.name} — {i.qtyLabel} — {i.expiryDate||"Unknown"}</p>)}<button disabled={!ready||!csvRows.length} onClick={()=>{if(save([...items,...csvRows]))setCsvRows([])}}>Confirm CSV import</button><p role="status">{message}</p></details><label>Ingredients separated by commas<textarea value={intake} onChange={e=>{setIntake(e.target.value);setPreview(false)}} placeholder="2 telur, susu 500 ml"/></label><button disabled={!ready||!intake.trim()} onClick={()=>setPreview(true)}>Review ingredients</button>{preview&&<div><p>Confirm these ingredients before saving. Expiry dates remain unknown.</p>{parseIntake(intake).map((row,index)=><p key={index}>{matchIngredient(ingredients,row.name)?.name??row.name} — {row.qtyLabel||"Quantity unspecified"}</p>)}<button onClick={()=>setPreview(false)}>Cancel</button><button disabled={!ready||!intake.trim()} onClick={()=>{const next=parseIntake(intake).map(row=>{const match=matchIngredient(ingredients,row.name);return {id:crypto.randomUUID(),ingredientId:match?.id??null,name:match?.name??row.name,qtyLabel:row.qtyLabel}});if(next.length&&save([...items,...next])){setIntake("");setPreview(false)}}}>Confirm and add</button></div>}</div><div className="panel intake-panel"><h2 id="intake">{editing ? "Edit ingredient" : "Quick Add"}</h2><form onSubmit={e => {
      e.preventDefault()
      if (!ready || !name.trim()) return
      const match = matchIngredient(ingredients,name)
      const item = {...items.find(i=>i.id===editing),id:editing ?? crypto.randomUUID(), ingredientId:match?.id ?? null, name:match?.name ?? name.trim(), qtyLabel:qty.trim(), expiryDate:expiry}
      if (save(editing ? items.map(i => i.id === editing ? item : i) : [...items,item])) {setEditing(null); setName(''); setQty(''); setExpiry('')}
    }}>
      <label>Ingredient<input required list="names" value={name} onChange={e => setName(e.target.value)}/></label>
      <datalist id="names">{ingredients.flatMap(i => [...new Set(i.aliases)].map(a => <option key={i.id+a} value={a}/>))}</datalist>
      <label>Quantity<input value={qty} onChange={e => setQty(e.target.value)}/></label>
      <label>Expiry date (optional)<input type="date" value={expiry} onChange={e => setExpiry(e.target.value)}/></label>
      <button disabled={!ready}>{editing ? 'Save changes' : 'Add item'}</button>
    </form><p role="status">{message}</p></div><div className="panel inventory-panel"><h2 id="inventory">My Freezer</h2><p>Your ingredients, not the reference catalog.</p><div className="inventory-actions"><button onClick={()=>setListView(!listView)}>View: {listView?"list":"grid"}</button><button onClick={()=>setSortName(!sortName)}>Sort: {sortName?"name":"urgency"}</button><button onClick={()=>setSelected(items.map(i=>i.id))}>Select all</button><button disabled={!selected.length} onClick={()=>{if(window.confirm("Delete selected items?")&&save(items.filter(i=>!selected.includes(i.id))))setSelected([])}}>Delete selected ({selected.length})</button></div><p>Dates are reminders, not a guarantee of food safety.</p>
    {items.length === 0 && <div className="empty-freezer"><h3>Your freezer is empty</h3><p>Add ingredients to unlock personalized recipes.</p><button onClick={()=>setPage("intake")}>Add ingredients</button></div>}
    <div className="inventory-tools"><label>Search pantry<input value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Urgency<select value={filter} onChange={e=>setFilter(e.target.value)}>{["all","critical","warning","review","unknown","stable"].map(s=><option key={s}>{s}</option>)}</select></label></div><div className={listView?"pantry-grid list":"pantry-grid"}>{items.filter(i=>(i.name+" "+(ingredients.find(x=>x.id===i.ingredientId)?.aliases.join(" ")??"")).toLowerCase().includes(search.trim().toLowerCase())&&(filter==="all"||itemUrgency(i,localDate())===filter)).sort((a,b)=>sortName?a.name.localeCompare(b.name):(["critical","warning","review","unknown","stable"].indexOf(itemUrgency(a,localDate()))-["critical","warning","review","unknown","stable"].indexOf(itemUrgency(b,localDate())))).map(i => <article key={i.id}><label className="item-select"><input type="checkbox" checked={selected.includes(i.id)} onChange={e=>setSelected(s=>e.target.checked?[...s,i.id]:s.filter(id=>id!==i.id))}/><strong>{i.name}</strong></label><small>Original date: {i.expiryDate||"Unknown"} · Effective: {i.openedOn?"Review required":i.expiryDate||"Unknown"}</small> {i.qtyLabel} <span className="urgency">{itemUrgency(i, localDate())}</span>
      <button onClick={()=>{const next=i.openedOn?{...i,openedOn:undefined}:markOpened(i,localDate());if(save(items.map(row=>row.id===i.id?next:row))&&next.openedOn)setCliff(next)}}>{i.openedOn?"Undo opened":"Mark opened"}</button>{i.openedOn&&<button onClick={()=>setCliff(i)}>Cliff</button>}<button onClick={() => {setPage("intake");setEditing(i.id);setName(i.name);setQty(i.qtyLabel);setExpiry(i.expiryDate ?? '')}}>Edit</button>
      <button onClick={() => { if (window.confirm("Remove this ingredient?") && save(items.filter(row => row.id !== i.id)) && editing === i.id) { setEditing(null); setName(''); setQty(''); setExpiry('') } }}>Remove</button></article>)}</div></div><section className="panel" id="rescue"><h2>{page==="pip"?"Ask Pip":"Recipe Rescue"}</h2><section id="pip"><h3>🌿 Ask Pip</h3><p>Offline mode — rule-based suggestions.</p><div className="quick-prompts">{["What can I cook today?","What should I use first?","Why did my expiry change?","Bantu saya masak"].map(q=><button key={q} onClick={()=>offlinePip(q)}>{q}</button>)}</div><label>Message<input value={pipQuestion} onChange={e=>setPipQuestion(e.target.value)}/></label><button disabled={!pipQuestion.trim()} onClick={()=>offlinePip(pipQuestion)}>Send</button>{pipReply&&<p className="pip-reply">{pipReply}</p>}<h3>Gemini AI assistant</h3><p>Sign in via Settings for connected AI. Offline Pip works without an account. Only ingredient names are sent to Gemini when you click the button.</p><button disabled={!session||busy||!items.length} onClick={()=>{if(session)void cloudAction(async()=>{setAiAnswer('');setAiAnswer(await askRecipeAssistant(session,items))})}}>Ask Gemini</button><p role="status">{cloudMessage}</p>{aiAnswer&&<p style={{whiteSpace:"pre-wrap"}}>{aiAnswer}</p>}</section><p>Review opened or near-expiry ingredients first. This is a rule-based planner, not AI or food safety advice.</p>{items.filter(i=>["critical","warning","review"].includes(itemUrgency(i,localDate()))).map(i=><article key={i.id}><strong>{i.name}</strong><span>{itemUrgency(i,localDate())}</span></article>)}<p>Original starter recipes. Check ingredient condition and quantities before cooking. Discard unsafe food.</p>{matchRecipes(items).length===0&&<p>Add ingredients to personalize these starter recipes.</p>}{(matchRecipes(items).length?matchRecipes(items):recipes.map(r=>({...r,matched:0,missing:r.ingredients}))).map(r=><section key={r.id}><h3>{r.name}</h3><p>{r.matched}/{r.ingredients.length} ingredients available (quantity not checked)</p><p>Missing: {r.missing.join(', ')||'None'}</p>{r.missing.filter(i=>substitutions[i]).map(i=><p key={i}>Possible alternative for {i}: {substitutions[i].join(', ')}</p>)}<ol>{r.steps.map(s=><li key={s}>{s}</li>)}</ol></section>)}</section><section className="panel" id="library"><h2>Ingredient reference</h2><p>{ingredients.length} catalog ingredients. Shelf-life rules require verified sources.</p><div className="catalog-grid">{ingredients.map(i=><article key={i.id}><strong>{i.name}</strong><small>{i.aliases.join(', ')}</small></article>)}</div></section></section>{cliff&&<div className="ov" onClick={e=>{if(e.target===e.currentTarget)setCliff(null)}}><div className="dlg" role="dialog" aria-modal="true" aria-label="Opened-State Cliff"><h2>Opened-State Cliff: {cliff.name}</h2><div className="cliff-grid"><div>Before opening<strong>{cliff.expiryDate||"Unknown"}</strong></div><div>After opening<strong>Review required</strong></div></div><p>Opened on {cliff.openedOn}. No verified opened-state rule applies. A shorter expiry estimate cannot be calculated safely.</p><button autoFocus onClick={()=>setCliff(null)}>Close</button></div></div>}</div>
}
createRoot(document.getElementById('root')!).render(<App/>)

if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>console.warn('Offline setup unavailable'))})
