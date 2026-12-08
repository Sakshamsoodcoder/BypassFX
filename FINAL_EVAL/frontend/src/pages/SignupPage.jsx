import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authCss from '../styles/style.css?inline';
import termsCss from '../styles/signup-terms.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import AuthLayout from '../components/auth/AuthLayout';
import AuthTabs from '../components/auth/AuthTabs';
import FormBanner from '../components/auth/FormBanner';
import Field from '../components/auth/Field';
import GoogleButton from '../components/auth/GoogleButton';
import TermsModal from '../components/auth/TermsModal';
import { auth } from '../services/api';
import { EMAIL_RE } from '../utils/validation';

export default function SignupPage() {
  usePageStyles([authCss, termsCss], { title: 'Sign up · Bypass-FX' });
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  // Close the terms modal when clicking its backdrop (CE-2 window.onclick)
  useEffect(() => {
    if (!termsOpen) return undefined;
    const onClick = (e) => { if (e.target.id === 'termsModal') setTermsOpen(false); };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [termsOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const next = {};
    if (!name) next.name = 'Please enter your full name.';
    if (!EMAIL_RE.test(email)) next.email = 'Please enter a valid email address.';
    if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    if (!agreed) next.terms = 'You must agree to the terms to continue.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await auth.signup({ name, email, password: form.password }, true);
      setBanner({ message: 'Account created successfully! Redirecting…', type: 'success' });
      setTimeout(() => navigate('/'), 500);
    } catch (err) {
      console.error('Signup error:', err);
      setBanner({ message: err.message || 'An unexpected error occurred. Please try again.', type: 'error' });
      setBusy(false);
    }
  };

  return (
    <>
      <AuthLayout
        heading={<>Every transfer,<br /><em>one honest rate.</em></>}
        lede="Create an account to save routes, track rate alerts, and never overpay a middleman again."
        features={['Multi-hop path finder', 'Compare providers side by side', 'See savings before you commit']}
      >
        <AuthTabs active="signup" />
        <div className="form-head">
          <h2>Create your account</h2>
          <p>Takes less than a minute.</p>
        </div>
        <FormBanner banner={banner} />
        <form id="signupForm" noValidate onSubmit={handleSubmit}>
          <Field id="name" label="Full name" placeholder="Enter your name here" autoComplete="name" required
            value={form.name} onChange={set('name')} error={errors.name} />
          <Field id="email" label="Email" type="email" placeholder="enter your email here" autoComplete="email" required
            value={form.email} onChange={set('email')} error={errors.email} />
          <Field id="password" label="Password" type="password" placeholder="enter your password here" autoComplete="new-password" required minLength="8"
            value={form.password} onChange={set('password')} error={errors.password} />
          <Field id="confirm" label="Confirm password" type="password" placeholder="Re-enter your password" autoComplete="new-password" required
            value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
          <label className="checkbox-row">
            <input type="checkbox" id="terms" name="terms" required className={errors.terms ? 'invalid' : undefined}
              checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            {' '}I agree to the{' '}
            <a href="#" id="termsLink" className="link-quiet" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setTermsOpen(true); }}>
              Terms and Privacy Policy
            </a>
          </label>
          <div className="field-error" id="err-terms">{errors.terms || ''}</div>
          <button type="submit" className="btn-primary" id="submitBtn" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <div className="divider">or</div>
        <GoogleButton setBanner={setBanner} />
        <p className="form-note">
          Already have an account?{' '}
          <Link to="/login" className="link-quiet">Log in</Link>
        </p>
      </AuthLayout>
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
