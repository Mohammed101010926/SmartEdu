/* ═══════════════════════════════════════════════════════
   SMARTEDU — js/helpers.js  (Light Theme)
   ═══════════════════════════════════════════════════════ */

/* ── Colour helpers ─────────────────────────────────── */
const pc  = p => p>=85?'ok'        : p>=75?'warn'        : 'danger';
const bc  = p => p>=85?'var(--green)': p>=75?'var(--amber)': 'var(--red)';
const bcd = p => p>=85?'var(--green-dim)': p>=75?'var(--amber-dim)': 'var(--red-dim)';

/* ── Name helpers ───────────────────────────────────── */
const ini = n => n.split(' ').map(x=>x[0]).join('');

/* ── Grade helpers (/70) ────────────────────────────── */
const gr      = t => t>=63?'O':t>=56?'A+':t>=49?'A':t>=42?'B+':'B';
const grC     = t => t>=49?'b-ok':'b-warn';
const grColor = t => t>=56?'var(--green)':t>=42?'var(--amber)':'var(--red)';

/* ── Avatar colours ─────────────────────────────────── */
const avCols = [
  ['#dbeafe','#1d4ed8'],   // blue
  ['#dcfce7','#15803d'],   // green
  ['#ede9fe','#6d28d9'],   // purple
  ['#fef3c7','#b45309'],   // amber
];
function avCol(name) { return avCols[name.charCodeAt(0)%4]; }

/* ── Toast ──────────────────────────────────────────── */
function toast(msg, type='ok') {
  const colors = {
    ok:     {border:'var(--green)', bg:'var(--navy)'},
    warn:   {border:'var(--amber)', bg:'var(--navy)'},
    danger: {border:'var(--red)',   bg:'var(--navy)'},
    info:   {border:'var(--blue)',  bg:'var(--navy)'},
  };
  const {border} = colors[type]||colors.info;
  const c  = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.style.borderLeftColor = border;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),300); }, 2800);
}

/* ── Counter animation ──────────────────────────────── */
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const dec    = parseInt(el.dataset.dec||0);
    const suffix = el.dataset.suffix||'';
    const dur=900, start=performance.now();
    (function frame(now){
      const p=Math.min((now-start)/dur,1), ease=1-Math.pow(1-p,3);
      el.textContent=(target*ease).toFixed(dec)+suffix;
      if(p<1) requestAnimationFrame(frame);
    })(performance.now());
  });
}

/* ── Ring SVG ───────────────────────────────────────── */
function ring(pct, r, color, label) {
  const circ  = 2*Math.PI*r;
  const offset= circ-(pct/100)*circ;
  const size  = r*2+12;
  return `
  <div class="ring-wrap">
    <svg class="ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle class="ring-track" cx="${r+6}" cy="${r+6}" r="${r}" stroke-width="5"
              stroke="#e2e8f0"/>
      <circle class="ring-fill"  cx="${r+6}" cy="${r+6}" r="${r}" stroke-width="5"
        stroke="${color}"
        stroke-dasharray="${circ.toFixed(2)}"
        stroke-dashoffset="${offset.toFixed(2)}"
        style="transition:stroke-dashoffset 1.2s var(--ease-out)"/>
    </svg>
    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
                font-weight:800;font-size:11px;color:${color};font-family:var(--font-display)">
      ${label}
    </div>
  </div>`;
}

/* ── March calendar ─────────────────────────────────── */
function genCal() {
  const s=['H','H','P','P','P','W','W','P','P','A','P','P','W','W',
           'P','A','P','P','P','W','W','P','P','P','A','P','W','W','P','P','P'];
  return s.map((c,i)=>
    `<div class="cday c${c==='W'?'H':c}" title="${c==='P'?'Present':c==='A'?'Absent':'Holiday'}"
          style="animation:scaleIn .25s ${(i*.01).toFixed(2)}s both">
       ${c==='H'||c==='W'?'':i+1}
     </div>`
  ).join('');
}

/* ── Marquee ────────────────────────────────────────── */
function buildMarquee() {
  const items=[
    ['#4ade80','● System online — All services operational'],
    ['#60a5fa','◆ IAT 2 scheduled: 10–14 Apr 2026'],
    ['#fbbf24','⚠ 34 fee defaulters pending — deadline 30 Apr'],
    ['#f87171','⚑ 87 at-risk students flagged this semester'],
    ['#a78bfa','◈ Project expo registration open until 05 Apr'],
    ['#4ade80','✓ Semester 6 results expected: Jun 2026'],
    ['#60a5fa','◆ Smart URL System v3.0 — all routes active'],
    ['#fbbf24','⚠ Library fines: return overdue books immediately'],
    ['#4ade80','● Scholarship portal open — apply before 15 Apr'],
    ['#f87171','⚑ OS class avg attendance 68% — intervention needed'],
  ];
  const el=document.getElementById('MQ');
  const doubled=[...items,...items];
  el.innerHTML=doubled.map(([c,t])=>
    `<div class="marquee-item"><span style="color:${c}">${t}</span></div>`
  ).join('');
}

/* ── 404 page ───────────────────────────────────────── */
function notFoundPage(usn) {
  return `
  <div class="card" style="text-align:center;padding:4rem 2rem">
    <div class="not-found">
      <span class="nf-code">404</span>
      <div class="nf-msg">No record found for <code>${usn}</code></div>
      <div class="nf-hint">Try: 4JD23IS059 &nbsp;|&nbsp; 4JD23IS062</div>
      <div class="btn-row" style="justify-content:center;margin-top:20px">
        <button class="btn primary" onclick="nav('4JD23IS059')">Open 4JD23IS059</button>
        <button class="btn" onclick="nav('admin/dashboard')">Admin Dashboard</button>
      </div>
    </div>
  </div>`;
}
