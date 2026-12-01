// ProfileCard: name and email editing (GET and PUT /api/me), read-only role and Log Out.
// Used by Profile and MentorProfile. Owner: Dev 2.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Icon, Input } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { MESSAGES } from '../../../utils/validators';
import { getMe, updateMe } from '../../../api/catalog';
import './ProfileCard.css';

const ROLE_LABELS = { student: 'Student', mentor: 'Academic Mentor', admin: 'Administrator' };

const EMAIL_ERRORS = [MESSAGES.accountInvalidEmail, MESSAGES.accountEmailUsed, MESSAGES.accountDuplicateEmail];

// Show each message under the field it is about.
function errorField(error, values) {
  if (EMAIL_ERRORS.includes(error)) return 'email';
  if (error === MESSAGES.accountProfileRequired) return values.name.trim() ? 'email' : 'name';
  return 'name';
}

export default function ProfileCard({ className = '' }) {
  const { userId, signOut } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [user, setUser] = useState(null); // the profile as the server sends it (no password)
  const [values, setValues] = useState({ name: '', email: '' });
  const [error, setError] = useState(null); // { field, text }; field 'form' = a load error

  async function load() {
    const res = await getMe(userId);
    if (!res.ok) { setError({ field: 'form', text: res.error }); return; }
    setUser(res.data);
    setValues({ name: res.data.name, email: res.data.email });
    setError(null);
  }

  useEffect(() => {
    load();
  }, [userId]);

  function change(field, value) {
    setValues({ ...values, [field]: value });
    if (error?.field === field) setError(null);
  }

  async function save(event) {
    event.preventDefault();
    const res = await updateMe(userId, values);
    if (!res.ok) { setError({ field: errorField(res.error, values), text: res.error }); return; }
    // The server trims the name and lower-cases the email; show what it saved.
    setUser(res.data);
    setValues({ name: res.data.name, email: res.data.email });
    toast.show(MESSAGES.accountProfileUpdated);
  }

  function logOut() {
    signOut();
    navigate('/', { replace: true });
  }

  return (
    <Card title="Profile" className={className}>
      <form className="wq-profile-card-form" onSubmit={save} noValidate>
        <Input label="Name" required placeholder="Full name" value={values.name} autoComplete="name"
          error={error?.field === 'name' ? error.text : undefined} onChange={(e) => change('name', e.target.value)} />
        <Input label="Email" type="email" required placeholder="email@example.com" value={values.email}
          autoComplete="email" error={error?.field === 'email' ? error.text : undefined}
          onChange={(e) => change('email', e.target.value)} />
        <Input label="Role" value={ROLE_LABELS[user?.role] ?? ''} disabled readOnly
          hint="Your role cannot be changed." />
        {error?.field === 'form' && <Alert tone="danger">{error.text}</Alert>}
        <div className="wq-profile-card-buttons">
          <Button type="submit">Save Changes</Button>
          <Button variant="secondary" iconLeft={<Icon name="log-out" size={18} />} onClick={logOut}>Log Out</Button>
        </div>
      </form>
    </Card>
  );
}
