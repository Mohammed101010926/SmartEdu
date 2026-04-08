# SmartEdu v6 — Smart College URL System

A production-grade Single Page Application (SPA) simulating a complete college ERP portal
for **JD Engineering College, Dharwad**. Features URL-based routing, 3-role access control,
session-gated login, real PDF/CSV exports, and a clean light professional UI.

> **Zero dependencies · No build step · Open `login.html` in any modern browser**

---

## 🚀 How to Run

1. Open **`login.html`** — *always start here*, it sets the session
2. Use any of the demo credentials below
3. You land on the correct dashboard automatically

| Role | Username | Password |
|------|----------|----------|
| Student | `4JD23IS001` … `4JD23IS062` | `student123` |
| Faculty | `F1001` | `faculty123` |
| Admin | `admin@jit.edu.in` | `admin123` |

> **Note:** Opening `index.html` directly without logging in redirects you back to `login.html`.

---

## 📁 File Structure

```
smartedu-v6/
├── login.html                ← Entry point — session auth, role detection
├── index.html                ← App shell — loads all CSS + JS, ARIA-labelled
│
├── css/
│   ├── tokens.css            ← Design tokens: colors, fonts, shadows, easing
│   ├── base.css              ← Reset, body, scrollbar, background dot grid
│   ├── layout.css            ← Nav, sidebar (slide in/out), mobile bar, marquee
│   ├── components.css        ← Cards, metrics, badges, buttons, toasts, tables
│   ├── charts.css            ← Progress bars, horizontal bars, circular ring SVG
│   └── animations.css        ← @keyframes, stagger delays, fade/scale utilities
│
└── js/
    ├── db.js                 ← 64-student DB with Mulberry32 seeded PRNG (stable data)
    ├── helpers.js            ← toast(), ring(), genCal(), animateCounters(), exportCSV()
    ├── sidebar.js            ← buildSB(role), toggleSidebar(), live search, API widgets
    ├── router.js             ← go(), nav(), resolveUSN(), URL autocomplete dropdown
    ├── main.js               ← runStep(), printPage(), exportCSV(), session boot
    └── pages/
        ├── hero.js           ← heroPage() — landing with stats and route reference
        ├── profile.js        ← profilePage(s) — full student card + calendar
        ├── student_pages.js  ← attendance, marks, fees, timetable, library, notifs, activity
        └── admin_faculty_dept.js ← facultyRouter(), adminRouter(), deptPage()
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--blue` | `#2563eb` | Primary brand, links, active states |
| `--navy` | `#1e2d5a` | Headings, sidebar background |
| `--green` | `#16a34a` | Success, safe attendance, paid fees |
| `--red` | `#dc2626` | Danger, at-risk, overdue |
| `--amber` | `#d97706` | Warning, borderline attendance |
| `--purple` | `#7c3aed` | Faculty role, secondary accents |
| `--bg` | `#f1f5f9` | Page background (light slate) |
| `--font` | Plus Jakarta Sans | All body text |
| `--font-display` | Outfit | Logo, hero titles, metric values |
| `--mono` | Courier New | USN codes, URL bar |

---

## 🌐 URL Route Reference

| URL | Page | Role |
|-----|------|------|
| `jit.edu.in/` | Hero / Home | Any |
| `jit.edu.in/4JD23IS001` | Student Profile | Student |
| `jit.edu.in/4JD23IS001/attendance` | Attendance + subject bars | Student |
| `jit.edu.in/4JD23IS001/marks` | IAT marks + grade table | Student |
| `jit.edu.in/4JD23IS001/fees` | Fee receipt + breakdown | Student |
| `jit.edu.in/4JD23IS001/timetable` | Weekly timetable | Student |
| `jit.edu.in/4JD23IS001/library` | Borrowed books + due dates | Student |
| `jit.edu.in/4JD23IS001/notifications` | Alerts | Student |
| `jit.edu.in/4JD23IS001/activity` | Activity log | Student |
| `jit.edu.in/faculty/F1001` | Faculty dashboard | Faculty |
| `jit.edu.in/faculty/F1001/students` | Full student list (ISE) | Faculty |
| `jit.edu.in/faculty/F1001/attendance/mark` | Live mark attendance | Faculty |
| `jit.edu.in/faculty/F1001/marks/upload` | Upload IAT marks | Faculty |
| `jit.edu.in/admin/dashboard` | Admin overview + dept stats | Admin |
| `jit.edu.in/admin/alerts` | Risk alert management | Admin |
| `jit.edu.in/admin/fees` | Fee defaulters table | Admin |
| `jit.edu.in/admin/reports` | Download reports | Admin |
| `jit.edu.in/dept/ISE/analytics` | ISE dept analytics | Admin/Faculty |
| `jit.edu.in/dept/ME/analytics` | ME dept analytics | Admin/Faculty |
| `jit.edu.in/dept/CV/analytics` | CV dept analytics | Admin/Faculty |

All 64 student USNs (`4JD23IS001` → `4JD23IS062`, `4JD23IS401`, `4JD23IS403`) are fully routable.

---

## 🔑 Authentication Flow

```
login.html
  ├── Student: USN pattern 4JD23IS### + password "student123"
  ├── Faculty: F1001 + "faculty123"
  └── Admin:   admin@jit.edu.in + "admin123"
        │
        ▼  sessionStorage.setItem('smartedu_session', JSON)
        │
index.html#<route>  ──▶  init() reads hash  ──▶  loads correct role + student
        │
        └── No session? → redirect to login.html immediately
```

---

## 🗄 Database Design

`js/db.js` builds 64 student records from a compact `ROSTER` array using generator functions.

**Key feature — Mulberry32 seeded PRNG:**
```js
// Each student gets a unique seed derived from their USN
_rng = mulberry32(hashStr(usn));
// All generated values (marks, attendance breakdown, library dates) are stable
// They never change on page reload — judges see the same data every time
```

Generated per student: attendance per-subject, IAT marks, library books + due dates,
fee transaction reference, notifications, activity log.

---

## 📤 Real Exports (not fake toasts)

| Button | What actually happens |
|--------|----------------------|
| **⬇ Download PDF** | Opens a print-ready window → browser "Print → Save as PDF" |
| **📊 Export CSV** | Generates a real `.csv` Blob → browser downloads the file |
| **Share with Mentor** | Toast with mentor name |
| **SMS / Email** | Toast confirmation |

---

## 📱 Responsive Behaviour

| Screen width | Sidebar | Demo bar |
|---|---|---|
| > 900px | Permanent left rail, slides in/out with ☰ | Full steps bar visible |
| 640–900px | Floats over content with blurred overlay | Full steps bar visible |
| < 640px | Floats over content | Replaced by scrollable mobile pill strip |

---

## ✨ Feature Highlights

- **Seeded RNG** — student data never randomises on reload (Mulberry32 algorithm)
- **64 fully working students** — every USN routes to unique profile, attendance, marks, fees
- **Live URL autocomplete** — type name or USN fragment, see matching students with avatar + attendance%
- **Session auth** — login sets sessionStorage; direct access to index.html without login redirects back
- **Sidebar slide toggle** — ☰ hamburger, Escape key, overlay click all toggle it; open/close animated
- **Live API widgets** — OpenHolidays API (upcoming Indian holidays) + Quotable API (motivational quotes)
- **Real print/CSV** — actual file output, not placeholder toasts
- **37+ ARIA attributes** — nav, main, aside, role, aria-label, aria-expanded, aria-live on all elements
- **Colour-coded student dots** — 🔴 at-risk, 🟡 borderline/fee pending, ⚪ safe
- **3-role access** — Student, Faculty, Admin each have distinct sidebar, pages, and data scope

---

## 🛠 Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| HTML | Semantic HTML5 | `<nav>`, `<main>`, `<aside>`, full ARIA |
| CSS | Custom properties + Grid + Flexbox | No framework needed |
| JS | Vanilla ES6+ | Template literals, closures, async/await |
| Fonts | Plus Jakarta Sans + Outfit | Google Fonts, loaded once |
| APIs | OpenHolidays + Quotable.io | Real live data in sidebar |
| Auth | sessionStorage / localStorage | Persistent across tabs |

**No frameworks. No npm. No build step. One zip, open in browser, done.**

---

## 🔌 Backend Integration Path

The app is frontend-only but designed for easy backend swap. Replace the DB lookup in `router.js`:

```js
// Current (in-memory, 64 students):
const s = DB[resolved];
render(m, profilePage(s));

// Future (real API, same page functions):
const s = await fetch(`/api/student/${resolved}`).then(r => r.json());
render(m, profilePage(s));
```

Page rendering functions (`profilePage`, `attendancePage`, etc.) consume the `s` object unchanged.
