import { useState } from 'react';

function TeacherDashboardContent({ user }) {
  const [modalType, setModalType] = useState(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header Tag */}
      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
          [ MY CLASSROOM PORTAL • GRADE 5 (ASSIGNED) ]
        </h3>
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Teacher Portal</span>
      </div>

      {/* Strictly Filtered 3-Card Discovery Grid (grid-cols-1 md:grid-cols-3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Card 1: My Assigned Workbook */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-[#1A7A6E] uppercase tracking-wider bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                Assigned Workbook
              </span>
              <div className="text-gray-400 group-hover:text-brand-teal transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">Grade 5 - Resilient Minds (Term 1)</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Curriculum PDF includes workbook lessons on conflict resolution, respectful dialogue, and communication safety.
            </p>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              Format: Interactive PDF
            </span>
            <button 
              onClick={() => setModalType('pdf')}
              className="bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              Open PDF Reader
            </button>
          </div>
        </div>

        {/* Card 2: My Class Assessment Status */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                Assessment Status
              </span>
              <span className="inline-flex items-center text-[10px] font-bold text-brand-teal uppercase">
                68.5% Scored
              </span>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">My Class Assessment Status</h4>
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold text-gray-600">
                <span>Rubric Tracking</span>
                <span className="text-brand-navy font-extrabold">24 / 35 Students Graded in Rubric</span>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden shadow-inner">
                <div className="bg-[#1A7A6E] h-full rounded-full transition-all duration-500" style={{ width: '68.5%' }}></div>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              Compliance: In Progress
            </span>
            <button 
              onClick={() => setModalType('grading')}
              className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              Continue Grading
            </button>
          </div>
        </div>

        {/* Card 3: My Resource Kit */}
        <div className="bg-[#F5F5F5] rounded-3xl p-6 border border-gray-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                Lesson Kits
              </span>
              <div className="text-gray-400 group-hover:text-brand-gold transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <h4 className="font-heading font-extrabold text-lg text-brand-navy">My Resource Kit</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Teacher Facilitation Guide & Lesson Plans, classroom activities, and peer-mediation feedback templates.
            </p>
          </div>
          <div className="mt-8 border-t border-gray-200/50 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400">
              Updated: 2 days ago
            </span>
            <button 
              onClick={() => setModalType('resources')}
              className="bg-[#1B3A6B] hover:bg-[#C8962E] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
            >
              View Resources
            </button>
          </div>
        </div>

      </div>

      {/* Interactive Mock Modal Popups */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in zoom-in-95 duration-200">
            
            <button
              onClick={() => setModalType(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-4">
              {modalType === 'pdf' && (
                <>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                    PDF Reader Mock
                  </span>
                  <h3 className="font-heading font-extrabold text-xl text-brand-navy">Grade 5 Workbook Viewer</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    [ Mock PDF Reader Open: Grade 5 - Resilient Minds Term 1 Workbook ]
                  </p>
                  <div className="p-4 bg-brand-grey border border-gray-200/50 rounded-2xl text-center font-mono text-[10px] text-gray-400">
                    PDF CONTENT PREVIEW • PAGE 1 OF 64
                  </div>
                </>
              )}

              {modalType === 'grading' && (
                <>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/20">
                    Assessment Action
                  </span>
                  <h3 className="font-heading font-extrabold text-xl text-brand-navy">Rubric Entry Portal</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Opening the grading interface for Grade 5 students. You have graded 24 out of 35 students.
                  </p>
                  <div className="p-4 bg-brand-grey border border-gray-200/50 rounded-2xl text-center font-mono text-[10px] text-gray-400">
                    REDIRECTING TO ASSESSMENT RUBRIC PANEL...
                  </div>
                </>
              )}

              {modalType === 'resources' && (
                <>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                    Lesson Guides
                  </span>
                  <h3 className="font-heading font-extrabold text-xl text-brand-navy">Resource File Drawer</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Loading Teacher Facilitation Guides, lesson slide decks, and printable handouts.
                  </p>
                  <div className="p-4 bg-brand-grey border border-gray-200/50 rounded-2xl text-center font-mono text-[10px] text-gray-400">
                    LOADING RESOURCES METADATA...
                  </div>
                </>
              )}

              <button
                onClick={() => setModalType(null)}
                className="w-full bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 text-xs cursor-pointer shadow-md"
              >
                Close Drawer
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default TeacherDashboardContent;
