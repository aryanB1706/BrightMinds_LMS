import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL;

function AdminDashboardContent({ token, onNavigate }) {
  const [stats, setStats] = useState(null);
  const [inspectingGrade, setInspectingGrade] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/dashboard/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then(setStats)
      .catch(() => setStats(null));
    fetch(`${API}/api/admin/activity/recent?limit=6`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then(setRecentActivities)
      .catch(() => setRecentActivities([]));
  }, [token]);

  const students = stats?.students ?? 0;
  const teachers = stats?.teachers ?? 0;
  const gradedStudents = stats?.gradedStudents ?? 0;
  const contentCount = stats?.contentCount ?? 0;
  const queryCount = stats?.queryCount ?? 0;
  const grades = stats?.grades || [];
  const totalSlots = grades.reduce((acc, g) => acc + g.studentCount, 0) || 1;
  const compliancePct = Math.round((gradedStudents / totalSlots) * 100);

  const inspected = grades.find((g) => g.grade === inspectingGrade);
  const inspectedPct = inspected && inspected.studentCount > 0
    ? Math.round((inspected.gradedStudents / inspected.studentCount) * 100)
    : 0;

  const kpiCards = [
    {
      label: 'Roster Strength',
      value: `${students}`,
      sub: `${students} students · ${teachers} teachers enrolled`,
      icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
    },
    {
      label: 'Rubric Compliance',
      value: `${compliancePct}%`,
      sub: `${gradedStudents} of ${students} students scored across all grades`,
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      label: 'Curriculum & Queries',
      value: `${contentCount} / ${queryCount}`,
      sub: `${contentCount} workbooks uploaded · ${queryCount} open queries`,
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">

      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#C8962E] tracking-wider uppercase">
          [ ADMINISTRATIVE COMMAND CENTER • ASCENDIA GLOBAL NETWORK ]
        </h3>
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Admin Portal</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpiCards.map((kpi) => (
          <div key={kpi.label} className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-extrabold text-[#1B3A6B] uppercase tracking-widest bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                {kpi.label}
              </span>
              <div className="text-[#C8962E] p-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={kpi.icon} />
                </svg>
              </div>
            </div>
            <div className="mt-4">
              <h4 className="text-3xl font-heading font-black text-brand-navy">{kpi.value}</h4>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 pt-4">
        <h4 className="font-heading font-extrabold text-lg text-brand-navy border-l-4 border-[#C8962E] pl-3">
          Multi-Class Inspection Roster
        </h4>

        {grades.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-12 text-center">
            <p className="text-sm font-semibold text-slate-500">No student data recorded across grades yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {grades.slice(0, 6).map((g) => {
              const p = g.studentCount > 0 ? Math.round((g.gradedStudents / g.studentCount) * 100) : 0;
              const meta = AdminDashboardLabels[g.grade] || {};
              return (
                <div
                  key={g.grade}
                  className="bg-white rounded-3xl p-6 border border-gray-200/60 shadow-sm hover:shadow-md hover:border-brand-gold/40 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className={`w-12 h-12 ${meta.bg || 'bg-brand-navy/5'} ${meta.text || 'text-brand-navy'} rounded-2xl flex items-center justify-center font-heading font-extrabold text-lg`}>
                      G{g.grade}
                    </div>
                    <h5 className="font-heading font-bold text-base text-brand-navy">
                      Grade {g.grade} Classroom
                    </h5>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-500">Students</span>
                        <span className="text-brand-navy font-bold">{g.studentCount}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-500">Rubric scored</span>
                        <span className={g.gradedStudents > 0 ? 'text-brand-teal font-extrabold' : 'text-gray-400'}>{p}%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mt-1">
                        <div className="bg-[#1A7A6E] h-full rounded-full" style={{ width: `${p}%` }}></div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setInspectingGrade(g.grade)}
                    className="mt-6 w-full bg-[#1B3A6B] hover:bg-[#C8962E] text-white font-bold text-xs py-2.5 rounded-xl transition-all duration-300 cursor-pointer shadow-sm"
                  >
                    Inspect Classroom
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity Feed (Admin) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-heading font-extrabold text-lg text-brand-navy border-l-4 border-[#C8962E] pl-3">
            Live Activity Feed
          </h4>
          <button
            onClick={() => onNavigate('Activity Log')}
            className="text-xs font-bold text-brand-teal hover:text-brand-navy flex items-center gap-1 cursor-pointer"
          >
            View All <span>→</span>
          </button>
        </div>
        {recentActivities.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-8 text-center">
            <p className="text-xs font-semibold text-slate-400">No recent activity yet. Actions will appear here as they happen.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {recentActivities.map((a) => (
              <div key={a.id} className="p-4 flex gap-3 hover:bg-slate-50/60 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-brand-teal border border-teal-100 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2">{a.description}</p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {a.actor_name} • {new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className="hidden sm:inline-flex shrink-0 h-fit px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize bg-slate-50 text-slate-600 border-slate-200">
                  {a.entity_type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {inspected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setInspectingGrade(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/20 uppercase tracking-wider">
                  Classroom Audit
                </span>
                <h3 className="font-heading font-extrabold text-2xl text-brand-navy mt-2">
                  Grade {inspected.grade} Analytics
                </h3>
                <p className="text-xs text-gray-400 mt-1">Live overview of classroom rubric completion</p>
              </div>

              <div className="divide-y divide-gray-100 bg-brand-grey rounded-2xl border border-gray-200/50 overflow-hidden">
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Registered Students</span>
                  <span className="text-brand-navy font-bold">{inspected.studentCount}</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Rubric Completed</span>
                  <span className="text-brand-teal font-extrabold">{inspectedPct}%</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Grades Scored</span>
                  <span className="text-brand-navy font-bold">{inspected.gradedStudents} students</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Workbooks in Library</span>
                  <span className="text-gray-400 font-medium">{inspected.contentCount}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setInspectingGrade(null)}
                  className="flex-1 border-2 border-slate-300 text-slate-500 hover:border-slate-400 font-bold py-3 px-4 rounded-xl transition-all duration-300 text-xs cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => { setInspectingGrade(null); onNavigate('User Management'); }}
                  className="flex-1 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 text-xs cursor-pointer shadow-md"
                >
                  View Teachers
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const AdminDashboardLabels = {
  4: { module: 'Emotional Resilience Basics', text: 'text-brand-teal', bg: 'bg-teal-50' },
  5: { module: 'Conflict Resolution', text: 'text-brand-gold', bg: 'bg-amber-50' },
  6: { module: 'Adaptive Thinking', text: 'text-[#1A7A6E]', bg: 'bg-slate-100' },
  7: { module: 'Media Literacy', text: 'text-brand-navy', bg: 'bg-blue-50' },
  8: { module: 'Self-Regulation', text: 'text-brand-teal', bg: 'bg-teal-50' },
  9: { module: 'Leadership', text: 'text-[#C8962E]', bg: 'bg-amber-50' },
};

export default AdminDashboardContent;