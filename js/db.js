/* ═══════════════════════════════════════════════════════
   SMARTEDU v6 — js/db.js
   64 Students | ISE, ME, CV | JD Engineering College
   FIX: Seeded PRNG (Mulberry32) — data NEVER changes on reload
   ═══════════════════════════════════════════════════════ */

/* ━━━ Seeded PRNG — Mulberry32 ━━━━━━━━━━━━━━━━━━━━━━━ */
function hashStr(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h;
}
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
/* Global RNG — reset per-student with USN seed */
let _rng = mulberry32(0);
function rnd(min, max) { return min + Math.floor(_rng() * (max - min + 1)); }

/* ━━━ Subject definitions ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const SUBJECTS = {
  ISE: [
    {n:'Full Stack Development',       c:'BIS601'},
    {n:'Machine Learning',        c:'BCS602'},
    {n:'Cloud Computing and Security',   c:'BIS613D'},
    {n:'Renewable Energy Power Plant',     c:'BME654B'},
    {n:'Indian Knowledge System',c:'BIKS609'},
    {n:'Project Phase 1',       c:'BIS685'},
  ],
  ME: [
    {n:'Machine Design',         c:'ME601'},
    {n:'Heat Transfer',          c:'ME602'},
    {n:'Manufacturing Processes',c:'ME603'},
    {n:'Fluid Mechanics',        c:'ME604'},
    {n:'Industrial Engineering', c:'ME605'},
    {n:'Thermodynamics',         c:'ME606'},
  ],
  CV: [
    {n:'Structural Analysis',    c:'CV601'},
    {n:'Geotechnical Engineering',c:'CV602'},
    {n:'Fluid Mechanics',        c:'CV603'},
    {n:'Transportation Engg',    c:'CV604'},
    {n:'Environmental Engg',     c:'CV605'},
    {n:'Surveying',              c:'CV606'},
  ],
};

const TT = {
  ISE: {
    Monday:    ['9AM Machine Learning','10AM Renewable Energy','11AM Cloud Computing','12PM Full Stack Development'],
    Tuesday:   ['9AM Cloud Computing','10AM Full Stack Development','11AM Cloud Computing Lab'],
    Wednesday: ['9AM Renewable Energy','10AM Machine Learning','11AM Full Stack Development','12PM Cloud Computing'],
    Thursday:  ['9AM Machine Learning Lab','11AM Cloud Computing','12PM Machine Learning'],
    Friday:    ['9AM Full Stack Development Lab','11AM Indian Knowledge System','12PM Renewable Energy'],
  },
  ME: {
    Monday:    ['9AM Machine Design','11AM Heat Transfer','2PM Workshop'],
    Tuesday:   ['9AM Fluid Mech','11AM Mfg','3PM Thermo'],
    Wednesday: ['10AM MD','12PM IE','2PM HT Lab'],
    Thursday:  ['9AM Thermo','11AM Fluid','2PM Mfg Lab'],
    Friday:    ['10AM IE','11AM MD','3PM Seminar'],
  },
  CV: {
    Monday:    ['9AM Structural','11AM Geo','2PM Survey Lab'],
    Tuesday:   ['9AM Fluid','11AM Transport','3PM Env'],
    Wednesday: ['10AM SA','12PM Env','2PM Geo Lab'],
    Thursday:  ['9AM Trans','11AM Structural','2PM CV Lab'],
    Friday:    ['10AM Env','11AM Fluid','3PM Seminar'],
  },
};

const MENTORS = {
  ISE: ['Prof.Vaishnavi C S',' Prof.Shriraksha A S','Prof.Asha N S','Prof.Nagaraja K U'],
  ME:  ['Dr. Ramesh Patil','Dr. Venu Gopal','Dr. Kavitha M','Dr. Arun Singh'],
  CV:  ['Dr. Shobha K','Dr. Girish N','Dr. Latha R','Dr. Mahesh V'],
};

const BOOKS = {
  ISE: [
    {b:'JavaScript: The Good Parts', a:'Crockford'},
    {b:'Cloud Computing Concepts',   a:'Buyya'},
    {b:'Cryptography & Network Sec', a:'Stallings'},
    {b:'Big Data Analytics',         a:'Prajapati'},
    {b:'Artificial Intelligence',    a:'Russell'},
  ],
  ME: [
    {b:"Shigley's Machine Design",   a:'Budynas'},
    {b:'Heat Transfer',              a:'Incropera'},
    {b:'Manufacturing Engineering',  a:'Kalpakjian'},
    {b:'Fluid Mechanics',            a:'White'},
    {b:'Engineering Thermodynamics', a:'Nag'},
  ],
  CV: [
    {b:'Structural Analysis',        a:'Bhavikatti'},
    {b:'Principles of Geotechnology',a:'Coduto'},
    {b:'Open Channel Hydraulics',    a:'Sturm'},
    {b:'Traffic Engineering',        a:'Mannering'},
    {b:'Environmental Engineering',  a:'Davis'},
  ],
};

const DEPT_FULL = { ISE:'Info. Science Engg.', ME:'Mechanical Engg.', CV:'Civil Engg.' };

/* ━━━ Generators (all use seeded rnd) ━━━━━━━━━━━━━━━━ */
function genAtt(dept, o) {
  return {
    o,
    s: SUBJECTS[dept].map(sub => {
      const p = Math.min(98, Math.max(55, o + rnd(-12, 10)));
      const t = rnd(50, 62);
      const a = Math.round(t * p / 100);
      return { n: sub.n, c: sub.c, t, a, p };
    }),
  };
}

function genMarks(dept, cgpa) {
  return SUBJECTS[dept].map(sub => {
    const base = Math.round(cgpa * 3.1);
    const i1   = Math.min(30, Math.max(10, base + rnd(-4, 4)));
    const i2   = Math.min(30, Math.max(10, base + rnd(-4, 4)));
    const as   = Math.min(10, Math.max(4, Math.round(cgpa * 1.05 + rnd(-1, 1))));
    const t    = Math.min(70, i1 + i2 + as);
    return { s: sub.n.substring(0,18), c: sub.c, i1, i2, as, t, max: 70 };
  });
}

function genLibrary(dept, usn) {
  const pool    = BOOKS[dept];
  const count   = 1 + (usn.charCodeAt(usn.length - 1) % 3);
  const dueDays = [-3, -1, 4, 7, 10, 14, 18, 22];
  return pool.slice(0, count).map(bk => {
    const days = dueDays[rnd(0, dueDays.length - 1)];
    const d    = new Date(2026, 3, 5 + days);
    const mon  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
    const due  = String(d.getDate()).padStart(2,'0') + ' ' + mon + ' ' + d.getFullYear();
    return { b: bk.b, a: bk.a, due, st: days < 0 ? 'Overdue' : 'Active', days };
  });
}

function genFees(hostel, st, usn) {
  const bu  = hostel === 'Yes' ? '₹0' : '₹12,000';
  const mi  = hostel === 'Yes' ? '₹20,000' : '₹8,000';
  const tot = hostel === 'Yes' ? '₹1,15,000' : '₹95,000';
  /* stable ref from USN hash, not random */
  const refNum = (hashStr(usn) % 90000) + 10000;
  const ref  = st === 'Paid' ? 'TXN24JD' + refNum : 'N/A';
  const modes = ['NEFT/UPI','NEFT','UPI','Demand Draft'];
  const modeIdx = hashStr(usn + 'mode') % modes.length;
  return {
    st, yr: '2023-24',
    tu: '₹75,000', bu, mi, tot,
    dt: st === 'Paid' ? '15 Jun 2023' : 'Pending',
    ref, md: st === 'Paid' ? modes[modeIdx] : 'N/A',
  };
}

function genNotifs(att, fees, bl) {
  const n = [];
  if (att < 75)       n.push({t:'danger', m:`Attendance ${att}% — high detainment risk. Attend all remaining classes.`, d:'30 Mar 2026'});
  else if (att < 80)  n.push({t:'warn',   m:`Attendance ${att}% — borderline. Maintain regularity.`, d:'28 Mar 2026'});
  else                n.push({t:'ok',     m:`Attendance ${att}% — excellent record this semester!`, d:'30 Mar 2026'});
  if (fees !== 'Paid') n.push({t:'warn',  m:'Fee payment pending for 2023-24. Pay before 30 Apr 2026.', d:'01 Apr 2026'});
  if (bl > 0)          n.push({t:'danger',m:`${bl} active backlog(s) — apply for supplementary exam before deadline.`, d:'25 Mar 2026'});
  n.push({t:'info', m:'IAT 2 scheduled: 10–14 Apr 2026. Admit cards available in portal.', d:'27 Mar 2026'});
  if (fees === 'Paid') n.push({t:'ok',    m:'Fees for 2023-24 confirmed. Receipt generated.', d:'15 Jun 2023'});
  return n;
}

function genActivity(dept, att) {
  const s0 = SUBJECTS[dept][0].c;
  const s4 = SUBJECTS[dept][4] ? SUBJECTS[dept][4].c : s0;
  const a  = [
    {type:'ok',   title:'Attendance marked',    sub:`${s0} — Class attended`,  time:'Today 9:45 AM'},
    {type:'info', title:'Assignment submitted', sub:`${s4} — Assignment 4`,    time:'Yesterday 11:30 PM'},
  ];
  if (att < 80) a.push({type:'warn', title:'Low attendance warning', sub:`${SUBJECTS[dept][1].c} — Below threshold`, time:'28 Mar 2026'});
  else          a.push({type:'ok',   title:'IAT 2 results published', sub:`${s0} — Marks released`, time:'20 Mar 2026'});
  return a;
}

/* ━━━ ROSTER — 64 students ━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const ROSTER = [
  ['4JD23IS001','A SaiShreelakshmi','ISE','A',9.1,91,0,'Yes', 'Paid',   '03 Jan 2005', 2,64],
  ['4JD23IS002','Abhi C',           'ISE','A',8.4,84,0,'No','Paid',   '17 Apr 2005', 8,64],
  ['4JD23IS003','Adithya HR',       'ISE','A',7.6,76,1,'No', 'Paid',   '22 Sep 2005',24,64],
  ['4JD23IS004','Adithya AS',       'ISE','A',9.1,91,0,'No','Paid',   '08 Feb 2005', 3,64],
  ['4JD23IS005','Aiman Khanum',     'ISE','A',8.2,80,0,'No', 'Paid',   '14 Jul 2005',11,64],
  ['4JD23IS006','Aishwarya Banakar','ISE','A',7.3,74,2,'No', 'Partial','29 Nov 2005',30,64],
  ['4JD23IS007','Akash M',          'ISE','A',9.3,93,0,'No','Paid',   '05 Jun 2005', 1,64],
  ['4JD23IS008','Amrutha Banakar',  'ISE','A',8.9,88,0,'No', 'Paid',   '19 Aug 2005', 6,64],
  ['4JD23IS009','Amrutha H Anand',  'ISE','A',7.8,79,1,'No', 'Paid',   '26 Oct 2005',21,64],
  ['4JD23IS010','Ananya SV',        'ISE','A',8.5,85,0,'No','Paid',   '30 Dec 2005', 9,64],
  ['4JD23IS011','Anusha BN',        'ISE','A',7.8,72,0,'Yes', 'Paid',   '07 Mar 2005',22,64],
  ['4JD23IS012','Anusha GR',        'ISE','A',6.9,69,3,'Yes', 'Unpaid', '15 Jan 2005',45,64],
  ['4JD23IS013','Asha MA',          'ISE','A',8.1,81,0,'No','Paid',   '23 Apr 2005',14,64],
  ['4JD23IS014','Ashrita HM',       'ISE','A',8.1,79,0,'No', 'Paid',   '09 Jul 2005',15,64],
  ['4JD23IS015','Bhagyashree R',    'ISE','A',7.5,75,0,'No', 'Partial','18 Sep 2005',27,64],
  ['4JD23IS016','Bhoomika K',       'ISE','A',9.0,90,0,'No','Paid',   '02 Nov 2005', 4,64],
  ['4JD23IS017','Bhoomika KN',      'ISE','A',8.3,83,0,'No', 'Paid',   '27 Feb 2005',10,64],
  ['4JD23IS018','Bindu M',          'ISE','A',7.0,70,2,'No', 'Paid',   '13 Dec 2005',40,64],
  ['4JD23IS019','Bindu SN',         'ISE','A',8.6,87,0,'No', 'Paid',   '04 Feb 2005', 7,64],
  ['4JD23IS020','Chandan R',        'ISE','A',9.2,91,0,'Yes','Paid',   '05 Jul 2005', 3,64],
  ['4JD23IS021','Chandana GV',      'ISE','A',7.4,74,1,'No', 'Paid',   '20 Mar 2005',26,64],
  ['4JD23IS022','Chandana K',       'ISE','A',8.8,88,0,'Yes','Paid',   '11 Aug 2005', 5,64],
  ['4JD23IS023','Chetankumar BM',   'ISE','A',7.9,80,0,'No', 'Paid',   '28 Oct 2005',18,64],
  ['4JD23IS024','Darshan BS',       'ISE','A',7.5,73,0,'No', 'Paid',   '16 Jan 2005',25,64],
  ['4JD23IS025','Deepa SG',         'ISE','A',9.0,92,0,'No','Paid',   '03 May 2005', 4,64],
  ['4JD23IS026','Deepika G R',      'ISE','A',8.2,82,0,'Yes', 'Paid',   '22 Sep 2005',11,64],
  ['4JD23IS027','Devika GR',        'ISE','A',6.8,67,2,'Yes', 'Unpaid', '08 Nov 2005',42,64],
  ['4JD23IS028','Divya M',          'ISE','A',8.5,86,0,'No','Paid',   '14 Feb 2005', 8,64],
  ['4JD23IS029','Divya M R',        'ISE','A',7.7,77,0,'No', 'Paid',   '30 Jun 2005',20,64],
  ['4JD23IS030','Eshwari KM',       'ISE','A',9.1,93,0,'No', 'Paid',   '19 Apr 2005', 2,64],
  ['4JD23IS031','Fakkiresh A',      'ISE','A',7.2,71,1,'No', 'Partial','07 Dec 2005',33,64],
  ['4JD23IS032','G Vinay',          'ISE','A',8.7,89,0,'No','Paid',   '25 Aug 2005', 6,64],
  ['4JD23IS033','Gagana N',         'ISE','A',8.0,80,0,'No', 'Paid',   '16 Jan 2005',13,64],
  ['4JD23IS034','Ganesh C',         'ISE','A',7.5,76,1,'No', 'Paid',   '04 Mar 2005',23,64],
  ['4JD23IS035','Gangadhar SS',     'ISE','A',6.5,65,3,'No', 'Paid',   '21 Jul 2005',50,64],
  ['4JD23IS036','Geeta G',          'ISE','A',8.4,85,0,'Yes','Paid',   '09 Sep 2005', 9,64],
  ['4JD23IS037','Goutham D',        'ISE','A',7.1,70,2,'No', 'Partial','27 Nov 2005',36,64],
  ['4JD23IS038','Halesh SG',        'ISE','A',6.8,68,1,'No', 'Partial','15 Apr 2005',44,64],
  ['4JD23IS039','Hampritha M',      'ISE','A',8.9,90,0,'Yes','Paid',   '02 Jun 2005', 5,64],
  ['4JD23IS040','Harshita SH',      'ISE','A',7.6,77,0,'No', 'Paid',   '18 Oct 2005',21,64],
  ['4JD23IS041','Hemanth HR',       'ISE','A',8.2,83,0,'No', 'Paid',   '06 Feb 2005',12,64],
  ['4JD23IS042','Hiba Gul',         'ISE','A',9.0,91,0,'No','Paid',   '24 Jul 2005', 4,64],
  ['4JD23IS043','JY Vinutha',       'ISE','A',7.3,73,1,'Yes', 'Paid',   '12 Dec 2005',29,64],
  ['4JD23IS044','K H M Gayathri',   'ISE','A',8.6,87,0,'No', 'Paid',   '30 Mar 2005', 7,64],
  ['4JD23IS045','KM Kshama',        'ISE','A',8.1,81,0,'No', 'Paid',   '07 Feb 2005',14,64],
  ['4JD23IS046','KR Punith',        'ISE','A',7.8,79,0,'Yes','Paid',   '23 May 2005',19,64],
  ['4JD23IS047','Kanaka JK',        'ISE','A',7.0,70,1,'No', 'Paid',   '11 Sep 2005',38,64],
  ['4JD23IS048','Kanteshraddi CS',  'ISE','A',8.5,86,0,'Yes', 'Paid',   '28 Jan 2005', 8,64],
  ['4JD23IS049','Keerthi M Rao',    'ISE','A',6.7,67,2,'No', 'Unpaid', '14 Jun 2005',48,64],
  ['4JD23IS050','Keertishree B M',        'ISE','A',8.8,89,0,'Yes','Paid',   '03 Aug 2005', 6,64],
  ['4JD23IS051','Keerthi U',     'ISE','A',7.4,75,0,'No', 'Paid',   '20 Oct 2005',27,64],
  ['4JD23IS052','Santosh Jadhav',   'ISE','A',8.0,81,0,'No', 'Paid',   '08 Apr 2005',16,64],
  ['4JD23IS053','Manasa S',         'ISE','A',7.2,72,1,'No', 'Partial','26 Nov 2005',32,64],
  ['4JD23IS054','Manu SK',          'ISE','A',9.1,92,0,'Yes','Paid',   '15 Feb 2005', 2,64],
  ['4JD23IS055','Meghana R',        'ISE','A',8.7,88,0,'No', 'Paid',   '10 Jan 2005', 5,64],
  ['4JD23IS056','Meghana US',       'ISE','A',9.0,92,0,'Yes','Paid',   '28 Mar 2005', 2,64],
  ['4JD23IS057','Mohamed Zaid Hussain','ISE','A',7.6,76,0,'No','Paid', '15 Jul 2005',22,64],
  ['4JD23IS058','Mohammed Fasiuddin','ISE','A',8.7,82,0,'No','Paid',   '15 Aug 2005',12,64],
  ['4JD23IS059','Muhammed Zeeshan', 'ISE','A',6.9,69,0,'No', 'Unpaid', '01 May 2004',41,64],
  ['4JD23IS060','Muskan Mehek',     'ISE','A',8.9,90,0,'Yes','Paid',   '18 Nov 2005', 3,64],
  ['4JD23IS061','Namita Ashok',     'ISE','A',7.8,79,0,'No', 'Paid',   '24 Aug 2005',17,64],
  ['4JD23IS062','Nagabhushan',      'ISE','A',8.5,86,0,'No', 'Paid',   '12 Nov 2005', 6,64],
  ['4JD23IS401','Sampatkumar',      'ISE','A',7.0,70,2,'No', 'Partial','30 Jan 2005',40,64],
  ['4JD23IS403','Tejaswini',        'ISE','A',8.2,83,0,'Yes', 'Paid',   '18 Mar 2005',14,64],
];

/* ━━━ Build DB — seed RNG per USN ━━━━━━━━━━━━━━━━━━━━ */
const DB = {};

ROSTER.forEach(row => {
  const [usn, name, deptCode, sec, cgpa, attO, backlogs,
         hostel, feeStatus, dob, rank, totalStudents] = row;

  /* Seed the RNG with this student's USN so data is deterministic */
  _rng = mulberry32(hashStr(usn));

  const mentorList = MENTORS[deptCode] || MENTORS.ISE;
  const mentor     = mentorList[hashStr(usn + 'm') % mentorList.length];

  const parts   = name.toLowerCase().split(' ');
  const first   = parts[0].replace(/[^a-z]/g, '');
  const last    = parts.slice(1).join('.').replace(/[^a-z.]/g, '');
  const credits = Math.min(160, Math.round(cgpa * 16 + (parseInt(usn.slice(-3)) % 5)));

  DB[usn] = {
    name, usn,
    dept: DEPT_FULL[deptCode] || deptCode,
    deptCode, sem: 6, sec,
    batch: '2023-27', dob,
    email: `${first}.${last}@jit.edu.in`,
    phone: `+91 ${9800000000 + (parseInt(usn.replace(/\D/g,'').slice(-5)) % 199999999)}`.slice(0,14),
    mentor, hostel, cgpa, backlogs, credits, rank, totalStudents,
    att:      genAtt(deptCode, attO),
    marks:    genMarks(deptCode, cgpa),
    fees:     genFees(hostel, feeStatus, usn),
    tt:       TT[deptCode] || TT.ISE,
    library:  genLibrary(deptCode, usn),
    notifs:   genNotifs(attO, feeStatus, backlogs),
    activity: genActivity(deptCode, attO),
  };
});

const ALL_USNS       = Object.keys(DB);
const AT_RISK        = ALL_USNS.filter(u => DB[u].att.o < 75).map(u => DB[u]);
const FEE_DEFAULTERS = ALL_USNS.filter(u => DB[u].fees.st !== 'Paid').map(u => DB[u]);
const WITH_BACKLOGS  = ALL_USNS.filter(u => DB[u].backlogs > 0).map(u => DB[u]);

function getByDept(deptCode) {
  return ALL_USNS.filter(u => DB[u].deptCode === deptCode).map(u => DB[u]);
}

console.log(`✅ SmartEdu v6 DB: ${ALL_USNS.length} students | At-risk: ${AT_RISK.length} | Fee defaulters: ${FEE_DEFAULTERS.length} | Backlogs: ${WITH_BACKLOGS.length}`);
