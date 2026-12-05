import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, PageHeader, StatCard, Table } from '../../components/ui';
import { formatDateShort } from '../../utils/time';
import { goalNames, useMentorRequests } from './useMentorRequests';
import './MentorRequests.css';

const scopeLabel = scope => scope.map(value => value === 'summary' ? 'Summary' : 'Reports').join(', ') || 'Goals only';
export default function MentorRequests() {
  const { loaded, requests: mentorRequests, pending, error, busy, run } = useMentorRequests();
  const [declineId, setDeclineId] = useState(null);
  useEffect(() => { document.title = 'Sharing requests · Waqtuk'; }, []);
  const accepted = mentorRequests.filter(request => request.status === 'accepted');
  const declined = mentorRequests.filter(request => request.status === 'declined');
  const decisions = mentorRequests.filter(request => ['accepted', 'declined'].includes(request.status) && request.decidedOn).sort((a, b) => b.decidedOn.localeCompare(a.decidedOn));
  const name = request => request.student?.mentorName || 'Unavailable student';
  function confirmDecline() { const id = declineId; setDeclineId(null); run('decline', id, 'Request declined.'); }
  const columns = [
    { key: 'student', header: 'Student', render: row => name(row) },
    { key: 'decision', header: 'Decision', render: row => <Badge tone={row.status === 'accepted' ? 'success' : 'danger'}>{row.status === 'accepted' ? 'Accepted' : 'Declined'}</Badge> },
    { key: 'date', header: 'Date', render: row => formatDateShort(row.decidedOn) },
    { key: 'scope', header: 'Scope', render: row => scopeLabel(row.scope) },
  ];
  return <div className="wq-mentor-requests wq-mentor-page">
    <PageHeader className="wq-mentor-header" title="Sharing requests" subtitle="Accept or decline requests from students who want to share with you." />
    {error && <Alert className="wq-mentor-alert" tone="danger">{error}</Alert>}
    <div className="wq-mentor-stats wq-g"><StatCard label="Pending" value={pending.length} hint="Waiting for your decision" /><StatCard label="Accepted this term" value={accepted.length} hint="Now in Shared students" /><StatCard label="Declined" value={declined.length} hint="No access was granted" /></div>
    <div className="wq-mentor-requests-grid wq-g">
      <Card className="wq-mentor-card" title="Pending requests">
        {!loaded ? <p className="wq-mentor-note">Loading requests...</p> : pending.length ? <div className="wq-mentor-stack">{pending.map(request => <article className="wq-mentor-panel" key={request.id} data-request-id={request.id}>
          <div className="wq-mentor-heading"><h3>{name(request)}</h3><Badge tone="warning">Pending</Badge></div><p>Proposed range: {formatDateShort(request.from)} – {formatDateShort(request.to)}</p><p>Data: {scopeLabel(request.scope)}</p><p>Goals: {goalNames(request)}</p>
          <div className="wq-mentor-actions"><Button disabled={busy} onClick={() => run('accept', request.id, `Request accepted. ${name(request)} is now in Shared students.`)}>Accept</Button><Button variant="secondary" disabled={busy} onClick={() => setDeclineId(request.id)}>Decline</Button></div>
        </article>)}<p className="wq-mentor-note">You will see only the dates, data and goals the student approves. Activity details are not shown until you accept.</p></div>
          : <EmptyState message="No pending sharing requests. New requests appear here." />}
      </Card>
      <Card className="wq-mentor-card" title="Recent decisions"><Table columns={columns} rows={decisions} rowKey="id" emptyText="No recent decisions." /></Card>
    </div>
    <ConfirmDialog open={Boolean(declineId)} tone="danger" title="Decline this request?" message="The student is told the request was declined." confirmLabel="Decline Request" cancelLabel="Cancel" onCancel={() => setDeclineId(null)} onConfirm={confirmDecline} />
  </div>;
}
