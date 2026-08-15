import { useState, useEffect, useMemo, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { GRADE_LABELS as GRADES } from '../../constants/grades';

const API = `${import.meta.env.VITE_API_URL}/api/admin`;

const SECTIONS = ['A', 'B', 'C', 'D'];

const TABS = [
  { id: 'schools', label: 'Schools', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { id: 'teachers', label: 'Teachers', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z' },
  { id: 'students', label: 'Students', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
];

function gradeLabel(g) {
  const n = typeof g === 'string' ? parseInt(g, 10) : g;
  return n ? `Grade ${n}` : '';
}

function gradeNum(label) {
  if (!label) return null;
  const m = label.toString().match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}

function AdminControlPanel({ currentUser, token }) {
  const [activeTab, setActiveTab] = useState('schools');
  const [loading, setLoading] = useState(true);

  const [schools, setSchools] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  const [showSchoolModal, setShowSchoolModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);

  const [editingSchool, setEditingSchool] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const [schoolForm, setSchoolForm] = useState({ name: '', city: '', principal: '' });
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', password: '', schoolId: '', grade: '' });
  const [studentForm, setStudentForm] = useState({ name: '', rollNo: '', schoolId: '', grade: '', section: '' });

  const [studentSchoolFilter, setStudentSchoolFilter] = useState('');
  const [studentGradeFilter, setStudentGradeFilter] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const h = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };
      const [sRes, tRes, stRes] = await Promise.all([
        fetch(`${API}/schools`, { headers: h }),
        fetch(`${API}/teachers`, { headers: h }),
        fetch(`${API}/students`, { headers: h }),
      ]);
      if (sRes.ok) setSchools(await sRes.json());
      if (tRes.ok) setTeachers(await tRes.json());
      if (stRes.ok) setStudents(await stRes.json());
    } catch {
      toast.error('Failed to load data from server.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const id = setTimeout(() => fetchAll(), 0);
    return () => clearTimeout(id);
  }, [fetchAll]);

  const filteredStudents = useMemo(() => {
    const schoolFilter = studentSchoolFilter;
    const gradeFilter = studentGradeFilter;
    return students.filter((s) => {
      const matchSchool = !schoolFilter || s.school_id === schoolFilter;
      const matchGrade = !gradeFilter || gradeLabel(s.assigned_grade) === gradeFilter;
      return matchSchool && matchGrade;
    });
  }, [students, studentSchoolFilter, studentGradeFilter]);

  const getSchoolName = (id) => schools.find((s) => s.id === id)?.school_name || '—';

  const resetSchoolForm = () => { setSchoolForm({ name: '', city: '', principal: '' }); setEditingSchool(null); };
  const resetTeacherForm = () => { setTeacherForm({ name: '', email: '', password: '', schoolId: '', grade: '' }); setEditingTeacher(null); };
  const resetStudentForm = () => { setStudentForm({ name: '', rollNo: '', schoolId: '', grade: '', section: '' }); setEditingStudent(null); };

  const openAddSchool = () => { resetSchoolForm(); setShowSchoolModal(true); };
  const openEditSchool = (s) => { setSchoolForm({ name: s.school_name, city: s.city || '', principal: s.principal || '' }); setEditingSchool(s); setShowSchoolModal(true); };

  const openAddTeacher = () => { resetTeacherForm(); setShowTeacherModal(true); };
  const openEditTeacher = (t) => {
    setTeacherForm({
      name: `${t.first_name} ${t.last_name}`,
      email: t.email,
      password: '',
      schoolId: t.school_id || '',
      grade: gradeLabel(t.assigned_grade),
    });
    setEditingTeacher(t);
    setShowTeacherModal(true);
  };

  const openAddStudent = () => { resetStudentForm(); setShowStudentModal(true); };
  const openEditStudent = (s) => {
    setStudentForm({
      name: `${s.first_name} ${s.last_name}`,
      rollNo: s.roll_no || '',
      schoolId: s.school_id || '',
      grade: gradeLabel(s.assigned_grade),
      section: s.section || '',
    });
    setEditingStudent(s);
    setShowStudentModal(true);
  };

  // Schools API
  const handleSchoolSubmit = async (e) => {
    e.preventDefault();
    if (!schoolForm.name.trim() || !schoolForm.city.trim() || !schoolForm.principal.trim()) {
      return toast.error('All school fields are required.');
    }
    try {
      if (editingSchool) {
        const res = await fetch(`${API}/schools/${editingSchool.id}`, {
          method: 'PUT', headers,
          body: JSON.stringify({ name: schoolForm.name.trim(), city: schoolForm.city.trim(), principal: schoolForm.principal.trim() }),
        });
        if (!res.ok) throw new Error();
        toast.success(`School "${schoolForm.name}" updated.`);
      } else {
        const res = await fetch(`${API}/schools`, {
          method: 'POST', headers,
          body: JSON.stringify({ name: schoolForm.name.trim(), city: schoolForm.city.trim(), principal: schoolForm.principal.trim() }),
        });
        if (!res.ok) throw new Error();
        toast.success(`School "${schoolForm.name}" added.`);
      }
      setShowSchoolModal(false);
      resetSchoolForm();
      fetchAll();
    } catch {
      toast.error('Failed to save school.');
    }
  };

  const handleDeleteSchool = async (id) => {
    try {
      const res = await fetch(`${API}/schools/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error();
      toast.success('School deleted.');
      fetchAll();
    } catch {
      toast.error('Failed to delete school.');
    }
  };

  // Teachers API
  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    if (!teacherForm.name.trim() || !teacherForm.email.trim() || (!editingTeacher && !teacherForm.password.trim())) {
      return toast.error('Name, email, and password are required.');
    }
    const nameParts = teacherForm.name.trim().split(/\s+/);
    const body = {
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(' ') || nameParts[0],
      email: teacherForm.email.trim(),
      schoolId: teacherForm.schoolId || null,
      grade: teacherForm.grade,
    };
    try {
      if (editingTeacher) {
        const res = await fetch(`${API}/teachers/${editingTeacher.id}`, { method: 'PUT', headers, body: JSON.stringify(body) });
        if (!res.ok) throw new Error();
        toast.success(`Teacher "${teacherForm.name}" updated.`);
      } else {
        body.password = teacherForm.password.trim();
        const res = await fetch(`${API}/teachers`, { method: 'POST', headers, body: JSON.stringify(body) });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to create teacher.');
        }
        toast.success(`Teacher "${teacherForm.name}" created. Temporary password is 'Welcome123!'.`);
      }
      setShowTeacherModal(false);
      resetTeacherForm();
      fetchAll();
    } catch (err) {
      toast.error(err.message || 'Failed to save teacher.');
    }
  };

  const handleDeleteTeacher = async (id) => {
    try {
      const res = await fetch(`${API}/teachers/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error();
      toast.success('Teacher removed.');
      fetchAll();
    } catch {
      toast.error('Failed to delete teacher.');
    }
  };

  // Students API
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!studentForm.name.trim() || !studentForm.rollNo.trim()) {
      return toast.error('Student name and roll number are required.');
    }
    const body = {
      name: studentForm.name.trim(),
      rollNo: studentForm.rollNo.trim(),
      schoolId: studentForm.schoolId || null,
      grade: gradeNum(studentForm.grade),
      section: studentForm.section,
    };
    try {
      if (editingStudent) {
        const res = await fetch(`${API}/students/${editingStudent.id}`, { method: 'PUT', headers, body: JSON.stringify(body) });
        if (!res.ok) throw new Error();
        toast.success(`Student "${studentForm.name}" updated.`);
      } else {
        const res = await fetch(`${API}/students`, { method: 'POST', headers, body: JSON.stringify(body) });
        if (!res.ok) throw new Error();
        toast.success(`Student "${studentForm.name}" added to roster.`);
      }
      setShowStudentModal(false);
      resetStudentForm();
      fetchAll();
    } catch {
      toast.error('Failed to save student.');
    }
  };

  const handleDeleteStudent = async (id) => {
    try {
      const res = await fetch(`${API}/students/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error();
      toast.success('Student removed.');
      fetchAll();
    } catch {
      toast.error('Failed to delete student.');
    }
  };

  // Strict UI Access Control (guard after hooks so they run unconditionally)
  if (currentUser?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto my-12 bg-red-50 border-l-4 border-red-500 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="shrink-0 text-red-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h4 className="font-heading font-extrabold text-red-900 text-lg">Access Prohibited</h4>
            <p className="text-sm font-medium text-red-800 mt-1">
              403 Forbidden: You do not possess Administrative Privileges.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-semibold text-gray-400">Loading control panel data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
          [ ADMIN CONTROL PANEL ]
        </h3>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Manage schools, teachers, and student rosters across the LMS.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-brand-grey rounded-2xl p-1.5 border border-slate-200/60 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-brand-navy text-white shadow-md'
                : 'text-gray-500 hover:text-brand-navy hover:bg-white/50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} />
            </svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========== SCHOOLS TAB ========== */}
      {activeTab === 'schools' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] bg-brand-navy/10 text-brand-navy font-bold px-2 py-0.5 rounded-full">{schools.length} Schools</span>
            <button onClick={openAddSchool} className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer shadow-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Add New School
            </button>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="px-5 py-3">School Name</th>
                    <th className="px-5 py-3">City</th>
                    <th className="px-5 py-3">Principal</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schools.length === 0 ? (
                    <tr><td colSpan={4} className="px-5 py-12 text-center text-gray-400 font-semibold">No schools added yet.</td></tr>
                  ) : schools.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-bold text-gray-800">{s.school_name}</td>
                      <td className="px-5 py-4 text-gray-600">{s.city || '—'}</td>
                      <td className="px-5 py-4 text-gray-600">{s.principal || '—'}</td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button onClick={() => openEditSchool(s)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-brand-grey text-gray-600 hover:text-brand-navy font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          Edit
                        </button>
                        <button onClick={() => handleDeleteSchool(s.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========== TEACHERS TAB ========== */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] bg-brand-navy/10 text-brand-navy font-bold px-2 py-0.5 rounded-full">{teachers.length} Teachers</span>
            <button onClick={openAddTeacher} className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer shadow-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
              Add Teacher
            </button>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="px-5 py-3">Full Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Assigned School</th>
                    <th className="px-5 py-3">Assigned Grade</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.length === 0 ? (
                    <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-400 font-semibold">No teachers added yet.</td></tr>
                  ) : teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-bold text-gray-800">{t.first_name} {t.last_name}</td>
                      <td className="px-5 py-4 text-gray-600">{t.email}</td>
                      <td className="px-5 py-4 text-gray-700 font-medium">{t.school_name || '—'}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">{gradeLabel(t.assigned_grade) || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        {t.is_active ? (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">Active</span>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">Inactive</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button onClick={() => openEditTeacher(t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-brand-grey text-gray-600 hover:text-brand-navy font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          Edit
                        </button>
                        <button onClick={() => handleDeleteTeacher(t.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========== STUDENTS TAB ========== */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] bg-brand-navy/10 text-brand-navy font-bold px-2 py-0.5 rounded-full">{students.length} Students</span>
              <div className="flex gap-2">
                <select value={studentSchoolFilter} onChange={(e) => setStudentSchoolFilter(e.target.value)} className="bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-600 focus:outline-none focus:border-brand-teal">
                  <option value="">All Schools</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>{s.school_name}</option>
                  ))}
                </select>
                <select value={studentGradeFilter} onChange={(e) => setStudentGradeFilter(e.target.value)} className="bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-600 focus:outline-none focus:border-brand-teal">
                  <option value="">All Grades</option>
                  {GRADES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
            <button onClick={openAddStudent} className="bg-[#1A7A6E] hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer shadow-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Add New Student
            </button>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="px-5 py-3">Roll No</th>
                    <th className="px-5 py-3">Student Name</th>
                    <th className="px-5 py-3">School</th>
                    <th className="px-5 py-3">Grade</th>
                    <th className="px-5 py-3">Section</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-400 font-semibold">No students found matching the filters.</td></tr>
                  ) : filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono text-gray-500 font-bold">{s.roll_no || '—'}</td>
                      <td className="px-5 py-4 font-bold text-gray-800">{s.first_name} {s.last_name}</td>
                      <td className="px-5 py-4 text-gray-700 font-medium">{getSchoolName(s.school_id)}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">{gradeLabel(s.assigned_grade) || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/20">Sec {s.section || '—'}</span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button onClick={() => openEditStudent(s)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-brand-grey text-gray-600 hover:text-brand-navy font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          Edit
                        </button>
                        <button onClick={() => handleDeleteStudent(s.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold transition-all cursor-pointer">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========== MODALS ========== */}
      {showSchoolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setShowSchoolModal(false); resetSchoolForm(); }} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="space-y-4">
              <div>
                <h3 className="font-heading font-extrabold text-2xl text-[#1B3A6B]">{editingSchool ? 'Edit School' : 'Add New School'}</h3>
                <p className="text-xs text-gray-400 mt-1">{editingSchool ? 'Update school details' : 'Register a new school in the LMS'}</p>
              </div>
              <form onSubmit={handleSchoolSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">School Name</label>
                  <input type="text" placeholder="e.g. Delhi Public School" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={schoolForm.name} onChange={(e) => setSchoolForm((p) => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">City</label>
                  <input type="text" placeholder="e.g. New Delhi" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={schoolForm.city} onChange={(e) => setSchoolForm((p) => ({ ...p, city: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Principal / Primary Contact</label>
                  <input type="text" placeholder="e.g. Dr. Suresh Kumar" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={schoolForm.principal} onChange={(e) => setSchoolForm((p) => ({ ...p, principal: e.target.value }))} required />
                </div>
                <div className="pt-2 flex space-x-3">
                  <button type="button" onClick={() => { setShowSchoolModal(false); resetSchoolForm(); }} className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer">Cancel</button>
                  <button type="submit" className="w-1/2 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-xs cursor-pointer">{editingSchool ? 'Update School' : 'Add School'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showTeacherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setShowTeacherModal(false); resetTeacherForm(); }} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="space-y-4">
              <div>
                <h3 className="font-heading font-extrabold text-2xl text-[#1B3A6B]">{editingTeacher ? 'Edit Teacher' : 'Add Teacher'}</h3>
                <p className="text-xs text-gray-400 mt-1">{editingTeacher ? 'Update teacher details' : 'Register a new teacher in the system'}</p>
              </div>
              <form onSubmit={handleTeacherSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Full Name</label>
                  <input type="text" placeholder="e.g. Anita Verma" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={teacherForm.name} onChange={(e) => setTeacherForm((p) => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Email</label>
                  <input type="email" placeholder="e.g. anita.verma@school.edu" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={teacherForm.email} onChange={(e) => setTeacherForm((p) => ({ ...p, email: e.target.value }))} required />
                </div>
                {!editingTeacher && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Password</label>
                    <input type="text" placeholder="e.g. Welcome123" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={teacherForm.password} onChange={(e) => setTeacherForm((p) => ({ ...p, password: e.target.value }))} required />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Assign School</label>
                  <select className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={teacherForm.schoolId} onChange={(e) => setTeacherForm((p) => ({ ...p, schoolId: e.target.value }))}>
                    <option value="">— Select School —</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>{s.school_name} ({s.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Assign Grade</label>
                  <select className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={teacherForm.grade} onChange={(e) => setTeacherForm((p) => ({ ...p, grade: e.target.value }))}>
                    <option value="">— Select Grade —</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div className="pt-2 flex space-x-3">
                  <button type="button" onClick={() => { setShowTeacherModal(false); resetTeacherForm(); }} className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer">Cancel</button>
                  <button type="submit" className="w-1/2 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-xs cursor-pointer">{editingTeacher ? 'Save Changes' : 'Create Teacher'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setShowStudentModal(false); resetStudentForm(); }} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="space-y-4">
              <div>
                <h3 className="font-heading font-extrabold text-2xl text-[#1B3A6B]">{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
                <p className="text-xs text-gray-400 mt-1">{editingStudent ? 'Update student details' : 'Enroll a new student in the roster'}</p>
              </div>
              <form onSubmit={handleStudentSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Student Full Name</label>
                  <input type="text" placeholder="e.g. Aarav Sharma" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={studentForm.name} onChange={(e) => setStudentForm((p) => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Enrollment / Roll Number</label>
                  <input type="text" placeholder="e.g. 2026001" className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={studentForm.rollNo} onChange={(e) => setStudentForm((p) => ({ ...p, rollNo: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Select School</label>
                  <select className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={studentForm.schoolId} onChange={(e) => setStudentForm((p) => ({ ...p, schoolId: e.target.value }))}>
                    <option value="">— Select School —</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>{s.school_name} ({s.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Select Class / Grade</label>
                  <select className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={studentForm.grade} onChange={(e) => setStudentForm((p) => ({ ...p, grade: e.target.value }))}>
                    <option value="">— Select Grade —</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5">Select Section</label>
                  <select className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs" value={studentForm.section} onChange={(e) => setStudentForm((p) => ({ ...p, section: e.target.value }))}>
                    <option value="">— Select Section —</option>
                    {SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>Section {sec}</option>
                    ))}
                  </select>
                </div>
                <div className="pt-2 flex space-x-3">
                  <button type="button" onClick={() => { setShowStudentModal(false); resetStudentForm(); }} className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer">Cancel</button>
                  <button type="submit" className="w-1/2 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-xs cursor-pointer">{editingStudent ? 'Update Student' : 'Add Student'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminControlPanel;
