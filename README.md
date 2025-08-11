## Life Dashboard

A simple place to keep your life together: tasks, notes, reminders, habits, and goals. It runs locally in your browser, so your stuff stays yours.

### What you can do
- **Tasks**: short-term and long-term, priorities, optional due dates, complete/edit/delete
- **Notes / Journal**: quick notes with tags and search
- **Reminders**: one‑off or recurring (daily/weekly/monthly/yearly)
- **Habits**: daily/weekly/monthly with streaks
- **Goals**: percent progress, target dates, categories

### Why this exists
To get things out of your head without spinning up a whole suite of apps. It’s fast, private, and easy to tweak.

## Getting started
- **Requirements**: Node 16+ (Node 18+ recommended)
- **Install**:
  ```bash
  npm install
  ```
- **Run**:
  ```bash
  npm run dev
  ```
  Open `http://localhost:3000`
- **Build**:
  ```bash
  npm run build
  npm run preview
  ```

## How data works (important)
- Everything is stored in your browser using localStorage
- No accounts, no servers, no tracking
- Clearing browser data will erase your dashboard

Tip: when something becomes important, copy it elsewhere too (or export once we add it—see Ideas below).

## Using the app
- **Tasks**
  - Use priorities to sort your attention; due dates only when truly needed
  - Split long‑term vs short‑term to reduce noise
- **Notes**
  - Tag notes like `work`, `personal`, `idea`; search will pick up both title and content
- **Reminders**
  - Good for time‑sensitive nudges; set recurring sparingly to avoid alert fatigue
- **Habits**
  - Click the target icon to log a completion; streaks reset if you miss your cadence
- **Goals**
  - Nudge progress with the −10% / +10% buttons; set a target date if it helps

## Customize it
- Colors and theme: `tailwind.config.js`
- Component styles: `src/index.css`
- Layout/components: everything in `src/components/` is fair game

## Troubleshooting
- "Unexpected reserved word" or Vite won’t start: you’re probably on an old Node. Upgrade to Node 18+ and try again.
- Port 3000 already in use: change the port in `vite.config.ts`.
- Data gone: localStorage was cleared (browser cleanup, private window, etc.). This app doesn’t sync—yet.

## Ideas to add (pull requests welcome)
- Export / import data (JSON)
- Native notifications / snooze
- Calendar view (month/week)
- Dark mode
- Optional cloud sync

## Contributing
Open an issue or PR. Small improvements are great. Clear names, tidy code, and a quick note in the PR description make things easy to review.

## License
MIT. Do what you like; attribution appreciated. 