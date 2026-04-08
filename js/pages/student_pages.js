/* ═══════════════════════════════════════════════════════
   SMARTEDU v6 — js/pages/student_pages.js
   FIX: Download buttons call real printPage() / exportCSV()
   ═══════════════════════════════════════════════════════ */

/* ── Shared print helpers ── */
function _attPrintHTML(s) {
  return `<h1>Attendance Report</h1>
  <div class="sub">${s.name} &nbsp;·&nbsp; ${s.usn} &nbsp;·&nbsp; Sem ${s.sem} &nbsp;·&nbsp; Printed: ${new Date().toLocaleDateString('en-IN')}</div>
  <p>Overall Attendance: <strong class="${s.att.o>=85?'ok':s.att.o>=75?'warn':'danger'}">${s.att.o}%</strong></p>
  <table>
    <thead><tr><th>Subject</th><th>Code</th><th>Attended</th><th>Total</th><th>%</th><th>Status</th></tr></thead>
    <tbody>${s.att.s.map(sub=>`
      <tr>
        <td>${sub.n}</td><td>${sub.c}</td>
        <td style="text-align:center">${sub.a}</td>
        <td style="text-align:center">${sub.t}</td>
        <td class="${sub.p>=85?'ok':sub.p>=75?'warn':'danger'}">${sub.p}%</td>
        <td><span class="badge ${sub.p>=85?'b-ok':sub.p>=75?'b-warn':'b-danger'}">${sub.p>=85?'Safe':sub.p>=75?'Watch':'At Risk'}</span></td>
      </tr>`).join('')}
    </tbody>
  </table>`;
}

function _marksPrintHTML(s) {
  return `<h1>Internal Assessment — Marks</h1>
  <div class="sub">${s.name} &nbsp;·&nbsp; ${s.usn} &nbsp;·&nbsp; Sem ${s.sem} &nbsp;·&nbsp; CGPA: ${s.cgpa}</div>
  <table>
    <thead><tr><th>Subject</th><th>Code</th><th>IAT1/30</th><th>IAT2/30</th><th>Asgn/10</th><th>Total/70</th><th>Grade</th></tr></thead>
    <tbody>${s.marks.map(m=>`
      <tr>
        <td>${m.s}</td><td>${m.c}</td>
        <td style="text-align:center">${m.i1}</td>
        <td style="text-align:center">${m.i2}</td>
        <td style="text-align:center">${m.as}</td>
        <td class="${m.t>=49?'ok':m.t>=42?'warn':'danger'}" style="font-weight:700;text-align:center">${m.t}</td>
        <td style="text-align:center">${m.t>=63?'O':m.t>=56?'A+':m.t>=49?'A':m.t>=42?'B+':'B'}</td>
      </tr>`).join('')}
    </tbody>
  </table>`;
}

function _feesReceiptHTML(s) {
  return `<h1>Fee Receipt — ${s.fees.yr}</h1>
  <div class="sub">${s.name} &nbsp;·&nbsp; ${s.usn} &nbsp;·&nbsp; ${s.dept}</div>
  <table>
    <tbody>
      <tr><td>Tuition Fee</td><td>${s.fees.tu}</td></tr>
      <tr><td>Transport / Bus</td><td>${s.fees.bu}</td></tr>
      <tr><td>Hostel / Misc</td><td>${s.fees.mi}</td></tr>
      <tr><td><strong>Total</strong></td><td><strong>${s.fees.tot}</strong></td></tr>
      <tr><td>Status</td><td class="${s.fees.st==='Paid'?'ok':'danger'}">${s.fees.st}</td></tr>
      <tr><td>Transaction Ref</td><td>${s.fees.ref}</td></tr>
      <tr><td>Payment Mode</td><td>${s.fees.md}</td></tr>
      <tr><td>Payment Date</td><td>${s.fees.dt}</td></tr>
    </tbody>
  </table>`;
}

/* ════════════════════════════════════════════════════
   ATTENDANCE PAGE
════════════════════════════════════════════════════ */
function attendancePage(s) {
  const [bg,fg]=avCol(s.name);
  const bl=s.att.s.filter(x=>x.p<75);
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1">
        <div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Attendance Report · Sem ${s.sem}</div>
      </div>
      <div style="text-align:right">
        ${ring(s.att.o,44,bc(s.att.o),s.att.o+'%')}
        <div style="font-size:10px;color:var(--text3);margin-top:5px;font-weight:700;letter-spacing:.08em">OVERALL</div>
      </div>
    </div>
    <div class="metrics m3 stagger">
      <div class="metric ${pc(s.att.o)}">
        <div class="ml">Overall %</div>
        <div class="mv ${pc(s.att.o)}" data-count="${s.att.o}" data-suffix="%">${s.att.o}%</div>
        <div class="mv-sub">Min required: 75%</div>
      </div>
      <div class="metric ${bl.length>0?'danger':'ok'}">
        <div class="ml">Subjects at Risk</div>
        <div class="mv ${bl.length>0?'danger':'ok'}" data-count="${bl.length}">${bl.length}</div>
        <div class="mv-sub">Below 75%</div>
      </div>
      <div class="metric info">
        <div class="ml">Total Classes</div>
        <div class="mv info" data-count="${s.att.s.reduce((a,x)=>a+x.t,0)}">${s.att.s.reduce((a,x)=>a+x.t,0)}</div>
        <div class="mv-sub">This semester</div>
      </div>
    </div>
    <div class="stl">Subject-wise Breakdown</div>
    ${s.att.s.map((sub,i)=>`
    <div class="cbrow" style="animation:fadeUp .35s ${(i*.07).toFixed(2)}s both">
      <div class="cb-lbl" title="${sub.n}">${sub.n}</div>
      <div class="cb-track">
        <div class="cb-fill" style="width:${sub.p}%;background:${bc(sub.p)};animation-delay:${(i*.09+.25).toFixed(2)}s"></div>
      </div>
      <div class="cb-pct" style="color:${bc(sub.p)}">${sub.p}%</div>
      <span class="badge ${sub.p>=85?'b-ok':sub.p>=75?'b-warn':'b-danger'}" style="margin-left:8px;min-width:52px;justify-content:center">${sub.a}/${sub.t}</span>
    </div>`).join('')}
    ${bl.length
      ?`<div class="alert a-danger" style="margin-top:14px">⚠ ${bl.length} subject(s) below 75% — risk of exam detainment. Consult your mentor immediately.</div>`
      :`<div class="alert a-ok" style="margin-top:14px">✓ All subjects meet the 75% minimum. Keep it up!</div>`}
    <div class="btn-row">
      <button class="btn primary" onclick="printPage('Attendance Report — ${s.name}', _attPrintHTML(DB['${s.usn}']))">⬇ Download PDF</button>
      <button class="btn" onclick="exportCSV('attendance_${s.usn}.csv', DB['${s.usn}'].att.s.map(x=>[x.n,x.c,x.a,x.t,x.p+'%',x.p>=85?'Safe':x.p>=75?'Watch':'Risk']), ['Subject','Code','Attended','Total','%','Status'])">📊 Export CSV</button>
      <button class="btn" onclick="toast('Shared with mentor ${s.mentor}!','info')">Share with Mentor</button>
    </div>
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   MARKS PAGE
════════════════════════════════════════════════════ */
function marksPage(s) {
  const [bg,fg]=avCol(s.name);
  const avg=(s.marks.reduce((a,m)=>a+m.t,0)/s.marks.length).toFixed(1);
  const pct=Math.round(parseFloat(avg)/70*100);
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1">
        <div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Internal Assessment · Sem ${s.sem}</div>
      </div>
      <div style="text-align:right">
        ${ring(pct,44,'var(--blue)',avg+'/70')}
        <div style="font-size:10px;color:var(--text3);margin-top:5px;font-weight:700;letter-spacing:.08em">AVG SCORE</div>
      </div>
    </div>
    <div class="metrics m3 stagger">
      <div class="metric info">
        <div class="ml">Average Score</div>
        <div class="mv info" data-count="${parseFloat(avg)}" data-dec="1">${avg}</div>
        <div class="mv-sub">out of 70</div>
      </div>
      <div class="metric ok">
        <div class="ml">CGPA</div>
        <div class="mv ok" data-count="${s.cgpa}" data-dec="1">${s.cgpa}</div>
      </div>
      <div class="metric ${s.backlogs===0?'ok':'danger'}">
        <div class="ml">Backlogs</div>
        <div class="mv ${s.backlogs===0?'ok':'danger'}" data-count="${s.backlogs}">${s.backlogs}</div>
      </div>
    </div>
    <div class="stl">Internal Assessment — Sem ${s.sem}</div>
    <div class="tbl-wrap">
    <table>
      <thead><tr>
        <th style="width:23%">Subject</th><th style="width:9%">Code</th>
        <th style="width:11%">IAT 1/30</th><th style="width:11%">IAT 2/30</th>
        <th style="width:11%">Asgn/10</th><th style="width:11%">Total/70</th>
        <th style="width:10%">Grade</th><th style="width:14%">Bar</th>
      </tr></thead>
      <tbody>
        ${s.marks.map((m,i)=>`
        <tr style="animation:fadeUp .35s ${(i*.07+.1).toFixed(2)}s both">
          <td style="font-weight:600;color:var(--navy)">${m.s}</td>
          <td><code>${m.c}</code></td>
          <td style="text-align:center">${m.i1}</td>
          <td style="text-align:center">${m.i2}</td>
          <td style="text-align:center">${m.as}</td>
          <td style="text-align:center;font-weight:800;color:${grColor(m.t)}">${m.t}</td>
          <td style="text-align:center"><span class="${grC(m.t)} badge">${gr(m.t)}</span></td>
          <td>
            <div class="pbar-wrap" style="width:76px">
              <div class="pbar-fill" style="width:${Math.round(m.t/m.max*100)}%;background:${grColor(m.t)};animation-delay:${(i*.1+.3).toFixed(1)}s"></div>
            </div>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>
    </div>
    <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <span style="font-size:11px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:.08em">Grade Scale</span>
      ${[['O','≥63','b-ok'],['A+','≥56','b-ok'],['A','≥49','b-warn'],['B+','≥42','b-warn'],['B','<42','b-danger']].map(([g,r,c])=>`<span class="badge ${c}">${g} ${r}</span>`).join('')}
    </div>
    <div class="btn-row">
      <button class="btn primary" onclick="printPage('Marks — ${s.name}', _marksPrintHTML(DB['${s.usn}']))">⬇ Download Marksheet</button>
      <button class="btn" onclick="exportCSV('marks_${s.usn}.csv', DB['${s.usn}'].marks.map(m=>[m.s,m.c,m.i1,m.i2,m.as,m.t,m.t>=63?'O':m.t>=56?'A+':m.t>=49?'A':m.t>=42?'B+':'B']), ['Subject','Code','IAT1','IAT2','Assn','Total','Grade'])">📊 Export CSV</button>
    </div>
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   FEES PAGE
════════════════════════════════════════════════════ */
function feesPage(s) {
  const [bg,fg]=avCol(s.name);
  const paid=s.fees.st==='Paid';
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1">
        <div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Fee Portal · ${s.fees.yr}</div>
      </div>
      <span class="badge ${paid?'b-ok':'b-danger'}" style="font-size:13px;padding:7px 18px">
        ${paid?'✓ Paid':'⚠ Pending'}
      </span>
    </div>
    <div class="metrics m3 stagger">
      <div class="metric ${paid?'ok':'danger'}"><div class="ml">Status</div><div class="mv ${paid?'ok':'danger'}">${s.fees.st}</div></div>
      <div class="metric info"><div class="ml">Academic Year</div><div class="mv info" style="font-size:18px">${s.fees.yr}</div></div>
      <div class="metric info"><div class="ml">Total Amount</div><div class="mv info" style="font-size:17px">${s.fees.tot}</div></div>
    </div>
    <div class="grid-2">
      <div>
        <div class="stl">Fee Breakup</div>
        ${[['Tuition Fee',s.fees.tu],['Transport / Bus',s.fees.bu],['Hostel / Misc',s.fees.mi]].map(([k,v])=>`
        <div class="ir"><span class="ik">${k}</span><span class="iv">${v}</span></div>`).join('')}
        <div style="border-top:2px solid var(--border);margin-top:10px;padding-top:12px;display:flex;justify-content:space-between;align-items:center">
          <span style="font-weight:700;color:var(--navy)">Total</span>
          <span style="font-weight:800;color:var(--green);font-size:16px;font-family:var(--font-display)">${s.fees.tot}</span>
        </div>
      </div>
      <div>
        <div class="stl">Receipt Details</div>
        <div class="ir"><span class="ik">Transaction Ref</span><code style="font-size:10px">${s.fees.ref}</code></div>
        <div class="ir"><span class="ik">Payment Mode</span><span class="iv">${s.fees.md}</span></div>
        <div class="ir"><span class="ik">Payment Date</span><span class="iv">${s.fees.dt}</span></div>
        <div class="ir"><span class="ik">Verified By</span><span class="iv" style="color:var(--green)">Finance Office ✓</span></div>
      </div>
    </div>
    <div class="btn-row">
      <button class="btn primary"  onclick="printPage('Fee Receipt — ${s.name}', _feesReceiptHTML(DB['${s.usn}']))">⬇ Download Receipt</button>
      <button class="btn success"  onclick="toast('SMS sent to +91-XXXXXXXX!','ok')">✉ SMS Receipt</button>
      <button class="btn"          onclick="toast('Email sent to ${s.email}','info')">@ Email Copy</button>
    </div>
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   TIMETABLE PAGE
════════════════════════════════════════════════════ */
function timetablePage(s) {
  const [bg,fg]=avCol(s.name);
  const dayColors=['var(--blue)','var(--green)','var(--amber)','var(--purple)','var(--red)'];
  const dayBgs=['var(--blue-light)','var(--green-light)','var(--amber-light)','var(--purple-light)','var(--red-light)'];
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1"><div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Weekly Timetable · Sem ${s.sem}</div></div>
    </div>
    ${Object.entries(s.tt).map(([day,classes],di)=>`
    <div style="margin-bottom:18px;animation:fadeUp .35s ${(di*.08).toFixed(2)}s both">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <div style="background:${dayColors[di]};color:#fff;border-radius:6px;
                    padding:4px 14px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">${day}</div>
        <div style="flex:1;height:1px;background:var(--border)"></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${classes.map(c=>`
          <span style="background:${dayBgs[di]};border:1px solid ${dayColors[di]}22;
                       color:var(--navy);padding:6px 14px;border-radius:20px;
                       font-size:12px;font-weight:500">${c}</span>`).join('')}
      </div>
    </div>`).join('')}
    <div class="btn-row">
      <button class="btn primary" onclick="printPage('Timetable — ${s.name}', '<h1>Weekly Timetable</h1><div class=sub>${s.name} · ${s.usn} · Sem ${s.sem}</div>' + Object.entries(DB['${s.usn}'].tt).map(([d,cs])=>'<p style=margin-top:10px><strong>'+d+':</strong> '+cs.join(' | ')+'</p>').join(''))">⬇ Print Timetable</button>
    </div>
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   LIBRARY PAGE
════════════════════════════════════════════════════ */
function libraryPage(s) {
  const [bg,fg]=avCol(s.name);
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1"><div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Library Portal</div></div>
      <span class="badge b-info" style="font-size:12px">${s.library.length} Books</span>
    </div>
    <div class="stl">Borrowed Books</div>
    <div class="tbl-wrap">
    <table>
      <thead><tr>
        <th style="width:38%">Book Title</th><th style="width:20%">Author</th>
        <th style="width:18%">Due Date</th><th style="width:12%">Days Left</th><th style="width:12%">Status</th>
      </tr></thead>
      <tbody>
        ${s.library.map((b,i)=>`
        <tr style="animation:fadeUp .35s ${(i*.09+.1).toFixed(2)}s both">
          <td style="font-weight:600;color:var(--navy)">${b.b}</td>
          <td style="color:var(--text2)">${b.a}</td>
          <td><code>${b.due}</code></td>
          <td style="font-weight:700;color:${b.days<0?'var(--red)':b.days<=3?'var(--amber)':'var(--green)'}">
            ${b.days<0?b.days+' d':'+'+b.days+' d'}
          </td>
          <td><span class="badge ${b.st==='Active'?'b-ok':'b-danger'}">${b.st}</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
    </div>
    ${s.library.some(b=>b.st==='Overdue')
      ?`<div class="alert a-danger" style="margin-top:12px">⚠ Overdue items — fine of ₹2/day accumulating. Return immediately.</div>`
      :`<div class="alert a-ok" style="margin-top:12px">✓ No overdue books. Return by due dates to avoid fines.</div>`}
    <div class="btn-row">
      <button class="btn primary" onclick="exportCSV('library_${s.usn}.csv', DB['${s.usn}'].library.map(b=>[b.b,b.a,b.due,b.days,b.st]), ['Title','Author','Due Date','Days Left','Status'])">📊 Export Library List</button>
      <button class="btn" onclick="toast('Renewal request sent to library!','info')">Renew Books</button>
    </div>
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   NOTIFICATIONS PAGE
════════════════════════════════════════════════════ */
function notifPage(s) {
  const [bg,fg]=avCol(s.name);
  const unread=s.notifs.filter(n=>n.t==='danger'||n.t==='warn').length;
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1"><div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Alerts &amp; Notifications</div></div>
      ${unread>0
        ?`<span class="badge b-danger" style="font-size:12px;animation:badgeBlink 2s infinite">${unread} urgent</span>`
        :`<span class="badge b-ok">All clear</span>`}
    </div>
    <div class="stl">Notifications</div>
    ${s.notifs.map((n,i)=>`
    <div class="alert a-${n.t==='danger'?'danger':n.t==='warn'?'warn':n.t==='ok'?'ok':'info'}"
         style="animation-delay:${(i*.09).toFixed(2)}s">
      <span>${n.m}</span>
      <span class="alert-date">${n.d}</span>
    </div>`).join('')}
  </div>
  </div>`;
}

/* ════════════════════════════════════════════════════
   ACTIVITY PAGE
════════════════════════════════════════════════════ */
function activityPage(s) {
  const [bg,fg]=avCol(s.name);
  return `
  <div class="stagger">
  <div class="card card-glow">
    <div class="prof-header">
      <div class="avatar" style="background:${bg};color:${fg}">${ini(s.name)}</div>
      <div style="flex:1"><div class="prof-name">${s.name}</div>
        <div class="prof-sub">${s.usn} · Activity Log</div></div>
    </div>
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
