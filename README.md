# Stride · Career development coach

Stride helps turn a career vision into measurable goals, skill practice and a weekly review. It runs in a browser without a build step, account or API key.

## Run locally

From the directory containing this README, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and visit http://127.0.0.1:8000/. Use a consistent browser profile, host and port to keep access to local data.

## A five-minute walkthrough

1. Open Vision and edit your career direction. Select a goal title to change its target, next action or due date.
2. In Skills, add a skill, a confidence rating from 1 to 5, evidence and a next exercise. Try asking “Help me build a skill.”
3. Log a check-in. Enter zero units for a reflection. Check-ins count toward activity, while only the units advance a goal.
4. In Progress, compare the last seven calendar days including today with the previous seven days. Record a weekly review and commit to one action. The latest open review appears in the coach until completed or superseded.
5. Open the initials menu to export or restore a JSON backup. Restoring replaces the current plan after confirmation.

## Coaching and storage

Topic matching uses local rules, deadlines, skill records and check-ins. Compatible browsers may offer an optional on-device language model and may require a model download. Generated advice can be inaccurate. The app does not send records to a remote AI service or sync between devices. Chat and progress use localStorage. Backups contain readable personal information. Keep them outside version control.

## Testing

Run `node --test tests/stride.test.js` with Node.js 22 or later. No packages are required. Tests cover rolling date windows, migration, input validation, view rendering and coaching behavior. The tests use a minimal document stub and do not exercise a live language model.

## Source guide

- `dist/index.html` contains the responsive dashboard and its styles.
- `dist/profile.js` defines initial display values and the storage key.
- `dist/app.js` handles goals, check-ins, chat and backups.
- `dist/development.js` renders skills, activity and weekly commitments.
- `dist/review.js` calculates activity and migrates older plans.

## Stride 2.1 · Data integrity and coaching

Explicit topics take priority over general skill suggestions. For example, “How should I practice Python?” returns a Python exercise even if SQL is the only saved skill. “Help me build a skill” uses a saved exercise for a lower-confidence skill.

Windows sharing the same browser storage refresh when another window saves. A stale edit is blocked and the latest plan is loaded. Review the changes and retry the edit. Browsers supporting Web Locks also serialize simultaneous writes. Other browsers use a snapshot comparison only. Refresh older windows before continuing after the upgrade.

Restore checks for duplicate goal IDs and invalid or future activity dates before replacing the plan. Future goal deadlines remain valid. A rejected backup leaves the current plan in place. The chart, summary and coach use the same seven-day activity window.
