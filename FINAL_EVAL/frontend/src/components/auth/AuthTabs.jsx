import { Link } from 'react-router-dom';

export default function AuthTabs({ active }) {
  return (
    <nav className="tabs">
      <Link to="/login" className={active === 'login' ? 'active' : undefined}>Log in</Link>{' '}
      <Link to="/signup" className={active === 'signup' ? 'active' : undefined}>Sign up</Link>
    </nav>
  );
}
