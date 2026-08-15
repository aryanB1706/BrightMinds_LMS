import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;

const CATEGORIES = [
  { id: 'videos', label: 'Videos', description: 'YouTube playlists, TED-Ed talks and animated stories for classrooms.', icon: '🎬' },
  { id: 'talks', label: 'Motivational Talks', description: 'TEDx and school-appropriate inspirational talks.', icon: '🎤' },
  { id: 'games', label: 'Interactive Games', description: 'Educational game platforms that make learning playful.', icon: '🎮' },
  { id: 'mindfulness', label: 'Mindfulness', description: 'Age-appropriate guided sessions for calm and focus.', icon: '🧘' },
  { id: 'curriculum', label: 'Curriculum References', description: 'NEP 2020 documents, SCERT guidelines and policy references.', icon: '📚' },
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

const colorForCategory = (cat) => {
  const map = {
    videos: 'bg-purple-50 text-purple-700 border-purple-200',
    talks: 'bg-amber-50 text-amber-700 border-amber-200',
    games: 'bg-green-50 text-green-700 border-green-200',
    mindfulness: 'bg-teal-50 text-teal-700 border-teal-200',
    curriculum: 'bg-blue-50 text-blue-700 border-blue-200',
  };
  return map[cat] || 'bg-slate-50 text-slate-600 border-slate-200';
};

function LinkCard({ link, isAdmin, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md hover:border-brand-teal/30 transition-all duration-200 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${colorForCategory(link.category)}`}>
            {CATEGORIES.find((c) => c.id === link.category)?.label || link.category || 'General'}
          </span>
          <h4 className="font-heading font-extrabold text-sm text-brand-navy mt-2 leading-snug">{link.title}</h4>
          {(link.grade_tag || link.skill_tag) && (
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {link.grade_tag && <span className="text-[9px] text-gray-400 font-semibold">{link.grade_tag}</span>}
              {link.skill_tag && (
                <span className="text-[9px] text-gray-400 font-semibold">
                  {SKILL_AREAS.find((s) => s.id === link.skill_tag)?.label || link.skill_tag}
                </span>
              )}
            </div>
          )}
        </div>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 w-9 h-9 rounded-xl bg-brand-navy/5 text-brand-navy hover:bg-brand-navy hover:text-white transition-all flex items-center justify-center"
          title="Open in new tab"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
      {isAdmin && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 justify-end">
          <button onClick={() => onEdit(link)} className="text-gray-400 hover:text-brand-navy transition-colors cursor-pointer p-1" title="Edit">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button onClick={() => onDelete(link.id)} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1" title="Delete">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function LinkModal({ onClose, onSave, editData }) {
  const [form, setForm] = useState({
    title: editData?.title || '',
    url: editData?.url || '',
    category: editData?.category || 'videos',
    gradeTag: editData?.grade_tag || '',
    skillTag: editData?.skill_tag || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim() || !form.url.trim()) { toast.error('Title and URL are required.'); return; }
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
        <h3 className="font-heading font-extrabold text-lg text-brand-navy mb-5">{editData ? 'Edit Link' : 'Add New Link'}</h3>
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
              placeholder="e.g. TED-Ed: The Power of Yet" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">URL</label>
            <input type="url" value={form.url} onChange={(e) => setForm(p => ({ ...p, url: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
              placeholder="https://..." />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Category</label>
            <select value={form.category} onChange={(e) => setForm(p => ({ ...p, category: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Grade Tag</label>
              <select value={form.gradeTag} onChange={(e) => setForm(p => ({ ...p, gradeTag: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
                <option value="">All Grades</option>
                {[3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={`Grade ${g}`}>Grade {g}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Skill Tag</label>
              <select value={form.skillTag} onChange={(e) => setForm(p => ({ ...p, skillTag: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
                <option value="">All Skills</option>
                {SKILL_AREAS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button onClick={onClose} className="flex-1 border-2 border-slate-300 text-slate-500 hover:border-slate-400 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50">
            {saving ? 'Saving...' : editData ? 'Update Link' : 'Add Link'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ImportantLinks({ user, token }) {
  const [links, setLinks] = useState([]);
  const [activeCategory, setActiveCategory] = useState('videos');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editLink, setEditLink] = useState(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeCategory) params.set('category', activeCategory);
      if (filterGrade) params.set('gradeTag', filterGrade);
      if (filterSkill) params.set('skillTag', filterSkill);

      try {
        const res = await fetch(`${API}/api/links?${params.toString()}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setLinks(res.ok ? await res.json() : []);
      } catch {
        setLinks([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, activeCategory, filterGrade, filterSkill]);

  const handleSave = async (form) => {
    try {
      const url = editLink ? `${API}/api/links/${editLink.id}` : `${API}/api/links`;
      const method = editLink ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save link.');
      const saved = await res.json();
      setLinks((prev) => (editLink ? prev.map((l) => (l.id === saved.id ? saved : l)) : [saved, ...prev]));
      toast.success(editLink ? 'Link updated.' : 'Link added.', { duration: 3000 });
      setShowModal(false);
      setEditLink(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save link.', { duration: 3000 });
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/api/links/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete.');
      setLinks((prev) => prev.filter((l) => l.id !== id));
      toast.success('Link deleted.', { duration: 3000 });
    } catch {
      toast.error('Could not delete link.', { duration: 3000 });
    }
  };

  const activeMeta = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">[ IMPORTANT LINKS ]</h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Curated free resources — videos, talks, games, mindfulness and curriculum references.
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => { setEditLink(null); setShowModal(true); }}
            className="inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add Link
          </button>
        )}
      </div>

      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
        {CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setActiveCategory(c.id)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              activeCategory === c.id
                ? 'bg-brand-navy text-white shadow-md'
                : 'bg-white border border-slate-200 text-gray-500 hover:border-slate-300 hover:text-brand-navy'
            }`}>
            <span>{c.icon}</span>
            {c.label}
          </button>
        ))}
      </div>

      {activeMeta && (
        <div className="bg-gradient-to-r from-slate-50 to-white rounded-2xl border border-slate-200 p-5">
          <h4 className="font-heading font-extrabold text-sm text-brand-navy">{activeMeta.label}</h4>
          <p className="text-xs text-gray-500 mt-1">{activeMeta.description}</p>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Grade Tag</label>
            <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              <option value="">All Grades</option>
              {[3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={`Grade ${g}`}>Grade {g}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Skill Area</label>
            <select value={filterSkill} onChange={(e) => setFilterSkill(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal">
              <option value="">All Skills</option>
              {SKILL_AREAS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div></div>
      ) : links.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">{activeMeta?.icon || '🔗'}</div>
          <h4 className="font-heading font-extrabold text-base text-brand-navy mb-2">No Links Found</h4>
          <p className="text-xs text-gray-500">No {activeMeta?.label?.toLowerCase()} match your filters. Try changing the filters.</p>
          {isAdmin && (
            <button onClick={() => { setEditLink(null); setShowModal(true); }}
              className="mt-4 inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Add Link
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {links.map((l) => (
            <LinkCard key={l.id} link={l} isAdmin={isAdmin}
              onEdit={(link) => { setEditLink(link); setShowModal(true); }}
              onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showModal && (
        <LinkModal editData={editLink}
          onClose={() => { setShowModal(false); setEditLink(null); }}
          onSave={handleSave} />
      )}
    </div>
  );
}

export default ImportantLinks;