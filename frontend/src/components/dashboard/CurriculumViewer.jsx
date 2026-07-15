import { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * CurriculumViewer component
 * Renders grade-based curriculum workbooks (Grades 4-9) with role-based access control.
 * 
 * @param {Object} props
 * @param {Object} props.user - Logged-in user information (expects role and assignedGrade/assigned_grade)
 */
function CurriculumViewer({ user }) {
  const role = user?.role || 'teacher';
  const assignedGrade = user?.assignedGrade || user?.assigned_grade || 5;

  // Selected grade in top selector (defaults to teacher's assigned grade, or 4 for admins)
  const [selectedGrade, setSelectedGrade] = useState(role === 'admin' ? 5 : assignedGrade);
  const [selectedWorkbook, setSelectedWorkbook] = useState(null);

  // Initial Curriculum data containing required details (Grades 4 to 9)
  const [workbooks, setWorkbooks] = useState([
    {
      id: 'w4-1',
      grade: 4,
      title: "Emotional Resilience Basics",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Learn to identify primary emotions and build basic stress coping strategies."
    },
    {
      id: 'w4-2',
      grade: 4,
      title: "Active Collaboration & Empathy",
      term: "Term 1",
      moduleNumber: "Module 2",
      description: "Practical exercises to foster teamwork, cooperation, and empathetic communication."
    },
    {
      id: 'w5-1',
      grade: 5,
      title: "Conflict Resolution & Safety",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Comprehensive lessons on peer conflict resolution, respectful dialogue, and communication safety."
    },
    {
      id: 'w5-2',
      grade: 5,
      title: "Identity & Teamwork Dynamics",
      term: "Term 1",
      moduleNumber: "Module 2",
      description: "Explores personal boundaries, self-respect, and navigating team-based tasks."
    },
    {
      id: 'w6-1',
      grade: 6,
      title: "Adaptive Problem Solving",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Developing logical analysis and negotiation skills for resolving group disputes."
    },
    {
      id: 'w7-1',
      grade: 7,
      title: "Media Literacy & Cyber Safety",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Navigating digital information safely and recognizing online misinformation."
    },
    {
      id: 'w8-1',
      grade: 8,
      title: "Self-Regulation & Mindfulness",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Advanced techniques for managing academic stress and peer-pressure coping mechanisms."
    },
    {
      id: 'w9-1',
      grade: 9,
      title: "Leadership & Civic Action",
      term: "Term 1",
      moduleNumber: "Module 1",
      description: "Empowering educators and students to drive collaborative community change projects."
    }
  ]);

  // Admin upload form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadTerm, setUploadTerm] = useState('Term 1');
  const [uploadModule, setUploadModule] = useState('Module 1');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadGrade, setUploadGrade] = useState('5');
  const [uploadFile, setUploadFile] = useState(null);

  // Handle Admin uploads
  const handleUploadWorkbook = (e) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadTerm.trim() || !uploadModule.trim() || !uploadDescription.trim()) {
      toast.error("Please fill out all workbook details.");
      return;
    }
    if (!uploadFile) {
      toast.error("Please select a PDF file to upload.");
      return;
    }

    const newWorkbook = {
      id: `w-custom-${Date.now()}`,
      grade: parseInt(uploadGrade, 10),
      title: uploadTitle.trim(),
      term: uploadTerm.trim(),
      moduleNumber: uploadModule.trim(),
      description: uploadDescription.trim()
    };

    setWorkbooks(prev => [...prev, newWorkbook]);
    toast.success(`Workbook "${uploadTitle}" uploaded & saved successfully to Grade ${uploadGrade}!`, {
      icon: '📚'
    });

    // Reset Form
    setUploadTitle('');
    setUploadDescription('');
    setUploadFile(null);
    // Reset file input element visually
    const fileInput = document.getElementById('workbook-file-input');
    if (fileInput) fileInput.value = '';
  };

  const handleOpenWorkbook = (workbook) => {
    // Admins have bypass access; Teachers must match their assigned grade
    if (role === 'admin' || workbook.grade === assignedGrade) {
      setSelectedWorkbook(workbook);
    } else {
      toast.error("Access Restricted: Out of Assigned Grade.");
    }
  };

  // Filter workbooks by the selected grade in the top bar
  const filteredWorkbooks = workbooks.filter(wb => wb.grade === selectedGrade);

  // 1. READING MODE VIEW
  if (selectedWorkbook) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Navigation & Control Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#F5F5F5] p-4 rounded-2xl border border-gray-200/50 gap-4 shadow-sm">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSelectedWorkbook(null)}
              className="bg-white hover:bg-gray-100 text-[#1B3A6B] font-bold text-xs px-4 py-2.5 rounded-xl border border-gray-200 transition-all duration-200 shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Curriculum
            </button>
            <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>
            <div>
              <h3 className="font-heading font-extrabold text-sm md:text-base text-brand-navy">
                {selectedWorkbook.title}
              </h3>
              <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                {selectedWorkbook.term} • {selectedWorkbook.moduleNumber} • Grade {selectedWorkbook.grade} Curriculum
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <span className="text-[10px] font-bold text-brand-teal uppercase bg-teal-50 border border-teal-100 px-2.5 py-1 rounded-full">
              Secure PDF Viewer
            </span>
            <span className="text-[10px] font-bold text-[#C8962E] uppercase bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full">
              Protected Material
            </span>
          </div>
        </div>

        {/* Central PDF Container */}
        <div className="w-full bg-[#1B3A6B] p-2 md:p-4 rounded-3xl border-2 border-brand-navy shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-teal via-brand-gold to-brand-teal"></div>
          <div className="w-full min-h-[80vh] h-[80vh] bg-white rounded-2xl overflow-hidden relative">
            <object
              data="/dummy-workbook.pdf#toolbar=0"
              type="application/pdf"
              className="w-full h-full min-h-[80vh]"
            >
              <iframe
                src="/dummy-workbook.pdf#toolbar=0"
                className="w-full h-full min-h-[80vh]"
                title="Curriculum Workbook Viewer"
              />
            </object>
          </div>
        </div>
      </div>
    );
  }

  // 2. DISCOVERY & MANAGEMENT VIEW
  // Determine if selected grade is authorized for the active teacher user
  const isAuthorized = role === 'admin' || selectedGrade === assignedGrade;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <Toaster position="top-right" />

      {/* Top Bar Layout with Header and Global Grade Selector */}
      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ CURRICULUM CENTRAL PORTAL ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Access, view, and manage interactive student workbooks across grades.
          </p>
        </div>

        {/* Global Grade Selector */}
        <div className="flex items-center gap-3 self-center">
          <label className="text-xs font-bold text-brand-navy whitespace-nowrap">
            Select Grade:
          </label>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[4, 5, 6, 7, 8, 9].map((gr) => (
              <button
                key={gr}
                onClick={() => setSelectedGrade(gr)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                  selectedGrade === gr
                    ? 'bg-[#1B3A6B] text-white shadow-sm'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                G{gr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ADMIN CONTROLS PANEL (Upload Workbook) */}
      {role === 'admin' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h4 className="font-heading font-extrabold text-sm text-brand-navy flex items-center gap-2">
              <svg className="w-4.5 h-4.5 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              Upload New Curriculum Workbook
            </h4>
            <span className="text-[9px] font-extrabold text-brand-teal uppercase bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
              Admin Privilege
            </span>
          </div>

          <form onSubmit={handleUploadWorkbook} className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Title (Span 6) */}
            <div className="md:col-span-6 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Workbook Title</label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Emotional Resilience Basics"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-inner font-medium"
              />
            </div>

            {/* Term (Span 3) */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Term</label>
              <select
                value={uploadTerm}
                onChange={(e) => setUploadTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-sm cursor-pointer"
              >
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>

            {/* Module Number (Span 3) */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Module Number</label>
              <select
                value={uploadModule}
                onChange={(e) => setUploadModule(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-sm cursor-pointer"
              >
                <option value="Module 1">Module 1</option>
                <option value="Module 2">Module 2</option>
                <option value="Module 3">Module 3</option>
                <option value="Module 4">Module 4</option>
              </select>
            </div>

            {/* Description (Span 6) */}
            <div className="md:col-span-6 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Brief Description</label>
              <textarea
                rows="2"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Give a short summary of 1-2 sentences explaining workbook lessons..."
                className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-inner font-medium"
              />
            </div>

            {/* Grade Target (Span 3) */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Target Grade</label>
              <select
                value={uploadGrade}
                onChange={(e) => setUploadGrade(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-sm cursor-pointer"
              >
                {[4, 5, 6, 7, 8, 9].map(g => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>

            {/* File Input (Span 3) */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy font-heading">Workbook File (PDF)</label>
              <input
                id="workbook-file-input"
                type="file"
                accept=".pdf"
                onChange={(e) => setUploadFile(e.target.files[0])}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-teal-50 file:text-brand-teal hover:file:bg-teal-100 cursor-pointer file:cursor-pointer"
              />
            </div>

            {/* Form Submit Button (Span 12) */}
            <div className="md:col-span-12 flex justify-end">
              <button
                type="submit"
                className="bg-[#1A7A6E] hover:bg-brand-navy text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
              >
                Upload & Save Workbook
              </button>
            </div>

          </form>
        </div>
      )}

      {/* GRIDS & CARDS DISPLAY */}
      <div className="space-y-4">
        
        {/* Helper Banner for Teachers */}
        {role === 'teacher' && (
          <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
            isAuthorized 
              ? 'bg-teal-50 border-teal-200 text-teal-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
              <span>
                {isAuthorized 
                  ? `Authorized Access: Viewing Grade ${selectedGrade} workbooks for your classroom.` 
                  : `Locked Content: You are assigned to Grade ${assignedGrade}. Viewing Grade ${selectedGrade} content is restricted.`
                }
              </span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest">
              Class Portal
            </span>
          </div>
        )}

        {/* Workbook Cards Grid */}
        {filteredWorkbooks.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-12 text-center shadow-inner">
            <p className="text-sm font-semibold text-slate-500">
              No workbooks found for Grade {selectedGrade} at this time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkbooks.map((workbook) => (
              <div
                key={workbook.id}
                className={`bg-white rounded-3xl p-6 border flex flex-col justify-between transition-all duration-300 relative group shadow-sm ${
                  isAuthorized
                    ? 'border-brand-teal/40 hover:border-brand-teal/80 ring-2 ring-brand-teal/5 hover:shadow-xl hover:-translate-y-1'
                    : 'bg-gray-100/70 border-gray-200 filter grayscale opacity-75'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Badge Header */}
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isAuthorized
                        ? 'bg-teal-50 text-brand-teal border-teal-100'
                        : 'bg-gray-200 text-gray-500 border-gray-300'
                    }`}>
                      {workbook.term} • {workbook.moduleNumber}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400">
                      G{workbook.grade}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="font-heading font-extrabold text-lg text-brand-navy leading-snug">
                    {workbook.title}
                  </h4>

                  {/* Description */}
                  <p className="text-xs text-gray-500 leading-relaxed font-medium">
                    {workbook.description}
                  </p>
                </div>

                {/* Footer and Action button */}
                <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
                  <span className="text-[9px] font-semibold text-slate-400">
                    Format: Interactive PDF
                  </span>

                  {isAuthorized ? (
                    <button
                      onClick={() => handleOpenWorkbook(workbook)}
                      className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4.5 py-2.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
                    >
                      Open PDF
                    </button>
                  ) : (
                    <span className="bg-gray-300 text-gray-500 border border-gray-300/40 font-extrabold text-[10px] px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-not-allowed select-none">
                      🔒 Locked - Out of Assigned Grade
                    </span>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}

export default CurriculumViewer;
