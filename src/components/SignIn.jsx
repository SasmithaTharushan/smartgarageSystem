import React, { useState } from 'react';

export const SignIn = ({ onSignIn }) => {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await onSignIn(String(form.get('email')).trim(), String(form.get('password')));
    } catch {
      setError('Sign-in failed. Check the email and password.');
      setBusy(false);
    }
  };

  return (
    <form className="simulation-bar" onSubmit={submit} aria-label="Sign in to live mode">
      <div className="sim-info">
        <div>
          <h4>Sign in to control the real garage</h4>
          <p>Use the account created for you in Firebase.</p>
        </div>
      </div>
      <div className="sim-buttons">
        <input className="sim-action-btn" name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="username" required />
        <input className="sim-action-btn" name="password" type="password" aria-label="Password" placeholder="Password" autoComplete="current-password" required />
        <button className="sim-action-btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {error && <span role="alert">{error}</span>}
      </div>
    </form>
  );
};
