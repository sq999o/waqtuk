// shared/goals.js  (FROZEN) - goal progress, the same rules as utils/goals.js.
const { TODAY, addDays } = require("./time");

// atLeast: logged >= target -> 'reached'; otherwise 'inProgress' while the goal's week has
//          not ended (weekStart + 6 days >= TODAY), else 'missed'.
// atMost:  logged <= target -> 'withinLimit'; otherwise 'exceeded'.
function goalProgress(goal, loggedMinutes) {
  const target = goal.targetMinutes;
  let status;

  if (goal.direction === "atLeast") {
    if (loggedMinutes >= target) status = "reached";
    else if (addDays(goal.weekStart, 6) >= TODAY) status = "inProgress";
    else status = "missed";
  }
  else {
    status = loggedMinutes <= target ? "withinLimit" : "exceeded";
  }

  return {
    logged: loggedMinutes,
    target: target,
    percent: Math.round((loggedMinutes * 100) / target),
    status: status,
    diffMinutes: Math.abs(target - loggedMinutes)
  };
}

function isOnTrack(status) {
  return status === "reached" || status === "inProgress" || status === "withinLimit";
}

// goals of one week + totals by category -> { onTrack: 3, total: 4 }
function goalSummary(goals, totalsByCategory) {
  let onTrack = 0;

  for (const g of goals) {
    const progress = goalProgress(g, totalsByCategory[g.categoryId] || 0);

    if (isOnTrack(progress.status)) onTrack++;
  }

  return { onTrack: onTrack, total: goals.length };
}

module.exports = { goalProgress, isOnTrack, goalSummary };
