// Dev 4: the session holds only the signed-in identity ({ userId, role }); the server owns users.
import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { checkSession } from '../api/accounts';
import { SESSION_KEY, EMPTY_SESSION, parseSession, sessionForUser, sameSession } from './authSession';
export { homeForRole } from './authSession';

const AuthContext = createContext(null);
function readSession() {
  try { return parseSession(localStorage.getItem(SESSION_KEY)); }
  catch { return EMPTY_SESSION; }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  // The user id the server has confirmed in this visit (null until the first check answers).
  const [checkedId, setCheckedId] = useState(null);
  useEffect(() => {
    try {
      if (session.userId && session.role) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch { /* Blocked/full storage: keep the current in-memory session. */ }
  }, [session]);

  // Call with the user returned by POST /api/auth/login or /register. The server has just
  // confirmed this user, so no extra check is needed.
  function signIn(user) {
    const next = sessionForUser(user?.id, { status: 'active', ...user });
    setSession(next);
    setCheckedId(next.userId);
  }
  function signOut() { setSession(EMPTY_SESSION); setCheckedId(null); }
  const value = { session, setSession, checkedId, setCheckedId, signIn, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Checks the saved session with the server when the app opens and again on every page change,
// so a suspended or deleted account is signed out (the server answers 403 or 401).
// Pages wait for the first answer, as in Phase 4. If the server cannot be reached, the saved
// session is kept and each page shows "Cannot reach the server." from its own requests.
export function AuthSessionBoundary({ children }) {
  const { session, setSession, checkedId, setCheckedId } = useContext(AuthContext);
  const { pathname } = useLocation();
  const userId = session.userId;
  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    checkSession(userId).then(res => {
      if (!current) return;
      if (res.ok) {
        const next = sessionForUser(userId, { ...res.data, status: 'active' });
        setSession(saved => (sameSession(saved, next) ? saved : next));
        setCheckedId(next.userId);
      } else if (res.status === 401 || res.status === 403) {
        setSession(EMPTY_SESSION);
        setCheckedId(null);
      } else {
        setCheckedId(userId);
      }
    });
    return () => { current = false; };
  }, [userId, pathname, setSession, setCheckedId]);
  const ready = !userId || checkedId === userId;
  return ready ? children : null;
}

export function useAuth() {
  const { session, signIn, signOut } = useContext(AuthContext);
  return { ...session, isAuthenticated: Boolean(session.userId && session.role), signIn, signOut };
}
