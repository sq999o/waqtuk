import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Icon,
  PageHeader,
  SegmentedControl,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import {
  listFeedback,
  listCategories,
  listUsers,
} from '../../api/goals';
import {
  formatDateShort,
  formatDateLong,
  formatHours,
} from '../../utils/time';
import ReportDialog from './feedback/ReportDialog';
import './Feedback.css';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'comment', label: 'Comments' },
  { value: 'suggestion', label: 'Suggestions' },
  { value: 'flag', label: 'Flags' },
];

const TYPE_CONFIG = {
  comment: { label: 'Comment', tone: 'info' },
  suggestion: { label: 'Suggestion', tone: 'warning' },
  flag: { label: 'Flag', tone: 'danger' },
};

export default function Feedback() {
  const { userId } = useAuth();

  const [myFeedback, setMyFeedback] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    document.title = 'Mentor feedback · Waqtuk';
  }, []);

  async function loadFeedback() {
    setError('');

    const feedbackRes = await listFeedback(userId);

    if (!feedbackRes.ok) {
      setMyFeedback([]);
      setError(feedbackRes.error);
      return;
    }

    setMyFeedback(feedbackRes.data);

    const categoriesRes = await listCategories(userId);

    if (!categoriesRes.ok) {
      setCategories([]);
      setError(categoriesRes.error);
      return;
    }

    setCategories(categoriesRes.data);

    const usersRes = await listUsers(userId);

    if (!usersRes.ok) {
      setUsers([]);
      setError(usersRes.error);
      return;
    }

    setUsers(usersRes.data);
  }

  useEffect(() => {
    loadFeedback();
  }, [userId]);

  function getCategory(categoryId) {
    return categories.find(
      (category) => category.id === categoryId
    );
  }

  function getUser(id) {
    return users.find((user) => user.id === id);
  }

  // The server returns visible feedback, newest first.
  const filteredFeedback = myFeedback.filter(
    (item) =>
      filter === 'all' || item.type === filter
  );

  const selectedItem =
    filteredFeedback.find(
      (item) => item.id === selectedId
    ) ?? filteredFeedback[0] ?? null;

  const selectedGoal = selectedItem?.goal;

  const category = selectedGoal
    ? getCategory(selectedGoal.categoryId)
    : null;

  const mentor = selectedItem
    ? getUser(selectedItem.mentorId)
    : null;

  const selectedType = selectedItem
    ? TYPE_CONFIG[selectedItem.type] ?? TYPE_CONFIG.comment
    : null;

  function handleFilterChange(value) {
    setFilter(value);
    setSelectedId(null);
    setReportOpen(false);
  }

  function handleSelect(item) {
    setSelectedId(item.id);
    setReportOpen(false);
  }

  function handleReportClick() {
    if (!selectedItem || selectedItem.reported) return;
    setReportOpen(true);
  }

  function formatGoalWeek(date) {
    return formatDateLong(date).replace(/\s+\d{4}$/, '');
  }

  return (
    <div className="wq-feedback">
      <PageHeader
        title="Mentor feedback"
        subtitle="Comments, suggestions and flags from mentors you share with."
      />

      {error && (
        <Alert tone="danger">
          {error}
        </Alert>
      )}

      <div className="wq-feedback-grid wq-g">
        <Card
          title="Feedback"
          className="wq-feedback-list-card"
        >
          <div className="wq-feedback-filters">
            <SegmentedControl
              options={FILTER_OPTIONS}
              value={filter}
              onChange={(value) => {
                handleFilterChange(value);
              }}
            />
          </div>

          {filteredFeedback.length === 0 ? (
            <Alert tone="info">
              No feedback yet. Mentor feedback will appear here.
            </Alert>
          ) : (
            <div className="wq-feedback-list">
              {filteredFeedback.map((item) => {
                const type =
                  TYPE_CONFIG[item.type] ?? TYPE_CONFIG.comment;

                const itemMentor = getUser(item.mentorId);
                const isSelected = selectedItem?.id === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={[
                      'wq-feedback-row',
                      isSelected
                        ? 'wq-feedback-row--selected'
                        : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => handleSelect(item)}
                    aria-pressed={isSelected}
                  >
                    <span className="wq-feedback-row-top">
                      <Badge tone={type.tone}>
                        {type.label}
                      </Badge>

                      <span className="wq-feedback-mentor">
                        {itemMentor?.name ?? 'Mentor'}
                      </span>

                      <span className="wq-feedback-date">
                        {formatDateShort(item.date)}
                      </span>
                    </span>

                    <span className="wq-feedback-row-text">
                      {item.text}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card
          title="Feedback detail"
          className="wq-feedback-detail-card"
        >
          {selectedItem ? (
            <div className="wq-feedback-detail">
              <div className="wq-feedback-detail-meta">
                <Badge tone={selectedType.tone}>
                  {selectedType.label}
                </Badge>

                <span className="wq-feedback-detail-author">
                  From {mentor?.name ?? 'Mentor'} ·{' '}
                  {formatDateShort(selectedItem.date)}{' '}
                  {selectedItem.date.slice(0, 4)}
                </span>
              </div>

              <div className="wq-feedback-detail-text">
                {selectedItem.detail ?? selectedItem.text}
              </div>

              {selectedGoal && (
                <p className="wq-feedback-related-goal">
                  Related goal:{' '}
                  {category?.name ?? selectedGoal.categoryId}
                  {' ('}
                  {selectedGoal.direction === 'atLeast'
                    ? 'at least'
                    : 'at most'}
                  {' '}
                  {formatHours(selectedGoal.targetMinutes)}
                  {'), week of '}
                  {formatGoalWeek(selectedGoal.weekStart)}
                </p>
              )}

              <p className="wq-feedback-advice-note">
                Advice never changes your records automatically.
                Update your goals yourself if you agree.
              </p>

              {selectedItem.reported && (
                <Alert tone="info">
                  Your report has been submitted.
                </Alert>
              )}

              <div className="wq-feedback-detail-actions">
                <Button
                  variant="secondary"
                  iconLeft={<Icon name="flag" />}
                  disabled={selectedItem.reported === true}
                  onClick={handleReportClick}
                >
                  Report Content
                </Button>

                <Button
                  variant="primary"
                  to="/goals"
                >
                  Open Goals
                </Button>
              </div>
            </div>
          ) : (
            <Alert tone="info">
              No feedback yet. Mentor feedback will appear here.
            </Alert>
          )}
        </Card>
      </div>

      <ReportDialog
        open={reportOpen && Boolean(selectedItem)}
        onClose={() => setReportOpen(false)}
        item={selectedItem}
        onReported={loadFeedback}
      />
    </div>
  );
}