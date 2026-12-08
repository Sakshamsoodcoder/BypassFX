import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/** Redirects to /login when there is no session (CE-2 profile.html guard). */
export default function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}
