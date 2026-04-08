/* ═══════════════════════════════════════════════════════
   SMARTEDU v6 — js/router.js
   Works for ALL 64 students · URL autocomplete dropdown
   ═══════════════════════════════════════════════════════ */

let CR = 'student';

function setRole(r) {
  CR = r;
  ['student','faculty','admin'].forEach(x =>
    document.getElementById('r'+x).classList.toggle('on', x === r)
  );
  buildSB(r);
  /* Only open sidebar automatically on mobile */
  if (window.innerWidth <= 900) toggleSidebar(true);
}

function nav(p) {
  document.getElementById('U').value = 'jit.edu.in/' + p;
  _dropClose();
  /* On mobile: close sidebar after any nav so the blur overlay disappears */
  if (window.innerWidth <= 900) toggleSidebar(false);
  go();
}

function resolveUSN(raw) {
  if (!raw) return null;
  if (DB[raw]) return raw;
  const up = raw.toUpperCase();
  if (DB[up]) return up;
  return ALL_USNS.find(u => u.toLowerCase() === raw.toLowerCase()) || null;
}

/* ── Main router ── */
function go() {
  const raw = document.getElementById('U').value
    .replace(/^https?:\/\/[^/]+\//, '')
    .replace(/^jit\.edu\.in\//, '')
    .replace(/^jit\.edu\.in$/, '')
    .trim();

  const m   = document.getElementById('M');
  const pts = raw.split('/').filter(Boolean);

  if (!raw || pts.length === 0) { render(m, heroPage()); return; }

  const first = pts[0];
  if (first === 'admin')   { adminRouter(m, pts.slice(1));             return; }
  if (first === 'faculty') { facultyRouter(m, pts.slice(2).join('/')); return; }
  if (first === 'dept')    { render(m, deptPage(pts[1] || 'ISE'));     return; }

  /* Student route — works for any USN in DB */
  const resolved = resolveUSN(first);
  const sec      = pts[1] || '';

  if (!resolved) { render(m, notFoundPage(first)); return; }

  /* Sync sidebar active USN */
  if (typeof _sbActiveUSN !== 'undefined') _sbActiveUSN = resolved;

  const s = DB[resolved];
  switch (sec) {
    case '':              render(m, profilePage(s));    break;
    case 'attendance':    render(m, attendancePage(s)); break;
    case 'marks':         render(m, marksPage(s));      break;
    case 'fees':          render(m, feesPage(s));        break;
    case 'timetable':     render(m, timetablePage(s));  break;
    case 'library':       render(m, libraryPage(s));    break;
    case 'notifications': render(m, notifPage(s));      break;
    case 'activity':      render(m, activityPage(s));   break;
    default: render(m, notFoundPage(resolved + '/' + sec));
  }
  if (CR === 'student') _sbHighlightNav(resolved, sec);
}

function render(m, html) {
  m.innerHTML = `<div class="page">${html}</div>`;
  setTimeout(animateCounters, 60);
}

/* ── URL autocomplete dropdown ── */
let _dropEl = null;
let _dropIdx = -1;

function _dropClose() {
  if (_dropEl) { _dropEl.remove(); _dropEl = null; }
  _dropIdx = -1;
}

function _dropShow(matches) {
  _dropClose();
  if (!matches.length) return;
  const inp  = document.getElementById('U');
  const rect = inp.getBoundingClientRect();
  _dropEl    = document.createElement('div');
  Object.assign(_dropEl.style, {
    position:'fixed', top: rect.bottom + 2 + 'px', left: rect.left + 'px',
    width: rect.width + 'px', zIndex: 9999,
    background:'#fff', border:'1.5px solid #bfdbfe',
    borderRadius:'10px', boxShadow:'0 8px 24px rgba(37,99,235,0.13)',
    maxHeight:'280px', overflowY:'auto',
  });
  matches.slice(0,10).forEach((u, i) => {
    const s   = DB[u];
    const row = document.createElement('div');
    Object.assign(row.style, {
      display:'flex', alignItems:'center', gap:'10px',
      padding:'9px 14px', cursor:'pointer', borderBottom:'1px solid #f1f5f9',
      transition:'background .1s', fontSize:'12px',
    });
    const at  = s.att.o;
    const dc  = at>=85?'#16a34a':at>=75?'#d97706':'#dc2626';
    row.innerHTML = `
      <span style="width:28px;height:28px;border-radius:8px;background:#eff6ff;color:#2563eb;
                   font-weight:700;font-size:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
        ${s.name.split(' ').map(x=>x[0]).join('').slice(0,2)}
      </span>
      <span style="flex:1;overflow:hidden">
        <span style="font-weight:600;color:#0f172a;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.name}</span>
        <span style="color:#94a3b8;font-size:10px;font-family:monospace">${u}</span>
      </span>
      <span style="font-weight:700;font-size:11px;color:${dc};flex-shrink:0">${at}%</span>`;
    row.onmouseenter = () => { _dropEl.querySelectorAll('div').forEach(d=>d.style.background=''); row.style.background='#eff6ff'; _dropIdx=i; };
    row.onmouseleave = () => row.style.background='';
    row.onclick      = () => { nav(u); };
    _dropEl.appendChild(row);
  });
  if (matches.length > 10) {
    const more = document.createElement('div');
    more.style.cssText = 'padding:8px 14px;font-size:11px;color:#94a3b8;text-align:center';
    more.textContent = `+${matches.length-10} more — keep typing to narrow`;
    _dropEl.appendChild(more);
  }
  document.body.appendChild(_dropEl);
}

/* Wire autocomplete on URL bar */
document.addEventListener('DOMContentLoaded', () => {
  const inp = document.getElementById('U');
  if (!inp) return;

  inp.addEventListener('input', () => {
    const val = inp.value.replace(/^jit\.edu\.in\//, '').trim().toLowerCase();
    if (!val || val.includes('/')) { _dropClose(); return; }
    const matches = ALL_USNS.filter(u => {
      const s = DB[u];
      return u.toLowerCase().includes(val) || s.name.toLowerCase().includes(val);
    });
    matches.length ? _dropShow(matches) : _dropClose();
  });

  inp.addEventListener('keydown', e => {
    if (!_dropEl) return;
    const rows = _dropEl.querySelectorAll('div[style*="cursor:pointer"]');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      _dropIdx = Math.min(_dropIdx+1, rows.length-1);
      rows.forEach((r,i)=>r.style.background=i===_dropIdx?'#eff6ff':'');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      _dropIdx = Math.max(_dropIdx-1, 0);
      rows.forEach((r,i)=>r.style.background=i===_dropIdx?'#eff6ff':'');
    } else if (e.key === 'Enter' && _dropIdx >= 0) {
      e.preventDefault();
      rows[_dropIdx].click();
    } else if (e.key === 'Escape') {
      _dropClose();
    }
  });

  document.addEventListener('click', e => {
    if (!_dropEl || inp.contains(e.target) || _dropEl.contains(e.target)) return;
    _dropClose();
  });
});