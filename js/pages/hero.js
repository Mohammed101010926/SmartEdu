/* ═══════════════════════════════════════════════════════
   SMARTEDU — js/pages/hero.js  (Light Theme)
   ═══════════════════════════════════════════════════════ */
function heroPage() {
  return `
  <div class="hero stagger">

    <!-- Big heading -->
    <div style="display:inline-flex;align-items:center;gap:10px;
                background:var(--blue-light);border:1px solid var(--blue-border);
                border-radius:20px;padding:6px 16px;margin-bottom:20px">
      <span style="font-size:12px;font-weight:600;color:var(--blue)">🎓 SmartEdu URL System v3.0</span>
    </div>

    <div class="hero-title">One <em>Smart Link</em><br>for Every College Resource</div>
    <div class="hero-sub">Access notes, attendance, results and more through short, smart URLs</div>

    <div class="hero-btns">
      <button class="btn primary" style="font-size:14px;padding:10px 24px" onclick="nav('4JD23IS001')">
        🚀 Get Started
      </button>
      <button class="btn" style="font-size:14px;padding:10px 24px" onclick="nav('admin/dashboard')">
        Admin Dashboard →
      </button>
    </div>

    <!-- URL demo bar -->
    <div style="margin-top:32px;max-width:420px;margin-left:auto;margin-right:auto;
                background:var(--bg-white);border:1.5px solid var(--border);border-radius:var(--r);
                display:flex;align-items:center;gap:8px;padding:8px 14px;
                box-shadow:var(--shadow-md)">
      <span style="font-size:11px;color:var(--text3)">smartedu.in/</span>
      <span style="font-family:var(--mono);font-size:12px;font-weight:600;color:var(--blue);flex:1">
        4JD23IS001
      </span>
      <button class="btn primary" style="padding:4px 14px;font-size:11px" onclick="nav('4JD23IS001')">Go</button>
    </div>

    <!-- Feature pills -->
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:28px">
      ${[['🔗','Smart URLs','Short & Simple'],
         ['⚡','Easy Access','Anytime, Anywhere'],
         ['👤','Personalized','For Every Student'],
         ['🔒','Secure','Role Based Access']].map(([icon,t,s])=>`
        <div style="background:var(--bg-white);border:1px solid var(--border);
                    border-radius:var(--r2);padding:14px 20px;text-align:center;
                    min-width:120px;box-shadow:var(--shadow-xs);
                    transition:all .2s" 
             onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='var(--shadow-md)'"
             onmouseout="this.style.transform='';this.style.boxShadow='var(--shadow-xs)'">
          <div style="font-size:22px;margin-bottom:6px">${icon}</div>
          <div style="font-weight:700;color:var(--navy);font-size:12px">${t}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">${s}</div>
        </div>`).join('')}
    </div>

    <!-- Stats -->
    <div style="margin-top:36px;display:grid;grid-template-columns:repeat(3,1fr);
                gap:12px;max-width:420px;margin-left:auto;margin-right:auto">
      ${[['1,240','Total Students','1240','0'],
         ['87','At Risk','87','0'],
         ['8.1','Avg CGPA','8.1','1']].map(([d,l,c,dec])=>`
        <div class="metric info" style="text-align:center">
          <div class="ml">${l}</div>
          <div class="mv info" data-count="${c}" data-dec="${dec}">${d}</div>
        </div>`).join('')}
    </div>

    <!-- URL reference -->
    <div style="margin-top:40px;max-width:540px;margin-left:auto;margin-right:auto;text-align:left">
      <div class="stl">URL Route Reference</div>
      ${[['4JD23IS001','Student Profile'],
         ['4JD23IS001/attendance','Attendance Detail'],
         ['4JD23IS001/marks','Marks & Grades'],
         ['faculty/F1001','Faculty Dashboard'],
         ['admin/dashboard','Admin Overview'],
         ['dept/ISE/analytics','Dept Analytics']].map(([path,label])=>`
        <div class="ir" style="cursor:pointer" onclick="nav('${path}')">
          <code style="font-size:11px">jit.edu.in/${path}</code>
          <span class="badge b-info">${label}</span>
        </div>`).join('')}
    </div>
  </div>`;
}
