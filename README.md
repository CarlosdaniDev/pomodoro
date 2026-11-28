# Concentração e Foco | Pomodoro Timer

[![Tests](https://github.com/CarlosdaniDev/pomodoro/actions/workflows/test.yml/badge.svg)](https://github.com/CarlosdaniDev/pomodoro/actions/workflows/test.yml)

**A Pomodoro timer with a progress ring, XP levels and a weekly history chart, built with plain HTML, CSS and JavaScript (no libraries, no framework). Installable as a PWA and works offline.**

🌐 **Live demo:** [carlosdanidev.github.io/pomodoro](https://carlosdanidev.github.io/pomodoro/)

<p align="center">
  <img src="docs/timer.jpeg" alt="Timer running" width="35%">
  <img src="docs/history.jpeg" alt="Weekly history chart" width="35%">
</p>

> **Status:** working and in active use. I use it every day to study.

## Features

- Full Pomodoro cycle: 4 focus sessions with short breaks, then a long break.
- Configurable focus, short break and long break times (saved in the browser).
- **Progress ring** around the timer, **mode tabs** (focus, short break, long break) and dots showing where you are in the 4-session cycle.
- Each phase has its own color: orange for focus, teal for the short break, blue for the long break.
- **Skip phase** (or switch tabs) without counting the session or XP.
- **Keyboard shortcuts:** `Space` starts/pauses and `S` skips the phase.
- Gamification: XP, levels (every 10 sessions) and a daily session counter.
- **Task per session:** type what you're focusing on; it's saved with every completed session, and recent tasks show up as suggestions.
- **Statistics:** day streak, focused time in the last 7 days, best day and average per active day (last 30 days).
- **Time per task:** where your focus time went in the last 7 days, and a list of today's sessions.
- **Last 7 days history** as a bar chart.
- End-of-phase alerts: sound alarm, system notification and remaining time in the tab title.
- The screen stays on while the timer runs (Wake Lock API).
- Reloading or closing the page doesn't lose the current phase, paused or running.
- **PWA:** can be installed on the home screen and opens offline.
- **Automated tests** for the stats and timer rules, run on every push with GitHub Actions.

## Tech stack

- **HTML5 / CSS3:** structure, responsive layout and an SVG progress ring; colors are CSS variables, with every text pair checked against WCAG AA contrast
- **JavaScript (ES6+):** timer logic, state and UI
- **Web APIs:** Wake Lock, Notifications, Page Visibility, Web Audio, LocalStorage, Service Worker
- **PWA:** Web App Manifest + Service Worker
- **Tests:** Node's built-in test runner (`node:test`), no dependencies, + GitHub Actions

## Technical decisions

1. **Counting with the real clock, not "minus 1 every second".** The timer stores the time the phase ends (`Date.now()`) and recalculates the remaining time on every tick. If the tab goes to the background and the browser slows down `setInterval`, the displayed time is still correct when you come back.
2. **Phase state saved as a single object in `localStorage`** (phase, remaining time and end time). On reload, the app restores the right phase. If the time ran out while the page was closed, the phase restarts and the session is **not** counted.
3. **Audio unlocked on the "Start" click.** Browsers block sound created without a user gesture, and the alarm plays at the end of the timer, when there is no click. So the `AudioContext` is prepared on the first click and reused.
4. **Notifications through the Service Worker.** On Chrome for Android, `new Notification()` throws an error; the notification must be sent with `registration.showNotification()`. The code tries the Service Worker first and falls back to the constructor.
5. **"Network first, cache as fallback" Service Worker.** Online, it always serves the newest files; offline, it opens the last cached version.
6. **History without a backend.** Each day is a `localStorage` key (`pomodoro-YEAR-MONTH-DAY`); the chart reads the last 7 days, and records older than 30 days are deleted.
7. **A session log next to the daily counters.** The daily keys only say *how many*. Each finished focus session is also stored as `{ t, min, task }` in a single array (`pomodoroSessions`), kept for 30 days. That's what powers focused time, time per task and today's list. Bad items are dropped on load, and task text is always rendered with `textContent`, never as HTML.
8. **Alarm generated with the Web Audio API**, with no audio file and no dependency.
9. **Safe `localStorage` access.** Reads are wrapped in `try/catch` and values are validated: in private mode it can throw, and corrupted settings fall back to the defaults instead of breaking the timer.
10. **Pure functions in their own file.** Stats math and timer rules (streak, best day, average, time per task, remaining seconds, which break comes next) live in `stats.js`. They take data and return a result, with no DOM and no `localStorage`, so the same file runs in the browser and in Node tests.
11. **Day change with the app open.** The app remembers which day is on screen and checks once a minute (and when the tab comes back). After midnight it redraws "today", the chart and the stats, instead of showing yesterday's number until the next session.
12. **Accessibility:** modal with focus trap and `Esc` to close, `aria-live` announcements, a text summary of the chart for screen readers, visible keyboard focus and support for `prefers-reduced-motion`.

## Running the tests

Requires [Node.js](https://nodejs.org) 20 or newer. There's nothing to install:

```bash
npm test
```

The tests are in `tests/stats.test.js` and run automatically on GitHub on every push.

## Known limitations

- **Background tab or locked screen:** the browser may delay the alarm and the notification, because the code only runs while the page is active. The displayed time is correct when you return. The PWA improves this (installable, offline, reliable notifications on Android), but can't guarantee an on-time alert with the screen locked.
- Progress is saved only in the browser of the device being used: no account and no sync.

## Running locally

```bash
git clone https://github.com/CarlosdaniDev/pomodoro.git
cd pomodoro
```

Open `index.html` with a local server (for example, the VS Code **Live Server** extension). A server is needed because Service Workers don't run from `file://`.

## What I learned

- **Browsers don't run timers reliably in the background.** In an earlier version, the timer froze when the tab was in the background. Storing the end time and recalculating the remaining time on every tick fixed it.
- **Browser autoplay rules:** sound needs a user gesture, which changed how I set up the audio.
- **Platform differences matter:** on Chrome for Android, notifications have to be sent through the Service Worker (`registration.showNotification()`), so the code tries that first and falls back to the standard API.
- **Handling failure cases:** `localStorage` can throw or hold bad data, so the app validates everything it reads.
- **Accessibility is part of the job:** focus management, `aria-live` and reduced-motion support.

## Roadmap

- [ ] Rank system
- [x] Automated tests for the stats and timer rules
- [ ] Export history

---

### 🇧🇷 Em português

Cronômetro Pomodoro com visual de terminal, XP, níveis e histórico semanal, feito em HTML, CSS e JavaScript puros. Pode ser instalado como app (PWA) e funciona offline. Acesse: [carlosdanidev.github.io/pomodoro](https://carlosdanidev.github.io/pomodoro/)

---

Built by **Carlos Daniel**, Systems Analysis and Development student · [GitHub](https://github.com/CarlosdaniDev) · [LinkedIn](https://www.linkedin.com/in/carlos-daniel-5b49b11b2)
