// Dev 4: shared by MentorHome, MentorRequests and MentorStudents. Loads the mentor's requests from
// GET /api/mentor/requests and runs accept, decline and end, reloading the list after each one so
// the pages always show what the server saved.
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { acceptRequest, declineRequest, endSharing, listMentorRequests } from '../../api/accounts';
import { formatHours } from '../../utils/time';

const actions = { accept: acceptRequest, decline: declineRequest, end: endSharing };

// "Study (at least 10h)" from the goal summaries the server sends with an open request.
export function goalLabel(goal) {
  return `${goal.categoryName || 'Unavailable category'} (${goal.direction === 'atLeast' ? 'at least' : 'at most'} ${formatHours(goal.targetMinutes)})`;
}
export function goalNames(request, label = goalLabel) {
  return request.goalIds.map(id => {
    const goal = (request.goals || []).find(item => item.id === id);
    return goal ? label(goal) : 'Unavailable goal';
  }).join(', ') || 'None';
}

export function useMentorRequests() {
  const { userId } = useAuth();
  const { show } = useToast();
  const [requests, setRequests] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    const res = await listMentorRequests(userId);
    if (res.ok) setRequests(res.data); else setError(res.error);
    setLoaded(true);
  }
  useEffect(() => {
    let current = true;
    listMentorRequests(userId).then(res => {
      if (!current) return;
      if (res.ok) setRequests(res.data); else setError(res.error);
      setLoaded(true);
    });
    return () => { current = false; };
  }, [userId]);

  // kind is accept, decline or end. Shows the server's error text unchanged, or the toast.
  async function run(kind, id, success) {
    if (busy) return;
    setBusy(true);
    const res = await actions[kind](userId, id);
    setBusy(false);
    if (res.ok) { setError(''); show(success); } else setError(res.error);
    await load();
  }

  const pending = requests.filter(request => request.status === 'pending');
  // Accepted requests are the shared students, in the shape of the Phase 4 sharedStudents list.
  const sharedStudents = requests.filter(request => request.status === 'accepted')
    .map(request => ({ request, student: request.student }));
  return { loaded, requests, pending, sharedStudents, error, setError, busy, run };
}
