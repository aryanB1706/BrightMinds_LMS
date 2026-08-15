import { useState, useEffect } from 'react';

const RULES = [
  { key: 'length', label: 'Minimum 8 characters', test: (p) => p.length >= 8 },
  { key: 'upper', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { key: 'number', label: 'One number (0-9)', test: (p) => /[0-9]/.test(p) },
  { key: 'special', label: 'One special character (!@#$%^&*(){}[])', test: (p) => /[!@#$%^&*(){}[\]]/.test(p) },
];

function ResetPassword({ token, onDone }) {
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid link.');
        setEmail(data.email);
      } catch (err) {
        setError(err.message);
      } finally {
        setChecking(false);
      }
    };
    verify();
  }, [token]);

  const passedRules = RULES.filter((r) => r.test(newPassword));
  const allValid = passedRules.length === RULES.length && newPassword === confirm && newPassword.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allValid) {
      setError('Please satisfy all password rules and make sure both fields match.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-brand-grey border border-gray-200/60 rounded-3xl p-8 shadow-xl transition-all duration-300">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-navy to-brand-teal flex items-center justify-center shadow-lg shadow-brand-navy/20 mx-auto mb-4">
          <svg className="w-7 h-7 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 className="font-heading font-extrabold text-3xl text-brand-navy">Set Your Password</h2>
        <p className="text-sm text-gray-500 mt-2">
          {checking ? 'Verifying your link…' : error ? 'Link verification failed' : `Creating password for ${email} (24-hour link)`}
        </p>
      </div>

      {checking && (
        <div className="text-center text-sm text-gray-500 py-6">
          <svg className="w-6 h-6 animate-spin mx-auto mb-2 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89" />
          </svg>
          Checking link…
        </div>
      )}

      {!checking && error && !email && (
        <div className="bg-red-50 text-red-700 border border-red-200/50 p-4 rounded-xl text-sm text-left">
          <p className="font-bold mb-1">Link Invalid or Expired</p>
          <p>{error}</p>
          <button
            onClick={onDone}
            className="mt-4 w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-colors duration-300 text-sm cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      )}

      {!checking && !error && !done && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="text-left">
            <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="newPassword">
              New Password
            </label>
            <input
              id="newPassword"
              type="password"
              className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
              placeholder="●●●●●●●●"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <ul className="mt-3 space-y-1.5 text-xs">
              {RULES.map((rule) => {
                const ok = rule.test(newPassword);
                return (
                  <li key={rule.key} className={`flex items-center space-x-2 ${ok ? 'text-green-600' : 'text-gray-400'}`}>
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${ok ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {ok ? '✓' : '✗'}
                    </span>
                    <span>{rule.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="text-left">
            <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={`w-full bg-brand-grey border rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm ${
                confirm ? (newPassword === confirm ? 'border-green-400' : 'border-red-300') : 'border-gray-300'
              }`}
              placeholder="●●●●●●●●"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
            {confirm && newPassword !== confirm && (
              <p className="text-xs text-red-500 mt-1.5">Passwords do not match.</p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200/50 p-3 rounded-xl text-sm text-left">{error}</div>
          )}

          <button
            type="submit"
            disabled={!allValid || isSubmitting}
            className="w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all duration-300 disabled:opacity-40 cursor-pointer flex justify-center items-center space-x-2"
          >
            {isSubmitting ? 'Saving…' : 'Set Password & Continue'}
          </button>
        </form>
      )}

      {!checking && done && (
        <div className="bg-green-50 border border-green-200/60 text-green-800 p-6 rounded-2xl text-center space-y-4 py-8">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-md">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h4 className="font-heading font-extrabold text-lg text-green-900 mb-2">Password Set!</h4>
            <p className="text-sm font-medium leading-relaxed">
              Your password has been updated. You can now log in with your username and new password.
            </p>
          </div>
          <button
            onClick={onDone}
            className="w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-colors duration-300 text-sm cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      )}
    </div>
  );
}

export default ResetPassword;