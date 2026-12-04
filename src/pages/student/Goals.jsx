import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CategoryDot,
  ConfirmDialog,
  PageHeader,
  ProgressBar,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  listGoals,
  listCategories,
  deleteGoal,
} from '../../api/goals';
import {
  TODAY,
  addDays,
  startOfWeek,
  formatDateLong,
  formatHours,
} from '../../utils/time';
import GoalFormModal from './goals/GoalFormModal';
import './Goals.css';

export default function Goals() {
  const { userId } = useAuth();
  const toast = useToast();

  const [weekStart, setWeekStart] = useState(
    () => startOfWeek(TODAY)
  );

  const [weekGoals, setWeekGoals] = useState([]);
  const [summary, setSummary] = useState({
    onTrack: 0,
    total: 0,
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    document.title = 'Goals · Waqtuk';
  }, []);

  async function loadGoals() {
    setError('');

    const res = await listGoals(userId, weekStart);

    if (!res.ok) {
      setWeekGoals([]);
      setSummary({ onTrack: 0, total: 0 });
      setError(res.error);
      return;
    }

    setWeekGoals(res.data.goals);
    setSummary(res.data.summary);
  }

  async function loadCategories() {
    const res = await listCategories(userId);

    if (!res.ok) {
      setCategories([]);
      setError(res.error);
      return;
    }

    setCategories(res.data);
  }

  useEffect(() => {
    loadGoals();
  }, [userId, weekStart]);

  useEffect(() => {
    loadCategories();
  }, [userId]);

  function getCategory(categoryId) {
    return categories.find(
      (category) => category.id === categoryId
    );
  }

  function previousWeek() {
    setWeekStart((current) => addDays(current, -7));
  }

  function nextWeek() {
    setWeekStart((current) => addDays(current, 7));
  }

  function openAddGoal() {
    setSelectedGoal(null);
    setFormOpen(true);
  }

  function openEditGoal(goal) {
    setSelectedGoal(goal);
    setFormOpen(true);
  }

  function closeGoalForm() {
    setFormOpen(false);
    setSelectedGoal(null);
  }

  function openDeleteGoal(goal) {
    setSelectedGoal(goal);
    setDeleteError('');
    setDeleteOpen(true);
  }

  function closeDeleteGoal() {
    setDeleteOpen(false);
    setSelectedGoal(null);
    setDeleteError('');
  }

  async function handleDeleteGoal() {
    if (!selectedGoal) return;

    const res = await deleteGoal(userId, selectedGoal.id);

    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }

    closeDeleteGoal();
    toast.show('Goal deleted.');
    await loadGoals();
  }

  function getProgressTone(status) {
    if (status === 'reached') return 'success';
    if (status === 'exceeded') return 'danger';
    return 'primary';
  }

  function getBadgeTone(status) {
    if (status === 'reached') return 'success';
    if (status === 'exceeded') return 'danger';
    return 'neutral';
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

  const selectedCategory = selectedGoal
    ? getCategory(selectedGoal.categoryId)
    : null;

  const deleteMessage = selectedGoal
    ? `The goal "${selectedCategory?.name ?? selectedGoal.categoryId}" for this week will be removed. Logged activities are not affected.`
    : '';

  return (
    <div className="wq-goals">
      <PageHeader
        title="Weekly goals"
        subtitle="Set a target for each category and see how the week is going."
        actions={
          <Button onClick={openAddGoal}>
            + Add Goal
          </Button>
        }
      />

      <div className="wq-goals-week-nav">
        <Button
          variant="secondary"
          size="sm"
          onClick={previousWeek}
        >
          ‹ Previous week
        </Button>

        <span className="wq-goals-week-label">
          Week starting {formatDateLong(weekStart)}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={nextWeek}
        >
          Next week ›
        </Button>
      </div>

      {error && (
        <Alert tone="danger">
          {error}
        </Alert>
      )}

      <div className="wq-goals-grid wq-g">
        <Card
          title="Goal list"
          className="wq-goals-list-card"
        >
          <p>
            {summary.onTrack} of {summary.total} goals on track
          </p>

          {weekGoals.length === 0 ? (
            <div className="wq-goals-empty">
              <p>No goals for this week.</p>

              <Button onClick={openAddGoal}>
                + Add Goal
              </Button>
            </div>
          ) : (
            <div className="wq-goals-list">
              {weekGoals.map((goal) => {
                const category = getCategory(goal.categoryId);
                const progress = goal.progress;

                return (
                  <div
                    key={goal.id}
                    className="wq-goals-item"
                  >
                    <div className="wq-goals-item-header">
                      <div className="wq-goals-item-info">
                        <CategoryDot
                          color={category?.color}
                        />

                        <span className="wq-goals-category-name">
                          {category?.name ?? goal.categoryId}
                        </span>

                        <Badge tone="info">
                          {goal.direction === 'atLeast'
                            ? 'At least'
                            : 'At most'}
                        </Badge>
                      </div>

                      <div className="wq-goals-item-actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEditGoal(goal)}
                        >
                          Edit
                        </Button>

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openDeleteGoal(goal)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>

                    <ProgressBar
                      value={progress.logged}
                      max={progress.target}
                      tone={getProgressTone(progress.status)}
                      label={`${category?.name ?? goal.categoryId} goal progress`}
                    />

                    <div className="wq-goals-item-footer">
                      <span className="wq-goals-logged">
                        Logged{' '}
                        <strong>
                          {formatHours(progress.logged)}
                        </strong>
                        {' '}of{' '}
                        {formatHours(progress.target)}
                      </span>

                      <Badge tone={getBadgeTone(progress.status)}>
                        {getProgressMessage(progress)}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <GoalFormModal
        open={formOpen}
        onClose={closeGoalForm}
        goal={selectedGoal}
        defaultWeekStart={weekStart}
        categories={categories}
        onSaved={loadGoals}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete goal?"
        message={deleteMessage}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={handleDeleteGoal}
        onCancel={closeDeleteGoal}
      />

      {deleteError && (
        <div className="wq-goals-delete-error">
          <Alert tone="danger">
            {deleteError}
          </Alert>
        </div>
      )}
    </div>
  );
}