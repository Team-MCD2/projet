const STORAGE_KEY = 'mes_projets_links_v1'

// Liste initiale fournie par l'utilisateur (brute)
const SEED_URLS = [
  'beldi-fusion7.vercel.app',
  'the-911.vercel.app',
  'dance-puce.vercel.app',
  'c-chez-toi-2.vercel.app',
  'drive-beta-hazel.vercel.app',
  'brigade-mobile-3-sfr1.vercel.app',
  'https://gestion-inventaire-decoshop.vercel.app/',
  'https://chikenbens.vercel.app/',
  'https://boutididactt.vercel.app/',
  'https://deco-vitrine.vercel.app/',
  'nyc-cookies-casablanca.vercel.app',
  'brigade-mobile-3-sfr1.vercel.app',
  'kermhosting.site',
  'https://jcboyang-conseil-1.onrender.com/',
  'https://piece-auto-colomiers.vercel.app/',
  'https://marchedemov2.vercel.app/M',
  'https://monboumv3.vercel.app/',
  'https://id-skillz.vercel.app/'
]

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}

function normalizeUrl(raw){
  if(!raw) return null
  let s = String(raw).trim()
  // remove surrounding brackets
  if(s.startsWith('[') && s.endsWith(']')) s = s.slice(1,-1).trim()
  // remove leading/trailing quotes
  s = s.replace(/^"|"$/g,'').replace(/^'|'$/g,'')
  if(!s) return null
  if(!/^https?:\/\//i.test(s)) s = 'https://' + s
  try{ const u = new URL(s); return u.href.replace(/\/$/,'') }catch(e){ return s }
}

function deriveTitle(url){
  try{const h = new URL(url).hostname; return h.replace(/^www\./,'') }catch(e){ return url }
}

function seedIfEmpty(){
  const existing = loadProjects()
  if(existing && existing.length>0) return
  const seen = new Set()
  const items = SEED_URLS.map(normalizeUrl).filter(Boolean).map(u=>u.trim()).filter(u=>{
    if(seen.has(u)) return false; seen.add(u); return true
  }).map(u=>({id:uid(), title:deriveTitle(u), url:u, tags:[], desc:''}))
  if(items.length) saveProjects(items)
}

function loadProjects(){
  try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):[];}catch(e){return[]}
}

function saveProjects(list){localStorage.setItem(STORAGE_KEY,JSON.stringify(list))}

function render(){
  const cards = document.getElementById('cards')
  const list = loadProjects()
  cards.innerHTML = ''
  if(!cards) return
  if(list.length===0){cards.innerHTML='<p style="color:#6b7280">Aucun projet — ajoutez-en un ci‑dessous.</p>';return}
  list.forEach(p=>{
    const el = document.createElement('div')
    el.className='card'
    el.dataset.id = p.id
    const safeTitle = escapeHtml(p.title)
    const safeDesc = escapeHtml(p.desc||'')
    const safeTags = escapeHtml((p.tags||[]).join(', '))
    const href = p.url || '#'
    el.innerHTML = `
      <div class="card-top">
        <div>
          <h3>${safeTitle}</h3>
          <div class="tags">${safeTags}</div>
        </div>
        <div class="actions">
          <a class="open-link" href="${href}" target="_blank" rel="noopener">Ouvrir</a>
          <button data-action="edit">Éditer</button>
          <button data-action="del">Suppr</button>
        </div>
      </div>
      <p class="desc">${safeDesc}</p>
      <div class="card-footer">
        <div class="url">${escapeHtml(href)}</div>
      </div>
    `
    // attach handlers only to buttons
    const editBtn = el.querySelector('[data-action="edit"]')
    const delBtn = el.querySelector('[data-action="del"]')
    if(editBtn) editBtn.addEventListener('click', e=>{e.stopPropagation();editProject(p.id)})
    if(delBtn) delBtn.addEventListener('click', e=>{e.stopPropagation();deleteProject(p.id)})
    cards.appendChild(el)
  })
}

function escapeHtml(s){if(!s) return '';return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

function addOrUpdateProject(ev){
  ev.preventDefault();
  const id = document.getElementById('project-id').value
  const title = document.getElementById('title').value.trim()
  const url = document.getElementById('url').value.trim()
  const tags = document.getElementById('tags').value.split(',').map(t=>t.trim()).filter(Boolean)
  const desc = document.getElementById('desc').value.trim()
  if(!title||!url) return
  const list = loadProjects()
  if(id){
    const idx = list.findIndex(x=>x.id===id)
    if(idx!==-1){list[idx]={...list[idx],title,url,tags,desc}}
  }else{
    list.unshift({id:uid(),title,url,tags,desc})
  }
  saveProjects(list)
  clearForm()
  render()
}

function editProject(id){
  const list = loadProjects();const p = list.find(x=>x.id===id);if(!p) return
  document.getElementById('project-id').value = p.id
  document.getElementById('title').value = p.title
  document.getElementById('url').value = p.url
  document.getElementById('tags').value = (p.tags||[]).join(', ')
  document.getElementById('desc').value = p.desc||''
  document.getElementById('save-btn').textContent = 'Enregistrer'
}

function deleteProject(id){
  if(!confirm('Supprimer ce projet ?')) return
  const list = loadProjects().filter(x=>x.id!==id)
  saveProjects(list);render()
}

function clearForm(){
  document.getElementById('project-id').value=''
  document.getElementById('title').value=''
  document.getElementById('url').value=''
  document.getElementById('tags').value=''
  document.getElementById('desc').value=''
  document.getElementById('save-btn').textContent='Ajouter'
}

document.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('project-form')
  if(form) form.addEventListener('submit', addOrUpdateProject)
  const cancel = document.getElementById('cancel-btn')
  if(cancel) cancel.addEventListener('click', clearForm)
  seedIfEmpty()
  render()
})