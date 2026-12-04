// MentorAnnouncements: published announcements for mentors (API) with search and a detail panel. Owner: Dev 2.
import { useEffect, useState } from 'react';
import { Alert, Badge, Card, EmptyState, Input, PageHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { listAnnouncements } from '../../api/catalog';
import { TODAY, addDays, formatDateShort } from '../../utils/time';
import './MentorAnnouncements.css';

const AUDIENCE_LABELS = { students: 'Students', mentors: 'Mentors', all: 'All users' };

// '2026-11-05' -> '5 Nov 2026'
const dateLabel = (date) => `${formatDateShort(date)} ${date.slice(0, 4)}`;

// "New" means published in the 7 days up to TODAY.
const isNew = (item) => item.date >= addDays(TODAY, -6) && item.date <= TODAY;

export default function MentorAnnouncements() {
  const { userId } = useAuth();
  // Published announcements for mentors or all users, newest first, from the server.
  const [all, setAll] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => { document.title = 'Announcements · Waqtuk'; }, []);

  async function load() {
    const res = await listAnnouncements(userId);
    if (res.ok) { setAll(res.data); setLoadError(''); }
    else setLoadError(res.error);
  }

  useEffect(() => {
    load();
  }, [userId]);
  const query = search.trim().toLowerCase();
  const matches = all.filter((a) => `${a.title} ${a.body}`.toLowerCase().includes(query));
  // The first row is selected at the start, and again when the search hides the selected one.
  const selected = matches.find((a) => a.id === selectedId) || matches[0];

  return (
    <div className="wq-mentor-announcements">
      <PageHeader title="Announcements" subtitle="Messages from administrators for mentors." />
      {loadError && <Alert tone="danger">{loadError}</Alert>}

      <Card title="Announcements for mentors">
        {all.length === 0 ? (
          <EmptyState title="No announcements for mentors." message="Drafts and unpublished items are hidden." />
        ) : (
          <div className="wq-g wq-mentor-announcements-grid">
            <div className="wq-mentor-announcements-side">
              <Input label="Search" type="search" placeholder="Search announcements..." value={search}
                onChange={(e) => setSearch(e.target.value)} />
              {matches.length === 0 ? (
                <p className="wq-mentor-announcements-none">No announcements match your search.</p>
              ) : (
                <ul className="wq-mentor-announcements-list">
                  {matches.map((a) => (
                    <li key={a.id}>
                      <button type="button" aria-pressed={a.id === selected?.id}
                        className={`wq-mentor-announcements-item ${a.id === selected?.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedId(a.id)}>
                        <span>{a.title}</span>
                        {isNew(a) && <Badge tone="info">New</Badge>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {selected && (
              <article className="wq-mentor-announcements-detail" aria-live="polite">
                <h3>{selected.title}</h3>
                <p className="wq-mentor-announcements-meta">
                  Audience: {AUDIENCE_LABELS[selected.audience]} · {dateLabel(selected.date)}
                </p>
                <p className="wq-mentor-announcements-body">{selected.body}</p>
              </article>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
