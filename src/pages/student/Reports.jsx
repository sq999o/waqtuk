// Reports: totals, time distribution and weekly goals for any date range, with a print export. Owner: Dev 1.
import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, CategoryDot, EmptyState, Input, PageHeader, Table } from '../../components/ui';
import { DonutChart } from '../../components/charts';
import { useAuth } from '../../context/AuthContext';
import { getReport, listCategoryLookups } from '../../api/activity';
import { TODAY, getPeriodRange, formatDateLong, formatDuration, formatHours } from '../../utils/time.js';
import { goalMessage } from '../../utils/goals.js';
import './Reports.css';

export default function Reports() {
  const { userId } = useAuth();

  // The report starts with the current week
  const initialRange = getPeriodRange('week');

  // startDate / endDate: what is typed in the inputs. applied: the range the report really uses
  const [startDate, setStartDate] = useState(initialRange.from);
  const [endDate, setEndDate] = useState(initialRange.to);
  const [applied, setApplied] = useState(initialRange);
  const [error, setError] = useState('');

  // report: the answer of GET /api/reports (null until it arrives). categories: every category he can see
  const [report, setReport] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    document.title = 'Reports · Waqtuk';
  }, []);

  // Load the report of the applied range. `current` stops an old answer from replacing a newer one.
  useEffect(() => {
    let current = true;

    async function load() {
      const reportRes = await getReport(userId, applied.from, applied.to);
      const categoriesRes = await listCategoryLookups(userId);

      if (!current) return;

      if (!reportRes.ok || !categoriesRes.ok) {
        setReport(null);
        setLoadError((!reportRes.ok ? reportRes : categoriesRes).error);
        return;
      }

      setReport(reportRes.data);
      setCategories(categoriesRes.data);
      setLoadError('');
    }

    load();

    return () => {
      current = false;
    };
  }, [userId, applied.from, applied.to]);

  function handleApply(event) {
    event.preventDefault();

    // 'YYYY-MM-DD' written correctly and a real calendar date
    const validDate = date => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

      const d = new Date(date);

      return !Number.isNaN(d.getTime()) &&
        d.toISOString().slice(0, 10) === date;
    };

    if (!validDate(startDate) || !validDate(endDate)) {
      setError('Enter both dates as YYYY-MM-DD.');
      return;
    }

    if (endDate < startDate) {
      setError('End date must be on or after the start date.');
      return;
    }

    // The end of the default week (8 Nov) is after TODAY, but it must stay allowed
    if (startDate > TODAY || endDate > TODAY && endDate !== initialRange.to) {
      setError('Dates cannot be in the future.');
      return;
    }

    setApplied({ from: startDate, to: endDate });
    setError('');
  }

  const total = report ? report.totalMinutes : 0;

  const categoryOf = id => categories.find(c => c.id === id);

  // The server lists only the categories with time, in category order, and the shares add up to exactly 100
  const rows = (report ? report.byCategory : []).map(item => ({
    id: item.categoryId,
    name: categoryOf(item.categoryId)?.name || 'Unknown',
    color: categoryOf(item.categoryId)?.color || 'var(--faint)',
    minutes: item.minutes,
    share: item.percent
  }));

  const segments = rows.map(row => ({
    id: row.id,
    label: row.name,
    minutes: row.minutes,
    color: row.color
  }));

  // Goals whose week starts inside the range. The server counted the time of the goal's own week.
  const goalRows = (report ? report.goals : []).map(goal => {
    const actual = goal.progress.logged;
    const message = goalMessage(goal, actual);

    let tone = 'neutral';

    if (goal.progress.status === 'reached') {
      tone = 'success';
    } else if (message.startsWith('Exceeded')) {
      tone = 'danger';
    }

    return {
      id: goal.id,
      category: categoryOf(goal.categoryId)?.name || 'Unknown',
      direction: goal.direction === 'atLeast' ? 'at least' : 'at most',
      period: `Week of ${formatDateLong(goal.weekStart).replace(/ \d{4}$/, '')}`,
      target: formatHours(goal.targetMinutes),
      actual: formatHours(actual),
      message,
      tone
    };
  });

  // No PDF library: the browser print dialog is the export
  function handleExport() {
    window.print();
  }

  const categoryColumns = [
    {
      key: 'category',
      header: 'Category',
      render: row => row.id === 'total' ? (
        <strong>Total</strong>
      ) : (
        <span className="wq-reports-category">
          <CategoryDot color={row.color} />
          {row.name}
        </span>
      )
    },
    {
      key: 'time',
      header: 'Time',
      render: row => formatDuration(row.minutes)
    },
    {
      key: 'share',
      header: 'Share',
      render: row => `${row.share}%`
    }
  ];

  // The Total row is one more row at the end of the table
  const tableRows = [
    ...rows,
    {
      id: 'total',
      name: 'Total',
      minutes: total,
      share: 100
    }
  ];

  const goalColumns = [
    {
      key: 'goal',
      header: 'Goal',
      render: row => `${row.category} (${row.direction})`
    },
    {
      key: 'period',
      header: 'Goal period',
      render: row => row.period
    },
    {
      key: 'target',
      header: 'Target',
      render: row => row.target
    },
    {
      key: 'actual',
      header: 'Actual',
      render: row => row.actual
    },
    {
      key: 'result',
      header: 'Result',
      render: row => (
        <Badge tone={row.tone}>{row.message}</Badge>
      )
    }
  ];

  return (
    <div className="wq-reports">
      <PageHeader
        title="Reports"
        subtitle="Review totals and goals for any period, then export a PDF."
        actions={
          <div className="wq-reports-export">
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={total === 0}
            >
              Export PDF
            </Button>

            {total === 0 && (
              <span>Export is available once activities exist.</span>
            )}
          </div>
        }
      />

      <Card>
        <form
          className="wq-g wq-reports-filters"
          onSubmit={handleApply}
          noValidate
        >
          <Input
            label="Start date"
            placeholder="YYYY-MM-DD"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />

          <Input
            label="End date"
            placeholder="YYYY-MM-DD"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            error={error}
          />

          <Button type="submit">Apply</Button>
        </form>
      </Card>

      {loadError && <Alert tone="danger">{loadError}</Alert>}

      {!report && !loadError && <p>Loading…</p>}

      {report && total === 0 && (
        <EmptyState message="No activities found for the selected range." />
      )}

      {report && total > 0 && (
        <>
          <div className="wq-g wq-reports-layout">
            <Card title="Category totals">
              <Table
                columns={categoryColumns}
                rows={tableRows}
              />
            </Card>

            <Card title="Time distribution">
              <DonutChart
                segments={segments}
                centerValue={formatDuration(total)}
                centerLabel="logged"
              />
            </Card>
          </div>

          <Card title="Weekly goals in selected range">
            {goalRows.length === 0 ? (
              <p>No goals in this range.</p>
            ) : (
              <Table
                columns={goalColumns}
                rows={goalRows}
              />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
