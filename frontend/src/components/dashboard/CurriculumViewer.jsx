import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { GRADE_NUMBERS } from '../../constants/grades';

const API = import.meta.env.VITE_API_URL;

/**
 * CurriculumViewer component
 * Renders grade-based curriculum workbooks (Grades 3-12) with role-based access control.
 * Content is loaded from the backend content_library.
 *
 * @param {Object} props
 * @param {Object} props.user - Logged-in user information
 * @param {string} props.token - JWT token for authenticated API and file requests
 */
function CurriculumViewer({ user, token }) {
  const role = user?.role || 'teacher';
  const assignedGrade = user?.assignedGrade || user?.assigned_grade || 5;

  const [selectedGrade, setSelectedGrade] = useState(role === 'admin' ? 5 : assignedGrade);
  const [selectedWorkbook, setSelectedWorkbook] = useState(null);
  const [workbooks, setWorkbooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin upload form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadTerm, setUploadTerm] = useState('Term 1');
  const [uploadModule, setUploadModule] = useState('Module 1');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadGrade, setUploadGrade] = useState('5');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/api/content?grade=${selectedGrade}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setWorkbooks(res.ok ? await res.json() : []);
      } catch {
        setWorkbooks([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, selectedGrade]);

  const handleUploadWorkbook = async (e) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadTerm.trim() || !uploadModule.trim() || !uploadDescription.trim()) {
      toast.error('Please fill out all workbook details.');
      return;
    }
    if (!uploadFile) {
      toast.error('Please select a PDF file to upload.');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      const base64 = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = reject;
        reader.readAsDataURL(uploadFile);
      });

      const res = await fetch(`${API}/api/content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          grade: uploadGrade,
          title: uploadTitle.trim(),
          term: uploadTerm.trim(),
          module_number: uploadModule.trim(),
          description: uploadDescription.trim(),
          fileBase64: base64,
          fileName: uploadFile.name,
        }),
      });
      if (!res.ok) throw new Error('Failed to upload workbook.');
      const saved = await res.json();
      setWorkbooks((prev) => [saved, ...prev]);
      toast.success(`Workbook "${saved.title}" uploaded & saved successfully to Grade ${saved.grade}!`, { icon: '📚' });
      setUploadTitle('');
      setUploadDescription('');
      setUploadFile(null);
      const fileInput = document.getElementById('workbook-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      toast.error(err.message || 'Failed to upload workbook.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteWorkbook = async (id) => {
    if (!window.confirm('Delete this workbook?')) return;
    try {
      const res = await fetch(`${API}/api/content/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete.');
      setWorkbooks((prev) => prev.filter((w) => w.id !== id));
      toast.success('Workbook deleted.', { duration: 3000 });
    } catch {
      toast.error('Could not delete workbook.', { duration: 3000 });
    }
  };

  const handleOpenWorkbook = (workbook) => {
    if (role === 'admin' || workbook.grade === assignedGrade) {
      setSelectedWorkbook(workbook);
    } else {
      toast.error('Access Restricted: Out of Assigned Grade.');
    }
  };

  // Secure PDF URL with auth token for embedding
  const workbookPdfUrl = selectedWorkbook?.pdf_url
    ? `${API}${selectedWorkbook.pdf_url}?token=${encodeURIComponent(token)}`
    : null;

  // 1. READING MODE VIEW
  if (selectedWorkbook) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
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
                {selectedWorkbook.term || 'Term 1'} • {selectedWorkbook.module_number || 'Module 1'} • Grade {selectedWorkbook.grade} Curriculum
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

        <div className="w-full bg-[#1B3A6B] p-2 md:p-4 rounded-3xl border-2 border-brand-navy shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-teal via-brand-gold to-brand-teal"></div>
          <div className="w-full min-h-[80vh] h-[80vh] bg-white rounded-2xl overflow-hidden relative">
            {workbookPdfUrl ? (
              <object
                data={`${workbookPdfUrl}#toolbar=0`}
                type="application/pdf"
                className="w-full h-full min-h-[80vh]"
              >
                <iframe
                  src={`${workbookPdfUrl}#toolbar=0`}
                  className="w-full h-full min-h-[80vh]"
                  title="Curriculum Workbook Viewer"
                />
              </object>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-center px-6">
                <div className="text-4xl">📄</div>
                <p className="text-sm text-gray-500 font-semibold">No PDF attached to this workbook.</p>
                <p className="text-xs text-gray-400">The admin uploaded this entry without a workbook file.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. DISCOVERY & MANAGEMENT VIEW
  const isAuthorized = role === 'admin' || selectedGrade === assignedGrade;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ CURRICULUM CENTRAL PORTAL ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Access, view, and manage interactive student workbooks across grades.
          </p>
        </div>

        <div className="flex items-center gap-3 self-center">
          <label className="text-xs font-bold text-brand-navy whitespace-nowrap">
            Select Grade:
          </label>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {GRADE_NUMBERS.map((gr) => (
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

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-brand-navy">Target Grade</label>
              <select
                value={uploadGrade}
                onChange={(e) => setUploadGrade(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-sm cursor-pointer"
              >
                {GRADE_NUMBERS.map(g => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>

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

            <div className="md:col-span-12 flex justify-end">
              <button
                type="submit"
                disabled={uploading}
                className="bg-[#1A7A6E] hover:bg-brand-navy text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Upload & Save Workbook'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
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

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div></div>
        ) : workbooks.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-12 text-center shadow-inner">
            <p className="text-sm font-semibold text-slate-500">
              No workbooks found for Grade {selectedGrade} at this time.
            </p>
            {role === 'admin' && (
              <p className="text-xs text-gray-400 mt-2">
                Upload a Grade {selectedGrade} workbook from the panel above to see it here.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workbooks.map((workbook) => (
              <div
                key={workbook.id}
                className={`bg-white rounded-3xl p-6 border flex flex-col justify-between transition-all duration-300 relative group shadow-sm ${
                  isAuthorized
                    ? 'border-brand-teal/40 hover:border-brand-teal/80 ring-2 ring-brand-teal/5 hover:shadow-xl hover:-translate-y-1'
                    : 'bg-gray-100/70 border-gray-200 filter grayscale opacity-75'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isAuthorized
                        ? 'bg-teal-50 text-brand-teal border-teal-100'
                        : 'bg-gray-200 text-gray-500 border-gray-300'
                    }`}>
                      {workbook.term || 'Term 1'} • {workbook.module_number || 'Module 1'}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400">
                      G{workbook.grade}
                    </span>
                  </div>

                  <h4 className="font-heading font-extrabold text-lg text-brand-navy leading-snug">
                    {workbook.title}
                  </h4>

                  <p className="text-xs text-gray-500 leading-relaxed font-medium">
                    {workbook.description}
                  </p>
                </div>

                <div className={`mt-6 border-t border-slate-100 pt-4 flex items-center justify-between ${role === 'admin' ? '' : ''}`}>
                  <span className="text-[9px] font-semibold text-slate-400">
                    {workbook.pdf_url ? 'Format: Interactive PDF' : 'Format: No file attached'}
                  </span>

                  <div className="flex items-center gap-2">
                    {role === 'admin' && (
                      <button
                        onClick={() => handleDeleteWorkbook(workbook.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1.5"
                        title="Delete workbook"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CurriculumViewer;