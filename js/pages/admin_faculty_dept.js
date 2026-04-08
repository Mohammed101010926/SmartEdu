/* ═══════════════════════════════════════════════════════
   SMARTEDU — admin_faculty_dept.js  (JD Engineering)
   All data pulled live from 64-student DB
   ═══════════════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════
   FACULTY ROUTER
   ════════════════════════════════════════════════════ */
function facultyRouter(m, sub) {

  /* ── Dashboard ──────────────────────────────────── */
  if (!sub || sub === '') {
    const mine   = ALL_USNS.filter(u => DB[u].deptCode === 'ISE').map(u => DB[u]);
    const atRisk = mine.filter(s => s.att.o < 75);
    const avgAtt = Math.round(mine.reduce((a,s) => a + s.att.o, 0) / mine.length);

    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div class="prof-header">
        <div class="avatar" style="background:#dbeafe;color:#1d4ed8;font-size:18px">DS</div>
        <div style="flex:1">
          <div class="prof-name">Dr. Deepa Srinivas</div>
          <div class="prof-sub">F1001 · Associate Professor · Info. Science Engg.</div>
        </div>
        <span class="badge b-purple">Faculty</span>
      </div>

      <div class="metrics m4 stagger">
        <div class="metric info">
          <div class="ml">📚 My Students</div>
          <div class="mv info" data-count="${mine.length}">${mine.length}</div>
          <div class="mv-sub">ISE dept</div>
        </div>
        <div class="metric danger">
          <div class="ml">⚠ At Risk</div>
          <div class="mv danger" data-count="${atRisk.length}">${atRisk.length}</div>
          <div class="mv-sub">Below 75%</div>
        </div>
        <div class="metric ${avgAtt<75?'danger':avgAtt<80?'warn':'ok'}">
          <div class="ml">📊 Avg Attendance</div>
          <div class="mv ${avgAtt<75?'danger':avgAtt<80?'warn':'ok'}"
               data-count="${avgAtt}" data-suffix="%">${avgAtt}%</div>
        </div>
        <div class="metric ok">
          <div class="ml">📖 Subjects</div>
          <div class="mv ok">3</div>
        </div>
      </div>

      <div class="stl">Assigned Subjects</div>
      ${[['IS601','Web Technologies'],['IS602','Cloud Computing'],['IS603','Information Security']].map(([code,name]) => {
        const subAtt = Math.round(mine.reduce((acc,s) => {
          const sub = s.att.s.find(x => x.c === code);
          return acc + (sub ? sub.p : 80);
        }, 0) / mine.length);
        const cl = subAtt>=85?'ok':subAtt>=75?'warn':'danger';
        return `
        <div class="ir">
          <span style="display:flex;align-items:center;gap:10px">
            <code>${code}</code><span class="ik">${name}</span>
          </span>
          <div style="display:flex;align-items:center;gap:10px">
            <div style="width:90px"><div class="pbar-wrap">
              <div class="pbar-fill" style="width:${subAtt}%;background:${bc(subAtt)}"></div>
            </div></div>
            <span class="badge b-${cl}">${subAtt}%</span>
          </div>
        </div>`;
      }).join('')}

      <div class="btn-row">
        <button class="btn primary" onclick="nav('faculty/F1001/attendance/mark')">Mark Attendance</button>
        <button class="btn success" onclick="nav('faculty/F1001/students')">View My Students</button>
        <button class="btn" onclick="nav('dept/ISE/analytics')">Dept Analytics</button>
      </div>
    </div>
    </div>`);

  /* ── Student List ───────────────────────────────── */
  } else if (sub === 'students') {
    const rows = ALL_USNS.filter(u => DB[u].deptCode === 'ISE')
      .map(u => DB[u]).sort((a,b) => a.usn.localeCompare(b.usn));

    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div style="display:flex;align-items:center;justify-content:space-between;
                  margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border)">
        <div>
          <div class="prof-name">My Students — ISE Department</div>
          <div class="prof-sub" style="margin-top:4px">${rows.length} students · Click row to open profile</div>
        </div>
        <span class="badge b-info">${rows.length} total</span>
      </div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:18%">USN</th>
          <th style="width:26%">Name</th>
          <th style="width:8%">Sec</th>
          <th style="width:28%">Attendance</th>
          <th style="width:10%">CGPA</th>
          <th style="width:10%">Status</th>
        </tr></thead>
        <tbody>
          ${rows.map((r,i) => {
            const st = r.att.o>=85?'ok':r.att.o>=75?'warn':'danger';
            return `
            <tr style="cursor:pointer;animation:fadeUp .3s ${(Math.min(i,20)*.04).toFixed(2)}s both"
                onclick="nav('${r.usn}')">
              <td><code style="font-size:10px">${r.usn}</code></td>
              <td style="font-weight:600;color:var(--navy)">${r.name}</td>
              <td style="text-align:center"><span class="badge b-gray">${r.sec}</span></td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div style="flex:1"><div class="pbar-wrap">
                    <div class="pbar-fill" style="width:${r.att.o}%;background:${bc(r.att.o)}"></div>
                  </div></div>
                  <span style="font-size:11px;font-weight:600;color:${bc(r.att.o)};width:34px">${r.att.o}%</span>
                </div>
              </td>
              <td style="font-weight:700;color:var(--blue)">${r.cgpa}</td>
              <td><span class="badge b-${st}">${st==='ok'?'Safe':st==='warn'?'Watch':'Risk'}</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      </div>
    </div>
    </div>`);

  /* ── Mark Attendance ────────────────────────────── */
  } else if (sub === 'attendance/mark') {
    const students = ALL_USNS.filter(u => DB[u].deptCode==='ISE')
      .map(u => DB[u]).sort((a,b)=>a.usn.localeCompare(b.usn)).slice(0,16);

    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div style="display:flex;align-items:center;justify-content:space-between;
                  margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
        <div>
          <div class="prof-name">Mark Attendance</div>
          <div class="prof-sub" style="margin-top:4px">IS601 — Web Technologies · 31 Mar 2026 · 9:00 AM</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn success" onclick="markAll('P')">All Present</button>
          <button class="btn danger"  onclick="markAll('A')">All Absent</button>
        </div>
      </div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:5%">#</th>
          <th style="width:18%">USN</th>
          <th style="width:25%">Name</th>
          <th style="width:32%">Status</th>
          <th style="width:20%">Cumulative %</th>
        </tr></thead>
        <tbody>
          ${students.map((s,i) => {
            const p = s.att.s[0] ? s.att.s[0].p : s.att.o;
            return `
            <tr style="animation:fadeUp .3s ${(i*.04).toFixed(2)}s both">
              <td style="color:var(--text3);font-weight:600">${String(i+1).padStart(2,'0')}</td>
              <td><code style="font-size:10px">${s.usn}</code></td>
              <td style="font-weight:600;color:var(--navy)">${s.name}</td>
              <td>
                <div class="radio-group" id="rg${i}">
                  <label class="radio-opt"><input type="radio" name="a${i}" value="P" checked onchange="updateRow(${i})"> P</label>
                  <label class="radio-opt"><input type="radio" name="a${i}" value="A" onchange="updateRow(${i})"> A</label>
                  <label class="radio-opt"><input type="radio" name="a${i}" value="OD" onchange="updateRow(${i})"> OD</label>
                </div>
              </td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="pbar-wrap" style="width:70px;display:inline-block;vertical-align:middle">
                    <div class="pbar-fill" style="width:${p}%;background:${bc(p)}"></div>
                  </div>
                  <span style="font-size:11px;font-weight:600;color:${bc(p)}">${p}%</span>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      </div>
      <div class="btn-row">
        <button class="btn primary" onclick="submitAtt()">Submit Attendance</button>
        <button class="btn" onclick="toast('Draft saved — submit before 6 PM.','warn')">Save Draft</button>
      </div>
    </div>
    </div>`);

  /* ── Upload Marks ───────────────────────────────── */
  } else if (sub === 'marks/upload') {
    const students = ALL_USNS.filter(u => DB[u].deptCode==='ISE')
      .map(u => DB[u]).slice(0, 8);

    render(m, `
    <div class="card card-glow">
      <div class="prof-name" style="margin-bottom:6px">Upload Marks — IAT 2</div>
      <div class="prof-sub" style="margin-bottom:18px">IS601 · Web Technologies · Apr 2026</div>
      <div class="stl">Enter marks out of 30</div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:20%">USN</th><th style="width:30%">Name</th>
          <th style="width:22%">IAT 2 /30</th><th style="width:28%">Preview</th>
        </tr></thead>
        <tbody>
          ${students.map(s => {
            const v = s.marks[0] ? s.marks[0].i2 : 20;
            return `
            <tr>
              <td><code style="font-size:10px">${s.usn}</code></td>
              <td style="font-weight:600;color:var(--navy)">${s.name}</td>
              <td>
                <input type="number" min="0" max="30" value="${v}"
                       style="width:64px;background:var(--bg-input);border:1.5px solid var(--border);
                              color:var(--navy);border-radius:var(--r);padding:5px 10px;
                              font-weight:600;font-size:12px;outline:none"
                       onfocus="this.style.borderColor='var(--blue)'"
                       onblur="this.style.borderColor='var(--border)'"
                       onchange="toast('Updated for ${s.name}','info')"/>
              </td>
              <td>
                <div class="pbar-wrap" style="width:86px;display:inline-block;vertical-align:middle">
                  <div class="pbar-fill" style="width:${Math.round(v/30*100)}%;background:${bc(Math.round(v/30*100))}"></div>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      </div>
      <div class="btn-row">
        <button class="btn primary" onclick="toast('Marks submitted for IS601 IAT 2!','ok')">Submit Marks</button>
      </div>
    </div>`);
  }
}


/* ════════════════════════════════════════════════════
   ADMIN ROUTER
   ════════════════════════════════════════════════════ */
function adminRouter(m, pts) {
  const sub = pts[0] || 'dashboard';

  /* ── Dashboard ──────────────────────────────────── */
  if (sub === 'dashboard') {
    const total   = ALL_USNS.length;
    const atRisk  = AT_RISK.length;
    const deflt   = FEE_DEFAULTERS.length;
    const avgCGPA = (ALL_USNS.reduce((a,u) => a + DB[u].cgpa, 0) / total).toFixed(1);

    const deptStats = [
      ['Info. Science Engg.', 'ISE'],
      ['Mechanical Engg.',    'ME'],
      ['Civil Engg.',         'CV'],
    ].map(([full, code]) => {
      const list = ALL_USNS.filter(u => DB[u].deptCode === code).map(u => DB[u]);
      const avg  = list.length ? Math.round(list.reduce((a,s) => a + s.att.o, 0) / list.length) : 0;
      return { full, code, avg, count: list.length };
    });

    render(m, `
    <div class="stagger">

    <!-- Welcome -->
    <div style="background:linear-gradient(135deg,var(--navy) 0%,#2e4080 100%);
                border-radius:var(--r2);padding:20px 24px;margin-bottom:16px;
                display:flex;align-items:center;justify-content:space-between;color:#fff">
      <div>
        <div style="font-size:20px;font-weight:800;font-family:var(--font-display)">
          Admin Dashboard 🏫
        </div>
        <div style="font-size:13px;opacity:.7;margin-top:4px">Jain Institute of Technology · AY 2023-27</div>
      </div>
      <span class="badge" style="background:rgba(255,255,255,.15);color:#fff;border-color:rgba(255,255,255,.2);font-size:12px">HOD Access</span>
    </div>

    <div class="card card-glow">
      <div class="metrics m4 stagger">
        <div class="metric info">
          <div class="ml">👥 Total Students</div>
          <div class="mv info" data-count="${total}">${total}</div>
          <div class="mv-sub">3 departments</div>
        </div>
        <div class="metric danger">
          <div class="ml">⚠ At Risk</div>
          <div class="mv danger" data-count="${atRisk}">${atRisk}</div>
          <div class="mv-sub">Att &lt; 75%</div>
        </div>
        <div class="metric warn">
          <div class="ml">💰 Fee Defaulters</div>
          <div class="mv warn" data-count="${deflt}">${deflt}</div>
          <div class="mv-sub">Unpaid / Partial</div>
        </div>
        <div class="metric ok">
          <div class="ml">🎯 Avg CGPA</div>
          <div class="mv ok" data-count="${avgCGPA}" data-dec="1">${avgCGPA}</div>
        </div>
      </div>

      <div class="grid-2">
        <div>
          <div class="stl">Dept-wise Attendance</div>
          ${deptStats.map((d,i) => `
          <div class="cbrow" style="animation:fadeUp .35s ${(i*.1).toFixed(2)}s both">
            <div class="cb-lbl">${d.full}</div>
            <div class="cb-track">
              <div class="cb-fill" style="width:${d.avg}%;background:${bc(d.avg)};animation-delay:${(i*.1+.3).toFixed(2)}s"></div>
            </div>
            <div class="cb-pct" style="color:${bc(d.avg)}">${d.avg}%</div>
            <span style="font-size:9px;color:var(--text3);margin-left:6px;flex-shrink:0">${d.count}s</span>
          </div>`).join('')}
        </div>
        <div>
          <div class="stl">Quick Actions</div>
          ${[
            ["nav('admin/alerts')",        `⚑ Risk Alerts — ${atRisk} students`,'danger'],
            ["nav('admin/fees')",          `₹ Fee Defaulters — ${deflt} cases`,  'warn'],
            ["nav('admin/students')",      `👥 All Students — ${total} records`,  'info'],
            ["toast('Bulk SMS sent!','ok')","✉ Send Bulk Alert SMS",              'ok'],
            ["toast('Report generated!','ok')","⬇ Generate Monthly Report",      'ok'],
          ].map(([fn,label,col]) => `
          <button class="btn" style="display:block;width:100%;margin-bottom:8px;
                  text-align:left;color:var(--${col==='ok'?'green':col==='danger'?'red':col==='warn'?'amber':'blue'});
                  border-color:var(--${col==='ok'?'green':col==='danger'?'red':col==='warn'?'amber':'blue'}-border)"
                  onclick="${fn}">${label}</button>`).join('')}
        </div>
      </div>
    </div>
    </div>`);

  /* ── All Students ───────────────────────────────── */
  } else if (sub === 'students') {
    const all = ALL_USNS.map(u => DB[u]).sort((a,b) => a.usn.localeCompare(b.usn));
    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div style="display:flex;align-items:center;justify-content:space-between;
                  margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border)">
        <div>
          <div class="prof-name">All Students</div>
          <div class="prof-sub" style="margin-top:4px">ISE · ME · CV · ${all.length} records total</div>
        </div>
        <span class="badge b-info">${all.length} students</span>
      </div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:17%">USN</th>
          <th style="width:22%">Name</th>
          <th style="width:14%">Dept</th>
          <th style="width:6%">Sec</th>
          <th style="width:21%">Attendance</th>
          <th style="width:8%">CGPA</th>
          <th style="width:12%">Status</th>
        </tr></thead>
        <tbody>
          ${all.map((s,i) => {
            const st = s.att.o>=85?'ok':s.att.o>=75?'warn':'danger';
            return `
            <tr style="cursor:pointer;animation:fadeUp .2s ${(Math.min(i,25)*.025).toFixed(2)}s both"
                onclick="nav('${s.usn}')">
              <td><code style="font-size:10px">${s.usn}</code></td>
              <td style="font-weight:600;color:var(--navy)">${s.name}</td>
              <td style="font-size:11px;color:var(--text2)">${s.deptCode}</td>
              <td style="text-align:center"><span class="badge b-gray">${s.sec}</span></td>
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  <div style="flex:1"><div class="pbar-wrap">
                    <div class="pbar-fill" style="width:${s.att.o}%;background:${bc(s.att.o)}"></div>
                  </div></div>
                  <span style="font-size:11px;font-weight:600;color:${bc(s.att.o)};width:34px">${s.att.o}%</span>
                </div>
              </td>
              <td style="font-weight:700;color:var(--blue)">${s.cgpa}</td>
              <td><span class="badge b-${st}" style="font-size:10px">${st==='ok'?'Safe':st==='warn'?'Watch':'Risk'}</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      </div>
    </div>
    </div>`);

  /* ── Risk Alerts ────────────────────────────────── */
  } else if (sub === 'alerts') {
    const alerts = [...AT_RISK,
      ...WITH_BACKLOGS.filter(s => !AT_RISK.find(r => r.usn===s.usn))
    ].map(s => ({
      usn: s.usn, n: s.name, dept: s.deptCode,
      issue: s.att.o < 75
        ? `Attendance ${s.att.o}% — ${s.att.o<70?'high':'moderate'} detainment risk`
        : `${s.backlogs} active backlog(s) — eligibility at risk`,
      sev: s.att.o < 72 || s.backlogs > 1 ? 'danger' : 'warn',
    }));

    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div style="display:flex;align-items:center;justify-content:space-between;
                  margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
        <div>
          <div class="prof-name">Risk Alert Management</div>
          <div class="prof-sub" style="margin-top:4px">All departments · 31 Mar 2026</div>
        </div>
        <span class="badge b-danger" style="font-size:12px;padding:5px 14px">
          ${alerts.length} Active Alerts
        </span>
      </div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:17%">USN</th>
          <th style="width:22%">Name</th>
          <th style="width:8%">Dept</th>
          <th style="width:38%">Issue</th>
          <th style="width:15%">Severity</th>
        </tr></thead>
        <tbody>
          ${alerts.map((a,i) => `
          <tr style="cursor:pointer;animation:fadeUp .3s ${(i*.05).toFixed(2)}s both"
              onclick="nav('${a.usn}')">
            <td><code style="font-size:10px">${a.usn}</code></td>
            <td style="font-weight:600;color:var(--navy)">${a.n}</td>
            <td><span class="badge b-gray">${a.dept}</span></td>
            <td style="font-size:12px;color:var(--text2)">${a.issue}</td>
            <td><span class="badge b-${a.sev}">${a.sev==='danger'?'High Risk':'Medium'}</span></td>
          </tr>`).join('')}
        </tbody>
      </table>
      </div>
      <div class="alert a-info" style="margin-top:12px">
        Click any row to open that student's full profile via URL routing.
      </div>
      <div class="btn-row">
        <button class="btn primary" onclick="toast('Mentor emails sent for all ${alerts.length} alerts!','ok')">Notify All Mentors</button>
        <button class="btn success" onclick="toast('PDF generated!','ok')">Export PDF</button>
        <button class="btn" onclick="toast('SMS sent!','info')">Send SMS</button>
      </div>
    </div>
    </div>`);

  /* ── Fee Defaulters ─────────────────────────────── */
  } else if (sub === 'fees') {
    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div class="prof-name" style="margin-bottom:6px">Fee Defaulters — 2023-24</div>
      <div class="prof-sub" style="margin-bottom:18px">${FEE_DEFAULTERS.length} students with pending / partial dues</div>
      <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:17%">USN</th><th style="width:22%">Name</th>
          <th style="width:10%">Dept</th><th style="width:16%">Amount</th>
          <th style="width:15%">Due Date</th><th style="width:20%">Status</th>
        </tr></thead>
        <tbody>
          ${FEE_DEFAULTERS.map((s,i) => `
          <tr style="cursor:pointer;animation:fadeUp .35s ${(i*.07).toFixed(2)}s both" onclick="nav('${s.usn}')">
            <td><code style="font-size:10px">${s.usn}</code></td>
            <td style="font-weight:600;color:var(--navy)">${s.name}</td>
            <td><span class="badge b-gray">${s.deptCode}</span></td>
            <td style="font-weight:700;color:var(--red)">${s.fees.tot}</td>
            <td><code>15 Jun 2023</code></td>
            <td><span class="badge b-${s.fees.st==='Unpaid'?'danger':'warn'}">${s.fees.st}</span></td>
          </tr>`).join('')}
        </tbody>
      </table>
      </div>
      <div class="alert a-warn" style="margin-top:12px">
        ${FEE_DEFAULTERS.length} students with pending dues. Auto-reminders sent 28 Mar 2026.
      </div>
      <div class="btn-row">
        <button class="btn primary" onclick="toast('Reminders sent to ${FEE_DEFAULTERS.length} defaulters!','ok')">Send Reminders</button>
        <button class="btn success" onclick="toast('Excel downloaded!','ok')">Export Excel</button>
      </div>
    </div>
    </div>`);

  /* ── Reports ────────────────────────────────────── */
  } else if (sub === 'reports') {
    render(m, `
    <div class="stagger">
    <div class="card card-glow">
      <div class="prof-name" style="margin-bottom:6px">Reports &amp; Analytics</div>
      <div class="prof-sub" style="margin-bottom:18px">Generate and download institutional reports</div>
      <div class="metrics m3 stagger">
        <div class="metric info"><div class="ml">Total Reports</div><div class="mv info" data-count="124">124</div></div>
        <div class="metric ok"><div class="ml">This Month</div><div class="mv ok" data-count="18">18</div></div>
        <div class="metric warn"><div class="ml">Pending</div><div class="mv warn" data-count="3">3</div></div>
      </div>
      <div class="stl">Available Reports</div>
      ${[
        ['Monthly Attendance Summary',  'All departments · Mar 2026',                         'ok'],
        ['IAT 2 Performance Analysis',  'Sem 6 all branches · Apr 2026',                      'info'],
        ['Fee Collection Status',       `${FEE_DEFAULTERS.length} pending cases · AY 2023-24`,'warn'],
        ['At-Risk Students Report',     `${AT_RISK.length} students flagged · Mar 2026`,      'danger'],
        ['Backlog Students Report',     `${WITH_BACKLOGS.length} students with backlogs`,     'danger'],
      ].map(([t,s2,cl]) => `
      <div class="ir" style="cursor:pointer" onclick="toast('${t} downloading...','ok')">
        <div>
          <div style="font-size:13px;color:var(--navy);font-weight:600">${t}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${s2}</div>
        </div>
        <span class="badge b-${cl}">⬇ Download</span>
      </div>`).join('')}
    </div>
    </div>`);
  }
}


/* ════════════════════════════════════════════════════
   DEPT PAGE — live data
   ════════════════════════════════════════════════════ */
function deptPage(deptCode) {
  const deptMap = {
    ISE:'Info. Science Engg.', ME:'Mechanical Engg.', CV:'Civil Engg.'
  };
  const deptFull = deptMap[deptCode] || deptMap.ISE;
  const students = ALL_USNS.filter(u => DB[u].deptCode === deptCode).map(u => DB[u]);
  if (!students.length) { render(document.getElementById('M'), notFoundPage(deptCode)); return ''; }

  const avgAtt  = Math.round(students.reduce((a,s) => a + s.att.o, 0) / students.length);
  const avgCGPA = (students.reduce((a,s) => a + s.cgpa, 0) / students.length).toFixed(1);
  const atRisk  = students.filter(s => s.att.o < 75).length;
  const subs    = SUBJECTS[deptCode] || SUBJECTS.ISE;

  const subStats = subs.map(sub => {
    const vals = students.map(s => { const f=s.att.s.find(x=>x.c===sub.c); return f?f.p:avgAtt; });
    const avg  = Math.round(vals.reduce((a,v)=>a+v,0)/vals.length);
    const pass = Math.round(vals.filter(v=>v>=75).length/vals.length*100);
    return {n:sub.n, c:sub.c, a:avg, p:pass};
  });

  return `
  <div class="stagger">
  <div class="card card-glow">
    <div style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
      <div class="prof-name">${deptFull}</div>
      <div class="prof-sub" style="margin-top:4px">Department Analytics · Sem 6 · AY 2023-24</div>
    </div>

    <div class="metrics m4 stagger">
      <div class="metric info"><div class="ml">👥 Students</div>
        <div class="mv info" data-count="${students.length}">${students.length}</div></div>
      <div class="metric ${avgAtt<75?'danger':avgAtt<80?'warn':'ok'}">
        <div class="ml">📊 Avg Attendance</div>
        <div class="mv ${avgAtt<75?'danger':avgAtt<80?'warn':'ok'}" data-count="${avgAtt}" data-suffix="%">${avgAtt}%</div></div>
      <div class="metric ok"><div class="ml">🎯 Avg CGPA</div>
        <div class="mv ok" data-count="${avgCGPA}" data-dec="1">${avgCGPA}</div></div>
      <div class="metric ${atRisk>0?'danger':'ok'}"><div class="ml">⚠ At Risk</div>
        <div class="mv ${atRisk>0?'danger':'ok'}" data-count="${atRisk}">${atRisk}</div>
        <div class="mv-sub">Below 75%</div></div>
    </div>

    <div class="stl">Subject-wise Performance</div>
    ${subStats.map((s,i) => `
    <div class="cbrow" style="animation:fadeUp .35s ${(i*.08).toFixed(2)}s both">
      <div class="cb-lbl" title="${s.n}">${s.n.substring(0,24)}</div>
      <div class="cb-track">
        <div class="cb-fill" style="width:${s.a}%;background:${bc(s.a)};animation-delay:${(i*.09+.25).toFixed(2)}s"></div>
      </div>
      <div class="cb-pct" style="color:${bc(s.a)}">${s.a}%</div>
      <span style="font-size:10px;color:var(--text3);margin-left:8px;flex-shrink:0">pass ${s.p}%</span>
    </div>`).join('')}

    <div class="stl" style="margin-top:18px">Top 5 by CGPA</div>
    ${students.sort((a,b)=>b.cgpa-a.cgpa).slice(0,5).map((s,i) => `
    <div class="ir" style="cursor:pointer" onclick="nav('${s.usn}')">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-size:13px;font-weight:700;color:var(--text3);width:22px">#${i+1}</span>
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--navy)">${s.name}</div>
          <div style="font-size:11px;color:var(--text3)">${s.usn}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="badge b-info">${s.cgpa}</span>
        <span class="badge b-${s.att.o>=85?'ok':s.att.o>=75?'warn':'danger'}">${s.att.o}%</span>
      </div>
    </div>`).join('')}

    <div class="btn-row">
      <button class="btn primary" onclick="toast('Report downloaded!','ok')">Download Report</button>
      <button class="btn" style="color:var(--red);border-color:var(--red-border)"
              onclick="nav('admin/alerts')">View At-Risk Students</button>
    </div>
  </div>
  </div>`;
}
