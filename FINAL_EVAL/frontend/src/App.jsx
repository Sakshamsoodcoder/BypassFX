import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollManager from './components/common/ScrollManager';

// One chunk per page, like CE-2's separate HTML files (keeps Chart.js off the home page)
const HomePage = lazy(() => import('./pages/HomePage'));
const RatesPage = lazy(() => import('./pages/RatesPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

export default function App() {
  return (
    <AuthProvider>
      <ScrollManager />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rates" element={<RatesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          {/* Old CE-2 URLs (login.html, rates.html, …) and unknown paths */}
          <Route path="*" element={<LegacyRedirect />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

const LEGACY_PAGES = { 'index.html': '/', 'rates.html': '/rates', 'login.html': '/login', 'signup.html': '/signup', 'forgot-password.html': '/forgot-password', 'profile.html': '/profile' };

function LegacyRedirect() {
  const { pathname, hash } = useLocation();
  const target = LEGACY_PAGES[pathname.replace(/^\//, '')] || '/';
  return <Navigate to={`${target}${hash}`} replace />;
}
