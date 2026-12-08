import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authCss from '../styles/style.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import AuthLayout from '../components/auth/AuthLayout';
import AuthTabs from '../components/auth/AuthTabs';
import FormBanner from '../components/auth/FormBanner';
import Field from '../components/auth/Field';
import GoogleButton from '../components/auth/GoogleButton';
import { auth } from '../services/api';
import { EMAIL_RE } from '../utils/validation';

export default function LoginPage() {
  usePageStyles([authCss], { title: 'Log in · Bypass-FX' });
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);

    const cleanEmail = email.trim().toLowerCase();
    const next = {};
    if (!EMAIL_RE.test(cleanEmail)) next.email = 'Please enter a valid email address.';
    if (!password) next.password = 'Please enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await auth.login({ email: cleanEmail, password }, remember);
      setBanner({ message: 'Logged in! Redirecting…', type: 'success' });
      setTimeout(() => navigate('/'), 400);
    } catch (err) {
      console.error('Login error:', err);
      setBanner({ message: err.message || 'Invalid email or password. Please try again.', type: 'error' });
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      heading={<>Skip the markup.<br /><em>Trade the real rate.</em></>}
      lede="Bypass-FX routes every transfer past the banks' hidden spread, straight to the cheapest verified path."
      features={['Live mid-market rates, no markup', 'Route comparison across every provider', 'See the fee before you commit, always']}
    >
      <AuthTabs active="login" />
      <div className="form-head">
        <h2>Welcome back</h2>
        <p>Log in to see today's best route.</p>
      </div>
      <FormBanner banner={banner} />
      <form id="loginForm" noValidate onSubmit={handleSubmit}>
        <Field id="email" label="Email" type="email" placeholder="Enter your email here" autoComplete="email" required
          value={email} onChange={setEmail} error={errors.email} />
        <Field id="password" label="Password" type="password" placeholder="Enter your password" autoComplete="current-password" required
          value={password} onChange={setPassword} error={errors.password} />
        <div className="row-between">
          <label className="checkbox-row">
            <input type="checkbox" id="remember" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            {' '}Remember me
          </label>{' '}
          <Link to="/forgot-password" className="link-quiet" id="forgotLink">Forgot password?</Link>
        </div>
        <button type="submit" className="btn-primary" id="submitBtn" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <div className="divider">or</div>
      <GoogleButton setBanner={setBanner} />
      <p className="form-note">
        Don't have an account?{' '}
        <Link to="/signup" className="link-quiet">Sign up</Link>
      </p>
    </AuthLayout>
  );
}
