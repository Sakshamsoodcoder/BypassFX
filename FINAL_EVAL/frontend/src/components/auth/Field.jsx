import { useState } from 'react';

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6Z" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M2.5 2.5l15 15M8.3 8.5a2.5 2.5 0 0 0 3.3 3.3M6.2 6.4C3.9 7.7 2.3 10 1.5 10c0 0 3 6 8.5 6 1.6 0 2.9-.5 4-1.2M13.8 13.7C15.9 12.4 17.5 10 18.5 10c0 0-1.2-2.4-3.4-4.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Labelled input with inline error (CE-2 .field markup). Password fields get
 * the show/hide toggle button.
 */
export default function Field({ id, label, type = 'text', error, value, onChange, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-input">
        <input
          type={isPassword && visible ? 'text' : type}
          id={id}
          name={id}
          className={error ? 'invalid' : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...inputProps}
        />
        {isPassword && (
          <>
            {' '}
            <button
              type="button"
              className="toggle-visibility"
              data-target={id}
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </>
        )}
      </div>
      <div className="field-error" id={`err-${id}`}>{error || ''}</div>
    </div>
  );
}
