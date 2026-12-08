# VirtualWorks Frontend Internship — Portfolio Tasks

A collection of 5 standalone frontend web applications built with semantic HTML5, modern responsive CSS3, and modular vanilla JavaScript.

## Folder Structure

```text
virtualworks-internship/
├── index.html                   # Portfolio hub linking all 5 tasks
├── styles.css                   # Hub stylesheet
├── README.md                    # Documentation & test guide
├── task-1-quick-notes/          # Task 1: Quick Note Application
├── task-2-profile-card/         # Task 2: User Profile Card Generator
├── task-3-coffee-rating/        # Task 3: Coffee Rating Application
├── task-4-quote-generator/      # Task 4: Quote Generator with History
└── task-5-team-availability/    # Task 5: Team Availability Tracker
```

Each task folder contains its own `index.html`, `styles.css`, and `app.js` with zero build tools or external dependencies required.

---

## How to Run Locally

### Option 1: Local Static Server (Recommended)
Run any static server inside `virtualworks-internship`:

```powershell
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

### Option 2: Direct File Open
You can also open `virtualworks-internship/index.html` (or any task's `index.html`) directly in a modern browser.

---

## Task Overview & Verification Guide

### 1. Quick Note Application (`task-1-quick-notes`)
- **Features:** Note composer with character counter, `Save Note` action, `localStorage` persistence (`virtualworks_quick_notes_v1`), individual delete buttons, and `Delete All`.
- **How to Test:**
  1. Click **Save Note** with an empty input or only spaces/newlines -> verify saving is blocked and an inline validation alert appears.
  2. Enter a valid note and click **Save Note** -> verify it appears in the Saved Notes list with a timestamp.
  3. Reload the page -> verify saved notes persist from `localStorage`.
  4. Click **Delete** on a note -> verify it is removed immediately and stays deleted after reload.

### 2. User Profile Card Generator (`task-2-profile-card`)
- **Features:** Form for Name, Bio, and optional Image URL; real-time validation; live Profile Card preview with local SVG initials fallback avatar.
- **How to Test:**
  1. Submit empty Name or Bio -> verify inline error messages and `aria-invalid` states appear.
  2. Enter an invalid URL (e.g. `not-a-url` or `javascript:alert(1)`) -> verify URL validation blocks submission.
  3. Submit valid Name and Bio with an empty Image URL -> verify the card updates with the local SVG initials fallback avatar.
  4. Submit a broken image URL (e.g. `https://example.com/nonexistent-image.png`) -> verify `onerror` triggers and replaces the avatar cleanly with the fallback SVG without a broken-image icon.

### 3. Coffee Rating Application (`task-3-coffee-rating`)
- **Features:** 4 house coffee items with inline SVG illustrations, average scores, vote counts, 1–5 star rating buttons, and `localStorage` persistence (`virtualworks_coffee_ratings_v1`).
- **How to Test:**
  1. Click any star button (1★–5★) on a coffee card -> verify vote count increments by 1 and the average updates accurately.
  2. Rapidly double-click rating buttons on the same item -> verify the 700ms cooldown prevents accidental double-rating inflation.
  3. Check the top summary bar -> verify Total Votes and Top Rated Coffee match the cards.
  4. Click **Reset Ratings** -> verify defaults are restored cleanly.

### 4. Quote Generator with History (`task-4-quote-generator`)
- **Features:** Asynchronous quote fetching from `https://dummyjson.com/quotes/random` using `async/await`, `try/catch`, request timeout (`AbortController`), loading indicator, offline fallback quotes, copy-to-clipboard, and persistent history (`virtualworks_quote_history_v1`).
- **How to Test:**
  1. Click **Fetch New Quote** -> observe loading spinner and disabled button state, then a rendered quote with a `Live API` badge.
  2. Verify each fetched quote is prepended to the **Quote History** list with timestamp and copy button.
  3. Test offline/error fallback (e.g., toggle Browser DevTools Network to **Offline** and click **Fetch New Quote**) -> verify the `catch` block serves a local fallback quote with an explanatory alert and `Offline Fallback` badge.

### 5. Team Availability Tracker (`task-5-team-availability`)
- **Features:** Team roster dashboard with immediate `Available`, `Busy`, and `Away` segmented toggle controls, live status badges, summary KPI counters, filter tabs, search input, and `localStorage` persistence (`virtualworks_team_availability_v1`).
- **How to Test:**
  1. Toggle any member between **Available**, **Busy**, and **Away** -> verify their status badge and the top summary counts (`Available + Busy + Away === Total Members`) update immediately.
  2. Switch filter tabs (**Available**, **Busy**, **Away**) and use the search box -> verify list filtering works while summary totals continue reflecting the full team.
  3. Reload the page -> verify updated statuses persist, and test **Reset Statuses** to restore defaults.
