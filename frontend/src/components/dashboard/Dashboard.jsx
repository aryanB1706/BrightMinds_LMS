import { useState, useRef, useEffect } from 'react';
import AdminControlPanel from '../admin/AdminControlPanel';
import AdminDashboardContent from './AdminDashboardContent';
import ActivityPanel from '../admin/ActivityPanel';
import TeacherDashboardContent from './TeacherDashboardContent';
import CurriculumViewer from './CurriculumViewer';
import AssessmentRubric from './AssessmentEngine';
import SurveyModule from './SurveyModule';
import TwentyFirstCenturyEducation from './TwentyFirstCenturyEducation';
import ResourcesPage from './ResourcesPage';
import ImportantLinks from './ImportantLinks';
import ReachOut from './ReachOut';

function Dashboard({ token, user, onLogout, onChangePassword }) {
  // Main Navigation Tabs
  const tabs = [
    '21stC Education',
    'Contents',
    'Resources',
    'Assessment Rubric',
    'Survey',
    'Important Links',
    'Reach Out',
    ...(user?.role === 'admin' ? ['User Management', 'Activity Log'] : [])
  ];

  // activeTab tracks which menu item is active. 'Home' is the default view.
  const [activeTab, setActiveTab] = useState('Home');

  // Notification and profile dropdown toggle states
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Refs for closing dropdowns when clicking outside
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  // Prerequisite Mock Logged-in User State (Fallback if parent props are empty)
  const defaultUser = {
    firstName: 'Aryan',
    lastName: 'Kumar',
    school: 'Government High School, Sector B',
    role: 'teacher',
  };

  const currentUser = {
    firstName: user?.firstName || defaultUser.firstName,
    lastName: user?.lastName || defaultUser.lastName,
    // Admin is global — do not tie to a single school
    school: user?.role === 'admin'
      ? 'Ascendia Global Network'
      : (user?.schoolName || user?.school || defaultUser.school),
    role: user?.role || defaultUser.role,
    assignedGrade: user?.assignedGrade || user?.assigned_grade || 5,
  };

  const roleLabel = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);

  const [notifications, setNotifications] = useState([
    { id: 1, text: 'New Content added for Grade 4', type: 'content', time: '10m ago' },
    { id: 2, text: 'Assessment due reminder', type: 'assessment', time: '2h ago' },
  ]);

  function timeAgo(dateStr) {
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const days = Math.floor(h / 24);
    return `${days}d ago`;
  }

  useEffect(() => {
    if (currentUser.role !== 'admin' || !token) return;
    const apiUrl = import.meta.env.VITE_API_URL;
    fetch(`${apiUrl}/api/admin/activity/recent?limit=6`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setNotifications(
            data.slice(0, 5).map((a) => ({
              id: a.id,
              text: a.description,
              type: a.entity_type === 'content' || a.entity_type === 'resource' ? 'content' : 'assessment',
              time: timeAgo(a.created_at),
            }))
          );
        }
      })
      .catch(() => {});
    const id = setInterval(() => {
      fetch(`${apiUrl}/api/admin/activity/recent?limit=6`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setNotifications(
              data.slice(0, 5).map((a) => ({
                id: a.id,
                text: a.description,
                type: a.entity_type === 'content' || a.entity_type === 'resource' ? 'content' : 'assessment',
                time: timeAgo(a.created_at),
              }))
            );
          }
        })
        .catch(() => {});
    }, 30000);
    return () => clearInterval(id);
  }, [token, currentUser.role]);

  // Dropdown dismissal on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sleek SVG icon mapper for navigation tabs
  const getTabIcon = (tabName, className = "w-5 h-5") => {
    switch (tabName) {
      case '21stC Education':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        );
      case 'Contents':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        );
      case 'Resources':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        );
      case 'Assessment Rubric':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        );
      case 'Survey':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'Important Links':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        );
      case 'Reach Out':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
      case 'Activity Log':
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        );
    }
  };

  return (
    <div className="min-h-screen bg-brand-white text-gray-800 flex flex-col font-body antialiased">
      
      {/* 1. Dark Top Navigation Bar (#1B3A6B) */}
      <header className="w-full bg-[#1B3A6B] text-white px-4 py-2.5 flex items-center justify-between shadow-md sticky top-0 z-50">
        
        {/* Left Section (Logo) */}
        <div className="flex items-center gap-3 shrink-0">
          <div 
            onClick={() => setActiveTab('Home')}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="bg-white/95 px-2 py-1 rounded shadow-sm flex items-center justify-center shrink-0">
              <img src="/ascendia-logo.jpg" alt="Ascendia Global Logo" className="h-7 md:h-10 w-auto object-contain shrink-0" />
            </div>
            <span className="font-heading font-extrabold text-lg tracking-tight text-white group-hover:text-brand-gold transition-colors duration-300 shrink-0">
              BRIGHT<span className="text-brand-gold">MINDS</span>
            </span>
          </div>
        </div>

        {/* Center Section (Nav Links) */}
        <div className="hidden xl:flex items-center gap-4 lg:gap-6 mx-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 font-medium text-xs lg:text-sm py-2 px-3 rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-white/10 text-brand-gold font-bold' 
                  : 'text-gray-200 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Right Section (Controls) */}
        <div className="flex items-center gap-4 shrink-0">
          
          {/* Notifications Bell */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors relative cursor-pointer"
            >
              <svg className="w-6 h-6 text-gray-200 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {/* Bell Badge */}
              <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-[#C8962E] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-[#1B3A6B]">
                {notifications.length}
              </span>
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl border border-gray-200 shadow-2xl py-3 text-gray-800 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 pb-2 border-b border-gray-100 flex justify-between items-center">
                  <span className="font-heading font-extrabold text-sm text-brand-navy">Recent Notifications</span>
                  <span className="text-[10px] bg-brand-gold/10 text-brand-gold font-bold px-2 py-0.5 rounded-full">{notifications.length} alerts</span>
                </div>
                <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-4 hover:bg-brand-grey transition-colors flex items-start space-x-3 cursor-pointer" onClick={() => { setShowNotifications(false); if (currentUser.role === 'admin') setActiveTab('Activity Log'); }}>
                      <div className={`p-2 rounded-xl mt-0.5 ${n.type === 'content' ? 'bg-teal-50 text-brand-teal' : 'bg-amber-50 text-brand-gold'}`}>
                        {n.type === 'content' ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-gray-700 line-clamp-2">{n.text}</p>
                        <span className="text-[10px] text-gray-400 font-medium block mt-0.5">{n.time}</span>
                      </div>
                    </div>
                  ))}
                  {currentUser.role === 'admin' && (
                    <button onClick={() => { setShowNotifications(false); setActiveTab('Activity Log'); }} className="w-full text-center py-2.5 text-xs font-bold text-brand-teal hover:text-brand-navy hover:bg-slate-50 border-t border-gray-100">
                      Open Activity Panel →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center space-x-2.5 p-1 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center font-heading font-extrabold text-sm text-brand-navy shadow-inner shrink-0">
                {currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}
              </div>
              <div className="hidden sm:block leading-tight text-left">
                <div className="text-xs font-bold text-white">{currentUser.firstName} {currentUser.lastName}</div>
                <div className="text-[10px] text-gray-300 font-medium truncate max-w-[120px]">{currentUser.school}</div>
              </div>
              <svg className="w-4 h-4 text-gray-300 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl border border-gray-200 shadow-2xl py-3 text-gray-800 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 bg-brand-grey border-b border-gray-100 mb-2">
                  <div className="font-heading font-extrabold text-sm text-brand-navy truncate">
                    {currentUser.firstName} {currentUser.lastName}
                  </div>
                  <div className="text-xs text-gray-500 font-medium truncate">{currentUser.school}</div>
                  <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                    {roleLabel}
                  </span>
                </div>
                
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onChangePassword();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-brand-grey hover:text-brand-teal flex items-center space-x-2 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Change Password</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onLogout();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center space-x-2 transition-colors border-t border-gray-100 mt-2 pt-3 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-grow bg-white w-full max-w-7xl mx-auto px-6 py-8 md:py-12 pb-32 md:pb-12">
        
        {/* Personalized Welcome Banner — only on Home */}
        {activeTab === 'Home' && (
        <div className="relative rounded-3xl overflow-hidden mb-8 bg-gradient-to-r from-brand-navy via-slate-900 to-brand-teal p-6 md:p-8 shadow-md border-b-4 border-[#1A7A6E]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-gold/15 via-transparent to-transparent opacity-65"></div>
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C8962E] block mb-1">
                LMS Dashboard
              </span>
              <h2 
                className="font-heading font-extrabold text-2xl md:text-3xl !text-white tracking-wide"
                style={{ color: '#ffffff' }}
              >
                Welcome back, {currentUser.firstName}!
              </h2>
              <p 
                className="!text-slate-200 text-xs md:text-sm font-medium mt-1"
                style={{ color: '#cbd5e1' }}
              >
                {currentUser.role === 'admin'
                  ? '• Administrator Access • All Schools'
                  : `• ${currentUser.school}`}
              </p>
            </div>
            <div className="flex items-center space-x-2 self-start md:self-center">
              <span className="text-xs bg-[#C8962E] text-white font-bold px-3 py-1 rounded-full shadow-sm">
                {roleLabel}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" title="System Live"></span>
            </div>
          </div>
        </div>
        )}

        {/* Dynamic Tab View Splitter */}
        {activeTab === 'Home' ? (
          /* Role-Based View Splitter Engine */
          currentUser.role === 'admin' ? (
            <AdminDashboardContent user={currentUser} token={token} onNavigate={setActiveTab} />
          ) : (
            <TeacherDashboardContent user={currentUser} token={token} onNavigate={setActiveTab} />
          )
        ) : activeTab === '21stC Education' ? (
          <TwentyFirstCenturyEducation />
        ) : activeTab === 'User Management' ? (
          <AdminControlPanel currentUser={currentUser} token={token} />
        ) : activeTab === 'Activity Log' ? (
          <ActivityPanel token={token} />
        ) : activeTab === 'Contents' ? (
          <CurriculumViewer user={currentUser} token={token} />
        ) : activeTab === 'Assessment Rubric' ? (
          <AssessmentRubric user={currentUser} token={token} />
        ) : activeTab === 'Resources' ? (
          <ResourcesPage user={currentUser} token={token} />
        ) : activeTab === 'Survey' ? (
          <SurveyModule user={currentUser} token={token} />
        ) : activeTab === 'Important Links' ? (
          <ImportantLinks user={currentUser} token={token} />
        ) : activeTab === 'Reach Out' ? (
          <ReachOut user={currentUser} token={token} />
        ) : (
          /* Sub-tab view placeholder */
          <div className="bg-brand-grey border border-gray-200/60 rounded-3xl p-12 text-center shadow-inner animate-in fade-in zoom-in-95 duration-200">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-brand-navy/5 flex items-center justify-center mx-auto text-[#1B3A6B]">
                {getTabIcon(activeTab, "w-8 h-8")}
              </div>
              <h3 className="font-heading font-extrabold text-xl text-brand-navy">{activeTab}</h3>
              <p className="text-sm font-medium text-gray-500 leading-relaxed">
                [ {activeTab} Module Content Will Render Here ]
              </p>
              <button
                onClick={() => setActiveTab('Home')}
                className="mt-6 inline-flex items-center space-x-1.5 text-xs font-bold text-brand-teal hover:underline cursor-pointer"
              >
                <span>&larr;</span> <span>Return to Discovery Home</span>
              </button>
            </div>
          </div>
        )}

      </main>

      {/* 3. Mobile Bottom Navigation Bar (< md screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1B3A6B] text-white border-t border-slate-800 z-50 flex flex-col">
        {/* Horizontal scrollable tab list for mobile usability */}
        <div className="flex overflow-x-auto scrollbar-none py-3 px-4 space-x-6 items-center justify-start">
          
          {/* Home icon */}
          <button
            onClick={() => setActiveTab('Home')}
            className={`flex flex-col items-center justify-center shrink-0 min-w-[50px] cursor-pointer ${
              activeTab === 'Home' ? 'text-brand-gold font-bold scale-105' : 'text-gray-300'
            }`}
          >
            {getTabIcon('Home', "w-5 h-5")}
            <span className="text-[9px] mt-1 tracking-tight">Home</span>
          </button>

          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex flex-col items-center justify-center shrink-0 min-w-[50px] cursor-pointer ${
                activeTab === tab ? 'text-brand-gold font-bold scale-105' : 'text-gray-300'
              }`}
            >
              {getTabIcon(tab, "w-5 h-5")}
              <span className="text-[9px] mt-1 tracking-tight">{tab}</span>
            </button>
          ))}

        </div>
      </nav>

    </div>
  );
}

export default Dashboard;
