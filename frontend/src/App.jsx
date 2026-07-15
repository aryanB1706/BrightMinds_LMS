import { useState, useEffect } from 'react';
import Login from './components/Login';
import ChangePassword from './components/ChangePassword';
import LandingPage from './components/LandingPage';
import Dashboard from './components/dashboard/Dashboard';

function App() {
  // Session States
  const [token, setToken] = useState(localStorage.getItem('bm_token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('bm_user')) || null);
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);
  const [currentView, setCurrentView] = useState('landing');

  // UI/Connection States
  const [dbStatus, setDbStatus] = useState('checking');
  const [dbTimestamp, setDbTimestamp] = useState(null);
  const [dbError, setDbError] = useState(null);
  const [activeTab, setActiveTab] = useState('courses');

  useEffect(() => {
    fetchBackendHealth();
  }, []);

  const fetchBackendHealth = async () => {
    setDbStatus('checking');
    setDbError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.status === 'UP' || data.database === 'Connected') {
        setDbStatus('connected');
        setDbTimestamp(data.timestamp);
      } else {
        setDbStatus('degraded');
        setDbError(data.message || 'Database connection degraded.');
      }
    } catch (err) {
      setDbStatus('error');
      setDbError(err.message || 'Unable to connect to the backend server.');
    }
  };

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
    // Password successfully updated! Complete the session save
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

  const courses = [
    {
      id: 1,
      title: "Introduction to Full-Stack Architectures",
      instructor: "Dr. Sarah Jenkins",
      category: "Engineering",
      duration: "6 weeks",
      students: 1420,
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80",
      progress: 65,
    },
    {
      id: 2,
      title: "Advanced Database Design & PostgreSQL",
      instructor: "Prof. Alan Turing",
      category: "Databases",
      duration: "8 weeks",
      students: 980,
      image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=600&q=80",
      progress: 40,
    },
    {
      id: 3,
      title: "Modern UI/UX Patterns with Tailwind CSS",
      instructor: "Elena Rostova",
      category: "Design",
      duration: "4 weeks",
      students: 2310,
      image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80",
      progress: 85,
    }
  ];

  if (!token && currentView === 'landing') {
    return <LandingPage onLoginClick={() => setCurrentView('login')} />;
  }

  if (token && !needsPasswordChange) {
    return (
      <Dashboard 
        token={token}
        user={user} 
        onLogout={handleLogout} 
        onChangePassword={() => setNeedsPasswordChange(true)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-brand-white text-gray-800 flex flex-col font-body antialiased selection:bg-brand-gold/30">
      
      {/* Premium Header/Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-brand-white/80 border-b border-brand-grey/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div 
            onClick={() => {
              if (!token) setCurrentView('landing');
            }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-navy to-brand-teal flex items-center justify-center shadow-lg shadow-brand-navy/20 group-hover:scale-105 transition-transform duration-300">
              <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tight text-brand-navy group-hover:text-brand-teal transition-colors duration-300">
              BRIGHT<span className="text-brand-gold">MINDS</span>
            </span>
          </div>

          {user && !needsPasswordChange && (
            <nav className="hidden md:flex space-x-8">
              <button 
                onClick={() => setActiveTab('courses')}
                className={`font-semibold text-sm transition-all duration-300 relative py-2 ${
                  activeTab === 'courses' ? 'text-brand-navy' : 'text-gray-500 hover:text-brand-navy'
                }`}
              >
                Courses
                {activeTab === 'courses' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-gold rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`font-semibold text-sm transition-all duration-300 relative py-2 ${
                  activeTab === 'settings' ? 'text-brand-navy' : 'text-gray-500 hover:text-brand-navy'
                }`}
              >
                Architecture Check
                {activeTab === 'settings' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-gold rounded-full" />
                )}
              </button>
            </nav>
          )}

          <div className="flex items-center space-x-4">
            <span className="text-xs flex items-center space-x-1 border border-gray-200 bg-brand-grey px-2.5 py-1 rounded-full text-gray-500 font-semibold">
              <span className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
              <span>DB: {dbStatus === 'connected' ? 'Live' : 'Offline'}</span>
            </span>

            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <div className="text-xs text-gray-400 font-medium">Logged in as</div>
                  <div className="text-sm font-bold text-brand-navy">{user.firstName} {user.lastName}</div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="bg-brand-navy hover:bg-brand-teal text-brand-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-300"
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
            <div className="mt-8 text-center max-w-sm mx-auto">
              <p className="text-xs text-gray-400">
                LMS Demo: If you have successfully initialized the tables, you can create a test user in PostgreSQL to log in, or run database seed scripts.
              </p>
            </div>
          </div>
        )}

        {/* First-time login forced password change flow */}
        {token && needsPasswordChange && (
          <div className="py-12">
            <ChangePassword token={token} onChangePasswordSuccess={handleChangePasswordSuccess} />
          </div>
        )}

        {/* Dashboard Home View: Authenticated & password set */}
        {token && !needsPasswordChange && (
          <>
            {activeTab === 'courses' ? (
              <div>
                {/* Hero Section */}
                <div className="relative rounded-3xl overflow-hidden mb-12 bg-gradient-to-br from-brand-navy via-slate-900 to-brand-teal text-brand-white p-8 md:p-16 shadow-2xl">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-gold/20 via-transparent to-transparent opacity-60"></div>
                  <div className="relative max-w-2xl z-10">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand-gold/20 text-brand-gold border border-brand-gold/30 mb-6 backdrop-blur-sm">
                      Welcome Back, {user?.firstName}!
                    </span>
                    <h1 className="font-heading font-extrabold text-4xl md:text-6xl text-brand-white tracking-tight leading-none mb-6">
                      Empower Your Learning Journey
                    </h1>
                    <p className="text-gray-300 text-lg md:text-xl font-normal leading-relaxed mb-8">
                      Your session is secure. Explore course catalogs, track learning progression, and check DB configurations.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button className="bg-brand-gold hover:bg-yellow-600 text-brand-navy px-8 py-4 rounded-xl font-bold shadow-lg hover:shadow-brand-gold/20 transition-all duration-300">
                        My Courses
                      </button>
                      <button 
                        onClick={() => setActiveTab('settings')}
                        className="border-2 border-white/20 hover:border-white/50 text-white px-8 py-4 rounded-xl font-semibold backdrop-blur-sm transition-all duration-300"
                      >
                        Architecture Blueprint
                      </button>
                    </div>
                  </div>
                </div>

                {/* Showcase Course Cards */}
                <div className="mb-8 flex justify-between items-end">
                  <div>
                    <h2 className="font-heading font-bold text-3xl text-brand-navy">Your Enrolled Courses</h2>
                    <p className="text-gray-500 mt-1">Pick up where you left off in your modules.</p>
                  </div>
                  <span className="text-brand-teal font-semibold text-sm hover:underline cursor-pointer flex items-center space-x-1">
                    <span>View all</span>
                    <span>&rarr;</span>
                  </span>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {courses.map((course) => (
                    <div 
                      key={course.id} 
                      className="bg-brand-grey rounded-2xl overflow-hidden border border-gray-200/50 hover:border-brand-teal/40 hover:shadow-xl transition-all duration-300 flex flex-col group"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img 
                          src={course.image} 
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute top-4 left-4 bg-brand-navy/90 backdrop-blur-sm text-brand-gold font-semibold text-xs px-3 py-1 rounded-full">
                          {course.category}
                        </div>
                      </div>
                      <div className="p-6 flex-grow flex flex-col">
                        <h3 className="font-heading font-bold text-lg text-brand-navy mb-2 leading-snug group-hover:text-brand-teal transition-colors duration-300">
                          {course.title}
                        </h3>
                        <p className="text-gray-500 text-sm mb-4">By {course.instructor}</p>
                        
                        <div className="mt-auto">
                          <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-4">
                            <div 
                              className="bg-brand-teal h-full rounded-full transition-all duration-500" 
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                          
                          <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-200/50 pt-4">
                            <span className="flex items-center space-x-1">
                              <svg className="w-4 h-4 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>{course.duration}</span>
                            </span>
                            <span>{course.students.toLocaleString()} students</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto">
                <div className="bg-brand-grey rounded-3xl p-8 border border-gray-200/50 shadow-xl mb-8">
                  <h2 className="font-heading font-bold text-2xl text-brand-navy mb-2">System Integration Status</h2>
                  <p className="text-gray-500 mb-6">Verify the connection between the React frontend, Express server, and PostgreSQL database pool.</p>

                  <div className="bg-white rounded-2xl p-6 border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
                    <div className="flex items-center space-x-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                        dbStatus === 'connected' ? 'bg-green-50 text-green-500' :
                        dbStatus === 'checking' ? 'bg-amber-50 text-amber-500' : 'bg-red-50 text-red-500'
                      }`}>
                        {dbStatus === 'connected' ? (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        ) : (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h4 className="font-heading font-bold text-lg text-brand-navy">Database Connection Pool</h4>
                        <p className="text-sm text-gray-400 mt-0.5">
                          {dbStatus === 'connected' ? 'PostgreSQL database connected and listening.' : 'Connection offline.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end w-full md:w-auto">
                      <span className={`px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider ${
                        dbStatus === 'connected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {dbStatus === 'connected' ? 'Connected' : 'Offline'}
                      </span>
                      <button 
                        onClick={fetchBackendHealth}
                        className="mt-3 text-xs text-brand-teal font-semibold hover:underline flex items-center space-x-1"
                      >
                        <span>Trigger Check</span>
                        <span>&orarr;</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="font-heading font-bold text-lg text-brand-navy mb-4">Architecture Blueprint</h3>
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-start space-x-4">
                      <div className="w-8 h-8 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy shrink-0 font-bold text-sm">1</div>
                      <div>
                        <h5 className="font-bold text-brand-navy">Monorepo Project Layout</h5>
                        <p className="text-sm text-gray-500 mt-1">Modular folder separation. Root config script supports unified startup.</p>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-start space-x-4">
                      <div className="w-8 h-8 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy shrink-0 font-bold text-sm">2</div>
                      <div>
                        <h5 className="font-bold text-brand-navy">React + Vite + Tailwind CSS v4</h5>
                        <p className="text-sm text-gray-500 mt-1">CSS-first themes and font structures with dynamic routing.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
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
            &copy; 2026 BRIGHTMINDS LMS project. All rights reserved. Created with absolute architectural scalability.
          </p>
        </div>
      </footer>

    </div>
  );
}

export default App;
