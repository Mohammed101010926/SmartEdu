/* ═══════════════════════════════════════════════════════
   SMARTEDU v5 — js/sidebar.js
   ▸ All 64 students — live search, colour-coded dots
   ▸ Slide in/out with overlay
   ▸ Live API widgets: Open Holidays + Quotable quotes
   ═══════════════════════════════════════════════════════ */

let _sbActiveUSN  = '4JD23IS001';
let _sbIsOpen     = false;  // start closed — user opens with hamburger
let _apiCache     = {};    // cache API responses

/* ══════════════════════════════════════════════════════
   TOGGLE SIDEBAR
══════════════════════════════════════════════════════ */
function toggleSidebar(forceState) {
  const sb      = document.getElementById('SB');
  const btn     = document.getElementById('SB-BTN');
  const overlay = document.getElementById('SB-OVERLAY');
  if (!sb) return;

  if (forceState === true)       _sbIsOpen = true;
  else if (forceState === false) _sbIsOpen = false;
  else                           _sbIsOpen = !_sbIsOpen;

  sb.classList.toggle('collapsed', !_sbIsOpen);
  if (btn) {
    btn.classList.toggle('open', _sbIsOpen);
    btn.setAttribute('aria-expanded', String(_sbIsOpen));
  }
  /* Overlay only on mobile (<=900px) — never blur desktop content */
  if (overlay) {
    const mobile = window.innerWidth <= 900;
    overlay.classList.toggle('active', _sbIsOpen && mobile);
  }
}

/* ══════════════════════════════════════════════════════
   BUILD SIDEBAR — entry point called from router
══════════════════════════════════════════════════════ */
function buildSB(role) {
  const el = document.getElementById('SB');
  if (!el) return;

  const total   = typeof ALL_USNS !== 'undefined' ? ALL_USNS.length : 64;
  const atRisk  = typeof AT_RISK  !== 'undefined' ? AT_RISK.length  : 0;
  const deflt   = typeof FEE_DEFAULTERS !== 'undefined' ? FEE_DEFAULTERS.length : 0;

  /* Shared header HTML */
  const head = (title, icon='🎓') => `
    <div class="sb-head">
      <div class="sb-head-title">${icon} ${title}</div>
      <button class="sb-close" onclick="toggleSidebar(false)" title="Close sidebar">✕</button>
    </div>`;

  /* Shared search+list block */
  const searchBlock = (listId, searchId, filterFn, usns, activeUsn='') => `
    <div style="padding:0 10px 6px">
      <input id="${searchId}" type="text" placeholder="🔍  Search name / USN…"
        oninput="${filterFn}(this.value)"
        style="width:100%;background:rgba(255,255,255,.07);
               border:1px solid rgba(255,255,255,.12);color:#fff;
               border-radius:7px;padding:7px 10px;font-size:11px;outline:none;
               font-family:var(--font);transition:border-color .15s;"
        onfocus="this.style.borderColor='rgba(96,165,250,.5)'"
        onblur="this.style.borderColor='rgba(255,255,255,.12)'">
    </div>
    <div id="${listId}" style="overflow-y:auto;flex:1">
      ${_sbStudentRows(usns, '', activeUsn)}
    </div>`;

  /* ── STUDENT ROLE ──────────────────────────────── */
  if (role === 'student') {
    _sbRenderStudent(el, _sbActiveUSN, '');
    _loadHolidayWidget('sb-holiday-widget');

  /* ── FACULTY ROLE ──────────────────────────────── */
  } else if (role === 'faculty') {
    const ise = typeof ALL_USNS !== 'undefined'
      ? ALL_USNS.filter(u => DB[u].deptCode === 'ISE') : [];
    const riskCount = typeof AT_RISK !== 'undefined'
      ? AT_RISK.filter(s => s.deptCode === 'ISE').length : 0;

    el.innerHTML = `
      ${head('Faculty', '👩‍🏫')}

      <div class="sb-section">Faculty Portal</div>
      <div class="sb-item on" onclick="nav('faculty/F1001')">
        <span class="sb-dot"></span>Dashboard</div>
      <div class="sb-item" onclick="nav('faculty/F1001/students')">
        <span class="sb-dot"></span>My Students
        <span style="margin-left:auto;font-size:10px;color:rgba(255,255,255,.4)">${ise.length}</span></div>
      <div class="sb-item" onclick="nav('faculty/F1001/attendance/mark')">
        <span class="sb-dot"></span>Mark Attendance</div>
      <div class="sb-item" onclick="nav('faculty/F1001/marks/upload')">
        <span class="sb-dot"></span>Upload Marks</div>
      <div class="sb-item" onclick="nav('dept/ISE/analytics')">
        <span class="sb-dot"></span>Dept Analytics</div>
      ${riskCount > 0 ? `<div class="sb-item" onclick="nav('admin/alerts')">
        <span class="sb-dot"></span>At-Risk Students
        <span class="sb-badge">${riskCount}</span></div>` : ''}

      <div class="sb-widget" id="sb-quote-widget">
        <div class="sb-widget-title">✦ Daily Motivation</div>
        <div class="sb-widget-loader">Loading quote…</div>
      </div>

      <div class="sb-section" style="margin-top:10px">
        ISE Students
        <span style="color:rgba(255,255,255,.3);font-size:9px">${ise.length}</span>
      </div>
      ${searchBlock('sb-list-f','sb-srch-f','_sbFilterFaculty', ise)}
    `;
    _loadQuoteWidget('sb-quote-widget');

  /* ── ADMIN ROLE ────────────────────────────────── */
  } else {
    el.innerHTML = `
      ${head('Admin / HOD', '🏫')}

      <div class="sb-section">Admin Portal</div>
      <div class="sb-item on" onclick="nav('admin/dashboard')">
        <span class="sb-dot"></span>Dashboard</div>
      <div class="sb-item" onclick="nav('admin/students')">
        <span class="sb-dot"></span>All Students
        <span style="margin-left:auto;font-size:10px;color:rgba(255,255,255,.4)">${total}</span></div>
      <div class="sb-item" onclick="nav('admin/alerts')">
        <span class="sb-dot"></span>Risk Alerts
        <span class="sb-badge">${atRisk}</span></div>
      <div class="sb-item" onclick="nav('admin/fees')">
        <span class="sb-dot"></span>Fee Defaulters
        <span style="margin-left:auto;font-size:10px;color:rgba(255,200,0,.8)">${deflt}</span></div>
      <div class="sb-item" onclick="nav('admin/reports')">
        <span class="sb-dot"></span>Reports</div>

      <div class="sb-section" style="margin-top:6px">Departments</div>
      <div class="sb-item" onclick="nav('dept/ISE/analytics')">
        <span class="sb-dot"></span>Info. Science (ISE)</div>
      <div class="sb-item" onclick="nav('dept/ME/analytics')">
        <span class="sb-dot"></span>Mechanical (ME)</div>
      <div class="sb-item" onclick="nav('dept/CV/analytics')">
        <span class="sb-dot"></span>Civil (CV)</div>

      <div class="sb-widget" id="sb-holiday-widget-admin">
        <div class="sb-widget-title">📅 Upcoming Holidays</div>
        <div class="sb-widget-loader">Checking calendar…</div>
      </div>

      <div class="sb-section" style="margin-top:10px">
        All Students
        <span style="color:rgba(255,255,255,.3);font-size:9px">${total}</span>
      </div>
      ${searchBlock('sb-list-a','sb-srch-a','_sbFilterAdmin', ALL_USNS)}
    `;
    _loadHolidayWidget('sb-holiday-widget-admin');
  }
}

/* ══════════════════════════════════════════════════════
   STUDENT SIDEBAR FULL RENDER
══════════════════════════════════════════════════════ */
function _sbRenderStudent(el, activeUSN, query) {
  const s = (typeof DB !== 'undefined' && DB[activeUSN]) ? DB[activeUSN] : null;
  const notifCount = s && s.notifs
    ? s.notifs.filter(n => n.t === 'danger' || n.t === 'warn').length : 2;
  const total = typeof ALL_USNS !== 'undefined' ? ALL_USNS.length : 64;
  const pages = ['','attendance','marks','fees','timetable','library','notifications','activity'];
  const ids   = ['profile','att','marks','fees','tt','lib','notif','activity'];
  const icons = ['👤','📊','📝','💰','📅','📚','🔔','🕐'];
  const names = ['My Profile','Attendance','Marks & Grades','Fee Portal','Timetable','Library','Alerts','Activity Log'];

  el.innerHTML = `
    <div class="sb-head">
      <div class="sb-head-title">🎓 SmartEdu</div>
      <button class="sb-close" onclick="toggleSidebar(false)" title="Close">✕</button>
    </div>

    ${s ? `<div style="padding:10px 14px 8px;border-bottom:1px solid rgba(255,255,255,.07);margin-bottom:8px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:var(--blue);
                    display:flex;align-items:center;justify-content:center;font-weight:800;
                    font-size:13px;color:#fff;flex-shrink:0">${s.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</div>
        <div style="min-width:0">
          <div style="font-size:12px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.name}</div>
          <div style="font-size:10px;color:rgba(255,255,255,.45);margin-top:1px">${activeUSN}</div>
        </div>
      </div>
      <div style="display:flex;gap:5px;margin-top:8px;flex-wrap:wrap">
        <span style="font-size:9px;padding:2px 7px;border-radius:10px;
              background:${s.att.o>=85?'rgba(22,163,74,.2)':s.att.o>=75?'rgba(217,119,6,.2)':'rgba(220,38,38,.2)'};
              color:${s.att.o>=85?'#4ade80':s.att.o>=75?'#fbbf24':'#f87171'};font-weight:600">
          Att ${s.att.o}%
        </span>
        <span style="font-size:9px;padding:2px 7px;border-radius:10px;
              background:rgba(37,99,235,.2);color:#60a5fa;font-weight:600">
          CGPA ${s.cgpa}
        </span>
        <span style="font-size:9px;padding:2px 7px;border-radius:10px;
              background:${s.fees.st==='Paid'?'rgba(22,163,74,.2)':'rgba(220,38,38,.2)'};
              color:${s.fees.st==='Paid'?'#4ade80':'#f87171'};font-weight:600">
          ${s.fees.st}
        </span>
      </div>
    </div>` : ''}

    <!-- Mobile role switcher (role-tabs hidden on mobile) -->
    <div style="padding:8px 10px 0;display:flex;gap:5px" class="mob-role-row">
      <button onclick="setRole('student')" style="flex:1;padding:5px;font-size:10px;font-weight:600;border-radius:6px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.15);color:#fff;cursor:pointer;font-family:var(--font)">🎓 Student</button>
      <button onclick="setRole('faculty')" style="flex:1;padding:5px;font-size:10px;font-weight:600;border-radius:6px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(255,255,255,.6);cursor:pointer;font-family:var(--font)">👩‍🏫 Faculty</button>
      <button onclick="setRole('admin')"   style="flex:1;padding:5px;font-size:10px;font-weight:600;border-radius:6px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(255,255,255,.6);cursor:pointer;font-family:var(--font)">🏫 Admin</button>
    </div>

    <div class="sb-section">Student Portal</div>
    ${pages.map((pg,i) => `
      <div id="sb-nav-${ids[i]}" class="sb-item"
           onclick="_sbStudentNav('${activeUSN}','${pg}')">
        <span style="font-size:13px;width:18px;text-align:center">${icons[i]}</span>
        ${names[i]}
        ${i===6 && notifCount>0 ? `<span class="sb-badge">${notifCount}</span>` : ''}
      </div>`).join('')}

    <div id="sb-holiday-widget" class="sb-widget" style="margin-bottom:4px">
      <div class="sb-widget-title">📅 Upcoming Holidays</div>
      <div class="sb-widget-loader">Checking calendar…</div>
    </div>

    <div class="sb-section" style="margin-top:6px">
      All Students
      <span style="color:rgba(255,255,255,.3);font-size:9px">${total}</span>
    </div>
    <div style="padding:0 10px 6px">
      <input id="sb-srch-s" type="text" placeholder="🔍  Search name / USN…"
        value="${query}"
        oninput="_sbFilterStudent(this.value)"
        style="width:100%;background:rgba(255,255,255,.07);
               border:1px solid rgba(255,255,255,.12);color:#fff;
               border-radius:7px;padding:7px 10px;font-size:11px;outline:none;
               font-family:var(--font)"
        onfocus="this.style.borderColor='rgba(96,165,250,.5)'"
        onblur="this.style.borderColor='rgba(255,255,255,.12)'">
    </div>
    <div id="sb-list-s" style="overflow-y:auto">
      ${_sbStudentRows(typeof ALL_USNS !== 'undefined' ? ALL_USNS : [], query, activeUSN)}
    </div>
  `;

  /* Mark correct nav item active */
  _sbHighlightNav(activeUSN);
}

/* ══════════════════════════════════════════════════════
   BUILD STUDENT ROWS
══════════════════════════════════════════════════════ */
function _sbStudentRows(usns, query, activeUSN) {
  if (typeof DB === 'undefined' || !usns) return '';
  const q = (query || '').toLowerCase().trim();
  const filtered = usns.filter(u => {
    if (!q) return true;
    const s = DB[u];
    return s && (
      u.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q)
    );
  });

  if (!filtered.length) return `
    <div style="padding:16px 18px;font-size:11px;color:rgba(255,255,255,.28);text-align:center">
      No students found
    </div>`;

  return filtered.map(u => {
    const s       = DB[u];
    if (!s) return '';
    const isActive = u === activeUSN;
    const isRisk   = s.att && s.att.o < 75;
    const isWarn   = s.att && s.att.o < 80 && s.att.o >= 75;
    const noFees   = s.fees && s.fees.st !== 'Paid';
    const dotCol   = isRisk ? '#f87171' : isWarn ? '#fbbf24' : noFees ? '#fbbf24' : 'rgba(255,255,255,.25)';

    return `
    <div class="sb-item${isActive ? ' on' : ''}"
         onclick="_sbPickStudent('${u}')"
         title="${s.name} · ${u} · Att: ${s.att.o}%">
      <span class="sb-dot" style="background:${dotCol}"></span>
      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px">
        ${s.name}
      </span>
      <span style="font-size:9px;color:rgba(255,255,255,.28);flex-shrink:0;font-family:var(--mono)">
        ${u.slice(-3)}
      </span>
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════════════════════
   PICK / NAV HELPERS
══════════════════════════════════════════════════════ */
function _sbPickStudent(usn) {
  _sbActiveUSN = usn;
  nav(usn);
  /* Refresh list highlight */
  const listEl = document.getElementById('sb-list-s');
  if (listEl) {
    const q = (document.getElementById('sb-srch-s') || {}).value || '';
    listEl.innerHTML = _sbStudentRows(typeof ALL_USNS !== 'undefined' ? ALL_USNS : [], q, usn);
  }
  /* Update mini-card at top */
  const el = document.getElementById('SB');
  if (el) _sbRenderStudent(el, usn, (document.getElementById('sb-srch-s')||{}).value||'');
  _loadHolidayWidget('sb-holiday-widget');
}

function _sbStudentNav(usn, page) {
  _sbActiveUSN = usn;
  nav(page ? usn + '/' + page : usn);
  _sbHighlightNav(usn, page);
}

function _sbHighlightNav(usn, activePage) {
  /* Determine current page from URL if not passed */
  if (activePage === undefined) {
    const raw = (document.getElementById('U') || {}).value || '';
    const parts = raw.split('/').filter(Boolean);
    activePage = parts[2] || parts[1] || '';
    // If parts[1] is a USN segment, activePage is parts[2] etc
    if (['4JD23IS','4JD23ME','4JD23CV'].some(p => (parts[1]||'').startsWith(p.slice(0,4)))) {
      activePage = parts[2] || '';
    } else {
      activePage = parts[1] || '';
    }
  }
  const pageMap = {
    '':             'profile',
    'attendance':   'att',
    'marks':        'marks',
    'fees':         'fees',
    'timetable':    'tt',
    'library':      'lib',
    'notifications':'notif',
    'activity':     'activity',
  };
  const activeId = pageMap[activePage] || 'profile';
  Object.values(pageMap).forEach(id => {
    const el = document.getElementById('sb-nav-' + id);
    if (el) el.className = 'sb-item' + (id === activeId ? ' on' : '');
  });
}

/* ══════════════════════════════════════════════════════
   FILTER HANDLERS
══════════════════════════════════════════════════════ */
function _sbFilterStudent(q) {
  const listEl = document.getElementById('sb-list-s');
  if (listEl) listEl.innerHTML = _sbStudentRows(typeof ALL_USNS !== 'undefined' ? ALL_USNS : [], q, _sbActiveUSN);
}
function _sbFilterFaculty(q) {
  const listEl = document.getElementById('sb-list-f');
  if (listEl) {
    const ise = ALL_USNS.filter(u => DB[u].deptCode === 'ISE');
    listEl.innerHTML = _sbStudentRows(ise, q);
  }
}
function _sbFilterAdmin(q) {
  const listEl = document.getElementById('sb-list-a');
  if (listEl) listEl.innerHTML = _sbStudentRows(typeof ALL_USNS !== 'undefined' ? ALL_USNS : [], q);
}

/* ══════════════════════════════════════════════════════
   API WIDGET 1 — Open Holidays API (India public holidays)
   https://openholidaysapi.org/PublicHolidays
══════════════════════════════════════════════════════ */
async function _loadHolidayWidget(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;

  /* Use cache */
  if (_apiCache.holidays) { _renderHolidays(el, _apiCache.holidays); return; }

  el.innerHTML = `
    <div class="sb-widget-title">📅 Upcoming Holidays</div>
    <div class="sb-widget-loader">Checking calendar…</div>`;

  try {
    const today = new Date();
    const yyyy  = today.getFullYear();
    const mm    = String(today.getMonth()+1).padStart(2,'0');
    const dd    = String(today.getDate()).padStart(2,'0');
    const start = `${yyyy}-${mm}-${dd}`;
    const end   = `${yyyy}-12-31`;

    const res  = await fetch(
      `https://openholidaysapi.org/PublicHolidays?countryIsoCode=IN&languageIsoCode=EN&validFrom=${start}&validTo=${end}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    _apiCache.holidays = data.slice(0, 5);
    _renderHolidays(el, _apiCache.holidays);
  } catch {
    el.innerHTML = `
      <div class="sb-widget-title">📅 Upcoming Holidays</div>
      <div style="font-size:10px;color:rgba(255,255,255,.35);padding:4px 0">
        ${_getFallbackHolidaysHTML()}
      </div>`;
  }
}

function _renderHolidays(el, holidays) {
  if (!holidays || !holidays.length) {
    el.innerHTML = `<div class="sb-widget-title">📅 Holidays</div>
      <div style="font-size:10px;color:rgba(255,255,255,.35)">No upcoming holidays found.</div>`;
    return;
  }
  el.innerHTML = `
    <div class="sb-widget-title">📅 Upcoming Holidays</div>
    ${holidays.slice(0,4).map(h => {
      const d    = new Date(h.startDate);
      const mon  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
      const day  = d.getDate();
      const name = (h.name && h.name[0] && h.name[0].text) || h.name || 'Holiday';
      const diff = Math.ceil((d - new Date()) / 86400000);
      const soon = diff <= 7;
      return `
      <div class="sb-widget-row">
        <span class="sb-widget-label" style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px">
          ${name}
        </span>
        <span class="sb-widget-pill ${soon ? 'sw-warn' : 'sw-info'}" style="font-size:9px">
          ${day} ${mon}
        </span>
      </div>`;
    }).join('')}
    <div style="font-size:9px;color:rgba(255,255,255,.25);margin-top:5px;text-align:right">
      via OpenHolidays API
    </div>`;
}

function _getFallbackHolidaysHTML() {
  return `
    <div class="sb-widget-row"><span class="sb-widget-label">Dr. Ambedkar Jayanti</span><span class="sb-widget-pill sw-warn">14 Apr</span></div>
    <div class="sb-widget-row"><span class="sb-widget-label">Good Friday</span><span class="sb-widget-pill sw-info">18 Apr</span></div>
    <div class="sb-widget-row"><span class="sb-widget-label">Labour Day</span><span class="sb-widget-pill sw-info">1 May</span></div>
    <div style="font-size:9px;color:rgba(255,255,255,.25);margin-top:4px">(offline fallback)</div>`;
}

/* ══════════════════════════════════════════════════════
   API WIDGET 2 — Quotable.io (random motivational quote)
   https://quotable.io/quotes/random?tags=education|inspirational
══════════════════════════════════════════════════════ */
async function _loadQuoteWidget(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;

  el.innerHTML = `
    <div class="sb-widget-title">✦ Daily Motivation</div>
    <div class="sb-widget-loader">Loading quote…</div>`;

  const tags = ['education','inspirational','technology','success'];
  const tag  = tags[Math.floor(Math.random() * tags.length)];

  try {
    const res  = await fetch(
      `https://api.quotable.io/quotes/random?tags=${tag}&limit=1`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) throw new Error('fail');
    const [q] = await res.json();
    el.innerHTML = `
      <div class="sb-widget-title">✦ Daily Motivation</div>
      <div style="font-size:10px;color:rgba(255,255,255,.72);line-height:1.6;
                  font-style:italic;margin-bottom:6px">"${q.content}"</div>
      <div style="font-size:9px;color:rgba(255,255,255,.35);text-align:right">— ${q.author}</div>
      <button onclick="_loadQuoteWidget('${containerId}')"
        style="margin-top:7px;width:100%;background:rgba(255,255,255,.06);border:none;
               border-radius:5px;padding:4px;font-size:10px;color:rgba(255,255,255,.4);
               cursor:pointer;font-family:var(--font)"
        onmouseover="this.style.background='rgba(255,255,255,.12)'"
        onmouseout="this.style.background='rgba(255,255,255,.06)'">↻ New Quote</button>`;
  } catch {
    el.innerHTML = `
      <div class="sb-widget-title">✦ Daily Motivation</div>
      <div style="font-size:10px;color:rgba(255,255,255,.5);font-style:italic;line-height:1.6">
        "Education is the most powerful weapon you can use to change the world."
      </div>
      <div style="font-size:9px;color:rgba(255,255,255,.3);text-align:right;margin-top:4px">— Nelson Mandela</div>`;
  }
}