import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../services/api';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

function loadGoogleScript() {
  if (document.querySelector(`script[src="${GSI_SRC}"]`)) return;
  const s = document.createElement('script');
  s.src = GSI_SRC;
  s.async = true;
  s.defer = true;
  document.head.appendChild(s);
}

async function getGoogleClientId() {
  // 1. Local override the user entered previously
  const stored = localStorage.getItem('google_client_id') || '';
  if (stored) return stored.trim();
  // 2. Backend environment (/api/auth/google/config)
  const config = await auth.getGoogleConfig();
  return config && config.clientId ? config.clientId.trim() : '';
}

/**
 * "Continue with Google" — Google Identity Services token client with the
 * account chooser, then POST /api/auth/google (CE-2 auth.js setupGoogleAuth).
 */
export default function GoogleButton({ setBanner }) {
  const navigate = useNavigate();

  useEffect(loadGoogleScript, []);

  const handleClick = async () => {
    setBanner(null);

    if (!window.google || !window.google.accounts) {
      setBanner({ message: 'Google Sign-In is loading. Please check your internet connection.', type: 'error' });
      return;
    }

    let clientId = await getGoogleClientId();
    if (!clientId) {
      const userInput = window.prompt(
        "To connect your system's Google accounts, please enter your Google OAuth 2.0 Client ID (from Google Cloud Console), or configure GOOGLE_CLIENT_ID in backend/.env:"
      );
      if (!userInput || !userInput.trim()) {
        setBanner({ message: 'Google Client ID is required to launch the system account chooser.', type: 'error' });
        return;
      }
      clientId = userInput.trim();
      localStorage.setItem('google_client_id', clientId);
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'email profile openid',
        prompt: 'select_account',
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            if (tokenResponse.error !== 'access_denied') {
              setBanner({ message: 'Google authorization error: ' + (tokenResponse.error_description || tokenResponse.error), type: 'error' });
            }
            return;
          }

          setBanner({ message: 'Authenticating with Google…', type: 'success' });

          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: 'Bearer ' + tokenResponse.access_token }
            });
            if (!res.ok) throw new Error('Failed to fetch Google profile information.');

            const profile = await res.json();
            if (!profile.email) throw new Error('No email returned from Google account.');

            await auth.googleLogin({
              email: profile.email,
              name: profile.name || profile.given_name || profile.email.split('@')[0],
              googleId: profile.sub,
              avatar: profile.picture || ''
            }, true);

            setBanner({ message: 'Signed in as ' + profile.email + '! Redirecting…', type: 'success' });
            setTimeout(() => navigate('/'), 400);
          } catch (err) {
            console.error('Google login processing error:', err);
            setBanner({ message: err.message || 'Could not complete sign in with Google.', type: 'error' });
          }
        }
      });
      tokenClient.requestAccessToken();
    } catch (err) {
      console.error('Failed to initialize Google token client:', err);
      setBanner({ message: 'Could not open Google sign in. Ensure your Client ID is valid.', type: 'error' });
    }
  };

  return (
    <button type="button" id="googleAuthBtn" className="btn-secondary" onClick={handleClick}>
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9C16.66 14.3 17.64 12 17.64 9.2Z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.55-1.84.87-3.06.87-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 0 0 9 18Z" />
        <path fill="#FBBC05" d="M3.95 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.95a9 9 0 0 0 0 8.08l3-2.33Z" />
        <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.42 0 9 0A9 9 0 0 0 .95 4.96l3 2.33C4.66 5.17 6.65 3.58 9 3.58Z" />
      </svg>
      {' '}Continue with Google
    </button>
  );
}
