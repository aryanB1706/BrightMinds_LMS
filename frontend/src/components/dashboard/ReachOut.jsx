import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;

function fetchContacts(token) {
  return fetch(`${API}/api/contacts`, { headers: { 'Authorization': `Bearer ${token}` } })
    .then((res) => (res.ok ? res.json() : []))
    .catch(() => []);
}

const QUERY_STATUSES = [
  { id: 'new', label: 'New', color: 'bg-red-50 text-red-600 border-red-200' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { id: 'resolved', label: 'Resolved', color: 'bg-green-50 text-green-700 border-green-200' },
];

function ContactCard({ contact }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-2xl bg-brand-navy/10 text-brand-navy flex items-center justify-center font-heading font-extrabold text-base">
          {contact.name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
        </div>
      </div>
      <h4 className="font-heading font-extrabold text-sm text-brand-navy mt-3">{contact.name}</h4>
      <p className="text-[10px] font-bold uppercase tracking-wider text-brand-teal mt-0.5">{contact.designation || 'Team Member'}</p>
      <div className="mt-3 space-y-1.5 text-xs text-gray-500">
        {contact.email && (
          <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-brand-navy transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            {contact.email}
          </a>
        )}
        {contact.phone && (
          <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-brand-navy transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h.372c.979 0 1.877.572 2.273 1.45l1.05 2.48a2 2 0 01-.362 2.206l-1.18 1.18a16.004 16.004 0 006 6l1.18-1.18a2 2 0 012.207-.362l2.48 1.05A2.5 2.5 0 0120 18.637V19a2 2 0 01-2 2h-1.5C8.314 21 3 15.686 3 8.5V5z" /></svg>
            {contact.phone}
          </a>
        )}
      </div>
    </div>
  );
}

function QueryForm({ token }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) { toast.error('Please fill in both fields.'); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/queries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ subject: subject.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Could not submit query.');
      toast.success('Your query has been submitted. We will get back to you.', { duration: 4000 });
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(err.message, { duration: 3000 });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
      <h4 className="font-heading font-extrabold text-sm text-brand-navy mb-1">Write to Us</h4>
      <p className="text-xs text-gray-500 mb-5">Have a question or need support? Send us a note — we monitor queries during working hours.</p>
      <div className="space-y-4">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Subject</label>
          <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
            placeholder="What is this about?" />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">Message</label>
          <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal resize-none"
            placeholder="Type your message here..." />
        </div>
        <button type="submit" disabled={submitting}
          className="w-full bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-3 rounded-xl transition-all cursor-pointer disabled:opacity-50">
          {submitting ? 'Submitting...' : 'Submit Query'}
        </button>
      </div>
    </form>
  );
}

function ContactManager({ token }) {
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ name: '', designation: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);

  const applyContacts = (data) => setContacts(data);

  useEffect(() => {
    fetch(`${API}/api/contacts`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then(applyContacts)
      .catch(() => applyContacts([]));
  }, [token]);

  const openAdd = () => { setEdit(null); setForm({ name: '', designation: '', email: '', phone: '' }); setShowModal(true); };
  const openEdit = (c) => { setEdit(c); setForm({ name: c.name, designation: c.designation || '', email: c.email || '', phone: c.phone || '' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required.'); return; }
    setSaving(true);
    try {
      const url = edit ? `${API}/api/contacts/${edit.id}` : `${API}/api/contacts`;
      const res = await fetch(url, {
        method: edit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save contact.');
      toast.success(edit ? 'Contact updated.' : 'Contact added.', { duration: 3000 });
      setShowModal(false);
      fetchContacts(token).then(applyContacts);
    } catch (err) {
      toast.error(err.message, { duration: 3000 });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      const res = await fetch(`${API}/api/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete.');
      toast.success('Contact deleted.', { duration: 3000 });
      fetchContacts(token).then(applyContacts);
    } catch {
      toast.error('Could not delete contact.', { duration: 3000 });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-heading font-extrabold text-sm text-brand-navy">Manage Contacts</h4>
          <p className="text-xs text-gray-500 mt-0.5">{contacts.length} key contact(s) shown on this page.</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add Contact
        </button>
      </div>

      {contacts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center justify-between border border-slate-200 rounded-xl p-3">
              <div className="min-w-0">
                <p className="font-heading font-extrabold text-xs text-brand-navy truncate">{c.name}</p>
                <p className="text-[10px] text-gray-500 truncate">{c.designation}</p>
                {c.email && <p className="text-[10px] text-gray-400 truncate">{c.email}</p>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => openEdit(c)} className="text-gray-400 hover:text-brand-navy transition-colors cursor-pointer p-1.5" title="Edit">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleDelete(c.id)} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1.5" title="Delete">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-xs text-gray-400">No contacts yet. Add key personnel to show on this page.</div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
            <h3 className="font-heading font-extrabold text-lg text-brand-navy mb-5">{edit ? 'Edit Contact' : 'Add Contact'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Designation</label>
                <input type="text" value={form.designation} onChange={(e) => setForm(p => ({ ...p, designation: e.target.value }))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal" placeholder="e.g. Bright Minds Coordinator" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Phone</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal" />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border-2 border-slate-300 text-slate-500 hover:border-slate-400 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50">{saving ? 'Saving...' : edit ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function QueriesInbox({ token }) {
  const [queries, setQueries] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      try {
        const res = await fetch(`${API}/api/queries?${params.toString()}`, { headers: { 'Authorization': `Bearer ${token}` } });
        setQueries(res.ok ? await res.json() : []);
      } catch {
        setQueries([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, status]);

  const updateStatus = async (id, next) => {
    try {
      const res = await fetch(`${API}/api/queries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error('Failed to update.');
      setQueries((prev) => prev.map((q) => (q.id === id ? { ...q, status: next } : q)));
      toast.success('Query status updated.', { duration: 2500 });
    } catch {
      toast.error('Could not update query.', { duration: 3000 });
    }
  };

  const badge = (s) => QUERY_STATUSES.find((x) => x.id === s) || QUERY_STATUSES[0];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 mb-4">
        <div>
          <h4 className="font-heading font-extrabold text-sm text-brand-navy">Queries Inbox</h4>
          <p className="text-xs text-gray-500 mt-0.5">Queries submitted by teachers across your school.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 focus:outline-none focus:border-brand-teal">
          <option value="">All Statuses</option>
          {QUERY_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div></div>
      ) : queries.length === 0 ? (
        <div className="text-center py-10 text-xs text-gray-400">No queries yet.</div>
      ) : (
        <div className="space-y-3">
          {queries.map((q) => {
            const b = badge(q.status);
            return (
              <div key={q.id} className="border border-slate-200 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-heading font-extrabold text-xs text-brand-navy">{q.subject}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${b.color}`}>{b.label}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5">{q.message}</p>
                    <p className="text-[10px] text-gray-400 mt-2">
                      {q.first_name || 'User'} {q.last_name || ''} · {q.school_name || 'Unknown school'} ·{' '}
                      {new Date(q.created_at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {q.status !== 'in_progress' && (
                      <button onClick={() => updateStatus(q.id, 'in_progress')} className="text-[9px] font-extrabold text-amber-600 hover:bg-amber-50 rounded-lg px-2 py-1.5 transition-colors cursor-pointer">Start</button>
                    )}
                    {q.status !== 'resolved' && (
                      <button onClick={() => updateStatus(q.id, 'resolved')} className="text-[9px] font-extrabold text-green-600 hover:bg-green-50 rounded-lg px-2 py-1.5 transition-colors cursor-pointer">Resolve</button>
                    )}
                    {q.status !== 'new' && (
                      <button onClick={() => updateStatus(q.id, 'new')} className="text-[9px] font-extrabold text-gray-400 hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors cursor-pointer">Reopen</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReachOut({ user, token }) {
  const [contacts, setContacts] = useState([]);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetch(`${API}/api/contacts`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then(setContacts)
      .catch(() => setContacts([]));
  }, [token]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">[ REACH OUT ]</h3>
        <p className="text-xs text-gray-500 font-medium mt-1">
          General queries, administrative information and support contacts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <QueryForm token={token} />
          {isAdmin && <QueriesInbox token={token} />}
        </div>
        <div className="space-y-6">
          <div>
            <h4 className="font-heading font-extrabold text-sm text-brand-navy mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              Key Contacts
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contacts.length > 0 ? contacts.map((c) => <ContactCard key={c.id} contact={c} />) : (
                <div className="col-span-full text-center py-8 text-xs text-gray-400 border border-dashed border-slate-300 rounded-2xl">
                  Contact details will appear here.
                </div>
              )}
            </div>
          </div>
          {isAdmin && <ContactManager token={token} />}
        </div>
      </div>
    </div>
  );
}

export default ReachOut;