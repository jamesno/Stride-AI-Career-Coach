# Stride AI Career Coach

**[Try the interactive demo](https://stride-career-demo.gratefulbuttercup4.chatgpt.site)** · [James E. Norwood Jr.](https://github.com/jamesno) · JavaScript, HTML and CSS

Stride helps people turn a career goal into a weekly practice plan. Log an accomplishment, record what got in the way and see how many steps remain. The coach suggests a next action based on deadlines and saved skills.

![Stride overview showing three of five applications, one of two case studies and six of eight SQL sessions](docs/overview.jpg)

## Try it in one minute

1. Open the demo and select **Log** beside **Complete SQL practice sessions**. Save one unit. The total advances from 6 to 7 of 8.
2. Open **Progress**. The weekly total increases from 8 to 9 check-ins. The active-day count stays at 5 because the sample already includes a check-in today.
3. Ask **How should I practice Python?** The coach offers a Python exercise even though the sample profile lists SQL and data storytelling.
4. Choose **Reset demo** to restore the fictional starting records. Changes are local to your browser.

![Weekly review showing daily check-ins, a mock interview commitment and progress totals](docs/progress.jpg)

## How Stride measures progress

| Measure | Calculation |
| --- | --- |
| Goal progress | Sum completed units for each goal ID, excluding future records. |
| Weekly activity | Count entries from today and the six preceding local calendar days. A zero-unit reflection counts as activity. |
| Active days | Count distinct days with at least one entry in the current window. |
| Prior week | Compare with the immediately preceding seven days. |

The default coach uses topic matching and local rules. Supported browsers can also run an optional on-device language model. No sign-in, server-side AI service or API key is required.

## Run locally

From the directory containing this README, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and visit http://127.0.0.1:8000/. Use a consistent browser profile, host and port to keep access to local data.

To reproduce the populated demo, run `node scripts/demo.mjs` from the repository root and serve the generated `demo` directory instead of `dist`. The demo uses a separate storage key.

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
