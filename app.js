/* Comfort Lanka Engineering — static QR service portal. */
const STORE_KEY = 'comfort-lanka-ac-care-v1';
const COMPANY = 'Comfort Lanka Engineering';
const COMPANY_WHATSAPP = '94729724724'; // Business number with country code, without + or spaces.
const CHECKS = [
  ['filter', 'Air filter පිරිසිදු කිරීම'], ['coil', 'Cooling coil පරීක්ෂාව'],
  ['drain', 'Drain line පිරිසිදු කිරීම'], ['electrical', 'විදුලි සම්බන්ධතා'],
  ['gas', 'Refrigerant / gas පරීක්ෂාව'], ['temperature', 'Cooling temperature'],
  ['leak', 'Leakage පරීක්ෂාව'], ['outdoor', 'Outdoor unit පරීක්ෂාව'],
];
const TYPES = { maintenance: 'සාමාන්‍ය සේවාව', installation: 'ස්ථාපනය', breakdown: 'දෝෂ අලුත්වැඩියාව' };
const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  air: '<path d="M4 7h15a2.5 2.5 0 1 0-2.4-3.2M3 12h17a2.5 2.5 0 1 1-2.4 3.2M6 17h8a2.5 2.5 0 1 1-2.4 3.2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
  history: '<path d="M3 12a9 9 0 1 0 2.7-6.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14v.01M21 18v3h-3M14 20h2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>', x: '<path d="m18 6-12 12M6 6l12 12"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 6h8M8 9h6"/>',
  alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z"/>',
  snow: '<path d="M12 2v20M4 6l16 12M20 6 4 18M8 3l4 3 4-3M8 21l4-3 4 3M3 10l4-1 1-4M21 14l-4 1-1 4M21 10l-4-1-1-4M3 14l4 1 1 4"/>',
};
function icon(name, cls = '') { return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.air}</svg>`; }
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
function isoOffset(days = 0) { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function dateText(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) { if (!value) return '—'; const d = new Date(`${String(value).slice(0,10)}T00:00:00`); return Number.isNaN(d.valueOf()) ? '—' : new Intl.DateTimeFormat('en-GB', options).format(d); }
function daysUntil(value) { return Math.ceil((new Date(`${value}T00:00:00`) - new Date(new Date().toDateString())) / 86400000); }
function seedData() {
  const makeService = (daysAgo, type, technician, checked, note) => ({ id: `SR-${Math.random().toString(36).slice(2,8).toUpperCase()}`, date: isoOffset(-daysAgo), type, technician, checked, note });
  return { units: [
    { id: 'CLC-1024', name: 'විසිත්ත කාමරය', customer: 'Demo Customer A', phone: '', location: 'Colombo 05', model: 'Samsung • 18,000 BTU', serial: 'SAMPLE-1024', installed: isoOffset(-490), services: [makeService(20,'maintenance','Service Team',['filter','coil','drain','electrical','temperature','outdoor'],'සාමාන්‍ය නඩත්තු සේවාව සම්පූර්ණයි.'), makeService(200,'installation','Service Team',['electrical','drain','temperature'],'නව AC ඒකකය ස්ථාපනය කර පරීක්ෂා කරන ලදී.')] },
    { id: 'CLC-1057', name: 'ප්‍රධාන නිදන කාමරය', customer: 'Demo Customer B', phone: '', location: 'Nugegoda', model: 'Midea • 12,000 BTU', serial: 'SAMPLE-1057', installed: isoOffset(-735), services: [makeService(198,'maintenance','Service Team',['filter','coil','drain','electrical','gas','temperature','leak'],'Cooling අඩු වීම පරීක්ෂා කර සේවාව සම්පූර්ණ කළා.'), makeService(375,'breakdown','Service Team',['electrical','gas','temperature','outdoor'],'Drain එක අවහිර වීම නිවැරදි කළා.')] },
    { id: 'CLC-2091', name: 'කාර්යාලය', customer: 'Demo Customer C', phone: '', location: 'Rajagiriya', model: 'LG • 24,000 BTU', serial: 'SAMPLE-2091', installed: isoOffset(-375), services: [makeService(175,'maintenance','Service Team',['filter','coil','drain','electrical','gas','temperature','leak','outdoor'],'Scheduled AC maintenance completed.')] },
  ], bookings: [{ id: 'BK-DEMO1', unitId: 'CLC-1057', customer: 'Demo Customer B', phone: '', type: 'maintenance', date: isoOffset(5), note: 'Demo booking request', status: 'pending', created: new Date().toISOString() }] };
}
function getData() { try { const saved = JSON.parse(localStorage.getItem(STORE_KEY)); if (saved && Array.isArray(saved.units) && Array.isArray(saved.bookings)) return saved; } catch (_) {} const fresh = seedData(); localStorage.setItem(STORE_KEY, JSON.stringify(fresh)); return fresh; }
const backendSettings = window.CL_SUPABASE_CONFIG || {};
const remoteMode = Boolean(backendSettings.url && backendSettings.publishableKey);
const supabaseClient = remoteMode && window.supabase?.createClient ? window.supabase.createClient(backendSettings.url, backendSettings.publishableKey) : null;
let data = remoteMode ? { units: [], bookings: [] } : getData();
let activeView = 'overview';
let activeModal = null;
let searchTerm = '';
let currentSession = null;
const app = document.getElementById('app');
function saveData() { if (!remoteMode) localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
function getUnit(id) { return data.units.find(u => u.id === id); }
function servicesFor(unit) { return [...(unit.services || [])].sort((a,b) => String(b.date).localeCompare(String(a.date))); }
function lastService(unit) { return servicesFor(unit)[0]; }
async function loadRemoteData() {
  const member = await supabaseClient.from('staff_members').select('email').limit(1).maybeSingle();
  if (member.error) throw member.error;
  if (!member.data) throw new Error('මෙම ගිණුමට Staff access ලබාදී නැහැ. README හි staff setup බලන්න.');
  const [unitsResult, servicesResult, bookingsResult] = await Promise.all([
    supabaseClient.from('ac_units').select('*').order('created_at', { ascending: false }),
    supabaseClient.from('service_records').select('*').order('performed_on', { ascending: false }),
    supabaseClient.from('booking_requests').select('*').order('preferred_date', { ascending: true }),
  ]);
  for (const result of [unitsResult, servicesResult, bookingsResult]) if (result.error) throw result.error;
  data.units = unitsResult.data.map(u => ({
    id: u.public_id, dbId: u.id, qr_token: u.qr_token, name: u.name, customer: u.customer_name,
    phone: u.customer_phone, location: u.location, model: u.model, serial: u.serial_number,
    installed: u.installed_on, services: servicesResult.data.filter(s => s.unit_id === u.id).map(s => ({
      id: s.id, date: s.performed_on, type: s.service_type, technician: s.technician,
      checked: Array.isArray(s.checklist) ? s.checklist : [], note: s.note, interval: s.interval_days,
    })),
  }));
  data.bookings = bookingsResult.data.map(b => ({
    id: b.id, dbId: b.id, unitId: unitsResult.data.find(u => u.id === b.unit_id)?.public_id || '',
    customer: b.customer_name, phone: b.customer_phone, date: b.preferred_date,
    type: b.service_type, note: b.note, status: b.status, created: b.created_at,
  }));
}
function dueState(unit) { const last = lastService(unit); if (!last) return { label: 'සේවාව අවශ්‍යයි', cls: 'status-late', days: -1 }; const nextDate = new Date(`${last.date}T00:00:00`); nextDate.setDate(nextDate.getDate()+(last.interval || 180)); const remain = Math.ceil((nextDate-new Date(new Date().toDateString()))/86400000); return remain < 0 ? { label: `${Math.abs(remain)} දින ප්‍රමාදයි`, cls: 'status-late', days: remain } : remain <= 30 ? { label: `${remain} දිනකින් සේවාව`, cls: 'status-due', days: remain } : { label: 'නඩත්තුව යාවත්කාලීනයි', cls: 'status-ok', days: remain }; }
function companyLogo(cls = 'brand-logo') { return `<img class="${cls}" src="comfort-lanka-logo.jpg" alt="Comfort Lanka ලාංඡනය" />`; }
function navButton(key, label, ico, count = '') { return `<button class="nav-button ${activeView === key ? 'active' : ''}" data-action="nav" data-view="${key}"><span class="nav-icon">${icon(ico)}</span>${label}${count ? `<span class="nav-count">${count}</span>` : ''}</button>`; }
function headerTitle() { return ({ overview:'දළ විශ්ලේෂණය', units:'AC ඒකක', bookings:'Booking ඉල්ලීම්', history:'සේවා ඉතිහාසය' })[activeView] || 'දළ විශ්ලේෂණය'; }
function statusBadge(unit) { const s = dueState(unit); return `<span class="status ${s.cls}">${esc(s.label)}</span>`; }
function adminShell(content) {
  app.innerHTML = `<div class="app-shell"><aside class="sidebar"><div class="brand">${companyLogo()}<div><div class="brand-name">Comfort Lanka<br/>Engineering</div><div class="brand-kicker">AC CARE · QR PORTAL</div></div></div><div class="side-label">WORKSPACE</div><nav class="side-nav">${navButton('overview','දළ විශ්ලේෂණය','grid')}${navButton('units','AC ඒකක','air',data.units.length)}${navButton('bookings','Booking ඉල්ලීම්','calendar',data.bookings.filter(b=>b.status==='pending').length)}${navButton('history','සේවා ඉතිහාසය','history')}</nav><div class="side-spacer"></div><div class="sidebar-help"><strong>QR එක අලවන්න. සේවා වාර්තාව හමුවේ.</strong><span>එක් AC ඒකකයකට එක් QR code එකක්. පාරිභෝගිකයාට තම සේවා ඉතිහාසය ඕනෑම වෙලාවක බලන්න පුළුවන්.</span><button data-action="new-service">${icon('plus')} සේවා සටහනක් එක් කරන්න</button></div><div class="side-foot">© ${new Date().getFullYear()} Comfort Lanka Engineering</div></aside><main class="main-area"><header class="topbar"><div class="mobile-brand">${companyLogo()}<strong>Comfort Lanka</strong></div><div class="crumb">සේවා පද්ධතිය&nbsp; / &nbsp;<strong>${headerTitle()}</strong></div><div class="top-actions"><span class="live-pill"><i class="live-dot"></i> ${remoteMode ? "LIVE DATABASE" : "DEMO WORKSPACE"}</span>${remoteMode ? `<button class="button button-light button-small" data-action="signout">Sign out</button>` : `<div class="avatar">CL</div>`}</div></header><div class="page-wrap">${content}</div></main></div>`;
}
function demoNotice() { return remoteMode ? `<div class="live-banner"><i class="live-dot"></i><span><strong>Shared database connected</strong> · AC and booking records sync across devices.</span></div>` : `<div class="demo-banner">${icon('alert')}<span><strong>Demo workspace</strong> · දත්ත මේ browser එකේ පමණක් සුරැකේ. සජීවී customer දත්ත සඳහා README එකේ setup උපදෙස් බලන්න.</span></div>`; }
function renderLogin(errorMessage = '') {
  app.innerHTML = `<main class="login-wrap"><section class="login-card">${companyLogo()}<div class="eyebrow">COMFORT LANKA · STAFF ACCESS</div><h1>සේවා පද්ධතියට පිවිසෙන්න</h1><p>AC සේවා වාර්තා සහ booking කළමනාකරණයට staff ගිණුමෙන් sign in වන්න.</p>${errorMessage ? `<div class="login-error">${esc(errorMessage)}</div>` : ''}<form id="staff-login"><div class="field"><label for="staff-email">Email</label><input id="staff-email" name="email" type="email" autocomplete="username" required /></div><div class="field"><label for="staff-password">Password</label><input id="staff-password" name="password" type="password" autocomplete="current-password" required /></div><button class="button button-primary" type="submit">Sign in</button></form><small>Staff ගිණුම් Supabase dashboard එකෙන් ආයතනය විසින් සාදනු ලැබේ.</small></section></main>`;
  document.getElementById('staff-login')?.addEventListener('submit', async event => {
    event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity()) return;
    const fields = new FormData(form); const { data: authData, error } = await supabaseClient.auth.signInWithPassword({ email: fields.get('email'), password: fields.get('password') });
    if (error) { renderLogin('Email හෝ password පරීක්ෂා කර නැවත උත්සාහ කරන්න.'); return; }
    currentSession = authData.session;
    try { await loadRemoteData(); renderAdmin(); } catch (e) { renderLogin(e.message || 'Staff access තහවුරු කළ නොහැක.'); }
  });
}
async function loadPublicQr(token) {
  try {
    const { data: unit, error } = await supabaseClient.rpc('get_qr_unit', { p_qr_token: token });
    if (error) throw error;
    if (!unit) { publicPage(null); return; }
    unit.customer = ''; unit.location = ''; unit.qr_token = token; unit.services = Array.isArray(unit.services) ? unit.services : [];
    data.units = [unit]; publicPage(unit);
  } catch (_) { publicPage(null); }
}
async function startApp() {
  const params = new URLSearchParams(location.search); const unitId = params.get('unit'); const qrToken = params.get('token');
  if (remoteMode && !supabaseClient) { app.innerHTML = '<main class="public-main"><div class="not-found"><h1>Database library එක load වුණේ නැහැ</h1><p>Internet connection එක පරීක්ෂා කර පිටුව නැවත පූරණය කරන්න.</p></div></main>'; return; }
  if (!remoteMode) { if (unitId) publicPage(getUnit(unitId)); else renderAdmin(); return; }
  if (unitId) { if (qrToken) await loadPublicQr(qrToken); else publicPage(null); return; }
  const { data: authData, error } = await supabaseClient.auth.getSession();
  if (error) { renderLogin('දත්ත පද්ධතියට සම්බන්ධ විය නොහැක. Supabase settings පරීක්ෂා කරන්න.'); return; }
  currentSession = authData.session;
  if (!currentSession) { renderLogin(); return; }
  try { await loadRemoteData(); renderAdmin(); } catch (e) { renderLogin(e.message || 'Staff දත්ත ලබාගත නොහැක.'); }
}
function heading(title, subtitle, actions = '') { return `<div class="page-heading"><div><div class="eyebrow">COMFORT LANKA · SERVICE DESK</div><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`; }
function overviewView() {
  const pending = data.bookings.filter(b => b.status === 'pending'); const due = data.units.filter(u => dueState(u).days <= 30).length; const recent = data.units.toSorted ? data.units.toSorted((a,b)=>String(lastService(b)?.date).localeCompare(String(lastService(a)?.date))) : [...data.units].sort((a,b)=>String(lastService(b)?.date).localeCompare(String(lastService(a)?.date)));
  const stats = [[icon('air'),'ලියාපදිංචි AC ඒකක',data.units.length,'QR සම්බන්ධ කළ ඒකක'],[icon('calendar'),'මේ සතියේ bookings',pending.length,'තහවුරු කිරීමට ඇති ඉල්ලීම්'],[icon('alert'),'නඩත්තුව ළඟයි',due,'ඊළඟ සේවාව සැලසුම් කළ යුතුයි'],[icon('history'),'සම්පූර්ණ සේවා',data.units.reduce((n,u)=>n+(u.services||[]).length,0),'පද්ධතියේ ගබඩා කර ඇති සටහන්']];
  const rows = recent.slice(0,5).map(u=>`<tr><td><div class="unit-name"><span class="unit-thumb">${icon('air')}</span><div><strong>${esc(u.name)}</strong><small>${esc(u.id)} · ${esc(u.customer)}</small></div></div></td><td>${esc(u.model)}</td><td>${dateText(lastService(u)?.date)}</td><td>${statusBadge(u)}</td><td><div class="row-actions"><button class="icon-button" title="QR එක" data-action="qr" data-id="${esc(u.id)}">${icon('qr')}</button><button class="icon-button" title="සේවා ඉතිහාසය" data-action="public" data-id="${esc(u.id)}">${icon('chevron')}</button></div></td></tr>`).join('');
  const bookItems = pending.slice(0,4).map(b=>`<div class="booking-item"><div class="date-chip"><small>${dateText(b.date,{month:'short'}).slice(0,3)}</small><b>${String(b.date).slice(8,10)}</b></div><div class="booking-copy"><strong>${esc(b.customer)} · ${esc(b.unitId)}</strong><span>${esc(TYPES[b.type] || 'සේවා ඉල්ලීම')} · ${dateText(b.date)}</span><em>තහවුරු කිරීමට ඇත</em></div></div>`).join('') || `<div class="empty-state"><strong>නව ඉල්ලීම් නැහැ</strong>Booking එකක් ලැබුණු පසු මෙතැන පෙන්වයි.</div>`;
  const actions = `<button class="button button-light" data-action="new-unit">${icon('plus')} AC එකක් එක් කරන්න</button><button class="button button-primary" data-action="new-service">${icon('plus')} සේවා සටහනක් එක් කරන්න</button>`;
  return `${heading('AC සේවා පද්ධතිය', 'ඔබගේ සියලු AC ඒකක, සේවා වාර්තා සහ customer booking එකම තැනකින් කළමනාකරණය කරන්න.',actions)}${demoNotice()}<section class="hero-panel"><div class="hero-copy"><div class="hero-tag"><span></span> SMART AC CARE · QR ENABLED</div><h2>සෑම AC එකකටම, සම්පූර්ණ සේවා ඉතිහාසයක්.</h2><p>QR sticker එක scan කළ විගස පාරිභෝගිකයාට checklist එකත් ඊළඟ සේවාව වෙන්කරගැනීමත්.</p><button class="button button-aqua button-small" data-action="new-service">${icon('plus')} නව සේවා වාර්තාවක්</button></div><div class="hero-art">${icon('snow')}</div></section><section class="stat-grid">${stats.map(s=>`<article class="stat-card"><div class="stat-head"><span>${s[1]}</span><span class="stat-icon">${s[0]}</span></div><div class="stat-value">${s[2]}</div><div class="stat-note">${s[3]}</div></article>`).join('')}</section><section class="dashboard-grid"><article class="panel"><div class="panel-head"><div><div class="panel-title">AC ඒකක ලැයිස්තුව</div><div class="panel-subtitle">පාරිභෝගිකයාට QR එක ලබාදීමට ඒකකයක් තෝරන්න</div></div><button class="text-link" data-action="nav" data-view="units">සියල්ල බලන්න →</button></div><div class="table-scroll"><table class="unit-table"><thead><tr><th>ඒකකය / පාරිභෝගිකයා</th><th>AC මාදිලිය</th><th>අවසාන සේවාව</th><th>තත්ත්වය</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="5"><div class="empty-state">තවම AC ඒකක නැහැ.</div></td></tr>`}</tbody></table></div></article><article class="panel"><div class="panel-head"><div><div class="panel-title">Booking ඉල්ලීම්</div><div class="panel-subtitle">පාරිභෝගිකයන් ඉදිරිපත් කළ නව ඉල්ලීම්</div></div><button class="text-link" data-action="nav" data-view="bookings">සියල්ල →</button></div><div class="booking-list">${bookItems}</div></article></section>`;
}
function unitCard(u) { return `<article class="unit-card"><div class="unit-card-top"><span class="unit-thumb">${icon('air')}</span>${statusBadge(u)}</div><h3>${esc(u.name)}</h3><p>${esc(u.customer)} · ${esc(u.location)}</p><div class="unit-meta"><div class="unit-meta-row"><span>ඒකක අංකය</span><span>${esc(u.id)}</span></div><div class="unit-meta-row"><span>මාදිලිය</span><span>${esc(u.model)}</span></div><div class="unit-meta-row"><span>අවසාන සේවාව</span><span>${dateText(lastService(u)?.date)}</span></div></div><div class="unit-card-actions"><button class="button button-light button-small" data-action="qr" data-id="${esc(u.id)}">${icon('qr')} QR Code</button><button class="button button-primary button-small" data-action="service-for" data-id="${esc(u.id)}">${icon('plus')} සේවාව</button></div></article>`; }
function unitsView() { const filtered = data.units.filter(u=>[u.id,u.customer,u.name,u.location,u.model].some(s=>String(s).toLowerCase().includes(searchTerm.toLowerCase()))); return `${heading('AC ඒකක', 'QR sticker එකක් සාදන්න හෝ එක් එක් AC එකේ තොරතුරු බලන්න.',`<button class="button button-primary" data-action="new-unit">${icon('plus')} AC එකක් එක් කරන්න</button>`)}${demoNotice()}<div class="filters"><label class="searchbox">${icon('search')}<input id="unit-search" type="search" placeholder="නම, ස්ථානය හෝ ID සොයන්න..." value="${esc(searchTerm)}" /></label><span class="panel-subtitle">${filtered.length} ඒකක</span></div><section class="unit-grid section-panel">${filtered.map(unitCard).join('') || `<div class="panel empty-state"><strong>ඒකක හමු වුණේ නැහැ</strong>වෙනත් වචනයක් යොදා සොයන්න.</div>`}</section>`; }
function bookingsView() { const sorted = [...data.bookings].sort((a,b)=>String(a.date).localeCompare(String(b.date))); const rows=sorted.map(b=>{const u=getUnit(b.unitId);return `<tr><td><div class="unit-name"><span class="date-chip"><small>${dateText(b.date,{month:'short'}).slice(0,3)}</small><b>${String(b.date).slice(8,10)}</b></span><div><strong>${esc(b.customer)}</strong><small>${esc(b.phone||'දුරකථන අංකය ලබාදී නැත')}</small></div></div></td><td>${esc(b.unitId)}${u?` · ${esc(u.name)}`:''}</td><td>${esc(TYPES[b.type]||'සේවා ඉල්ලීම')}</td><td>${dateText(b.date)}</td><td><span class="status ${b.status==='confirmed'?'status-ok':'status-due'}">${b.status==='confirmed'?'තහ்வුරු කළා':'තහවුරු කිරීමට ඇත'}</span></td><td><div class="row-actions"><button class="button button-light button-small" data-action="booking-toggle" data-id="${esc(b.id)}">${b.status==='confirmed'?'නැවත විවෘත':'තහවුරු කරන්න'}</button></div></td></tr>`}).join(''); return `${heading('Booking ඉල්ලීම්', 'Customer කෙනෙකු QR එකෙන් වෙන්කරන සේවා ඉල්ලීම් මෙහි පෙන්වයි.')}${demoNotice()}<article class="panel section-panel"><div class="panel-head"><div><div class="panel-title">සියලු ඉල්ලීම්</div><div class="panel-subtitle">${data.bookings.length} booking · දින අනුව</div></div></div><div class="table-scroll"><table class="unit-table"><thead><tr><th>පාරිභෝගිකයා</th><th>AC ඒකකය</th><th>සේවා වර්ගය</th><th>ඉල්ලූ දිනය</th><th>තත්ත්වය</th><th></th></tr></thead><tbody>${rows||`<tr><td colspan="6"><div class="empty-state"><strong>Booking නැහැ</strong>Customer කෙනෙකුගේ QR page එකෙන් booking ලැබුණු පසු මෙහි පෙන්වයි.</div></td></tr>`}</tbody></table></div></article>`; }
function historyRows(services) { return services.map(s=>`<div class="history-row"><div class="history-date">${dateText(s.date)}</div><div class="history-track"><i></i></div><div class="history-copy"><strong>${esc(TYPES[s.type]||'සේවා සටහන')} · ${esc(s.unitName||'')}</strong><span>${esc(s.unitId||'')} · ${esc(s.technician||'Service Team')} · ${esc(s.note||'')}</span><details><summary>Checklist එක බලන්න</summary><div class="checklist">${(s.checked||[]).map(k=>`<span class="check-pill">✓ ${esc(CHECKS.find(x=>x[0]===k)?.[1]||k)}</span>`).join('')||'<span class="check-pill">Checklist එකක් ඇතුළත් කර නැත</span>'}</div></details></div>${s.unitId?statusBadge(getUnit(s.unitId)||{services:[]}):''}</div>`).join(''); }
function historyView() { const all = data.units.flatMap(u=>servicesFor(u).map(s=>({...s,unitName:u.name,unitId:u.id}))).sort((a,b)=>String(b.date).localeCompare(String(a.date))); return `${heading('සේවා ඉතිහාසය', 'එක් එක් ඒකකයට කළ maintenance, installation සහ breakdown සේවා.')}${demoNotice()}<article class="panel section-panel"><div class="panel-head"><div><div class="panel-title">සම්පූර්ණ සේවා වාර්තා</div><div class="panel-subtitle">${all.length} සටහන් · අලුත්ම සේවාව මුලින්</div></div></div><div class="history-list">${historyRows(all)||'<div class="empty-state">සේවා සටහන් නැහැ.</div>'}</div></article>`; }
function renderAdmin() { const content = ({overview:overviewView,units:unitsView,bookings:bookingsView,history:historyView})[activeView](); adminShell(content); if (activeView==='units') { const input=document.getElementById('unit-search'); input?.addEventListener('input',e=>{ searchTerm=e.target.value; const pos=e.target.selectionStart; renderAdmin(); const next=document.getElementById('unit-search');next?.focus();next?.setSelectionRange(pos,pos); }); } }
function checklistMarkup(checked) { return `<div class="checklist">${(checked||[]).map(k=>`<span class="check-pill">✓ ${esc(CHECKS.find(x=>x[0]===k)?.[1]||k)}</span>`).join('')||'<span class="check-pill">Checklist සටහනක් නැහැ</span>'}</div>`; }
function publicPage(unit) {
  if (!unit) { app.innerHTML=`<div class="public-wrap"><header class="public-top"><div class="public-brand">${companyLogo()}<div><strong>Comfort Lanka Engineering</strong><small>AC CARE · QR PORTAL</small></div></div></header><main class="public-main"><div class="not-found">${companyLogo()}<h1>AC ඒකකය හමු වුණේ නැහැ</h1><p>QR code එක නිවැරදි බව පරීක්ෂා කර Comfort Lanka Engineering අමතන්න.</p><a class="button button-primary" href="${esc(location.pathname)}">සේවා පද්ධතියට යන්න</a></div></main></div>`; return; }
  const services=servicesFor(unit); const last=services[0]; const status=dueState(unit); const next=new Date(`${last?.date||isoOffset(0)}T00:00:00`); next.setDate(next.getDate()+(last?.interval || 180));
  app.innerHTML=`<div class="public-wrap"><header class="public-top"><div class="public-brand">${companyLogo()}<div><strong>Comfort Lanka Engineering</strong><small>AC CARE · QR PORTAL</small></div></div><span class="secure-label">${icon('shield')} නිල AC සේවා වාර්තාව</span></header><main class="public-main"><a class="public-back" href="${esc(location.pathname)}">${icon('chevron')} සේවා ද්වාරය</a><section class="customer-hero"><div class="customer-hero-copy"><div class="eyebrow">ඔබගේ AC සේවා වාර්තාව</div><h1>${esc(unit.name)}</h1><p>${esc(unit.model)}${unit.location ? ` &nbsp;·&nbsp; ${esc(unit.location)}` : ''}</p></div><div class="unit-id-badge"><span>UNIT ID</span><strong>${esc(unit.id)}</strong></div></section><section class="public-stats"><div class="public-stat"><span>අවසාන සේවාව</span><strong>${dateText(last?.date)}</strong></div><div class="public-stat"><span>ඊළඟ සේවාව</span><strong>${dateText(next.toISOString().slice(0,10))}</strong></div><div class="public-stat"><span>තත්ත්වය</span><strong><span class="status ${status.cls}">${esc(status.label)}</span></strong></div></section><section class="public-grid"><article class="public-panel"><div class="panel-head"><div><div class="panel-title">${icon('history')} සේවා ඉතිහාසය</div><div class="panel-subtitle">මෙම AC ඒකකයට සිදු කළ සේවා සහ පරීක්ෂණ</div></div><span class="nav-count">${services.length} සේවා</span></div><div class="service-timeline">${services.map(s=>`<div class="service-entry"><div class="history-date">${dateText(s.date)}</div><div class="history-track"><i></i></div><div><h3>${esc(TYPES[s.type]||'සේවා සටහන')}</h3><p>${esc(s.note||'Comfort Lanka service team විසින් පරීක්ෂා කරන ලදී.')} · ${esc(s.technician||'Service Team')}</p>${checklistMarkup(s.checked)}</div></div>`).join('')||'<div class="empty-state">සේවා සටහන් එකතු කළ පසු මෙහි පෙන්වයි.</div>'}</div></article><article class="public-panel"><div class="panel-head"><div><div class="panel-title">ඊළඟ සේවාව වෙන්කරගන්න</div><div class="panel-subtitle">ඔබට පහසු දිනයක් තෝරා ඉල්ලීම යොමු කරන්න</div></div></div><form class="booking-form" id="booking-form" data-unit="${esc(unit.id)}"><div id="booking-success"></div><div class="field"><label for="booking-name">ඔබගේ නම</label><input id="booking-name" name="customer" placeholder="නම ඇතුළත් කරන්න" required /></div><div class="field-grid"><div class="field"><label for="booking-phone">දුරකථන අංකය</label><input id="booking-phone" name="phone" type="tel" inputmode="tel" placeholder="07X XXX XXXX" required /></div><div class="field"><label for="booking-date">ඔබට පහසු දිනය</label><input id="booking-date" name="date" type="date" min="${isoOffset(1)}" value="${isoOffset(7)}" required /></div></div><div class="field"><label for="booking-type">සේවා වර්ගය</label><select id="booking-type" name="type"><option value="maintenance">සාමාන්‍ය සේවාව</option><option value="breakdown">දෝෂයක් / Breakdown</option><option value="installation">ස්ථාපන සේවාව</option></select></div><div class="field"><label for="booking-note">අමතර විස්තර</label><textarea id="booking-note" name="note" placeholder="ඔබට අවශ්‍ය සේවාව ගැන කෙටියෙන් සඳහන් කරන්න"></textarea></div><div class="form-note">${icon('shield')} ඔබගේ ඉල්ලීම WhatsApp හරහා අප වෙත යොමු කර දිනය තහවුරු කරගන්න.</div><button class="button button-primary" type="submit">${icon('calendar')} WhatsApp හරහා වෙන්කරගන්න</button></form></article></section><div class="public-footer">© ${new Date().getFullYear()} Comfort Lanka Engineering · AC Care QR Service Portal</div></main></div>`;
  document.getElementById('booking-form')?.addEventListener('submit', submitBooking);
}
function modalWrap(title, sub, body, actions='') { return `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><div><h2>${title}</h2><p>${sub}</p></div><button class="modal-close" aria-label="වසන්න" data-action="close-modal">${icon('x')}</button></div>${body}${actions?`<div class="modal-actions">${actions}</div>`:''}</section></div>`; }
function showServiceModal(unitId='') {
  if (!data.units.length) { toast('පළමුව AC ඒකකයක් එක් කරන්න.'); showUnitModal(); return; }
  const opts=data.units.map(u=>`<option value="${esc(u.id)}" ${u.id===unitId?'selected':''}>${esc(u.id)} · ${esc(u.name)}</option>`).join('');
  const checks=CHECKS.map(([k,l])=>`<label class="check-option"><input type="checkbox" name="checked" value="${k}" ${['filter','coil','drain','electrical'].includes(k)?'checked':''}>${l}</label>`).join('');
  const body=`<form id="service-form"><div class="field"><label>AC ඒකකය</label><select name="unitId" required>${opts}</select></div><div class="field-grid"><div class="field"><label>සේවා වර්ගය</label><select name="type"><option value="maintenance">සාමාන්‍ය සේවාව</option><option value="installation">ස්ථාපනය</option><option value="breakdown">දෝෂ අලුත්වැඩියාව</option></select></div><div class="field"><label>සේවා දිනය</label><input name="date" type="date" value="${isoOffset(0)}" required></div></div><div class="field"><label>පරීක්ෂා කළ checklist අයිතම</label><div class="check-grid">${checks}</div></div><div class="field-grid"><div class="field"><label>කාර්මික ශිල්පියා</label><input name="technician" placeholder="Service Team"></div><div class="field"><label>ඊළඟ සේවාව (දින)</label><input name="interval" type="number" min="30" value="180"></div></div><div class="field"><label>පාරිභෝගිකයාට පෙන්වන සටහන</label><textarea name="note" placeholder="කළ වැඩ / සොයාගත් කරුණු..."></textarea></div></form>`;
  openModal(modalWrap('සේවා සටහනක් එක් කරන්න','Checklist එක සම්පූර්ණ කර වාර්තාව QR page එකට එක් කරන්න.',body,`<button class="button button-light" data-action="close-modal">අවලංගු කරන්න</button><button class="button button-primary" data-action="save-service">${icon('plus')} වාර්තාව සුරකින්න</button>`));
}
function showUnitModal() { const body=`<form id="unit-form"><div class="field-grid"><div class="field"><label>ඒකක ID</label><input name="id" placeholder="CLC-3001" required></div><div class="field"><label>පාරිභෝගික නම</label><input name="customer" placeholder="නම" required></div></div><div class="field"><label>AC ස්ථානය / කාමරය</label><input name="name" placeholder="උදා: විසිත්ත කාමරය" required></div><div class="field-grid"><div class="field"><label>AC මාදිලිය / ධාරිතාව</label><input name="model" placeholder="උදා: Inverter • 18,000 BTU" required></div><div class="field"><label>දුරකථන අංකය</label><input name="phone" type="tel" placeholder="07X XXX XXXX"></div></div><div class="field-grid"><div class="field"><label>ස්ථානය</label><input name="location" placeholder="නගරය / ප්‍රදේශය" required></div><div class="field"><label>Serial අංකය</label><input name="serial" placeholder="විකල්ප"></div></div></form>`; openModal(modalWrap('AC ඒකකයක් ලියාපදිංචි කරන්න','QR code එකක් සාදා පාරිභෝගිකයාට ලබාදීමට මූලික තොරතුරු ඇතුළත් කරන්න.',body,`<button class="button button-light" data-action="close-modal">අවලංගු කරන්න</button><button class="button button-primary" data-action="save-unit">${icon('plus')} ඒකකය සුරකින්න</button>`)); }
function showQrModal(id) { const unit=getUnit(id); if(!unit)return; const url=new URL(location.href);url.search='';url.searchParams.set('unit',unit.id);if(unit.qr_token)url.searchParams.set('token',unit.qr_token);url.hash='';const link=url.toString(); const body=`<div class="qr-layout"><div class="qr-paper" id="qr-output" aria-label="QR code"></div><div class="qr-info"><strong>${esc(unit.name)}</strong><p>${esc(unit.id)} · ${esc(unit.model)}<br/>මෙම QR එක AC ඒකකයේ පැහැදිලිව පෙනෙන ස්ථානයක අලවන්න.</p><div class="qr-link">${esc(link)}</div><div class="modal-actions"><button class="button button-light button-small" data-action="copy-link" data-link="${esc(link)}">${icon('book')} Link එක copy කරන්න</button><button class="button button-primary button-small" data-action="download-qr" data-id="${esc(unit.id)}">QR download</button></div></div></div>`;openModal(modalWrap('AC sticker QR code','Scan කළ විට අදාළ AC සේවා ඉතිහාසය සහ booking page එක විවෘත වේ.',body));requestAnimationFrame(()=>{const target=document.getElementById('qr-output');if(window.QRCode){target.innerHTML='';new QRCode(target,{text:link,width:144,height:144,colorDark:'#092932',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});}else target.innerHTML='<div class="empty-state">QR library එක load වුණේ නැහැ.<br/>Internet connection එක පරීක්ෂා කර නැවත විවෘත කරන්න.</div>';}); }
function openModal(html) { document.querySelector('.modal-backdrop')?.remove(); activeModal=html;document.body.insertAdjacentHTML('beforeend',html);document.querySelector('.modal-backdrop')?.addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeModal();}); }
function closeModal() { document.querySelector('.modal-backdrop')?.remove(); activeModal=null; }
function toast(message) { document.querySelector('.toast')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="toast" role="status">${esc(message)}</div>`);setTimeout(()=>document.querySelector('.toast')?.remove(),2600); }
async function submitService() {
  const form = document.getElementById('service-form');
  if (!form.reportValidity()) return;
  const f = new FormData(form); const unit = getUnit(f.get('unitId'));
  const service = { id: `SR-${Date.now().toString(36).toUpperCase()}`, date: f.get('date'), type: f.get('type'), technician: f.get('technician') || 'Service Team', checked: f.getAll('checked'), interval: Number(f.get('interval')) || 180, note: f.get('note') || 'සේවා checklist එක සම්පූර්ණ කළා.' };
  try {
    if (remoteMode) {
      const { error } = await supabaseClient.from('service_records').insert({ unit_id: unit.dbId, performed_on: service.date, service_type: service.type, technician: service.technician, checklist: service.checked, note: service.note, interval_days: Number(f.get('interval')) || 180 });
      if (error) throw error;
      await loadRemoteData();
    } else { unit.services = [service, ...(unit.services || [])]; saveData(); }
    closeModal(); renderAdmin(); toast('සේවා වාර්තාව සුරැකුවා.');
  } catch (error) { toast(error.message || 'Could not save the service record.'); }
}
async function submitUnit() {
  const form = document.getElementById('unit-form');
  if (!form.reportValidity()) return;
  const f = new FormData(form); const id = String(f.get('id')).trim().toUpperCase();
  if (getUnit(id)) { toast('මෙම ඒකක ID එක දැනටමත් භාවිතා වෙනවා.'); return; }
  const unit = { id, name: String(f.get('name')).trim(), customer: String(f.get('customer')).trim(), phone: String(f.get('phone')).trim(), location: String(f.get('location')).trim(), model: String(f.get('model')).trim(), serial: String(f.get('serial')).trim() || '—', installed: isoOffset(0), services: [] };
  try {
    if (remoteMode) {
      const { data: savedUnit, error } = await supabaseClient.from('ac_units').insert({ public_id: unit.id, name: unit.name, customer_name: unit.customer, customer_phone: unit.phone, location: unit.location, model: unit.model, serial_number: unit.serial, installed_on: unit.installed }).select('*').single();
      if (error) throw error;
      Object.assign(unit, { dbId: savedUnit.id, qr_token: savedUnit.qr_token });
    }
    data.units.unshift(unit); saveData(); closeModal(); renderAdmin(); toast('AC ඒකකය එකතු කළා. දැන් QR එක සාදන්න.'); showQrModal(id);
  } catch (error) { toast(error.message || 'AC ඒකකය සුරැකිය නොහැක.'); }
}
async function submitBooking(event) {
  event.preventDefault(); const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const f = new FormData(form); const unit = getUnit(form.dataset.unit);
  if (!unit) { toast('QR එක නිවැරදි දැයි පරීක්ෂා කරන්න.'); return; }
  const booking = { id: `BK-${Date.now().toString(36).toUpperCase()}`, unitId: unit.id, customer: String(f.get('customer')).trim(), phone: String(f.get('phone')).trim(), date: f.get('date'), type: f.get('type'), note: String(f.get('note')).trim(), status: 'pending', created: new Date().toISOString() };
  try {
    if (remoteMode) {
      const { error } = await supabaseClient.rpc('submit_qr_booking', { p_qr_token: unit.qr_token, p_customer_name: booking.customer, p_customer_phone: booking.phone, p_preferred_date: booking.date, p_service_type: booking.type, p_note: booking.note });
      if (error) throw error;
    } else { data.bookings.unshift(booking); saveData(); }
    document.getElementById('booking-success').innerHTML = '<div class="success-note"><strong>Booking ඉල්ලීම සූදානම්!</strong><br/>WhatsApp විවෘත වූ පසු ඉල්ලීම Comfort Lanka Engineering වෙත යොමු කරන්න. දිනය අපගේ කණ්ඩායම තහවුරු කරනු ඇත.</div>';
    const message = [`Hello ${COMPANY}, I would like to book an AC service.`, `Unit: ${unit.id} – ${unit.name}`, `Customer: ${booking.customer}`, `Phone: ${booking.phone}`, `Preferred date: ${dateText(booking.date)}`, `Service: ${TYPES[booking.type]}`, booking.note ? `Note: ${booking.note}` : ''].filter(Boolean).join('\n');
    window.open(`https://wa.me/${COMPANY_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer'); toast('WhatsApp booking එක සූදානම් කළා.');
  } catch (error) { document.getElementById('booking-success').innerHTML = `<div class="login-error">${esc(error.message || 'Booking එක යොමු කළ නොහැක.')}</div>`; }
}
function downloadQr(id) { const canvas=document.querySelector('#qr-output canvas');const img=document.querySelector('#qr-output img');const href=canvas?canvas.toDataURL('image/png'):img?.src;if(!href){toast('QR code එක සූදානම් නැහැ.');return;}const a=document.createElement('a');a.href=href;a.download=`${id}-comfort-lanka-qr.png`;a.click();toast('QR image එක download කළා.'); }
async function handleAction(action, target) {
  const id = target.dataset.id;
  switch (action) {
    case 'nav': activeView = target.dataset.view; searchTerm = ''; renderAdmin(); break;
    case 'new-service': showServiceModal(); break;
    case 'service-for': showServiceModal(id); break;
    case 'new-unit': showUnitModal(); break;
    case 'qr': showQrModal(id); break;
    case 'public': { const unit = getUnit(id); const url = new URL(location.href); url.search = ''; url.searchParams.set('unit', id); if (unit?.qr_token) url.searchParams.set('token', unit.qr_token); location.href = url.toString(); break; }
    case 'close-modal': closeModal(); break;
    case 'save-service': await submitService(); break;
    case 'save-unit': await submitUnit(); break;
    case 'download-qr': downloadQr(id); break;
    case 'copy-link': navigator.clipboard?.writeText(target.dataset.link).then(() => toast('Link එක copy කළා.')).catch(() => toast('Link එක copy කළ නොහැක.')); break;
    case 'signout': { const { error } = await supabaseClient.auth.signOut(); if (error) throw error; currentSession = null; data = { units: [], bookings: [] }; renderLogin(); break; }
    case 'booking-toggle': {
      const booking = data.bookings.find(x => x.id === id);
      if (booking) {
        const status = booking.status === 'confirmed' ? 'pending' : 'confirmed';
        if (remoteMode) { const { error } = await supabaseClient.from('booking_requests').update({ status }).eq('id', booking.dbId); if (error) throw error; await loadRemoteData(); }
        else { booking.status = status; saveData(); }
        renderAdmin(); toast('Booking තත්ත්වය යාවත්කාලීන කළා.');
      }
      break;
    }
    case 'backdrop-close': closeModal(); break;
  }
}
document.addEventListener('click', event => { const target = event.target.closest('[data-action]'); if (target) handleAction(target.dataset.action, target).catch(error => toast(error.message || 'මෙම ක්‍රියාව සම්පූර්ණ කළ නොහැක.')); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
startApp();
