import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * AssessmentRubric component
 * Interactive grading grid for evaluating students on 4 pillars.
 * 
 * @param {Object} props
 * @param {Object} props.user - Current logged-in user
 * @param {string} props.token - JWT token for authenticated requests
 */
function AssessmentRubric({ user, token }) {
  const [roster, setRoster] = useState([]);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const grade = user?.assignedGrade || user?.assigned_grade || 5;

  // 1. Fetch roster and rubric data on load
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch student roster for the grade
        const rosterRes = await fetch(`${import.meta.env.VITE_API_URL}/api/students/roster/${grade}`);
        if (!rosterRes.ok) {
          throw new Error('Failed to fetch student roster.');
        }
        const rosterData = await rosterRes.json();
        setRoster(rosterData);

        // Fetch existing rubric scores
        const rubricsRes = await fetch(`${import.meta.env.VITE_API_URL}/api/rubrics/data`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!rubricsRes.ok) {
          throw new Error('Failed to fetch existing rubric data.');
        }
        const rubricsData = await rubricsRes.json();

        // Map existing scores to state
        const initialScores = {};
        // Pre-populate with empty default scores
        rosterData.forEach(student => {
          initialScores[student.id] = {
            skill_1_score: '',
            skill_2_score: '',
            skill_3_score: '',
            skill_4_score: '',
            is_locked: false
          };
        });

        // Overlay saved database scores
        rubricsData.forEach(item => {
          if (initialScores[item.student_id]) {
            initialScores[item.student_id] = {
              skill_1_score: item.skill_1_score ?? '',
              skill_2_score: item.skill_2_score ?? '',
              skill_3_score: item.skill_3_score ?? '',
              skill_4_score: item.skill_4_score ?? '',
              is_locked: item.is_locked || false
            };
          }
        });

        setScores(initialScores);
      } catch (error) {
        console.error('Error fetching rubric module data:', error);
        toast.error('Error loading rubric data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [grade, token]);

  // 2. Real-time Math and Input Change Handling
  const handleScoreChange = (studentId, pillar, val) => {
    if (val !== '') {
      const numVal = parseInt(val, 10);
      if (isNaN(numVal) || numVal < 1 || numVal > 5) {
        return; // Ignore out of bounds or invalid inputs
      }
      val = numVal;
    }

    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [pillar]: val
      }
    }));
  };

  const getRowTotal = (studentId) => {
    const s = scores[studentId];
    if (!s) return 0;
    return (
      (parseInt(s.skill_1_score, 10) || 0) +
      (parseInt(s.skill_2_score, 10) || 0) +
      (parseInt(s.skill_3_score, 10) || 0) +
      (parseInt(s.skill_4_score, 10) || 0)
    );
  };

  // 3. Submit data to server
  const handleSubmit = async (isFinal = false) => {
    try {
      setSubmitting(true);

      // Validate inputs for all students
      const formattedRubrics = roster.map(student => {
        const s = scores[student.id] || {};
        
        // Final submission requires all fields to be filled
        if (isFinal) {
          if (s.skill_1_score === '' || s.skill_2_score === '' || s.skill_3_score === '' || s.skill_4_score === '') {
            throw new Error(`Please complete all scores for ${student.first_name} ${student.last_name} before locking.`);
          }
        }

        return {
          studentId: student.id,
          // For drafts, we can submit whatever values are entered, default to 0/null in backend or map to 1 if empty
          skill_1_score: s.skill_1_score !== '' ? s.skill_1_score : 1,
          skill_2_score: s.skill_2_score !== '' ? s.skill_2_score : 1,
          skill_3_score: s.skill_3_score !== '' ? s.skill_3_score : 1,
          skill_4_score: s.skill_4_score !== '' ? s.skill_4_score : 1
        };
      });

      const endpoint = isFinal ? `${import.meta.env.VITE_API_URL}/api/rubrics/submit` : `${import.meta.env.VITE_API_URL}/api/rubrics/save`;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rubrics: formattedRubrics })
      });

      let resData;
      try { resData = await response.json(); } catch { throw new Error('Server returned an invalid response.'); }

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit rubric data.');
      }

      // Update local state with the saved/locked values from the backend
      setScores(prev => {
        const updated = { ...prev };
        resData.rubrics.forEach(item => {
          if (updated[item.student_id]) {
            updated[item.student_id] = {
              skill_1_score: item.skill_1_score,
              skill_2_score: item.skill_2_score,
              skill_3_score: item.skill_3_score,
              skill_4_score: item.skill_4_score,
              is_locked: item.is_locked
            };
          }
        });
        return updated;
      });

      if (isFinal) {
        toast.success('Rubric Submitted Successfully! Scores locked.', { duration: 4000 });
      } else {
        toast.success('Progress Saved! (Draft Mode)', { duration: 3000 });
      }

    } catch (error) {
      console.error('Error saving/submitting rubric:', error);
      toast.error(error.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Quick Statistics calculations
  const totalStudents = roster.length;
  const lockedCount = Object.values(scores).filter(s => s.is_locked).length;
  const draftCount = Object.values(scores).filter(s => !s.is_locked && (s.skill_1_score !== '' || s.skill_2_score !== '' || s.skill_3_score !== '' || s.skill_4_score !== '')).length;
  const pendingCount = totalStudents - lockedCount - draftCount;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500">Loading student roster and assessments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" />
      
      {/* Header & Controls bar */}
      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ ASSESSMENT RUBRIC ENTRY PORTAL ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Grade the student body across the four standard educational pillars (Emotional, Respect, Conflict, and Leadership).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting || lockedCount === totalStudents}
            className="border-2 border-[#1B3A6B] text-[#1B3A6B] hover:bg-brand-navy hover:text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save as Draft
          </button>
          <button
            onClick={() => handleSubmit(true)}
            disabled={submitting || lockedCount === totalStudents}
            className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lock & Submit Final Rubric
          </button>
        </div>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Class Size</span>
          <span className="text-xl font-extrabold text-brand-navy mt-1">{totalStudents} Students</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold text-emerald-600 uppercase">Final Locked</span>
          <span className="text-xl font-extrabold text-emerald-600 mt-1">{lockedCount} / {totalStudents}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold text-blue-600 uppercase">Draft Saved</span>
          <span className="text-xl font-extrabold text-blue-600 mt-1">{draftCount} / {totalStudents}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold text-amber-600 uppercase">Pending Review</span>
          <span className="text-xl font-extrabold text-amber-600 mt-1">{pendingCount} / {totalStudents}</span>
        </div>
      </div>

      {/* Spreadsheet-Style Spreadsheet Grid Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[60vh] scrollbar-thin">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-brand-navy font-heading font-bold text-xs uppercase tracking-wider sticky top-0 z-10 shadow-sm">
                <th className="py-4 px-4 w-16 text-center">Roll No</th>
                <th className="py-4 px-4 w-60">Student Name</th>
                <th className="py-4 px-4 w-36 text-center">Emotional (1-5)</th>
                <th className="py-4 px-4 w-36 text-center">Respect (1-5)</th>
                <th className="py-4 px-4 w-36 text-center">Conflict (1-5)</th>
                <th className="py-4 px-4 w-36 text-center">Leadership (1-5)</th>
                <th className="py-4 px-4 w-28 text-center bg-slate-100 border-l border-slate-200">Total Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs font-medium text-slate-700">
              {roster.map((student, index) => {
                const s = scores[student.id] || {};
                const isRowLocked = s.is_locked;
                const total = getRowTotal(student.id);

                return (
                  <tr 
                    key={student.id} 
                    className={`hover:bg-slate-50/50 transition-colors ${
                      isRowLocked ? 'bg-slate-50/70 text-slate-400 select-none' : ''
                    }`}
                  >
                    {/* Roll No */}
                    <td className="py-3 px-4 text-center font-bold text-slate-400">
                      {index + 1}
                    </td>
                    
                    {/* Student Name */}
                    <td className="py-3 px-4 font-semibold text-brand-navy truncate">
                      <div className="flex items-center space-x-2">
                        <span>{student.first_name} {student.last_name}</span>
                        {isRowLocked && (
                          <span className="inline-flex items-center text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.25 rounded-md">
                            Locked
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Emotional (skill_1_score) */}
                    <td className="py-2 px-4 text-center">
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={s.skill_1_score ?? ''}
                        disabled={isRowLocked}
                        onChange={(e) => handleScoreChange(student.id, 'skill_1_score', e.target.value)}
                        className={`w-16 h-9 text-center rounded-lg border text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${
                          isRowLocked 
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner'
                            : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'
                        }`}
                      />
                    </td>

                    {/* Respect (skill_2_score) */}
                    <td className="py-2 px-4 text-center">
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={s.skill_2_score ?? ''}
                        disabled={isRowLocked}
                        onChange={(e) => handleScoreChange(student.id, 'skill_2_score', e.target.value)}
                        className={`w-16 h-9 text-center rounded-lg border text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${
                          isRowLocked 
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner'
                            : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'
                        }`}
                      />
                    </td>

                    {/* Conflict (skill_3_score) */}
                    <td className="py-2 px-4 text-center">
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={s.skill_3_score ?? ''}
                        disabled={isRowLocked}
                        onChange={(e) => handleScoreChange(student.id, 'skill_3_score', e.target.value)}
                        className={`w-16 h-9 text-center rounded-lg border text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${
                          isRowLocked 
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner'
                            : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'
                        }`}
                      />
                    </td>

                    {/* Leadership (skill_4_score) */}
                    <td className="py-2 px-4 text-center">
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={s.skill_4_score ?? ''}
                        disabled={isRowLocked}
                        onChange={(e) => handleScoreChange(student.id, 'skill_4_score', e.target.value)}
                        className={`w-16 h-9 text-center rounded-lg border text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal ${
                          isRowLocked 
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-inner'
                            : 'bg-white border-slate-300 hover:border-slate-400 text-brand-navy shadow-sm'
                        }`}
                      />
                    </td>

                    {/* Total Score */}
                    <td className="py-3 px-4 text-center bg-slate-50 border-l border-slate-200 text-brand-navy font-extrabold text-sm">
                      <span className={total > 0 ? 'text-[#1A7A6E]' : 'text-slate-400'}>
                        {total}
                      </span>
                      <span className="text-[10px] font-normal text-slate-400 block mt-0.5">/ 20</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AssessmentRubric;
