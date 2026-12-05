// Dashboard: totals, charts and goal progress for a day, week or month. Owner: Dev 1.
// The numbers come from GET /api/dashboard; the page only draws them.
import { useEffect, useState } from 'react';
import { Alert, Button, Card, EmptyState, Icon, PageHeader, ProgressBar, SegmentedControl, StatCard } from '../../components/ui';
import { BarChart, DonutChart } from '../../components/charts';
import { useAuth } from '../../context/AuthContext';
import { getDashboard, listCategoryLookups, listUserLookups } from '../../api/activity';
import { getPeriodRange, formatDuration } from '../../utils/time.js';
import ActivityFormModal from './activities/ActivityFormModal';
import './Dashboard.css';

export default function Dashboard() {
  const { userId } = useAuth();

  // period: 'day' | 'week' | 'month'. offset: 0 is the current period, -1 the one before it
  const [period, setPeriod] = useState('week');
  const [offset, setOffset] = useState(0);
  const [formOpen, setFormOpen] = useState(false);

  // data: the answer of GET /api/dashboard (null until it arrives). categories: every category he can see
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [userName, setUserName] = useState('');
  const [loadError, setLoadError] = useState('');
  // Changing this number loads the dashboard again (after an activity is saved)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    document.title = 'Dashboard · Waqtuk';
  }, []);

  // The name for the greeting
  useEffect(() => {
    listUserLookups(userId).then(res => {
      if (!res.ok) return;

      const me = res.data.find(user => user.id === userId);

      setUserName(me?.name || '');
    });
  }, [userId]);

  // Load the dashboard of the shown period. `current` stops an old answer from replacing a newer one.
  useEffect(() => {
    let current = true;

    async function load() {
      const dashboardRes = await getDashboard(userId, period, offset);
      const categoriesRes = await listCategoryLookups(userId);

      if (!current) return;

      if (!dashboardRes.ok || !categoriesRes.ok) {
        setData(null);
        setLoadError((!dashboardRes.ok ? dashboardRes : categoriesRes).error);
        return;
      }

      setData(dashboardRes.data);
      setCategories(categoriesRes.data);
      setLoadError('');
    }

    load();

    return () => {
      current = false;
    };
  }, [userId, period, offset, reloadKey]);

  // Only the label of the shown period is built here; every number comes from the server
  const range = getPeriodRange(period, offset);

  const total = data ? data.totalMinutes : 0;
  const previousTotal = data ? data.previousTotal : 0;
  const change = data ? data.comparison : { diffMinutes: 0, percent: 0 };

  // Greeting by the real hour of the day
  const hour = new Date().getHours();

  let greeting = 'Good evening';

  if (hour < 12) {
    greeting = 'Good morning';
  } else if (hour < 18) {
    greeting = 'Good afternoon';
  }

  const firstName = userName.split(' ')[0] || 'Student';

  // Goals of the week that contains the last day of the shown period: { onTrack, total }
  const summary = data ? data.goalSummary : { onTrack: 0, total: 0 };

  const categoryOf = id => categories.find(c => c.id === id);

  // The server lists only the categories that have time in this period, with their shares
  const donutSegments = (data ? data.byCategory : []).map(item => ({
    id: item.categoryId,
    label: categoryOf(item.categoryId)?.name || 'Unknown',
    minutes: item.minutes,
    color: categoryOf(item.categoryId)?.color || 'var(--faint)'
  }));

  const barData = donutSegments.map(c => ({
    key: c.id,
    label: c.label,
    minutes: c.minutes
  }));

  // The largest category, with the same share the donut legend shows
  const topItem = data
    ? data.byCategory.find(item => item.categoryId === data.topCategoryId)
    : null;

  const topCategory = topItem ? categoryOf(topItem.categoryId) : null;
  const topMinutes = topItem ? topItem.minutes : 0;
  const topPercent = topItem ? topItem.percent : 0;

  const previousName =
    period === 'day' ? 'the previous day' :
    period === 'week' ? 'the previous week' :
    'the previous month';

  const difference = formatDuration(Math.abs(change.diffMinutes));
  const changeText = `${change.diffMinutes >= 0 ? '+' : '−'}${difference} vs ${previousName}`;

  return (
    <div className="wq-dashboard">
      <PageHeader
        title={`${greeting}, ${firstName}`}
        subtitle="Here is where your time went."
        actions={
          <Button
            iconLeft={<Icon name="plus" size={18} />}
            onClick={() => setFormOpen(true)}
          >
            Add Activity
          </Button>
        }
      />

      <div className="wq-dashboard-period">
        <SegmentedControl
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' }
          ]}
          value={period}
          onChange={value => {
            setPeriod(value);
            setOffset(0);
          }}
        />

        <Button
          variant="ghost"
          aria-label="Previous period"
          onClick={() => setOffset(offset - 1)}
        >
          <Icon name="chevron-left" />
        </Button>

        <span>{range.label}</span>

        <Button
          variant="ghost"
          aria-label="Next period"
          disabled={offset === 0}
          onClick={() => setOffset(offset + 1)}
        >
          <Icon name="chevron-right" />
        </Button>
      </div>

      {loadError && <Alert tone="danger">{loadError}</Alert>}

      {!data && !loadError && <p>Loading…</p>}

      {data && total === 0 && (
        <EmptyState
          title="No activities recorded"
          message="Nothing is logged for this period yet, so there is no comparison to show."
          action={
            <Button onClick={() => setFormOpen(true)}>
              Add Activity
            </Button>
          }
        />
      )}

      {data && total > 0 && (
        <>
          <div className="wq-g wq-dashboard-stats">
            <StatCard
              label="Total recorded time"
              value={formatDuration(total)}
              hint={changeText}
            />

            <StatCard
              label="Largest category"
              value={topCategory?.name || 'None'}
              hint={`${formatDuration(topMinutes)} · ${topPercent}%`}
            />

            <Card title="Goal progress">
              <p>{summary.onTrack} of {summary.total} on track</p>

              <ProgressBar
                value={summary.onTrack}
                max={summary.total}
                label="Goals on track"
              />

              <Button variant="ghost" to="/goals">
                View goals
              </Button>
            </Card>
          </div>

          <div className="wq-g wq-dashboard-charts">
            <Card title="Time distribution">
              <DonutChart
                segments={donutSegments}
                centerValue={formatDuration(total)}
                centerLabel="logged"
              />
            </Card>

            <Card title="Category totals">
              <BarChart
                data={barData}
                ariaLabel="Category totals"
              />
            </Card>
          </div>

          <Card title={`Compared with ${previousName}`}>
            <div className="wq-dashboard-comparison">
              <p>{changeText}</p>

              <div>
                <p>This period: {formatDuration(total)}</p>
                <p>Previous period: {formatDuration(previousTotal)}</p>
              </div>
            </div>
          </Card>
        </>
      )}

      <ActivityFormModal
        open={formOpen}
        categories={categories.filter(c => c.active)}
        onSaved={() => setReloadKey(key => key + 1)}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
