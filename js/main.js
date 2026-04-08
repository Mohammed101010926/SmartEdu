/* ═══════════════════════════════════════════════════════
   SMARTEDU v6 — js/main.js
   FIX: Demo steps follow the currently-loaded student,
        not always 4JD23IS001
   ═══════════════════════════════════════════════════════ */

/* Student sub-paths (role-neutral) */
const STEP_PATHS = [
  { path: '',              role: 'student' }, // 0  Profile
  { path: '/attendance',   role: 'student' }, // 1  Attendance
  { path: '/marks',        role: 'student' }, // 2  Marks
  { path: '/fees',         role: 'student' }, // 3  Fees
  { path: '/timetable',    role: 'student' }, // 4  Timetable
  { path: '/library',      role: 'student' }, // 5  Library
  { path: '/notifications',role: 'student' }, // 6  Alerts
  { path: 'faculty/F1001',                  role: 'faculty' }, // 7
  { path: 'faculty/F1001/attendance/mark',  role: 'faculty' }, // 8
  { path: 'admin/dashboard',                role: 'admin'   }, // 9
  { path: 'admin/alerts',                   role: 'admin'   }, // 10
];

/* Return the USN currently shown in the URL bar, or first student */
function currentUSN() {
  const raw = (document.getElementById('U') || {}).value || '';
  const clean = raw
    .replace(/^https?:\/\/[^/]+\//, '')
    .replace(/^jit\.edu\.in\//, '')
    .trim();
  const first = clean.split('/')[0];
  const resolved = resolveUSN(first);
  return resolved || ALL_USNS[0];
}

function runStep(i) {
  const step = STEP_PATHS[i];
  document.querySelectorAll('.step').forEach((b, j) =>
    b.className = 'step' + (j < i ? ' done' : j === i ? ' cur' : '')
  );
  /* Highlight current button in mobile bar too */
  const mobBtns = document.querySelectorAll('.mob-steps button');
  mobBtns.forEach((b, j) => b.classList.toggle('cur', j === i));
  setRole(step.role);

  let url;
  if (step.role === 'student') {
    const usn = currentUSN();        // ← uses whichever student is loaded
    url = 'jit.edu.in/' + usn + step.path;
  } else {
    url = 'jit.edu.in/' + step.path;
  }
  document.getElementById('U').value = url;
  go();
}

/* Attendance helpers (faculty mark-attendance page) */
function markAll(v) {
  document.querySelectorAll('input[type=radio]').forEach(r => { if (r.value===v) r.checked=true; });
  toast(`All students marked ${v==='P'?'Present':'Absent'}`, v==='P'?'ok':'warn');
}
function updateRow(i) { toast('Status updated', 'info'); }
function submitAtt()  { toast('Attendance submitted — IS601 · 31 Mar 2026 · Recorded.', 'ok'); }

/* ── Print / Export helpers (real output, not just toasts) ── */
function printPage(title, htmlContent) {
  const w = window.open('', '_blank', 'width=900,height=650');
  if (!w) { toast('Allow pop-ups to download', 'warn'); return; }
  w.document.write(`<!DOCTYPE html><html><head>
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
      body{font-family:'Plus Jakarta Sans',sans-serif;padding:32px;color:#0f172a;font-size:13px}
      h1{font-size:22px;font-weight:800;color:#1e2d5a;margin-bottom:4px}
      .sub{color:#64748b;font-size:12px;margin-bottom:24px}
      table{width:100%;border-collapse:collapse;margin-top:16px}
      th{background:#1e2d5a;color:#fff;padding:9px 12px;font-size:11px;text-align:left;font-weight:600}
      td{padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:12px}
      tr:nth-child(even) td{background:#f8fafc}
      .ok{color:#16a34a;font-weight:700} .warn{color:#d97706;font-weight:700} .danger{color:#dc2626;font-weight:700}
      .badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:10px;font-weight:600}
      .b-ok{background:#dcfce7;color:#166534} .b-warn{background:#fef9c3;color:#854d0e} .b-danger{background:#fee2e2;color:#991b1b}
      @media print{button{display:none}}
    </style>
  </head><body>
    <button onclick="window.print()" style="background:#2563eb;color:#fff;border:none;padding:8px 18px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;margin-bottom:20px">🖨 Print / Save as PDF</button>
    ${htmlContent}
  </body></html>`);
  w.document.close();
}

function exportCSV(filename, rows, headers) {
  const csv = [
    headers.join(','),
    ...rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a    = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob), download: filename
  });
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast(`📥 ${filename} downloaded!`, 'ok');
}

/* Ripple on .btn */
document.addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const el   = document.createElement('span');
  el.className = 'ripple-el';
  const size = Math.max(rect.width, rect.height);
  el.style.cssText = `width:${size}px;height:${size}px;top:${e.clientY-rect.top-size/2}px;left:${e.clientX-rect.left-size/2}px;`;
  btn.style.position = 'relative'; btn.style.overflow = 'hidden';
  btn.appendChild(el);
  setTimeout(() => el.remove(), 600);
});

/* Escape closes sidebar */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleSidebar(false);
});

/* ── Logout ── */
function logout() {
  sessionStorage.removeItem('smartedu_session');
  localStorage.removeItem('smartedu_session');
  window.location.href = 'login.html';
}

/* ── Boot ── */
(function init() {
  /* Check session — if no session, redirect to login */
  const sess = sessionStorage.getItem('smartedu_session') || localStorage.getItem('smartedu_session');
  if (!sess) { window.location.href = 'login.html'; return; }  // ← GUARD: no session = login
  let startUSN = '4JD23IS001';
  let startRole = 'student';
  if (sess) {
    try {
      const d = JSON.parse(sess);
      if (d.role === 'faculty')   startRole = 'faculty';
      else if (d.role === 'admin') startRole = 'admin';
      else if (resolveUSN(d.username)) startUSN = resolveUSN(d.username);
    } catch(e) {}
  }

  /* Handle hash from login redirect e.g. index.html#4JD23IS007 */
  if (location.hash) {
    const hashVal = decodeURIComponent(location.hash.slice(1));
    if (hashVal.startsWith('faculty')) startRole = 'faculty';
    else if (hashVal.startsWith('admin')) startRole = 'admin';
    else if (resolveUSN(hashVal.split('/')[0])) {
      startUSN  = resolveUSN(hashVal.split('/')[0]);
      startRole = 'student';
    }
    history.replaceState(null, '', location.pathname); // clean URL
  }

  buildSB(startRole);
  buildMarquee();
  /* Auto-open sidebar on desktop only */
  if (window.innerWidth > 900) toggleSidebar(true);

  if (startRole === 'student') {
    nav(startUSN);
    setTimeout(() => {
      document.querySelectorAll('.step').forEach((b,i) =>
        b.className = 'step' + (i === 0 ? ' cur' : ''));
    }, 100);
  } else if (startRole === 'faculty') {
    setRole('faculty');
    nav('faculty/F1001');
  } else {
    setRole('admin');
    nav('admin/dashboard');
  }
})();
