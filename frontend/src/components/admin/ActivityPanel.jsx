import { useState, useEffect, useCallback } from 'react';

const API = import.meta.env.VITE_API_URL;

const ENTITY_TYPES = [
  { value: 'all', label: 'All Activities' },
  { value: 'school', label: 'Schools' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'student', label: 'Students' },
  { value: 'content', label: 'Workbooks / PDFs' },
  { value: 'resource', label: 'Resources' },
  { value: 'link', label: 'Important Links' },
  { value: 'contact', label: 'Contacts' },
  { value: 'query', label: 'Queries' },
  { value: 'assessment', label: 'Assessments' },
  { value: 'class', label: 'Classes' },
  { value: 'survey', label: 'Surveys' },
  { value: 'settings', label: 'Settings' },
  { value: 'auth', label: 'Auth / Login' },
];

const ACTION_TYPES = [
  { value: 'all', label: 'All Actions' },
  { value: 'created', label: 'Created' },
  { value: 'updated', label: 'Updated' },
  { value: 'deleted', label: 'Deleted' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'saved', label: 'Saved Draft' },
  { value: 'activated', label: 'Activated' },
  { value: 'deactivated', label: 'Deactivated' },
  { value: 'registered', label: 'Registered' },
  { value: 'login', label: 'Login' },
  { value: 'generated', label: 'Generated' },
  { value: 'approved', label: 'Approved' },
];

function formatRelativeTime(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now - d;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatFullTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function entityStyle(entityType) {
  const map = {
    school: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    teacher: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    student: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    content: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    resource: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    link: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
    contact: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', icon: 'M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    query: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
    assessment: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    class: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    survey: { bg: 'bg-lime-50', text: 'text-lime-700', border: 'border-lime-200', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    settings: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
    auth: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', icon: 'M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1' },
  };
  return map[entityType] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', icon: 'M13 10V3L4 14h7v7l9-11h-7z' };
}

function actionBadge(action) {
  const map = {
    created: 'bg-green-50 text-green-700 border-green-200',
    updated: 'bg-blue-50 text-blue-700 border-blue-200',
    deleted: 'bg-red-50 text-red-700 border-red-200',
    submitted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    saved: 'bg-amber-50 text-amber-700 border-amber-200',
    activated: 'bg-green-50 text-green-700 border-green-200',
    deactivated: 'bg-orange-50 text-orange-700 border-orange-200',
    registered: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    login: 'bg-slate-50 text-slate-700 border-slate-200',
    generated: 'bg-teal-50 text-teal-700 border-teal-200',
    approved: 'bg-green-50 text-green-700 border-green-200',
    final: 'bg-blue-50 text-blue-700 border-blue-200',
    reopened: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  };
  return map[action] || 'bg-gray-50 text-gray-600 border-gray-200';
}

export default function ActivityPanel({ token }) {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ entityType: 'all', action: 'all', search: '' });
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 400);
    return () => clearTimeout(t);
  }, [filters.search]);

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const h = { Authorization: `Bearer ${token}` };
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        entityType: filters.entityType,
        action: filters.action,
        search: debouncedSearch,
      });
      const [actRes, statsRes] = await Promise.all([
        fetch(`${API}/api/admin/activity?${params}`, { headers: h }),
        fetch(`${API}/api/admin/activity/stats`, { headers: h }),
      ]);
      if (actRes.ok) {
        const j = await actRes.json();
        setActivities(j.data || []);
        setPagination(j.pagination || { page: 1, totalPages: 1, total: 0 });
      }
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
    } catch (e) {
      console.error('activity fetch failed', e);
    } finally {
      setLoading(false);
    }
  }, [token, filters.entityType, filters.action, debouncedSearch]);

  useEffect(() => { fetchData(1); }, [fetchData]);

  const handlePage = (p) => {
    fetchData(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="border-b border-gray-100 pb-4">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
          [ ACTIVITY PANEL • AUDIT TRAIL ]
        </h3>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Real-time timeline of every action across schools, teachers, students, assessments, workbooks & more.
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-[#1B3A6B] to-[#1A7A6E] rounded-2xl p-5 text-white">
            <p className="text-[10px] font-extrabold uppercase tracking-widest opacity-70">Total Events</p>
            <p className="text-3xl font-black mt-1">{stats.total}</p>
            <p className="text-[10px] opacity-60 mt-1">all time</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">Last 24 Hours</p>
            <p className="text-3xl font-black text-[#1B3A6B] mt-1">{stats.today}</p>
            <p className="text-[10px] text-gray-400 mt-1">today</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">This Week</p>
            <p className="text-3xl font-black text-[#C8962E] mt-1">{stats.thisWeek}</p>
            <p className="text-[10px] text-gray-400 mt-1">7 days</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">Top Category</p>
            <p className="text-sm font-black text-brand-teal mt-2 capitalize">{stats.byEntityType?.[0]?.entity_type || '—'}</p>
            <p className="text-[10px] text-gray-400 mt-1">{stats.byEntityType?.[0]?.count || 0} events</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="relative flex-1">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by description, entity or actor..."
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
          />
        </div>
        <select
          value={filters.entityType}
          onChange={(e) => setFilters((p) => ({ ...p, entityType: e.target.value }))}
          className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-teal min-w-[160px]"
        >
          {ENTITY_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          value={filters.action}
          onChange={(e) => setFilters((p) => ({ ...p, action: e.target.value }))}
          className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-teal min-w-[150px]"
        >
          {ACTION_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button
          onClick={() => setFilters({ entityType: 'all', action: 'all', search: '' })}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
        >
          Clear Filters
        </button>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-gray-400 mt-3">Loading activities…</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-gray-300">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <p className="text-sm font-bold text-gray-500 mt-4">No activities found</p>
          <p className="text-xs text-gray-400 mt-1">Try adjusting filters or check back after some actions are performed.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500">
              {pagination.total} total activities • Page {pagination.page} of {pagination.totalPages || 1}
            </span>
            <button onClick={() => fetchData(pagination.page)} className="text-[10px] font-bold text-brand-teal hover:text-brand-navy flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Refresh
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {activities.map((a) => {
              const s = entityStyle(a.entity_type);
              return (
                <div key={a.id} className="p-4 md:p-5 hover:bg-slate-50/70 transition-colors flex gap-4">
                  <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.text} border ${s.border} flex items-center justify-center shrink-0`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={s.icon} />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${actionBadge(a.action)}`}>
                        {a.action}
                      </span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${s.bg} ${s.text} ${s.border} capitalize`}>
                        {a.entity_type}
                      </span>
                      <span className="text-[11px] text-gray-400 font-medium hidden sm:inline">• {formatFullTime(a.created_at)}</span>
                      <span className="text-[11px] font-bold text-gray-500 ml-auto">{formatRelativeTime(a.created_at)}</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800 mt-2 leading-snug">{a.description}</p>
                    {a.entity_name && (
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        <span className="font-bold text-gray-600">Entity:</span> {a.entity_name}
                        {a.entity_id && <span className="font-mono text-[10px] text-gray-400 ml-2">({String(a.entity_id).slice(0, 8)})</span>}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full">
                        <span className="w-5 h-5 rounded-full bg-brand-navy text-white flex items-center justify-center text-[9px] font-black">
                          {a.actor_name ? a.actor_name.charAt(0).toUpperCase() : '?'}
                        </span>
                        {a.actor_name}
                        <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${a.actor_role === 'admin' ? 'bg-[#1B3A6B] text-white' : 'bg-teal-100 text-teal-700'}`}>
                          {a.actor_role}
                        </span>
                      </span>
                    </div>
                    {a.metadata && Object.keys(a.metadata).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.entries(a.metadata).slice(0, 4).map(([k, v]) => (
                          v !== null && v !== '' ? (
                            <span key={k} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                              {k}: <span className="font-bold">{String(v).slice(0, 30)}</span>
                            </span>
                          ) : null
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                disabled={pagination.page <= 1}
                onClick={() => handlePage(pagination.page - 1)}
                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              <span className="text-xs font-bold text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePage(pagination.page + 1)}
                className="px-4 py-2 bg-[#1B3A6B] text-white rounded-xl text-xs font-bold hover:bg-[#1A7A6E] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Breakdown by type */}
      {stats?.byEntityType?.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h4 className="font-heading font-extrabold text-xs uppercase tracking-widest text-gray-500 mb-4">Activity Breakdown</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.byEntityType.slice(0, 8).map((row) => {
              const s = entityStyle(row.entity_type);
              return (
                <div key={row.entity_type} className={`rounded-2xl p-3 border ${s.border} ${s.bg}`}>
                  <p className={`text-[10px] font-extrabold uppercase tracking-widest ${s.text}`}>{row.entity_type}</p>
                  <p className={`text-xl font-black ${s.text} mt-1`}>{row.count}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
