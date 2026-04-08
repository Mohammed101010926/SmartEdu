/* ═══════════════════════════════════════════════════════
   SMARTEDU — js/pages/profile.js  (Light Theme)
   URL: /1RV21CS042
   ═══════════════════════════════════════════════════════ */
function profilePage(s) {
  const [bg,fg] = avCol(s.name);
  const cal = genCal();
  return `
  <div class="stagger">

  <!-- Welcome banner -->
  <div style="background:linear-gradient(135deg,var(--navy) 0%,var(--navy-light) 100%);
              border-radius:var(--r2);padding:20px 24px;margin-bottom:16px;
              display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;
              color:#fff;animation:fadeUp .3s both">
    <div>
      <div style="font-size:20px;font-weight:800;font-family:var(--font-display)">
        Welcome back, ${s.name.split(' ')[0]}! 👋
      </div>
      <div style="font-size:13px;opacity:.75;margin-top:4px">
        Here's what's happening in your college.
      </div>
    </div>
    <div style="text-align:right;flex-shrink:0">
      <div style="font-size:12px;opacity:.6;font-weight:600">
        ${s.dept} · Sem ${s.sem} Sec ${s.sec}
      </div>
      <div style="font-size:11px;opacity:.5;margin-top:2px">Batch ${s.batch}</div>
    </div>
  </div>

  <!-- Metrics -->
  <div class="metrics m4 stagger">
    <div class="metric info">
      <div class="ml">📚 My Subjects</div>
      <div class="mv info" data-count="${s.att.s.length}">${s.att.s.length}</div>
      <div class="mv-sub">This semester</div>
    </div>
    <div class="metric ${s.att.o>=85?'ok':s.att.o>=75?'warn':'danger'}">
      <div class="ml">📊 Attendance</div>
      <div class="mv ${s.att.o>=85?'ok':s.att.o>=75?'warn':'danger'}"
           data-count="${s.att.o}" data-suffix="%">${s.att.o}%</div>
      <div class="mv-sub">Overall</div>
    </div>
    <div class="metric ${s.backlogs===0?'ok':'danger'}">
      <div class="ml">🎯 CGPA</div>
      <div class="mv ${s.backlogs===0?'ok':'warn'}" data-count="${s.cgpa}" data-dec="1">${s.cgpa}</div>
      <div class="mv-sub">Rank ${s.rank}/${s.totalStudents}</div>
    </div>
    <div class="metric ${s.fees.st==='Paid'?'ok':'danger'}">
      <div class="ml">💰 Fees</div>
      <div class="mv ${s.fees.st==='Paid'?'ok':'danger'}">${s.fees.st}</div>
      <div class="mv-sub">${s.fees.yr}</div>
    </div>
  </div>

  <!-- Main card -->
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg};font-size:20px;font-weight:800">
        ${ini(s.name)}
      </div>
      <div style="flex:1">
        <div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · ${s.dept} · Sem ${s.sem} · Sec ${s.sec}</div>
        <div class="prof-meta">
          <span class="badge b-info">Batch ${s.batch}</span>
          <span class="badge ${s.backlogs===0?'b-ok':'b-danger'}">
            ${s.backlogs===0?'No Backlogs':s.backlogs+' Backlogs'}
          </span>
          <span class="badge b-gray">Rank ${s.rank}/${s.totalStudents}</span>
          <span class="badge b-gray">Credits ${s.credits}</span>
        </div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        ${ring(s.cgpa*10, 40, 'var(--blue)', s.cgpa.toFixed(1))}
        <div style="font-size:10px;color:var(--text3);margin-top:4px;font-weight:600;text-transform:uppercase;letter-spacing:.08em">CGPA</div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="stl">Personal Details</div>
        <div class="ir"><span class="ik">Email</span>
          <span class="iv" style="color:var(--blue);font-size:11px">${s.email}</span></div>
        <div class="ir"><span class="ik">Phone</span>       <span class="iv">${s.phone}</span></div>
        <div class="ir"><span class="ik">Date of Birth</span><span class="iv">${s.dob}</span></div>
        <div class="ir"><span class="ik">Hostel</span>      <span class="iv">${s.hostel}</span></div>
        <div class="ir"><span class="ik">Mentor</span>
          <span class="iv" style="color:var(--green)">${s.mentor}</span></div>
        <div class="ir"><span class="ik">Section</span>     <span class="iv">${s.sec}</span></div>
      </div>
      <div>
        <div class="stl">March Attendance</div>
        <div style="display:flex;gap:10px;margin-bottom:10px;flex-wrap:wrap">
          ${[['var(--green)','Present'],['var(--red)','Absent'],['var(--text3)','Holiday']].map(([c,l])=>
            `<span style="font-size:11px;color:var(--text2);display:flex;align-items:center;gap:5px;font-weight:500">
               <span style="width:8px;height:8px;border-radius:2px;background:${c};display:inline-block"></span>${l}
             </span>`).join('')}
        </div>
        <div class="cal-grid">
          ${['M','T','W','T','F','S','S'].map(d=>`<div class="cal-hdr">${d}</div>`).join('')}
          ${cal}
        </div>
      </div>
    </div>
  </div>

  <!-- Quick nav -->
  <div class="card">
    <div class="stl">Quick Navigation</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px">
      ${[['📊','Attendance','attendance','blue'],
         ['📝','Marks','marks','purple'],
         ['💰','Fees','fees','green'],
         ['📅','Timetable','timetable','amber'],
         ['📚','Library','library','red']].map(([icon,label,path,col])=>`
        <button onclick="nav('${s.usn}/${path}')"
                style="background:var(--${col}-light);border:1.5px solid var(--${col}-border);
                       border-radius:var(--r2);padding:14px 10px;text-align:center;cursor:pointer;
                       transition:all .2s;display:flex;flex-direction:column;align-items:center;gap:6px"
                onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='var(--shadow-md)'"
                onmouseout="this.style.transform='';this.style.boxShadow=''">
          <span style="font-size:20px">${icon}</span>
          <span style="font-size:11px;font-weight:600;color:var(--navy)">${label}</span>
        </button>`).join('')}
    </div>
  </div>

  <!-- Activity -->
  <div class="card">
    <div class="stl">Recent Activity</div>
    ${s.activity.map(a=>`
    <div class="tl-item">
      <div class="tl-dot" style="color:${a.type==='ok'?'var(--green)':a.type==='warn'?'var(--amber)':a.type==='danger'?'var(--red)':'var(--blue)'}"></div>
      <div class="tl-content">
        <div class="tl-title">${a.title}</div>
        <div class="tl-sub">${a.sub}</div>
        <div class="tl-time">${a.time}</div>
      </div>
    </div>`).join('')}
  </div>

  </div>`;
}
