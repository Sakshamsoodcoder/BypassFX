import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authCss from '../styles/style.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import AuthLayout from '../components/auth/AuthLayout';
import AuthTabs from '../components/auth/AuthTabs';
import FormBanner from '../components/auth/FormBanner';
import Field from '../components/auth/Field';
import { auth } from '../services/api';
import { EMAIL_RE } from '../utils/validation';

/**
 * Two-step reset (CE-2 forgot-password): 1) POST /forgot-password returns a
 * short-lived reset token, 2) POST /reset-password with the new password.
 */
export default function ForgotPasswordPage() {
  usePageStyles([authCss], { title: 'Reset Password · Bypass-FX' });
  const navigate = useNavigate();

  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pending, setPending] = useState({ email: '', resetToken: '' });
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [busyLabel, setBusyLabel] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);

    if (step === 'email') {
      const cleanEmail = email.trim().toLowerCase();
      if (!EMAIL_RE.test(cleanEmail)) {
        setErrors({ email: 'Enter a valid email address.' });
        return;
      }
      setErrors({});
      setBusyLabel('Checking account…');
      try {
        const res = await auth.forgotPassword(cleanEmail);
        setPending({ email: cleanEmail, resetToken: res.resetToken || 'RESET_TOKEN' });
        setStep('password');
      } catch (error) {
        setBanner({ message: error.message || 'An unexpected error occurred.', type: 'error' });
      }
      setBusyLabel('');
      return;
    }

    const next = {};
    if (password.length < 8) next.password = 'Use at least 8 characters.';
    if (confirm !== password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusyLabel('Updating password…');
    try {
      await auth.resetPassword({ email: pending.email, resetToken: pending.resetToken, newPassword: password });
      setBanner({ message: 'Password reset successful! Redirecting to login…', type: 'success' });
      setTimeout(() => navigate('/login'), 1200);
    } catch (error) {
      setBanner({ message: error.message || 'An error occurred resetting your password.', type: 'error' });
      setBusyLabel('');
    }
  };

  const idleLabel = step === 'email' ? 'Find Account' : 'Set New Password';

  return (
    <AuthLayout
      heading="Forgot your password?"
      lede="No problem. Enter your email and we'll help you reset it. For this demo, you'll be prompted to enter a new password directly."
      features={['Live mid-market rates, no markup', 'Route comparison across every provider', 'See the fee before you commit, always']}
    >
      <AuthTabs />
      <div className="form-head" id="form-head">
        <h2>{step === 'email' ? 'Reset your password' : 'Set a new password'}</h2>
        <p>{step === 'email' ? 'Enter your email to get started.' : `Updating password for ${pending.email}`}</p>
      </div>
      <FormBanner banner={banner} />
      <form id="forgotPasswordForm" noValidate onSubmit={handleSubmit}>
        <div id="emailStep" style={{ display: step === 'email' ? undefined : 'none' }}>
          <Field id="email" label="Email" type="email" placeholder="name@example.com" autoComplete="email" required
            value={email} onChange={setEmail} error={errors.email} />
        </div>
        <div id="passwordStep" style={step === 'password' ? { display: 'flex', flexDirection: 'column', gap: '16px' } : { display: 'none' }}>
          <Field id="password" label="New Password" type="password" placeholder="At least 8 characters" autoComplete="new-password" required minLength="8"
            value={password} onChange={setPassword} error={errors.password} />
          <Field id="confirm" label="Confirm password" type="password" placeholder="Re-enter your password" autoComplete="new-password" required
            value={confirm} onChange={setConfirm} error={errors.confirm} />
        </div>
        <button type="submit" className="btn-primary" id="submitBtn" disabled={!!busyLabel}>
          {busyLabel || idleLabel}
        </button>
      </form>
      <p className="form-note">
        Remembered your password?{' '}
        <Link to="/login" className="link-quiet">Back to log in</Link>
      </p>
    </AuthLayout>
  );
}
