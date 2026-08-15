import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL;

function TeacherDashboardContent({ user, token, onNavigate }) {
  const [stats, setStats] = useState(null);
  const grade = user?.assignedGrade || user?.assigned_grade || 5;

  useEffect(() => {
    fetch(`${API}/api/dashboard/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then(setStats)
      .catch(() => setStats(null));
  }, [token]);

  const studentCount = stats?.studentCount ?? 0;
  const gradedStudents = stats?.gradedStudents ?? 0;
  const contentCount = stats?.contentCount ?? 0;
  const resourceCount = stats?.resourceCount ?? 0;
  const pct = studentCount > 0 ? Math.round((gradedStudents / studentCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">

      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
          [ MY CLASSROOM PORTAL • GRADE {grade} (ASSIGNED) ]
        </h3>
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Teacher Portal</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Card 1: Assigned Workbooks */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-[#1A7A6E] uppercase tracking-wider bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                Curriculum
              </span>
              <span className="text-xl font-heading font-extrabold text-brand-navy">{contentCount}</span>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">Grade {grade} Workbooks</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              {contentCount > 0
                ? `${contentCount} workbook(s) are available for Grade ${grade} in the curriculum library.`
                : 'No workbooks have been uploaded for Grade 5 yet. Check back later.'}
            </p>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              Format: Interactive PDF
            </span>
            <button
              onClick={() => onNavigate('Contents')}
              className="bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              Open Curriculum
            </button>
          </div>
        </div>

        {/* Card 2: Assessment Status */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                Assessment Status
              </span>
              <span className="inline-flex items-center text-[10px] font-bold text-brand-teal uppercase">
                {pct}% Scored
              </span>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">My Class Assessment Status</h4>
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold text-gray-600">
                <span>Rubric Tracking</span>
                <span className="text-brand-navy font-extrabold">{gradedStudents} / {studentCount} Students Graded</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden shadow-inner">
                <div className="bg-[#1A7A6E] h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              {studentCount > 0 && gradedStudents === 0 ? 'Not started yet' : 'Compliance: In Progress'}
            </span>
            <button
              onClick={() => onNavigate('Assessment Rubric')}
              className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              Continue Grading
            </button>
          </div>
        </div>

        {/* Card 3: Resource Kit */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                Lesson Kits
              </span>
              <div className="text-gray-400 group-hover:text-brand-gold transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">My Resource Kit</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              {resourceCount > 0
                ? `${resourceCount} facilitator guide(s), activities and quizzes available for Grade ${grade}.`
                : 'No resources are available for Grade 5 yet.'}
            </p>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              Grade {grade} resource bank
            </span>
            <button
              onClick={() => onNavigate('Resources')}
              className="bg-[#1B3A6B] hover:bg-[#C8962E] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              View Resources
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default TeacherDashboardContent;