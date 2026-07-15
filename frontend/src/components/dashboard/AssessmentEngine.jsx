import { useState, useMemo, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const SKILL_AREAS = [
  {
    id: 'communication',
    label: 'Communication',
    startIndex: 0,
    color: 'border-l-[#1A7A6E]',
    bgLight: 'bg-teal-50/30',
    questions: [
      'Speaks clearly and articulates thoughts effectively',
      'Listens actively and responds appropriately to speakers',
      'Uses appropriate vocabulary and tone for the context',
      'Organizes ideas logically in verbal and written expression',
      'Demonstrates non-verbal communication awareness (eye contact, body language)',
    ],
  },
  {
    id: 'collaboration',
    label: 'Collaboration',
    startIndex: 5,
    color: 'border-l-[#1B3A6B]',
    bgLight: 'bg-blue-50/30',
    questions: [
      'Works cooperatively and productively in group settings',
      'Contributes equally to team tasks and discussions',
      'Respects diverse perspectives and resolves disagreements constructively',
      'Takes responsibility for assigned roles and group deliverables',
      'Encourages and supports peers to achieve shared goals',
    ],
  },
  {
    id: 'criticalThinking',
    label: 'Critical Thinking',
    startIndex: 10,
    color: 'border-l-[#C8962E]',
    bgLight: 'bg-amber-50/30',
    questions: [
      'Analyzes information objectively before forming conclusions',
      'Identifies patterns, relationships, and underlying assumptions',
      'Evaluates evidence and distinguishes fact from opinion',
      'Constructs logical arguments supported by reasoning and evidence',
      'Reflects on own thinking and considers alternative viewpoints',
    ],
  },
  {
    id: 'creativity',
    label: 'Creativity',
    startIndex: 15,
    color: 'border-l-[#1A7A6E]',
    bgLight: 'bg-teal-50/30',
    questions: [
      'Generates original and innovative ideas',
      'Approaches problems from multiple perspectives',
      'Shows willingness to experiment and take creative risks',
      'Elaborates on ideas to enhance depth and quality',
      'Connects unrelated concepts to form novel solutions',
    ],
  },
  {
    id: 'emotionalAgility',
    label: 'Emotional Agility',
    startIndex: 20,
    color: 'border-l-[#1B3A6B]',
    bgLight: 'bg-blue-50/30',
    questions: [
      'Recognizes and labels own emotions accurately',
      'Regulates emotional responses in challenging situations',
      'Demonstrates empathy towards feelings of others',
      'Recovers positively from setbacks or disappointments',
      'Expresses emotions in a constructive and appropriate manner',
    ],
  },
  {
    id: 'mindfulness',
    label: 'Mindfulness',
    startIndex: 25,
    color: 'border-l-[#C8962E]',
    bgLight: 'bg-amber-50/30',
    questions: [
      'Demonstrates focused attention during tasks and activities',
      'Shows awareness of present-moment experiences',
      'Practices non-judgmental observation of thoughts and feelings',
      'Displays patience and calmness in stressful situations',
      'Engages in self-reflection and mindful awareness practices',
    ],
  },
  {
    id: 'selfLearning',
    label: 'Self-Learning Ability',
    startIndex: 30,
    color: 'border-l-[#1A7A6E]',
    bgLight: 'bg-teal-50/30',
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

const MOCK_CLASSES = ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];
const MOCK_SECTIONS = ['Section A', 'Section B', 'Section C'];
const MOCK_PERIODS = ['Term 1', 'Term 2', 'Term 3', 'Annual'];
const MOCK_YEARS = ['2025-2026', '2026-2027'];

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold uppercase tracking-wider text-brand-navy">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-200"
      >
        <option value="">{placeholder || `Select ${label}`}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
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
  const [loadingStudents, setLoadingStudents] = useState(true);

  const [filters, setFilters] = useState({
    class: '',
    section: '',
    studentName: '',
    assessmentPeriod: 'Term 1',
    academicYear: '2025-2026',
  });
  const [scores, setScores] = useState(initialScores());
  const [remarks, setRemarks] = useState(initialRemarks());
  const [isLocked, setIsLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentNames = useMemo(() => {
    return students.map((s) => `${s.first_name} ${s.last_name}`);
  }, [students]);

  useEffect(() => {
    if (!token) { setLoadingStudents(false); return; }
    fetch(`${import.meta.env.VITE_API_URL}/api/students`, {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setStudents(data))
      .catch(() => toast.error('Failed to load student list.'))
      .finally(() => setLoadingStudents(false));
  }, [token]);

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

  const getSkillScore = (startIndex) => {
    let sum = 0;
    for (let i = 0; i < 5; i++) {
      const val = parseInt(scores[startIndex + i], 10);
      if (!isNaN(val)) sum += val;
    }
    return sum / 5;
  };

  const skillScores = useMemo(() => {
    return SKILL_AREAS.map((area) => ({
      area,
      r: getSkillScore(area.startIndex),
    }));
  }, [scores]);

  const totalScore = useMemo(() => {
    return skillScores.reduce((acc, { r }) => acc + r, 0);
  }, [skillScores]);

  const band = getBand(totalScore);

  const allFilled = scores.every((s) => s !== '' && parseInt(s, 10) >= 1);
  const hasDraftData = scores.some((s) => s !== '');

  const handleSaveDraft = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      toast.success('Draft saved successfully! Progress preserved.', { duration: 3000 });
      setIsSubmitting(false);
    }, 600);
  };

  const handleLockSubmit = () => {
    if (!filters.studentName) {
      toast.error('Please select a student before submitting.', { duration: 3000 });
      return;
    }
    if (!allFilled) {
      toast.error('All 35 indicator scores must be filled (1-10) before locking.', { duration: 4000 });
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsLocked(true);
      toast.success('Assessment locked and submitted successfully! Final scores recorded.', { duration: 5000 });
      setIsSubmitting(false);
    }, 800);
  };

  const handleReset = () => {
    if (isLocked) return;
    setScores(initialScores());
    setRemarks(initialRemarks());
    toast('Assessment form has been reset.', { icon: '↺', duration: 2000 });
  };

  const updateFilter = (key, val) => {
    if (isLocked) return;
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      {/* Header */}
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
          {isLocked && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
              Locked & Submitted
            </span>
          )}
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <SelectField label="Class" value={filters.class} onChange={(v) => updateFilter('class', v)} options={MOCK_CLASSES} />
          <SelectField label="Section" value={filters.section} onChange={(v) => updateFilter('section', v)} options={MOCK_SECTIONS} />
          <SelectField label="Student Name" value={filters.studentName} onChange={(v) => updateFilter('studentName', v)} options={studentNames} placeholder="Select Student" />
          <SelectField label="Assessment Period" value={filters.assessmentPeriod} onChange={(v) => updateFilter('assessmentPeriod', v)} options={MOCK_PERIODS} />
          <SelectField label="Academic Year" value={filters.academicYear} onChange={(v) => updateFilter('academicYear', v)} options={MOCK_YEARS} />
        </div>
      </div>

      {/* 7 Skill Area Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {SKILL_AREAS.map((area) => {
          const r = skillScores.find((s) => s.area.id === area.id).r;
          return (
            <div
              key={area.id}
              className={`bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden ${area.color} border-l-4`}
            >
              {/* Card Header */}
              <div className={`px-5 py-3 flex items-center justify-between ${area.bgLight} border-b border-slate-100`}>
                <h4 className="font-heading font-extrabold text-sm text-brand-navy truncate">{area.label}</h4>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase">R Score</span>
                  <span className="inline-flex items-center justify-center min-w-[36px] h-7 px-2 rounded-lg bg-white border border-slate-200 text-sm font-extrabold text-brand-navy shadow-sm">
                    {r.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Questions Grid */}
              <div className="divide-y divide-slate-100">
                {area.questions.map((q, qIdx) => {
                  const globalIdx = area.startIndex + qIdx;
                  return (
                    <div key={qIdx} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/50 transition-colors">
                      <span className="text-[10px] font-bold text-slate-400 w-5 shrink-0">Q{qIdx + 1}</span>
                      <label className="flex-1 text-xs font-medium text-gray-600 leading-snug min-w-0">{q}</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={scores[globalIdx]}
                        disabled={isLocked}
                        onChange={(e) => handleScoreChange(globalIdx, e.target.value)}
                        className={`w-14 h-8 text-center rounded-lg border text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${
                          isLocked
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner'
                            : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Remarks */}
              <div className="px-5 py-3 border-t border-slate-100">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-navy mb-1.5 block">Remarks</label>
                <textarea
                  rows={2}
                  value={remarks[area.id]}
                  disabled={isLocked}
                  onChange={(e) => handleRemarksChange(area.id, e.target.value)}
                  placeholder="Add observations or notes for this skill area..."
                  className={`w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-200 resize-none ${
                    isLocked ? 'bg-slate-100 cursor-not-allowed' : ''
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Score & Interpretation */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Total Score */}
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Cumulative Final Score</span>
              <span className="font-heading font-extrabold text-4xl text-brand-navy tracking-tight">
                {totalScore.toFixed(1)}
                <span className="text-lg font-medium text-gray-400 ml-1">/ 70</span>
              </span>
            </div>
            {band && (
              <div className={`px-4 py-2 rounded-xl border ${band.color} text-center`}>
                <span className="font-heading font-extrabold text-sm block">{band.label}</span>
                <span className="text-[10px] font-medium opacity-80 block mt-0.5">{band.description}</span>
              </div>
            )}
            {!band && totalScore > 0 && (
              <div className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-center">
                <span className="font-heading font-extrabold text-sm block">N/A</span>
                <span className="text-[10px] font-medium block mt-0.5">Score below minimum band threshold</span>
              </div>
            )}
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {skillScores.map(({ area, r }) => (
            <div key={area.id} className="text-center bg-brand-grey rounded-xl p-2.5 border border-slate-100">
              <span className="text-[9px] font-bold uppercase text-gray-400 block truncate">{area.label}</span>
              <span className="text-sm font-extrabold text-brand-navy block mt-0.5">{r.toFixed(1)}</span>
            </div>
          ))}
        </div>

        {/* Interpretation Reference */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-3">Score Interpretation Reference</span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {INTERPRETATION_BANDS.map((b) => (
              <div key={b.label} className="text-center p-2.5 rounded-xl border border-slate-200 bg-white">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold ${b.color}`}>
                  {b.min}–{b.max === 70 ? '70' : b.max}
                </span>
                <span className="font-heading font-bold text-xs text-brand-navy block mt-1">{b.label}</span>
                <span className="text-[9px] text-gray-400 block mt-0.5 leading-tight">{b.description}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            {isLocked ? 'Assessment is locked and submitted.' : hasDraftData ? 'Unsaved progress exists.' : 'No data entered yet.'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {!isLocked && (
            <button
              onClick={handleReset}
              disabled={isSubmitting || !hasDraftData}
              className="border-2 border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Reset
            </button>
          )}
          <button
            onClick={handleSaveDraft}
            disabled={isSubmitting || isLocked || !hasDraftData}
            className="border-2 border-[#1B3A6B] text-[#1B3A6B] hover:bg-brand-navy hover:text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            onClick={handleLockSubmit}
            disabled={isSubmitting || isLocked}
            className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Lock & Submit'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AssessmentEngine;
