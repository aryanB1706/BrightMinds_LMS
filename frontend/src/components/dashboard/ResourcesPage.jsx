import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { GRADE_LABELS as GRADES } from '../../constants/grades';

const API = import.meta.env.VITE_API_URL;

const RESOURCE_TYPES = [
  { id: 'role_play', label: 'Role Plays', icon: '🎭', description: 'Scenario-based activities to practise real-world interpersonal skills through structured role enactment.' },
  { id: 'game', label: 'Games', icon: '🎲', description: 'Structured play activities designed to reinforce learning objectives through engagement and fun.' },
  { id: 'simulation', label: 'Simulation Techniques', icon: '🔬', description: 'Step-by-step guided simulations that mirror real-world situations for deep experiential learning.' },
  { id: 'quiz', label: 'Quizzes', icon: '📝', description: 'Grade-specific assessment banks with answer keys to evaluate student understanding.' },
];

const SKILL_AREAS = [
  { id: 'communication', label: 'Communication' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'criticalThinking', label: 'Critical Thinking' },
  { id: 'creativity', label: 'Creativity' },
  { id: 'emotionalAgility', label: 'Emotional Agility' },
  { id: 'mindfulness', label: 'Mindfulness' },
  { id: 'selfLearning', label: 'Self-Learning' },
];

function ResourceCard({ resource, isAdmin, onEdit, onDelete, userGrade }) {
  const gradeMatch = !userGrade || resource.grade === userGrade || resource.grade === null;
  const isTeacherView = !isAdmin;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-all duration-200 ${!gradeMatch && isTeacherView ? 'opacity-40' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
              resource.type === 'role_play' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
              resource.type === 'game' ? 'bg-green-50 text-green-700 border border-green-200' :
              resource.type === 'simulation' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
              'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {resource.type === 'role_play' ? 'Role Play' : resource.type === 'game' ? 'Game' : resource.type === 'simulation' ? 'Simulation' : 'Quiz'}
            </span>
            {resource.grade && (
              <span className="text-[9px] text-gray-400 font-medium">{resource.grade}</span>
            )}
            {resource.skill_area && (
              <span className="text-[9px] text-gray-400 font-medium">
                {SKILL_AREAS.find(s => s.id === resource.skill_area)?.label || resource.skill_area}
              </span>
            )}
          </div>
          <h4 className="font-heading font-extrabold text-sm text-brand-navy">{resource.title}</h4>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{resource.description}</p>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
        <button onClick={() => {
          if (resource.pdf_url) {
            window.open(resource.pdf_url, '_blank');
          } else {
            toast.error('Facilitator guide not attached yet.', { duration: 2500 });
          }
        }} className="inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg transition-all cursor-pointer">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download Guide
        </button>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button onClick={() => onEdit(resource)} className="text-gray-400 hover:text-brand-navy transition-colors cursor-pointer p-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button onClick={() => onDelete(resource.id)} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ResourceModal({ type, onClose, onSave, editData }) {
  const [form, setForm] = useState({
    title: editData?.title || '',
    type: editData?.type || type || 'role_play',
    description: editData?.description || '',
    grade: editData?.grade || '',
    skillArea: editData?.skill_area || '',
    pdfUrl: editData?.pdf_url || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required.'); return; }
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 border border-gray-200/50 shadow-2xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h3 className="font-heading font-extrabold text-lg text-brand-navy mb-5">
          {editData ? 'Edit Resource' : 'Add New Resource'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal" placeholder="e.g. Conflict Resolution Role Play" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Type</label>
              <select value={form.type} onChange={(e) => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
                <option value="role_play">Role Play</option>
                <option value="game">Game</option>
                <option value="simulation">Simulation</option>
                <option value="quiz">Quiz</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Grade</label>
              <select value={form.grade} onChange={(e) => setForm(p => ({ ...p, grade: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
                <option value="">All Grades</option>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Skill Area</label>
            <select value={form.skillArea} onChange={(e) => setForm(p => ({ ...p, skillArea: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              <option value="">All Skills</option>
              {SKILL_AREAS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal resize-none" placeholder="Describe the resource, learning objectives, and facilitation tips..." />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">PDF URL (Facilitator Guide)</label>
            <input type="url" value={form.pdfUrl} onChange={(e) => setForm(p => ({ ...p, pdfUrl: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal" placeholder="https://..." />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button onClick={onClose} className="flex-1 border-2 border-slate-300 text-slate-500 hover:border-slate-400 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50">
            {saving ? 'Saving...' : editData ? 'Update Resource' : 'Add Resource'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ResourcesPage({ user, token }) {
  const [activeType, setActiveType] = useState('role_play');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [resources, setResources] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editResource, setEditResource] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin';
  const teacherGrade = user?.assignedGrade ? `Grade ${user.assignedGrade}` : null;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterGrade) params.set('grade', filterGrade);
      if (filterSkill) params.set('skillArea', filterSkill);

      try {
        const res = await fetch(`${API}/api/resources?${params.toString()}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setResources(res.ok ? await res.json() : []);
      } catch {
        setResources([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, filterGrade, filterSkill]);

  const filtered = resources.filter((r) => {
    if (r.type !== activeType) return false;
    if (filterGrade && r.grade && r.grade !== filterGrade) return false;
    if (filterSkill && r.skill_area !== filterSkill) return false;
    if (!isAdmin && r.is_active === false) return false;
    return true;
  });

  const activeTypeMeta = RESOURCE_TYPES.find(t => t.id === activeType);

  const handleSave = async (form) => {
    try {
      const body = { ...form };
      const url = editResource
        ? `${API}/api/resources/${editResource.id}`
        : `${API}/api/resources`;
      const method = editResource ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save.');

      const saved = await res.json();
      if (editResource) {
        setResources((prev) => prev.map((r) => r.id === saved.id ? saved : r));
      } else {
        setResources((prev) => [saved, ...prev]);
      }
      toast.success(editResource ? 'Resource updated.' : 'Resource added.', { duration: 3000 });
      setShowModal(false);
      setEditResource(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save resource.', { duration: 3000 });
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/api/resources/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete.');
      setResources((prev) => prev.filter((r) => r.id !== id));
      toast.success('Resource deleted.', { duration: 3000 });
    } catch {
      toast.error('Could not delete resource.', { duration: 3000 });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ RESOURCES & FACILITATION TOOLS ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Downloadable facilitator guides for Role Plays, Games, Simulations, and Quizzes — filtered by grade and skill area.
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => { setEditResource(null); setShowModal(true); }}
            className="inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add Resource
          </button>
        )}
      </div>

      {!isAdmin && teacherGrade && (
        <div className="bg-teal-50 border border-teal-200 rounded-2xl px-4 py-3 flex items-center gap-3">
          <span className="text-lg">📘</span>
          <p className="text-xs text-teal-800 font-medium">
            Showing resources for <strong>{teacherGrade}</strong>. Resources from other grades are dimmed.
          </p>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Grade</label>
            <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              <option value="">All Grades</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Skill Area</label>
            <select value={filterSkill} onChange={(e) => setFilterSkill(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              <option value="">All Skills</option>
              {SKILL_AREAS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
        {RESOURCE_TYPES.map((t) => (
          <button key={t.id} onClick={() => setActiveType(t.id)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              activeType === t.id
                ? 'bg-brand-navy text-white shadow-md'
                : 'bg-white border border-slate-200 text-gray-500 hover:border-slate-300 hover:text-brand-navy'
            }`}>
            <span>{t.icon}</span>
            {t.label}
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[9px] ${activeType === t.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-gray-400'}`}>
              {resources.filter(r => r.type === t.id).length}
            </span>
          </button>
        ))}
      </div>

      {activeTypeMeta && (
        <div className="bg-gradient-to-r from-slate-50 to-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">{activeTypeMeta.icon}</span>
            <div>
              <h4 className="font-heading font-extrabold text-sm text-brand-navy">{activeTypeMeta.label}</h4>
              <p className="text-xs text-gray-500 mt-1">{activeTypeMeta.description}</p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div></div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">{activeTypeMeta?.icon || '📂'}</div>
          <h4 className="font-heading font-extrabold text-base text-brand-navy mb-2">No Resources Found</h4>
          <p className="text-xs text-gray-500">No {activeTypeMeta?.label?.toLowerCase()} match your current filters. Try changing the grade or skill area.</p>
          {isAdmin && (
            <button onClick={() => { setEditResource(null); setShowModal(true); }}
              className="mt-4 inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Add Resource
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <ResourceCard key={r.id} resource={r} isAdmin={isAdmin}
              userGrade={teacherGrade}
              onEdit={(res) => { setEditResource(res); setShowModal(true); }}
              onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showModal && (
        <ResourceModal type={activeType} editData={editResource}
          onClose={() => { setShowModal(false); setEditResource(null); }}
          onSave={handleSave} />
      )}
    </div>
  );
}

export default ResourcesPage;