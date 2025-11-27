const API = './api.php';
let contacts = [];
let filter = 'all';

document.addEventListener('DOMContentLoaded', ()=>{
  initUI();
  loadContacts();
});

function initUI(){
  document.getElementById('addContactBtn').addEventListener('click', ()=>openModal());
  document.getElementById('cancelBtn').addEventListener('click', closeModal);
  document.getElementById('contactForm').addEventListener('submit', onSave);
  document.getElementById('search').addEventListener('input', onSearch);
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.getElementById('profileBtn').addEventListener('click', ()=>toggleClass('profileMenu','hidden'));

  document.querySelectorAll('.menu button').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      document.querySelectorAll('.menu button').forEach(b=>b.classList.remove('active'));
      e.target.classList.add('active');
      filter = e.target.dataset.filter;
      renderList();
      renderCarousel();
    });
  });

  document.getElementById('orderSelect').addEventListener('change', ()=>{
    renderList(); renderCarousel();
  });

  // apply saved theme
  const theme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : '');
}

function toggleClass(id, cls){
  document.getElementById(id).classList.toggle(cls);
}

function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? '' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next === 'dark' ? 'dark' : 'light');
}

function onSearch(e){
  renderList(); renderCarousel();
}

function openModal(contact){
  const modal = document.getElementById('contactModal');
  modal.classList.remove('hidden');
  const form = document.getElementById('contactForm');
  form.id && (document.getElementById('modalTitle').textContent = contact ? 'Editar contacto' : 'Nuevo contacto');
  if(contact){
    form.id.value = contact.id;
    form.name.value = contact.name;
    form.phone.value = contact.phone;
    form.email.value = contact.email;
    form.address.value = contact.address;
    form.notes.value = contact.notes;
  } else {
    form.reset(); form.id.value='';
  }
}

function closeModal(){
  document.getElementById('contactModal').classList.add('hidden');
}

async function loadContacts(){
  try{
    const res = await fetch(`${API}?action=list`);
    const data = await res.json();
    contacts = data.contacts || [];
    renderList(); renderCarousel();
  }catch(err){
    console.error('Error loading contacts', err);
  }
}

function filteredContacts(){
  const q = document.getElementById('search').value.trim().toLowerCase();
  return contacts.filter(c=>{
    if(filter==='archived' && c.status!=='archived') return false;
    if(filter==='spam' && c.status!=='spam') return false;
    if(filter==='blocked' && c.status!=='blocked') return false;
    if(filter==='all' && c.status==='archived') return true; // include archived in all? keep
    if(q){
      return (c.name||'').toLowerCase().includes(q) || (c.phone||'').toLowerCase().includes(q) || (c.email||'').toLowerCase().includes(q);
    }
    return true;
  }).sort(sorter());
}

function sorter(){
  const o = document.getElementById('orderSelect').value;
  if(o==='name') return (a,b)=> (a.name||'').localeCompare(b.name||'');
  if(o==='created_at') return (a,b)=> new Date(b.created_at) - new Date(a.created_at);
  return (a,b)=> (a.order_index||0) - (b.order_index||0);
}

function renderList(){
  const list = document.getElementById('contactList');
  list.innerHTML='';
  const items = filteredContacts();
  if(items.length===0){ list.innerHTML = '<li class="empty">No hay contactos</li>'; return }
  items.forEach(c=>{
    const li = document.createElement('li');
    li.innerHTML = `
      <div>
        <div class="name">${escapeHtml(c.name||'--')}</div>
        <div class="muted">${escapeHtml(c.phone||'--')} • ${escapeHtml(c.email||'')}</div>
      </div>
      <div class="contact-actions">
        <button onclick='openEdit(${c.id})'>Editar</button>
        <button onclick='removeContact(${c.id})'>Eliminar</button>
        <button onclick='markStatus(${c.id}, "archived")'>Archivar</button>
        <button onclick='markStatus(${c.id}, "spam")'>Spam</button>
        <button onclick='markStatus(${c.id}, "blocked")'>Bloquear</button>
      </div>`;
    list.appendChild(li);
  });
}

function renderCarousel(){
  const wrap = document.getElementById('carousel');
  wrap.innerHTML='';
  const items = filteredContacts();
  const n = Math.min(items.length, 10);
  if(n===0) { wrap.innerHTML = '<div class="empty">No hay contactos</div>'; return }
  const radius = 110;
  for(let i=0;i<n;i++){
    const c = items[i];
    const angle = (i / n) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.6; // slight ellipse
    const el = document.createElement('div');
    el.className = 'item';
    el.style.transform = `translate(${x}px, ${y}px)`;
    el.title = `${c.name}\n${c.phone}`;
    el.innerHTML = `<div>${shortName(c.name)}</div>`;
    el.onclick = ()=> openEdit(c.id);
    wrap.appendChild(el);
  }
}

function shortName(name){
  if(!name) return '—';
  return name.split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase();
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, (m)=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[m]) }

function openEdit(id){
  const c = contacts.find(x=>x.id==id);
  openModal(c);
}

async function onSave(e){
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const id = data.get('id');
  const action = id ? 'update' : 'create';
  try{
    const res = await fetch(`${API}?action=${action}`, {method:'POST', body: data});
    const r = await res.json();
    if(r.success){ closeModal(); loadContacts(); }
    else alert(r.error||'Error');
  }catch(err){ console.error(err); alert('Error guardando'); }
}

async function removeContact(id){
  if(!confirm('Eliminar contacto?')) return;
  const data = new FormData(); data.append('id', id);
  const res = await fetch(`${API}?action=delete`, {method:'POST', body:data});
  const r = await res.json(); if(r.success) loadContacts(); else alert(r.error||'Error');
}

async function markStatus(id, status){
  const data = new FormData(); data.append('id', id); data.append('status', status);
  const res = await fetch(`${API}?action=change_status`, {method:'POST', body:data});
  const r = await res.json(); if(r.success) loadContacts(); else alert(r.error||'Error');
}

// Export small helpers on window for use in inline handlers
window.openEdit = openEdit; window.removeContact = removeContact; window.markStatus = markStatus;
