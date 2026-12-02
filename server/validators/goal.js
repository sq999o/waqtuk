const { isBlank } = require("../shared/rules");


const messages = {
sharedRangeInvalid: "Selected dates must be within the approved range, and View from cannot be after View to.",

decisionInvalid: "Invalid report decision.",
decisionReasonRequired: "A decision reason is required.",
reportAlreadyHandled: "Already handled: another administrator closed this report.",
contentAlreadyRemoved: "Content unavailable: it was already removed.",
  commentEmpty: "Comment cannot be empty.",
  suggestionEmpty: "Message is required.",
  flagEmpty: "Explanation is required.",
  feedbackType: "Feedback type must be comment, suggestion or flag.",

  goalRequired: "Category, week start and target are required.",
  goalTarget: "Target must be greater than 0 and no more than 168 hours.",
  goalDuplicate: "A goal for this category and week already exists.",
  goalWeekStart: "Week start must be a valid date in YYYY-MM-DD format.",
  goalDirection: "Goal direction must be atLeast or atMost.",
  goalCategory: "Please choose a valid category.",

  reportReasonRequired: "A reason is required before submitting.",
  reportAlreadyExists: "You already have an unresolved report for this content."
};

// context.goals contains this student's other goals (excluding the edited goal).
// context.categories contains the categories this student may use.
function validateGoal(goal, context) {
  // 1. Required fields.
  if (
    !goal ||
    isBlank(goal.categoryId) ||
    isBlank(goal.weekStart) ||
    isBlank(goal.targetMinutes) ||
    isBlank(goal.direction)
  ) {
    return { ok: false, error: messages.goalRequired };
  }

  // 2. A real date in exactly YYYY-MM-DD format.
  if (
    typeof goal.weekStart !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(goal.weekStart)
  ) {
    return { ok: false, error: messages.goalWeekStart };
  }

  const date = new Date(goal.weekStart + "T00:00:00Z");

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== goal.weekStart
  ) {
    return { ok: false, error: messages.goalWeekStart };
  }

  // 3. Allowed direction.
  if (goal.direction !== "atLeast" && goal.direction !== "atMost") {
    return { ok: false, error: messages.goalDirection };
  }

  // 4. Whole minutes from 1 hour through 168 hours, inclusive.
  if (
    !Number.isInteger(goal.targetMinutes) ||
    goal.targetMinutes < 60 ||
    goal.targetMinutes > 10080
  ) {
    return { ok: false, error: messages.goalTarget };
  }

  // 5. Category must be in the student's usable categories.
  if (!context.categories.some(category => category.id === goal.categoryId)) {
    return { ok: false, error: messages.goalCategory };
  }

  // 6. No other goal for the same category and week.
  const duplicate = context.goals.some(other =>
    other.categoryId === goal.categoryId &&
    other.weekStart === goal.weekStart
  );

  if (duplicate) {
    return { ok: false, error: messages.goalDuplicate };
  }

  return { ok: true };
}

function validateFeedback(body) {
  if (
    !body ||
    (body.type !== "comment" &&
      body.type !== "suggestion" &&
      body.type !== "flag")
  ) {
    return { ok: false, error: messages.feedbackType };
  }

  if (isBlank(body.text)) {
    const emptyMessages = {
      comment: messages.commentEmpty,
      suggestion: messages.suggestionEmpty,
      flag: messages.flagEmpty
    };

    return { ok: false, error: emptyMessages[body.type] };
  }

  return { ok: true };
}

function validateReport(body, feedback) {
  if (isBlank(body.reason)) {
    return { ok: false, error: messages.reportReasonRequired };
  }

  if (feedback.reported === true) {
    return { ok: false, error: messages.reportAlreadyExists };
  }

  return { ok: true };
}

function validateDecision(body, report, feedback) {
  if (body.decision !== "dismissed" && body.decision !== "removed") {
    return { ok: false, error: messages.decisionInvalid };
  }

  if (isBlank(body.reason)) {
    return { ok: false, error: messages.decisionReasonRequired };
  }

  if (report.status !== "pending") {
    return { ok: false, error: messages.reportAlreadyHandled };
  }

  if (body.decision === "removed" && feedback.removed === true) {
    return { ok: false, error: messages.contentAlreadyRemoved };
  }

  return { ok: true };
}


function validateSharedRange(query, request) {
  const from = query.from === undefined ? request.from : query.from;
  const to = query.to === undefined ? request.to : query.to;

  for (const value of [from, to]) {
    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      return { ok: false, error: messages.sharedRangeInvalid };
    }

    const date = new Date(value + "T00:00:00Z");

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return { ok: false, error: messages.sharedRangeInvalid };
    }
  }

  if (
    from > to ||
    from < request.from ||
    to > request.to
  ) {
    return { ok: false, error: messages.sharedRangeInvalid };
  }

  return { ok: true };
}

module.exports = {
  validateGoal,
  validateFeedback,
  validateReport,
  validateDecision,
  validateSharedRange,
  messages
};