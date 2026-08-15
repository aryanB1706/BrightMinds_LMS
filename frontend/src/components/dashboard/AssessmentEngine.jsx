import { useState, useMemo, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { GRADE_LABELS } from '../../constants/grades';

const API = import.meta.env.VITE_API_URL;

const SKILL_AREAS = [
  {
    id: 'communication', label: 'Communication', startIndex: 0,
    color: 'border-l-[#1A7A6E]', bgLight: 'bg-teal-50/30',
    questions: [
      'Speaks clearly and articulates thoughts effectively',
      'Listens actively and responds appropriately to speakers',
      'Uses appropriate vocabulary and tone for the context',
      'Organizes ideas logically in verbal and written expression',
      'Demonstrates non-verbal communication awareness (eye contact, body language)',
    ],
  },
  {
    id: 'collaboration', label: 'Collaboration', startIndex: 5,
    color: 'border-l-[#1B3A6B]', bgLight: 'bg-blue-50/30',
    questions: [
      'Works cooperatively and productively in group settings',
      'Contributes equally to team tasks and discussions',
      'Respects diverse perspectives and resolves disagreements constructively',
      'Takes responsibility for assigned roles and group deliverables',
      'Encourages and supports peers to achieve shared goals',
    ],
  },
  {
    id: 'criticalThinking', label: 'Critical Thinking', startIndex: 10,
    color: 'border-l-[#C8962E]', bgLight: 'bg-amber-50/30',
    questions: [
      'Analyzes information objectively before forming conclusions',
      'Identifies patterns, relationships, and underlying assumptions',
      'Evaluates evidence and distinguishes fact from opinion',
      'Constructs logical arguments supported by reasoning and evidence',
      'Reflects on own thinking and considers alternative viewpoints',
    ],
  },
  {
    id: 'creativity', label: 'Creativity', startIndex: 15,
    color: 'border-l-[#1A7A6E]', bgLight: 'bg-teal-50/30',
    questions: [
      'Generates original and innovative ideas',
      'Approaches problems from multiple perspectives',
      'Shows willingness to experiment and take creative risks',
      'Elaborates on ideas to enhance depth and quality',
      'Connects unrelated concepts to form novel solutions',
    ],
  },
  {
    id: 'emotionalAgility', label: 'Emotional Agility', startIndex: 20,
    color: 'border-l-[#1B3A6B]', bgLight: 'bg-blue-50/30',
    questions: [
      'Recognizes and labels own emotions accurately',
      'Regulates emotional responses in challenging situations',
      'Demonstrates empathy towards feelings of others',
      'Recovers positively from setbacks or disappointments',
      'Expresses emotions in a constructive and appropriate manner',
    ],
  },
  {
    id: 'mindfulness', label: 'Mindfulness', startIndex: 25,
    color: 'border-l-[#C8962E]', bgLight: 'bg-amber-50/30',
    questions: [
      'Demonstrates focused attention during tasks and activities',
      'Shows awareness of present-moment experiences',
      'Practices non-judgmental observation of thoughts and feelings',
      'Displays patience and calmness in stressful situations',
      'Engages in self-reflection and mindful awareness practices',
    ],
  },
  {
    id: 'selfLearning', label: 'Self-Learning Ability', startIndex: 30,
    color: 'border-l-[#1A7A6E]', bgLight: 'bg-teal-50/30',
    questions: [
      'Takes initiative to learn new concepts independently',
      'Sets personal learning goals and works toward them',
      'Effectively uses resources for self-directed learning',
      'Persists through challenges encountered during learning',
      'Self-assesses progress and adjusts learning strategies',
    ],
  },
];

const INTERPRETATION_BANDS = [
  { min: 7, max: 21, label: 'Nascent', description: 'Skill not yet consistently demonstrated; targeted intervention recommended', color: 'bg-red-100 text-red-700 border-red-200' },
  { min: 21, max: 42, label: 'Developing', description: 'Skill emerging with facilitation support; monitor and encourage', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { min: 42, max: 56, label: 'Proficient', description: 'Skill demonstrated independently and consistently; positive reinforcement', color: 'bg-teal-100 text-teal-700 border-teal-200' },
  { min: 56, max: 70, label: 'Advanced', description: 'Skill applied with mastery; student can serve as peer model', color: 'bg-brand-navy/10 text-brand-navy border-brand-navy/20' },
];

const MOCK_PERIODS = ['Term 1', 'Term 2', 'Term 3', 'Annual'];
const MOCK_YEARS = ['2025-2026', '2026-2027'];

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold uppercase tracking-wider text-brand-navy">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-200">
        <option value="">{placeholder || `Select ${label}`}</option>
        {options.map((opt) => (<option key={opt} value={opt}>{opt}</option>))}
      </select>
    </div>
  );
}

const initialScores = () => Array(35).fill('');
const initialRemarks = () => {
  const r = {};
  SKILL_AREAS.forEach((area) => { r[area.id] = ''; });
  return r;
};

function getBand(total) {
  if (total < 7) return null;
  for (const band of INTERPRETATION_BANDS) {
    if (total >= band.min && total < band.max) return band;
    if (total === 70 && band.max === 70) return band;
  }
  return null;
}

function AssessmentEngine({ token }) {
  const [students, setStudents] = useState([]);

  const [filters, setFilters] = useState({
    class: '', section: '', studentName: '',
    assessmentPeriod: 'Term 1', academicYear: '2025-2026',
  });
  const [scores, setScores] = useState(initialScores());
  const [remarks, setRemarks] = useState(initialRemarks());
  const [isLocked, setIsLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [loadingSession, setLoadingSession] = useState(false);

  const [observations, setObservations] = useState({ strengths: '', improvements: '', recommendations: '' });
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [historicalSessions, setHistoricalSessions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [previousScores, setPreviousScores] = useState(null);

  const studentNames = useMemo(() => {
    return students.map((s) => ({ id: s.id, name: `${s.first_name} ${s.last_name}` }));
  }, [students]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/students`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setStudents(data))
      .catch(() => toast.error('Failed to load student list.'));
    fetch(`${API}/api/classes/grades`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setClasses(data))
      .catch(() => {});
    fetch(`${API}/api/classes/sections`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setSections(data))
      .catch(() => {});
  }, [token]);

  const loadDraftSession = useCallback(async (studentId) => {
    const { assessmentPeriod, academicYear } = filters;
    setLoadingSession(true);
    try {
      const res = await fetch(`${API}/api/assessment/draft/find?studentId=${studentId}&term=${assessmentPeriod}&academicYear=${academicYear}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.sessionId) {
        const sessionRes = await fetch(`${API}/api/assessment/${data.sessionId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          setScores(sessionData.scores);
          setCurrentSessionId(data.sessionId);
          setIsLocked(sessionData.session.status === 'submitted');
          if (sessionData.report) {
            setObservations({
              strengths: sessionData.report.strengths || '',
              improvements: sessionData.report.improvements || '',
              recommendations: sessionData.report.recommendations || '',
            });
          }
          toast('Existing draft loaded.', { icon: '📋', duration: 2000 });
        }
      } else {
        setScores(initialScores());
        setCurrentSessionId(null);
        setIsLocked(false);
        setObservations({ strengths: '', improvements: '', recommendations: '' });
      }
    } catch {
      toast.error('Failed to load existing draft.');
    } finally {
      setLoadingSession(false);
    }
  }, [filters, token]);

  const handleSelectStudent = (studentName) => {
    setFilters((prev) => ({ ...prev, studentName }));
    const student = studentNames.find((s) => s.name === studentName);
    if (student) {
      setSelectedStudentId(student.id);
      loadDraftSession(student.id);
    }
  };

  useEffect(() => {
    if (showHistory && selectedStudentId) {
      fetch(`${API}/api/assessment/sessions/${selectedStudentId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) {
            toast.error('Failed to load history (server error).');
            return [];
          }
          return res.json();
        })
        .then((data) => setHistoricalSessions(data))
        .catch(() => toast.error('Failed to load history.'));
    }
  }, [showHistory, selectedStudentId, token]);

  const handleScoreChange = (index, val) => {
    if (isLocked) return;
    if (val !== '') {
      const num = parseInt(val, 10);
      if (isNaN(num) || num < 1 || num > 10) return;
    }
    setScores((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleRemarksChange = (areaId, val) => {
    if (isLocked) return;
    setRemarks((prev) => ({ ...prev, [areaId]: val }));
  };

  const skillScores = useMemo(() => {
    return SKILL_AREAS.map((area) => {
      let sum = 0;
      for (let i = 0; i < 5; i++) {
        const val = parseInt(scores[area.startIndex + i], 10);
        if (!isNaN(val)) sum += val;
      }
      return { area, r: sum / 5 };
    });
  }, [scores]);

  const totalScore = useMemo(() => {
    return skillScores.reduce((acc, { r }) => acc + r, 0);
  }, [skillScores]);

  const band = getBand(totalScore);
  const allFilled = scores.every((s) => s !== '' && parseInt(s, 10) >= 1);
  const hasDraftData = scores.some((s) => s !== '');

  const apiCall = async (endpoint) => {
    if (!selectedStudentId) {
      toast.error('Please select a student first.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API}/api/assessment/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          studentId: selectedStudentId,
          scores,
          term: filters.assessmentPeriod,
          academicYear: filters.academicYear,
          className: filters.class,
          section: filters.section,
          strengths: observations.strengths,
          improvements: observations.improvements,
          recommendations: observations.recommendations,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed.');
      return data;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    try {
      const data = await apiCall('save');
      setCurrentSessionId(data.sessionId);
      setReportData(data);
      toast.success('Draft saved successfully! Progress preserved.', { duration: 3000 });
    } catch (err) {
      toast.error(err.message || 'Failed to save draft.');
    }
  };

  const handleLockSubmit = async () => {
    if (!selectedStudentId) {
      toast.error('Please select a student before submitting.', { duration: 3000 }); return;
    }
    if (!allFilled) {
      toast.error('All 35 indicator scores must be filled (1-10) before locking.', { duration: 4000 }); return;
    }
    try {
      const data = await apiCall('submit');
      setCurrentSessionId(data.sessionId);
      setIsLocked(true);
      setReportData(data);
      setObservations((prev) => ({
        ...prev,
        strengths: observations.strengths || '',
        improvements: observations.improvements || '',
        recommendations: observations.recommendations || '',
      }));
      toast.success('Assessment submitted successfully!', { duration: 5000 });
    } catch (err) {
      toast.error(err.message || 'Submission failed.');
    }
  };

  const handleViewReport = async () => {
    if (!currentSessionId && !selectedStudentId) {
      toast.error('No assessment data to generate report.'); return;
    }
    if (currentSessionId) {
      try {
        const res = await fetch(`${API}/api/assessment/${currentSessionId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setReportData({
            sessionId: currentSessionId,
            skillScores: data.skillScores,
            overallScore: data.skillScores.reduce((acc, s) => acc + parseFloat(s.computed_score || 0), 0),
            status: data.session.status,
            studentName: `${data.session.student_first_name} ${data.session.student_last_name}`,
            studentGrade: data.session.assigned_grade,
            studentRollNo: data.session.roll_no,
            term: data.session.term,
            academicYear: data.session.academic_year,
            studentId: data.session.student_id,
          });
          if (data.report) {
            setObservations({
              strengths: data.report.strengths || '',
              improvements: data.report.improvements || '',
              recommendations: data.report.recommendations || '',
            });
          }
          fetch(`${API}/api/assessment/previous-scores?studentId=${data.session.student_id}&sessionId=${currentSessionId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          })
            .then((r) => r.ok ? r.json() : { previousScores: null, hasPrevious: false })
            .then((pd) => setPreviousScores(pd))
            .catch(() => setPreviousScores({ previousScores: null, hasPrevious: false }));
        }
      } catch { toast.error('Failed to load report.'); }
    }
    setShowReport(true);
  };

  const handleReset = () => {
    if (isLocked) return;
    setScores(initialScores());
    setRemarks(initialRemarks());
    setObservations({ strengths: '', improvements: '', recommendations: '' });
    toast('Assessment form has been reset.', { icon: '↺', duration: 2000 });
  };

  const updateFilter = (key, val) => {
    if (isLocked) return;
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const getStudentNameById = (id) => {
    const s = studentNames.find((s) => s.id === id);
    return s ? s.name : 'Selected Student';
  };

  if (showReport && reportData) {
    const skillLabels = {
      communication: 'Communication', collaboration: 'Collaboration', criticalThinking: 'Critical Thinking',
      creativity: 'Creativity', emotionalAgility: 'Emotional Agility', mindfulness: 'Mindfulness', selfLearning: 'Self-Learning Ability',
    };
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <Toaster position="top-right" />
        <div className="flex items-center justify-between">
          <button onClick={() => setShowReport(false)} className="flex items-center gap-2 bg-white hover:bg-gray-100 text-brand-navy font-bold text-xs px-4 py-2.5 rounded-xl border border-gray-200 transition-all shadow-sm cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Assessment
          </button>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-navy bg-slate-100 px-3 py-1 rounded-full">
            {reportData.status === 'submitted' ? 'Final Report' : 'Preview'}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-brand-navy to-brand-teal p-6 md:p-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/95 px-2 py-1 rounded shadow-sm"><span className="font-heading font-extrabold text-sm text-brand-navy">BRIGHT<span className="text-brand-gold">MINDS</span></span></div>
              <span className="text-xs text-gray-300">|</span>
              <span className="text-xs text-brand-gold font-semibold">Ascendia Global</span>
            </div>
            <h2 className="font-heading font-extrabold text-xl md:text-2xl">Student Life-Skill Development Summary Report</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
              <div><span className="text-[10px] uppercase tracking-wider text-gray-300 block">Student</span><span className="font-bold">{reportData.studentName || getStudentNameById(selectedStudentId)}</span></div>
              <div><span className="text-[10px] uppercase tracking-wider text-gray-300 block">Grade/Section</span><span className="font-bold">Grade {reportData.studentGrade || '—'} | {filters.section || '—'}</span></div>
              <div><span className="text-[10px] uppercase tracking-wider text-gray-300 block">Term</span><span className="font-bold">{reportData.term || filters.assessmentPeriod}</span></div>
              <div><span className="text-[10px] uppercase tracking-wider text-gray-300 block">Academic Year</span><span className="font-bold">{reportData.academicYear || filters.academicYear}</span></div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="font-heading font-extrabold text-sm text-brand-navy mb-4">Skill Area Scores</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead><tr className="bg-slate-50 border-b border-slate-200 text-gray-500 font-bold uppercase tracking-wider"><th className="px-4 py-3">Skill Area</th><th className="px-4 py-3 text-center">Present Session</th><th className="px-4 py-3 text-center">Last Session</th><th className="px-4 py-3 text-center">Change</th><th className="px-4 py-3 text-center">Interpretation</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {(reportData.skillScores || []).map((ss) => {
                      const score = parseFloat(ss.computed_score || 0);
                      const label = skillLabels[ss.skill_area] || ss.skill_area;
                      const b = getBand(score * 7);
                      const prev = previousScores?.previousScores?.[ss.skill_area];
                      const change = prev !== undefined ? (score > prev ? '▲' : score < prev ? '▼' : '―') : '';
                      const changeColor = prev !== undefined ? (score > prev ? 'text-green-600' : score < prev ? 'text-red-500' : 'text-gray-400') : '';
                      return (
                        <tr key={ss.skill_area} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-bold text-brand-navy">{label}</td>
                          <td className="px-4 py-3 text-center font-extrabold text-brand-navy">{score.toFixed(1)}</td>
                          <td className="px-4 py-3 text-center text-gray-500">{prev !== undefined ? prev.toFixed(1) : <span className="text-gray-300">—</span>}</td>
                          <td className={`px-4 py-3 text-center font-bold ${changeColor}`}>{change}</td>
                          <td className="px-4 py-3 text-center">{b ? <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${b.color}`}>{b.label}</span> : <span className="text-gray-400">—</span>}</td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-50 font-bold">
                      <td className="px-4 py-3 text-brand-navy">Overall Score</td>
                      <td className="px-4 py-3 text-center text-brand-navy text-sm">{reportData.overallScore ? reportData.overallScore.toFixed(1) : totalScore.toFixed(1)} / 70</td>
                      <td className="px-4 py-3 text-center text-gray-500">{previousScores?.previousScores?.overall !== undefined ? `${previousScores.previousScores.overall.toFixed(1)} / 70` : <span className="text-gray-300">—</span>}</td>
                      <td className="px-4 py-3 text-center"></td>
                      <td className="px-4 py-3 text-center">{band ? <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${band.color}`}>{band.label}</span> : <span className="text-gray-400">—</span>}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {previousScores?.hasPrevious && <p className="text-[10px] text-gray-400 mt-2 italic">Previous session comparison shown. ▲ improvement ▼ decline ― no change</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                <h4 className="font-heading font-extrabold text-xs text-green-800 uppercase tracking-wider mb-2">Strengths</h4>
                {reportData.status === 'draft' || reportData.status === 'submitted' ? (
                  <textarea rows={2} value={observations.strengths}
                    onChange={(e) => setObservations((p) => ({ ...p, strengths: e.target.value }))}
                    className="w-full bg-white border border-green-300 rounded-lg px-2 py-1 text-xs text-gray-700 focus:outline-none focus:border-green-500 transition-all resize-none" />
                ) : (
                  <p className="text-xs text-green-700">{observations.strengths || '—'}</p>
                )}
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <h4 className="font-heading font-extrabold text-xs text-amber-800 uppercase tracking-wider mb-2">Areas for Improvement</h4>
                {reportData.status === 'draft' || reportData.status === 'submitted' ? (
                  <textarea rows={2} value={observations.improvements}
                    onChange={(e) => setObservations((p) => ({ ...p, improvements: e.target.value }))}
                    className="w-full bg-white border border-amber-300 rounded-lg px-2 py-1 text-xs text-gray-700 focus:outline-none focus:border-amber-500 transition-all resize-none" />
                ) : (
                  <p className="text-xs text-amber-700">{observations.improvements || '—'}</p>
                )}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <h4 className="font-heading font-extrabold text-xs text-blue-800 uppercase tracking-wider mb-2">Recommendations</h4>
                {reportData.status === 'draft' || reportData.status === 'submitted' ? (
                  <textarea rows={2} value={observations.recommendations}
                    onChange={(e) => setObservations((p) => ({ ...p, recommendations: e.target.value }))}
                    className="w-full bg-white border border-blue-300 rounded-lg px-2 py-1 text-xs text-gray-700 focus:outline-none focus:border-blue-500 transition-all resize-none" />
                ) : (
                  <p className="text-xs text-blue-700">{observations.recommendations || '—'}</p>
                )}
              </div>
            </div>

            {(reportData.status === 'draft' || reportData.status === 'submitted') && (
              <div className="flex items-center gap-2 mt-2">
                <button onClick={async () => {
                  try {
                    const res = await fetch(`${API}/api/assessment/${currentSessionId}/observations`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({
                        strengths: observations.strengths,
                        improvements: observations.improvements,
                        recommendations: observations.recommendations,
                      }),
                    });
                    if (res.ok) toast.success('Observations saved.', { duration: 3000 });
                    else toast.error('Failed to save observations.');
                  } catch { toast.error('Failed to save observations.'); }
                }} className="bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer">
                  Save Observations
                </button>
                <button onClick={async () => {
                  try {
                    const res = await fetch(`${API}/api/assessment/${currentSessionId}/finalise`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({ action: 'final' }),
                    });
                    if (res.ok) {
                      toast.success('Report finalised.', { duration: 3000 });
                      setReportData((prev) => ({ ...prev, status: 'final' }));
                    } else toast.error('Failed to finalise report.');
                  } catch { toast.error('Failed to finalise report.'); }
                }} className="bg-brand-gold hover:bg-yellow-600 text-brand-navy font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer">
                  Finalise Report
                </button>
                {reportData.status === 'final' && (
                  <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">Finalised</span>
                )}
                {reportData.status === 'approved' && (
                  <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-bold">Approved</span>
                )}
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-slate-200 mt-4">
              <p className="text-[10px] text-gray-400">Assessment ID: {currentSessionId || '—'}</p>
              <div className="flex items-center gap-3">
                <button onClick={() => window.print()} className="border border-slate-300 hover:bg-slate-50 text-slate-600 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                  Browser Print
                </button>
                <button onClick={async () => {
                  const sid = reportData?.sessionId || currentSessionId;
                  if (!sid) { toast.error('No session to download.'); return; }
                  try {
                    const res = await fetch(`${API}/api/assessment/${sid}/pdf`, {
                      headers: { 'Authorization': `Bearer ${token}` },
                    });
                    if (!res.ok) {
                      const err = await res.json().catch(() => ({}));
                      throw new Error(err.error || 'PDF generation failed.');
                    }
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `report_${sid.slice(0, 8)}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                    toast.success('PDF downloaded.', { duration: 3000 });
                  } catch (e) { toast.error(e.message || 'PDF generation failed.'); }
                }} className="bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ COMPREHENSIVE ASSESSMENT ENGINE ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Evaluate 35 indicators across 7 skill areas. Score each indicator from 1 (lowest) to 10 (highest).
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isLocked && <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">Locked & Submitted</span>}
          <button onClick={() => setShowHistory(true)} disabled={!selectedStudentId} className="border border-slate-300 text-slate-600 hover:bg-slate-50 font-bold text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
            History
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <SelectField label="Class" value={filters.class} onChange={(v) => updateFilter('class', v)} options={classes.length > 0 ? classes : GRADE_LABELS} />
          <SelectField label="Section" value={filters.section} onChange={(v) => updateFilter('section', v)} options={sections.length > 0 ? sections : ['Section A', 'Section B', 'Section C']} />
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-brand-navy">Student</label>
            <select value={filters.studentName} onChange={(e) => handleSelectStudent(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-200">
              <option value="">Select Student</option>
              {studentNames.map((s) => (<option key={s.id} value={s.name}>{s.name}</option>))}
            </select>
          </div>
          <SelectField label="Period" value={filters.assessmentPeriod} onChange={(v) => updateFilter('assessmentPeriod', v)} options={MOCK_PERIODS} />
          <SelectField label="Year" value={filters.academicYear} onChange={(v) => updateFilter('academicYear', v)} options={MOCK_YEARS} />
          <div className="flex items-end">
            <button onClick={handleViewReport} disabled={!hasDraftData && !currentSessionId}
              className="w-full bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-3 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
              View Report
            </button>
          </div>
        </div>
      </div>

      {loadingSession ? (
        <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SKILL_AREAS.map((area) => {
              const r = skillScores.find((s) => s.area.id === area.id).r;
              return (
                <div key={area.id} className={`bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden ${area.color} border-l-4`}>
                  <div className={`px-5 py-3 flex items-center justify-between ${area.bgLight} border-b border-slate-100`}>
                    <h4 className="font-heading font-extrabold text-sm text-brand-navy truncate">{area.label}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-gray-400 uppercase">R Score</span>
                      <span className="inline-flex items-center justify-center min-w-[36px] h-7 px-2 rounded-lg bg-white border border-slate-200 text-sm font-extrabold text-brand-navy shadow-sm">{r.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {area.questions.map((q, qIdx) => {
                      const globalIdx = area.startIndex + qIdx;
                      return (
                        <div key={qIdx} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/50 transition-colors">
                          <span className="text-[10px] font-bold text-slate-400 w-5 shrink-0">Q{qIdx + 1}</span>
                          <label className="flex-1 text-xs font-medium text-gray-600 leading-snug min-w-0">{q}</label>
                          <input type="number" min="1" max="10" value={scores[globalIdx]} disabled={isLocked}
                            onChange={(e) => handleScoreChange(globalIdx, e.target.value)}
                            className={`w-14 h-8 text-center rounded-lg border text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${isLocked ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner' : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'}`} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="px-5 py-3 border-t border-slate-100">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-brand-navy mb-1.5 block">Remarks</label>
                    <textarea rows={2} value={remarks[area.id]} disabled={isLocked}
                      onChange={(e) => handleRemarksChange(area.id, e.target.value)}
                      placeholder="Add observations or notes for this skill area..."
                      className={`w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all resize-none ${isLocked ? 'bg-slate-100 cursor-not-allowed' : ''}`} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Cumulative Final Score</span>
                  <span className="font-heading font-extrabold text-4xl text-brand-navy tracking-tight">{totalScore.toFixed(1)}<span className="text-lg font-medium text-gray-400 ml-1">/ 70</span></span>
                </div>
                {band && (
                  <div className={`px-4 py-2 rounded-xl border ${band.color} text-center`}>
                    <span className="font-heading font-extrabold text-sm block">{band.label}</span>
                    <span className="text-[10px] font-medium opacity-80 block mt-0.5">{band.description}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              {skillScores.map(({ area, r }) => (
                <div key={area.id} className="text-center bg-brand-grey rounded-xl p-2.5 border border-slate-100">
                  <span className="text-[9px] font-bold uppercase text-gray-400 block truncate">{area.label}</span>
                  <span className="text-sm font-extrabold text-brand-navy block mt-0.5">{r.toFixed(1)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-3">Score Interpretation Reference</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {INTERPRETATION_BANDS.map((b) => (
                  <div key={b.label} className="text-center p-2.5 rounded-xl border border-slate-200 bg-white">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold ${b.color}`}>{b.min}–{b.max === 70 ? '70' : b.max}</span>
                    <span className="font-heading font-bold text-xs text-brand-navy block mt-1">{b.label}</span>
                    <span className="text-[9px] text-gray-400 block mt-0.5 leading-tight">{b.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="font-heading font-extrabold text-sm text-brand-navy">Programme Manager Observations</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-green-700 mb-1.5 block">Strengths</label>
                <textarea rows={3} value={observations.strengths} disabled={isLocked}
                  onChange={(e) => setObservations((p) => ({ ...p, strengths: e.target.value }))}
                  placeholder="Describe student strengths..."
                  className="w-full bg-white border border-green-300 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all resize-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-1.5 block">Areas for Improvement</label>
                <textarea rows={3} value={observations.improvements} disabled={isLocked}
                  onChange={(e) => setObservations((p) => ({ ...p, improvements: e.target.value }))}
                  placeholder="Describe areas needing improvement..."
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all resize-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-blue-700 mb-1.5 block">Recommendations</label>
                <textarea rows={3} value={observations.recommendations} disabled={isLocked}
                  onChange={(e) => setObservations((p) => ({ ...p, recommendations: e.target.value }))}
                  placeholder="Provide recommendations..."
                  className="w-full bg-white border border-blue-300 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {isLocked ? 'Assessment is locked and submitted.' : hasDraftData ? 'Unsaved progress exists.' : 'No data entered yet.'}
              </span>
              {currentSessionId && <span className="text-[9px] text-gray-400 font-mono">ID: {currentSessionId.slice(0, 8)}...</span>}
            </div>
            <div className="flex items-center gap-3">
              {!isLocked && (
                <button onClick={handleReset} disabled={isSubmitting || !hasDraftData}
                  className="border-2 border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm disabled:opacity-40 disabled:cursor-not-allowed">
                  Reset
                </button>
              )}
              {!isLocked && (
                <button onClick={handleSaveDraft} disabled={isSubmitting || !hasDraftData}
                  className="border-2 border-[#1B3A6B] text-[#1B3A6B] hover:bg-brand-navy hover:text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                  {isSubmitting ? 'Saving...' : 'Save Draft'}
                </button>
              )}
              {!isLocked && (
                <button onClick={handleLockSubmit} disabled={isSubmitting || !allFilled}
                  className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                  {isSubmitting ? 'Submitting...' : 'Lock & Submit'}
                </button>
              )}
              {isLocked && (
                <button onClick={handleViewReport}
                  className="bg-brand-gold hover:bg-yellow-600 text-brand-navy font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm">
                  View Report
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 border border-gray-200/50 shadow-2xl relative">
            <button onClick={() => setShowHistory(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="font-heading font-extrabold text-lg text-brand-navy mb-2">Assessment History</h3>
            <p className="text-xs text-gray-500 mb-6">Student: {getStudentNameById(selectedStudentId)}</p>
            {historicalSessions.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-semibold text-sm">No previous assessments found.</div>
            ) : (
              <div className="space-y-3">
                {historicalSessions.map((s) => (
                  <div key={s.id} className="bg-brand-grey rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-brand-navy">{s.term} ({s.academic_year})</span>
                      <span className={`ml-3 inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${s.status === 'submitted' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{s.status}</span>
                      {s.submitted_at && <p className="text-[10px] text-gray-400 mt-1">Submitted: {new Date(s.submitted_at).toLocaleDateString()}</p>}
                    </div>
                    <button onClick={async () => {
                      try {
                        const res = await fetch(`${API}/api/assessment/${s.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                        if (res.ok) {
                          const data = await res.json();
                          setCurrentSessionId(s.id);
                          setReportData({
                            sessionId: s.id, skillScores: data.skillScores,
                            overallScore: data.skillScores.reduce((acc, ss) => acc + parseFloat(ss.computed_score || 0), 0),
                            status: s.status, studentName: getStudentNameById(selectedStudentId),
                            term: s.term, academicYear: s.academic_year,
                            studentId: data.session.student_id,
                          });
                          if (data.report) setObservations({ strengths: data.report.strengths || '', improvements: data.report.improvements || '', recommendations: data.report.recommendations || '' });
                          fetch(`${API}/api/assessment/previous-scores?studentId=${data.session.student_id}&sessionId=${s.id}`, {
                            headers: { 'Authorization': `Bearer ${token}` },
                          })
                            .then((r) => r.ok ? r.json() : { previousScores: null, hasPrevious: false })
                            .then((pd) => setPreviousScores(pd))
                            .catch(() => setPreviousScores({ previousScores: null, hasPrevious: false }));
                          setShowHistory(false);
                          setShowReport(true);
                        }
                      } catch { toast.error('Failed to load report.'); }
                    }} className="bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer">
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AssessmentEngine;
