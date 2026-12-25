// Pure calculations shared by the UI and the Node test suite.
function activity(logs, dateAt) {
  const days = Array.from({length:14}, (_, i) => dateAt(i - 13))
  const counts = days.map(date => logs.filter(log => log.date === date).length)
  const sum = entries => entries.reduce((a,b) => a + b, 0)
  return {
    days: days.slice(7), counts: counts.slice(7),
    current: sum(counts.slice(7)), previous: sum(counts.slice(0,7)),
    active: counts.slice(7).filter(Boolean).length
  }
}

function upgrade(plan) {
  const skills = plan.skills ?? []
  const reviews = plan.reviews ?? []
  if (!Array.isArray(skills) || !skills.every(s => s && typeof s.name === 'string'
    && typeof s.evidence === 'string' && typeof s.practice === 'string'
    && [1,2,3,4,5].includes(s.level))) throw Error('Invalid skills')
  if (!Array.isArray(reviews) || !reviews.every(r => r && typeof r.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && typeof r.win === 'string'
    && typeof r.next === 'string' && typeof r.done === 'boolean')) throw Error('Invalid reviews')
  return {...plan, skills, reviews, version:2}
}
if (typeof module !== 'undefined') module.exports = {activity, upgrade}

function validCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value+'T00:00:00Z')
  return Number.isFinite(+date) && date.toISOString().slice(0,10) === value
}

function readBackup(input, today) {
  const plan = upgrade(input)
  const ids = new Set()
  const text = s => typeof s === 'string'
  if (!text(plan.vision) || !Array.isArray(plan.goals) || !Array.isArray(plan.logs)
      || !Array.isArray(plan.chat) || !plan.chat.every(text)) throw Error('Invalid plan')
  for (const goal of plan.goals) {
    if (!Number.isSafeInteger(goal.id) || ids.has(goal.id)) throw Error('Missing or duplicate goal ID')
    ids.add(goal.id)
    if (!text(goal.title) || !text(goal.action) || !Number.isSafeInteger(goal.target)
        || goal.target < 1 || !validCalendarDate(goal.due)) throw Error('Invalid goal')
  }
  for (const entry of plan.logs) {
    // Removed goals can still have valid history.
    if (!Number.isSafeInteger(entry.id) || !Number.isSafeInteger(entry.qty) || entry.qty < 0
        || !validCalendarDate(entry.date) || entry.date > today) throw Error('Invalid or future check-in')
  }
  if (plan.reviews.some(r=>!validCalendarDate(r.date) || r.date > today)) throw Error('Invalid review date')
  return plan
}
if (typeof module !== 'undefined') module.exports.readBackup = readBackup
