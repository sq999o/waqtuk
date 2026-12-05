import AppRoutes from './routes';
import { AuthSessionBoundary } from './context/AuthContext';

// The session is checked with the server (Phase 5), not against the browser's demo data.
export default function App() {
  return <AuthSessionBoundary><AppRoutes /></AuthSessionBoundary>;
}
