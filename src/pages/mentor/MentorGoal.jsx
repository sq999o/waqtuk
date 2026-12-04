import { useEffect, useId, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Icon,
  Modal,
  PageHeader,
  ProgressBar,
  Textarea,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  getMentorGoal,
  addMentorFeedback,
  listCategories,
  listUsers,
} from '../../api/goals';
import {
  endOfWeek,
  formatDateLong,
  formatDateShort,
  formatHours,
} from '../../utils/time';
import './MentorGoal.css';

const ACCESS_ERROR =
  'Permission withdrawn: you no longer have access to this goal.';

function formatApprovedRange(from, to) {
  if (!from || !to) return '';

  const startYear = from.slice(0, 4);
  const endYear = to.slice(0, 4);

  if (startYear === endYear) {
    return `${formatDateShort(from)} – ${formatDateShort(to)} ${endYear}`;
  }

  return `${formatDateShort(from)} ${startYear} – ${formatDateShort(to)} ${endYear}`;
}

function formatWeekRange(weekStart) {
  const weekEnd = endOfWeek(weekStart);

  const startLabel = formatDateLong(weekStart)
    .replace(/\s+\d{4}$/, '');

  const endLabel = formatDateLong(weekEnd)
    .replace(/\s+\d{4}$/, '');

  return `${startLabel} – ${endLabel}`;
}

function getProgressTone(status) {
  if (status === 'reached') return 'success';
  if (status === 'exceeded') return 'danger';
  return 'primary';
}

function getProgressMessage(progress) {
  switch (progress.status) {
    case 'reached':
      return 'Reached';

    case 'inProgress':
    case 'missed':
      return `Remaining ${formatHours(progress.diffMinutes)}`;

    case 'withinLimit':
      return `Allowance remaining ${formatHours(progress.diffMinutes)}`;

    case 'exceeded':
      return `Exceeded by ${formatHours(progress.diffMinutes)}`;

    default:
      return '';
  }
}

export default function MentorGoal() {
  const { id: goalId } = useParams();
  const { userId } = useAuth();

  const toast = useToast();

  const suggestionFormId = useId();
  const flagFormId = useId();

  const [goalData, setGoalData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');

  const [suggestionOpen, setSuggestionOpen] = useState(false);
  const [suggestionText, setSuggestionText] = useState('');
  const [suggestionError, setSuggestionError] = useState('');

  const [flagOpen, setFlagOpen] = useState(false);
  const [flagText, setFlagText] = useState('');
  const [flagError, setFlagError] = useState('');

  async function loadGoal() {
    setLoading(true);
    setError('');

    const res = await getMentorGoal(userId, goalId);

    if (!res.ok) {
      setGoalData(null);
      setError(res.error);
      setLoading(false);
      return;
    }

    setGoalData(res.data);

    const categoriesRes = await listCategories(userId);

    if (!categoriesRes.ok) {
      setCategories([]);
      setError(categoriesRes.error);
      setLoading(false);
      return;
    }

    setCategories(categoriesRes.data);

    const usersRes = await listUsers(userId);

    if (!usersRes.ok) {
      setUsers([]);
      setError(usersRes.error);
      setLoading(false);
      return;
    }

    setUsers(usersRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadGoal();
  }, [userId, goalId]);

  const goal = goalData?.goal;
  const progress = goalData?.progress;
  const student = goalData?.student;
  const request = goalData?.request;
  const feedback = goalData?.feedback ?? [];

  const hasAccess = Boolean(
    request && student && goal && progress
  );

  const category = goal
    ? categories.find(
        (item) => item.id === goal.categoryId
      )
    : null;

  const categoryName =
    category?.name ?? goal?.categoryId ?? '';

  const currentUser = users.find(
    (item) => item.id === userId
  );

  const logged = progress?.logged ?? 0;

  // Only this mentor's visible feedback on this goal.
  const discussion = feedback
    .filter(
      (item) =>
        item.goalId === goalId &&
        item.mentorId === userId &&
        item.removed !== true
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  useEffect(() => {
    document.title = 'Goal feedback · Waqtuk';
  }, []);

  // Reset all local forms when navigating to another goal.
  useEffect(() => {
    setComment('');
    setCommentError('');
    setSuggestionOpen(false);
    setFlagOpen(false);
    setSuggestionText('');
    setFlagText('');
    setSuggestionError('');
    setFlagError('');
  }, [goalId]);

  // Reset suggestion form each time it opens.
  useEffect(() => {
    if (!suggestionOpen) return;

    setSuggestionText('');
    setSuggestionError('');
  }, [suggestionOpen]);

  // Reset flag form each time it opens.
  useEffect(() => {
    if (!flagOpen) return;

    setFlagText('');
    setFlagError('');
  }, [flagOpen]);

  async function handlePostComment() {
    if (!hasAccess) return;

    const res = await addMentorFeedback(userId, goalId, {
      type: 'comment',
      text: comment,
    });

    if (!res.ok) {
      setCommentError(res.error);
      return;
    }

    setComment('');
    setCommentError('');
    toast.show('Comment posted.');

    await loadGoal();
  }

  function openSuggestion() {
    setSuggestionText('');
    setSuggestionError('');
    setSuggestionOpen(true);
  }

  function closeSuggestion() {
    setSuggestionOpen(false);
    setSuggestionError('');
  }

  function openFlag() {
    setFlagText('');
    setFlagError('');
    setFlagOpen(true);
  }

  function closeFlag() {
    setFlagOpen(false);
    setFlagError('');
  }

  async function handleSendSuggestion(event) {
    event.preventDefault();

    if (!hasAccess) return;

    const res = await addMentorFeedback(userId, goalId, {
      type: 'suggestion',
      text: suggestionText,
    });

    if (!res.ok) {
      setSuggestionError(res.error);
      return;
    }

    closeSuggestion();
    toast.show('Suggestion sent.');

    await loadGoal();
  }

  async function handleSubmitFlag(event) {
    event.preventDefault();

    if (!hasAccess) return;

    const res = await addMentorFeedback(userId, goalId, {
      type: 'flag',
      text: flagText,
    });

    if (!res.ok) {
      setFlagError(res.error);
      return;
    }

    closeFlag();
    toast.show('Flag submitted.');

    await loadGoal();
  }

  const scopeParts = [];

  if (request?.scope?.includes('summary')) {
    scopeParts.push('Summary');
  }

  if (request?.scope?.includes('reports')) {
    scopeParts.push('Reports');
  }

  if (goal) {
    scopeParts.push(`goal ${categoryName}`);
  }

  if (loading) {
    return (
      <div className="wq-mentorgoal">
        <Alert tone="info">
          Loading...
        </Alert>
      </div>
    );
  }

  if (error || !hasAccess) {
    return (
      <div className="wq-mentorgoal">
        <Alert tone="danger">
          {error || ACCESS_ERROR}
        </Alert>
      </div>
    );
  }

  return (
    <div className="wq-mentorgoal">
      <PageHeader
        title="Goal feedback"
        subtitle="Comment on a shared goal, suggest changes or flag a concern."
      />

      <Alert tone="info">
        {student.mentorName}
        {' · Approved period: '}
        {formatApprovedRange(request.from, request.to)}
        {' · Scope: '}
        {scopeParts.join(', ')}
      </Alert>

      <div className="wq-mentorgoal-grid wq-g">
        <Card
          title={`Shared goal: ${categoryName}`}
          className="wq-mentorgoal-shared-card"
        >
          <div className="wq-mentorgoal-shared-content">
            <p className="wq-mentorgoal-period">
              Approved reporting period:{' '}
              {formatWeekRange(goal.weekStart)}
            </p>

            <ProgressBar
              value={progress.logged}
              max={progress.target}
              tone={getProgressTone(progress.status)}
              label={`${categoryName} goal progress`}
            />

            <p className="wq-mentorgoal-progress-text">
              Logged {formatHours(logged)} of{' '}
              {formatHours(goal.targetMinutes)}
              {' · '}
              {getProgressMessage(progress)}
            </p>

            <div className="wq-mentorgoal-discussion">
              <h3 className="wq-mentorgoal-section-title">
                Existing discussion
              </h3>

              <div className="wq-mentorgoal-discussion-list">
                {discussion.map((item) => (
                  <div
                    key={item.id}
                    className="wq-mentorgoal-discussion-item"
                  >
                    <span className="wq-mentorgoal-discussion-author">
                      {currentUser?.name ?? 'Mentor'}
                      {' ('}
                      {formatDateShort(item.date)}
                      {'): '}
                    </span>

                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="wq-mentorgoal-comment-form">
              <Textarea
                label="Comment *"
                name="comment"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  setCommentError('');
                }}
                placeholder="Write a comment..."
                rows={3}
                error={commentError}
              />

              <Button onClick={handlePostComment}>
                Post Comment
              </Button>
            </div>
          </div>
        </Card>

        <Card
          title="Guidance actions"
          className="wq-mentorgoal-guidance-card"
        >
          <div className="wq-mentorgoal-guidance-content">
            <div className="wq-mentorgoal-guidance-buttons">
              <Button
                variant="primary"
                iconLeft={<Icon name="plus" />}
                onClick={openSuggestion}
              >
                Suggest Adjustment
              </Button>

              <Button
                variant="secondary"
                iconLeft={<Icon name="flag" />}
                onClick={openFlag}
              >
                Flag Imbalance
              </Button>
            </div>

            <Alert tone="info">
              Mentor feedback cannot change student records.
              Only the student can edit goals or activities.
            </Alert>

            <Alert tone="info">
              Comments, suggestions and flags appear on the
              student's Mentor feedback page.
            </Alert>
          </div>
        </Card>
      </div>

      {/* Suggest Adjustment modal */}
      <Modal
        open={suggestionOpen}
        title="Suggest adjustment"
        onClose={closeSuggestion}
        size="sm"
        className="wq-mentorgoal-suggestion-modal"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={closeSuggestion}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form={suggestionFormId}
            >
              Send
            </Button>
          </>
        }
      >
        <form
          id={suggestionFormId}
          className="wq-mentorgoal-modal-form"
          onSubmit={handleSendSuggestion}
          noValidate
        >
          <Textarea
            label="Advice *"
            name="suggestion"
            value={suggestionText}
            onChange={(event) => {
              setSuggestionText(event.target.value);
              setSuggestionError('');
            }}
            placeholder="Write your advice..."
            rows={4}
            error={
              suggestionError === ACCESS_ERROR
                ? undefined
                : suggestionError
            }
          />

          {suggestionError === ACCESS_ERROR && (
            <Alert tone="danger">
              {suggestionError}
            </Alert>
          )}
        </form>
      </Modal>

      {/* Flag Imbalance modal */}
      <Modal
        open={flagOpen}
        title="Flag imbalance"
        onClose={closeFlag}
        size="sm"
        className="wq-mentorgoal-flag-modal"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={closeFlag}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form={flagFormId}
            >
              Submit Flag
            </Button>
          </>
        }
      >
        <form
          id={flagFormId}
          className="wq-mentorgoal-modal-form"
          onSubmit={handleSubmitFlag}
          noValidate
        >
          <Textarea
            label="Explanation *"
            name="flag"
            value={flagText}
            onChange={(event) => {
              setFlagText(event.target.value);
              setFlagError('');
            }}
            placeholder="Explain the concern..."
            rows={4}
            error={
              flagError === ACCESS_ERROR
                ? undefined
                : flagError
            }
          />

          {flagError === ACCESS_ERROR && (
            <Alert tone="danger">
              {flagError}
            </Alert>
          )}
        </form>
      </Modal>
    </div>
  );
}