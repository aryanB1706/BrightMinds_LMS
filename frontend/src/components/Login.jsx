import { useState } from 'react';

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  // Recovery views: 'login' or 'forgot'
  const [view, setView] = useState('login'); 
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error(`Server returned an invalid response (${response.status}). Please check your connection.`);
      }

      if (!response.ok) {
        if (data.attemptsRemaining !== undefined) {
          setFailedAttempts(5 - data.attemptsRemaining);
        } else if (response.status === 403 || data.error?.includes('locked') || data.error?.includes('Locked')) {
          setFailedAttempts(5);
        }
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      // Reset attempts on successful authentication
      setFailedAttempts(0);

      // Pass success results (token, requirePasswordChange, user info) back up
      onLoginSuccess(data.token, data.requirePasswordChange, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!forgotEmail.trim()) {
      setError('Please enter your email.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setForgotSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-brand-grey border border-gray-200/60 rounded-3xl p-8 shadow-xl transition-all duration-300">
      
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-navy to-brand-teal flex items-center justify-center shadow-lg shadow-brand-navy/20 mx-auto mb-4">
          <svg className="w-7 h-7 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h2 className="font-heading font-extrabold text-3xl text-brand-navy">
          {view === 'login' ? 'Welcome Back' : 'Reset Password'}
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          {view === 'login' ? 'Log in to your BRIGHTMINDS account' : 'Recover your credentials'}
        </p>
      </div>

      {/* Conditional Error Warnings / Account Lockout Warning */}
      {view === 'login' && failedAttempts >= 5 ? (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-md text-slate-800 text-sm mt-4 mb-6 shadow-sm text-left">
          <p className="font-bold text-red-700 flex items-center gap-1.5 mb-1">
            ⚠️ ACCOUNT TEMPORARILY LOCKED
          </p>
          <p className="text-xs text-slate-600 mb-2.5">
            For security compliance, your access has been frozen after 5 unsuccessful login attempts.
          </p>
          <p className="font-semibold text-xs text-slate-700 mb-1">How to unlock your account:</p>
          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 ml-1">
            <li>Check your registered Email for an automated <strong>"Verify & Unlock"</strong> link, OR</li>
            <li>Contact your School Administrator to manually reset your access from the BRIGHTMINDS Admin Portal.</li>
          </ul>
        </div>
      ) : error && (
        <div className="bg-red-50 text-red-700 border border-red-200/50 p-4 rounded-xl mb-6 text-sm flex items-start space-x-2 animate-shake text-left">
          <svg className="w-5 h-5 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {view === 'login' ? (
        /* Login Form */
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-left">
            <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
              placeholder="firstname.surname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              required
            />
            <span className="text-xs text-gray-400 mt-1.5 block">
              Format should be lowercase separated by a dot (e.g. <code>john.doe</code>)
            </span>
          </div>

          <div className="text-left">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold text-brand-navy" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setView('forgot');
                  setError(null);
                }}
                className="text-xs font-semibold text-brand-teal hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <input
              id="password"
              type="password"
              className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex justify-center items-center space-x-2 group disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89" />
              </svg>
            ) : (
              <>
                <span>Login</span>
                <span className="group-hover:translate-x-1 transition-transform duration-300">&rarr;</span>
              </>
            )}
          </button>
        </form>
      ) : (
        /* Forgot Password View */
        <div className="space-y-6">
          {forgotSuccess ? (
            <div className="bg-green-50 border border-green-200/60 text-green-800 p-6 rounded-2xl text-center space-y-4 py-8">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-md">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-heading font-extrabold text-lg text-green-900 mb-2">Reset Link Sent!</h4>
                <p className="text-sm font-medium leading-relaxed">
                  A reset link has been dispatched to <strong>{forgotEmail}</strong>. It is valid for <strong>24 hours</strong>. Check your inbox (and Spam folder).
                </p>
                <p className="text-xs text-slate-500 leading-relaxed mt-2">
                  In this local development build, the link is printed to the backend terminal (email service is disabled). Use it to set a new password directly.
                </p>
              </div>
              <button
                onClick={() => {
                  setView('login');
                  setForgotSuccess(false);
                  setForgotEmail('');
                }}
                className="w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors duration-300 text-sm cursor-pointer"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-6">
              <div className="text-left">
                <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="forgotEmail">
                  Registered Email Address
                </label>
                <input
                  id="forgotEmail"
                  type="email"
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                  placeholder="name@school.edu"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
                
                {/* Helper text guide inside light slate/blue container */}
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-md text-xs text-slate-600 mt-2">
                  ℹ️ Enter your registered school Email ID. A secure password-reset link (valid for 24 hours) will be dispatched to your inbox. Please check your Spam folder if not received within 2 minutes.
                </div>
              </div>

              <div className="flex flex-col space-y-4">
                <button
                  type="submit"
                  className="w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex justify-center items-center space-x-2 group cursor-pointer"
                >
                  <span>Send Link</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    setError(null);
                  }}
                  className="text-xs font-semibold text-brand-teal hover:underline cursor-pointer"
                >
                  Cancel & Back to Login
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default Login;
