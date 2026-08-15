import { useState, useEffect } from 'react';
import Login from './components/Login';
import ChangePassword from './components/ChangePassword';
import ResetPassword from './components/ResetPassword';
import LandingPage from './components/LandingPage';
import Dashboard from './components/dashboard/Dashboard';

function App() {
  // Parse a possible password-reset token from the URL before the first render
  const initialResetToken = new URLSearchParams(window.location.search).get('resetToken');

  // Session States
  const [token, setToken] = useState(localStorage.getItem('bm_token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('bm_user')) || null);
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);
  const [currentView, setCurrentView] = useState(initialResetToken ? 'reset' : 'landing');
  const [resetToken, setResetToken] = useState(initialResetToken);

  // UI/Connection States
  const [dbStatus, setDbStatus] = useState('checking');

  useEffect(() => {
    if (initialResetToken) {
      // Clean the URL so the token is not re-used on refresh
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    const checkHealth = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/health`);
        const data = await response.json();
        if (response.ok && (data.status === 'UP' || data.database === 'Connected')) {
          setDbStatus('connected');
        } else {
          setDbStatus('error');
        }
      } catch {
        setDbStatus('error');
      }
    };
    checkHealth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoginSuccess = (userToken, requirePasswordChange, userData) => {
    setToken(userToken);
    setUser(userData);

    if (requirePasswordChange) {
      setNeedsPasswordChange(true);
    } else {
      localStorage.setItem('bm_token', userToken);
      localStorage.setItem('bm_user', JSON.stringify(userData));
      setNeedsPasswordChange(false);
    }
  };

  const handleChangePasswordSuccess = () => {
    localStorage.setItem('bm_token', token);
    localStorage.setItem('bm_user', JSON.stringify(user));
    setNeedsPasswordChange(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('bm_token');
    localStorage.removeItem('bm_user');
    setToken(null);
    setUser(null);
    setNeedsPasswordChange(false);
    setCurrentView('landing');
  };

  const handleResetDone = () => {
    setResetToken(null);
    setCurrentView('login');
  };

  if (!token && currentView === 'landing') {
    return <LandingPage onLoginClick={() => setCurrentView('login')} />;
  }

  if (token && !needsPasswordChange) {
    return <Dashboard token={token} user={user} onLogout={handleLogout} onChangePassword={() => setNeedsPasswordChange(true)} />;
  }

  return (
    <div className="min-h-screen bg-brand-white text-gray-800 flex flex-col font-body antialiased">

      {/* Premium Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-brand-grey/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-navy to-brand-teal flex items-center justify-center shadow-lg shadow-brand-navy/20">
              <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tight text-brand-navy">
              BRIGHT<span className="text-brand-gold">MINDS</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs flex items-center space-x-1 border border-gray-200 bg-brand-grey px-2.5 py-1 rounded-full text-gray-500 font-semibold">
              <span className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
              <span>DB: {dbStatus === 'connected' ? 'Live' : 'Offline'}</span>
            </span>
            {user && !needsPasswordChange ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <div className="text-xs text-gray-400 font-medium">Logged in as</div>
                  <div className="text-sm font-bold text-brand-navy">{user.firstName} {user.lastName}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-brand-navy hover:bg-brand-teal text-brand-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all duration-300 cursor-pointer"
                >
                  Log Out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-12 flex flex-col justify-center">

        {/* Reset password via token */}
        {resetToken && currentView === 'reset' && (
          <div className="py-4">
            <ResetPassword token={resetToken} onDone={handleResetDone} />
          </div>
        )}

        {/* Unauthenticated State: Show Login form */}
        {!token && currentView === 'login' && (
          <div className="py-12 animate-fade-in">
            <div className="max-w-md mx-auto mb-6">
              <button
                onClick={() => setCurrentView('landing')}
                className="text-sm font-semibold text-brand-teal hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>&larr;</span> <span>Back to Home</span>
              </button>
            </div>
            <Login onLoginSuccess={handleLoginSuccess} />
          </div>
        )}

        {/* First-time login forced password change flow */}
        {token && needsPasswordChange && (
          <div className="py-12">
            <ChangePassword token={token} onChangePasswordSuccess={handleChangePasswordSuccess} />
          </div>
        )}
      </main>

      {/* Premium Footer */}
      <footer className="bg-brand-navy text-gray-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <span className="font-heading font-extrabold text-lg text-white">BRIGHT<span className="text-brand-gold">MINDS</span></span>
            <span className="text-xs border border-gray-600 px-2 py-0.5 rounded text-gray-500">v1.0.0</span>
          </div>
          <p className="text-sm text-center md:text-left">
            &copy; 2026 BRIGHTMINDS LMS &middot; Ascendia Global &middot; Resilient Minds, Respectful Voices Programme
          </p>
        </div>
      </footer>

    </div>
  );
}

export default App;