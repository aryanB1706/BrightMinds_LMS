import { useState } from 'react';

function AdminDashboardContent({ user }) {
  const [inspectingGrade, setInspectingGrade] = useState(null);

  // Mock analytics data for grades inspection
  const gradeAnalytics = {
    4: {
      activeStudents: 32,
      rubricCompleted: '82%',
      lastActive: '12 mins ago',
      topModule: 'Resilient Minds - Module 1',
    },
    5: {
      activeStudents: 35,
      rubricCompleted: '68%',
      lastActive: '5 mins ago',
      topModule: 'Respectful Voices - Module 2',
    },
    6: {
      activeStudents: 28,
      rubricCompleted: '85%',
      lastActive: '1 hour ago',
      topModule: 'Inclusive Leadership - Module 3',
    },
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Header Tag */}
      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#C8962E] tracking-wider uppercase">
          [ ADMINISTRATIVE COMMAND CENTER • ASCENDIA GLOBAL NETWORK ]
        </h3>
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Admin Portal</span>
      </div>

      {/* Top High-Level KPI Cards (3-Column Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* KPI 1: Total Roster Strength */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold text-[#1B3A6B] uppercase tracking-widest bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
              Roster Strength
            </span>
            <div className="text-[#C8962E] p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-heading font-black text-brand-navy">18 / 2</h4>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">
              18 Active Teachers / 2 Deactivated
            </p>
          </div>
        </div>

        {/* KPI 2: School Rubric Compliance */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold text-brand-teal uppercase tracking-widest bg-teal-50 border border-teal-100 px-2.5 py-1 rounded-full">
              Compliance
            </span>
            <div className="text-[#C8962E] p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-heading font-black text-brand-navy">78%</h4>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">
              78% Overall Rubric Data Entered
            </p>
          </div>
        </div>

        {/* KPI 3: Active Dispatches */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold text-brand-gold uppercase tracking-widest bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full">
              Dispatches Status
            </span>
            <div className="text-[#C8962E] p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-heading font-black text-brand-navy">Active</h4>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">
              Grade 4, 5 & 6 Modules Live
            </p>
          </div>
        </div>

      </div>

      {/* Multi-Class Inspection Grid */}
      <div className="space-y-4 pt-4">
        <h4 className="font-heading font-extrabold text-lg text-brand-navy border-l-4 border-[#C8962E] pl-3">
          Multi-Class Inspection Roster
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[4, 5, 6].map((grade) => (
            <div 
              key={grade} 
              className="bg-white rounded-3xl p-6 border border-gray-200/60 shadow-sm hover:shadow-md hover:border-brand-gold/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 bg-brand-navy/5 text-brand-navy rounded-2xl flex items-center justify-center font-heading font-extrabold text-lg">
                  G{grade}
                </div>
                <h5 className="font-heading font-bold text-base text-brand-navy">
                  Grade {grade} Classroom
                </h5>
                <p className="text-xs text-gray-500">
                  Monitor compliance metrics, module dispatches, and grading activity for Grade {grade} teachers.
                </p>
              </div>

              <button
                onClick={() => setInspectingGrade(grade)}
                className="mt-6 w-full bg-[#1B3A6B] hover:bg-[#C8962E] text-white font-bold text-xs py-2.5 rounded-xl transition-all duration-300 cursor-pointer shadow-sm"
              >
                Inspect Classroom
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Inspection Modal Overlay */}
      {inspectingGrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in zoom-in-95 duration-200">
            
            <button
              onClick={() => setInspectingGrade(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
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
                  Grade {inspectingGrade} Analytics
                </h3>
                <p className="text-xs text-gray-400 mt-1">Live overview of classroom module completion</p>
              </div>

              <div className="divide-y divide-gray-100 bg-brand-grey rounded-2xl border border-gray-200/50 overflow-hidden">
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Active Students</span>
                  <span className="text-brand-navy font-bold">{gradeAnalytics[inspectingGrade].activeStudents} Students</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Rubric Completed</span>
                  <span className="text-brand-teal font-extrabold">{gradeAnalytics[inspectingGrade].rubricCompleted}</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Top Performing Module</span>
                  <span className="text-brand-navy font-bold">{gradeAnalytics[inspectingGrade].topModule}</span>
                </div>
                <div className="p-4 flex justify-between text-xs font-semibold">
                  <span className="text-gray-500">Last Roster Activity</span>
                  <span className="text-gray-400 font-medium">{gradeAnalytics[inspectingGrade].lastActive}</span>
                </div>
              </div>

              <button
                onClick={() => setInspectingGrade(null)}
                className="w-full bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 text-xs cursor-pointer shadow-md"
              >
                Close Audit Inspection
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminDashboardContent;
