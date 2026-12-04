import { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Card, Checkbox, ConfirmDialog, EmptyState, Input, PageHeader, Select } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { cancelRequest, listCategories, listMyRequests, listUsers, listWeekGoals, revokeAccess, sendRequest } from '../../api/accounts';
import { useToast } from '../../context/ToastContext';
import { TODAY, formatDateLong, formatHours, startOfWeek } from '../../utils/time';
import { messages as M } from '../../utils/validators/account';
import './Sharing.css';

const scopeNames = { summary: 'Summary', reports: 'Reports' };
const statusNames = { pending: 'Pending', accepted: 'Accepted', declined: 'Declined', cancelled: 'Cancelled', revoked: 'Revoked', ended: 'Ended' };
const dateLabel = date => formatDateLong(date).replace(/ \d{4}$/, '');
const rangeLabel = (from, to) => from.slice(0, 4) === to.slice(0, 4)
  ? `${dateLabel(from)} – ${dateLabel(to)}` : `${formatDateLong(from)} – ${formatDateLong(to)}`;

export default function Sharing() {
  const { userId } = useAuth();
  const { show } = useToast();
  const [form, setForm] = useState({ mentorId: '', from: '', to: '', scope: ['summary', 'reports'], goalIds: [] });
  const [notice, setNotice] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  // Server data: the student's requests, public user names, category names, and goals by week.
  const [loaded, setLoaded] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [goalsByWeek, setGoalsByWeek] = useState({});
  const goalsTouched = useRef(false);
  const noticeRef = useRef(null);
  useEffect(() => { if (notice?.tone === 'danger') noticeRef.current?.focus(); }, [notice]);
  const showError = res => setNotice({ tone: 'danger', message: res.error });

  async function loadRequests() {
    const res = await listMyRequests(userId);
    if (res.ok) setMyRequests(res.data); else showError(res);
  }
  useEffect(() => {
    let current = true;
    Promise.all([listMyRequests(userId), listUsers(userId), listCategories(userId)]).then(([requests, people, cats]) => {
      if (!current) return;
      const failed = [requests, people, cats].find(res => !res.ok);
      if (failed) showError(failed);
      if (requests.ok) setMyRequests(requests.data);
      if (people.ok) setUsers(people.data);
      if (cats.ok) setCategories(cats.data);
      setLoaded(true);
    });
    return () => { current = false; };
  }, [userId]);

  const week = startOfWeek(form.from || TODAY);
  // Goals are loaded one week at a time: the form's week and the week of each request's start.
  const weeks = [...new Set([week, ...myRequests.map(request => startOfWeek(request.from))])];
  const missingWeeks = weeks.filter(item => !(item in goalsByWeek)).join(',');
  useEffect(() => {
    if (!missingWeeks) return undefined;
    let current = true;
    const list = missingWeeks.split(',');
    Promise.all(list.map(item => listWeekGoals(userId, item))).then(results => {
      if (!current) return;
      const failed = results.find(res => !res.ok);
      if (failed) showError(failed);
      setGoalsByWeek(saved => ({ ...saved, ...Object.fromEntries(list.map((item, i) => [item, results[i].ok ? results[i].data : []])) }));
    });
    return () => { current = false; };
  }, [missingWeeks, userId]);
  // As in Phase 4, the form starts with this week's Study goal chosen, until the student changes the goals.
  const thisWeekGoals = goalsByWeek[startOfWeek(TODAY)];
  useEffect(() => {
    if (!thisWeekGoals || goalsTouched.current) return;
    goalsTouched.current = true;
    setForm(current => current.from ? current : { ...current,
      goalIds: thisWeekGoals.filter(g => g.categoryId === 'cat-study').slice(0, 1).map(g => g.id) });
  }, [thisWeekGoals]);

  const myGoals = Object.values(goalsByWeek).flat();
  const getCategory = id => categories.find(category => category.id === id);
  const weekGoals = goalsByWeek[week] || [];
  const selectedGoals = weekGoals.filter(goal => form.goalIds.includes(goal.id));
  // The kit's user lookup has no status, so a suspended mentor can be listed; the server then
  // rejects the request with "Choose an active academic mentor."
  const mentors = users.filter(user => user.role === 'mentor');
  const mentorName = id => users.find(user => user.id === id)?.name || 'Unavailable mentor';
  const goalLabel = goal => `${getCategory(goal.categoryId)?.name || 'Unavailable category'} (${goal.direction === 'atLeast' ? 'at least' : 'at most'} ${formatHours(goal.targetMinutes)})`;
  const information = scope => scope.map(key => scopeNames[key]).join(', ') || 'None';
  const goalNames = ids => ids.map(id => { const goal = myGoals.find(g => g.id === id); return goal ? goalLabel(goal) : 'Unavailable goal'; }).join(', ') || 'None';
  const pendingFirst = [...myRequests].sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'));

  function change(field, value) {
    if (field === 'from') goalsTouched.current = true;
    setForm(current => ({ ...current, [field]: value,
      ...(field === 'from' && startOfWeek(value || TODAY) !== startOfWeek(current.from || TODAY) ? { goalIds: [] } : {}) }));
    setNotice(null);
  }
  function toggle(field, value, checked) {
    if (field === 'goalIds') goalsTouched.current = true;
    setForm(current => ({ ...current, [field]: checked ? [...new Set([...current[field], value])] : current[field].filter(item => item !== value) }));
    setNotice(null);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await sendRequest(userId, { ...form, goalIds: selectedGoals.map(goal => goal.id) });
    setBusy(false);
    if (!res.ok) { showError(res); return; }
    setNotice({ tone: 'success', message: M.sharingSent });
    show(M.sharingSent);
    await loadRequests();
  }
  function review() {
    setNotice({ tone: 'info', message: `Mentor: ${form.mentorId ? mentorName(form.mentorId) : 'Not selected'}. Approved range: ${form.from && form.to ? rangeLabel(form.from, form.to) : 'Not selected'}. Information: ${information(form.scope)}. Goals: ${goalNames(selectedGoals.map(g => g.id))}.` });
  }
  async function confirm() {
    const { id, kind } = dialog;
    setDialog(null);
    const res = kind === 'cancel' ? await cancelRequest(userId, id) : await revokeAccess(userId, id);
    setNotice(res.ok ? null : { tone: 'danger', message: res.error });
    // Reload in both cases: a second click shows the request's real status from the server.
    await loadRequests();
  }
  const target = myRequests.find(request => request.id === dialog?.id);
  const cancelling = dialog?.kind === 'cancel';

  return <div className="wq-sharing-page">
    <PageHeader className="wq-sharing-header" title="Sharing" subtitle="Choose what a mentor can see. You can stop sharing at any time." />
    <div className="wq-sharing-grid wq-g">
      <Card className="wq-sharing-card" title="New sharing request">
        <form className="wq-sharing-form" aria-label="New sharing request" onSubmit={submit} noValidate>
          {notice && <div ref={noticeRef} tabIndex={-1}><Alert className={`wq-sharing-alert wq-sharing-alert--${notice.tone}`} tone={notice.tone}>{notice.message}</Alert></div>}
          <Select id="sharing-mentor" label="Mentor *" name="mentorId" placeholder="Select mentor" value={form.mentorId}
            options={mentors.map(user => ({ value: user.id, label: user.name }))} onChange={event => change('mentorId', event.target.value)} />
          <div className="wq-sharing-dates wq-g">
            <Input id="sharing-from" name="from" label="Start date" type="date" required value={form.from} onChange={event => change('from', event.target.value)} />
            <Input id="sharing-to" name="to" label="End date" type="date" required value={form.to} onChange={event => change('to', event.target.value)} />
          </div>
          <fieldset className="wq-sharing-fields"><legend>Information to share</legend><div className="wq-sharing-scopes">
            {Object.entries(scopeNames).map(([value, label]) => <Checkbox key={value} name={value} label={label} checked={form.scope.includes(value)} onChange={event => toggle('scope', value, event.target.checked)} />)}
          </div></fieldset>
          <fieldset className="wq-sharing-fields"><legend>Goals to share</legend><div className="wq-sharing-goals">
            {!(week in goalsByWeek) ? <p className="wq-sharing-muted">Loading goals...</p>
              : weekGoals.length ? weekGoals.map(goal => <Checkbox key={goal.id} name={goal.id} label={goalLabel(goal)} checked={form.goalIds.includes(goal.id)} onChange={event => toggle('goalIds', goal.id, event.target.checked)} />)
              : <p className="wq-sharing-muted">No goals for this week.</p>}
          </div></fieldset>
          <Alert className="wq-sharing-alert" tone="info">Private notes always stay hidden from mentors.</Alert>
          <div className="wq-sharing-buttons"><Button variant="secondary" onClick={review}>Review Scope</Button><Button type="submit" disabled={busy}>Send Request</Button></div>
        </form>
      </Card>
      <Card className="wq-sharing-card" title="Existing access">
        <div className="wq-sharing-requests">
          {!loaded ? <p className="wq-sharing-muted">Loading requests...</p> : pendingFirst.length ? pendingFirst.map(request => <article key={request.id} className="wq-sharing-request" data-request-id={request.id}>
            <div className="wq-sharing-request-heading"><h3>{mentorName(request.mentorId)}</h3>
              <Badge tone={request.status === 'pending' ? 'warning' : request.status === 'accepted' ? 'success' : 'neutral'}>{statusNames[request.status]}</Badge></div>
            <p>Approved range: {rangeLabel(request.from, request.to)}</p>
            <p>Information: {information(request.scope)}</p><p>Goals: {startOfWeek(request.from) in goalsByWeek ? goalNames(request.goalIds) : 'Loading...'}</p>
            {request.status === 'pending' && <Button variant="secondary" size="sm" onClick={() => setDialog({ id: request.id, kind: 'cancel' })}>Cancel Pending Request</Button>}
            {request.status === 'accepted' && <Button variant="secondary" size="sm" onClick={() => setDialog({ id: request.id, kind: 'revoke' })}>Revoke Access</Button>}
          </article>) : <EmptyState message="No sharing requests yet." />}
          <Alert className="wq-sharing-alert" tone="info">Changing the scope replaces all current access with a new pending request.</Alert>
        </div>
      </Card>
    </div>
    <ConfirmDialog open={Boolean(dialog)} tone="danger" title={cancelling ? 'Cancel pending request?' : 'Revoke access?'}
      message={cancelling ? `The request to ${mentorName(target?.mentorId)} will be withdrawn.` : `${mentorName(target?.mentorId)} will immediately lose access to your shared data.`}
      confirmLabel={cancelling ? 'Cancel Request' : 'Revoke Access'} cancelLabel={cancelling ? 'Keep Request' : 'Keep Access'} onCancel={() => setDialog(null)} onConfirm={confirm} />
  </div>;
}
