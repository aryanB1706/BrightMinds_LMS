import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;

function embedOf(url) {
  if (!url) return '';
  return url.includes('embedded=true') ? url : url + (url.includes('?') ? '&' : '?') + 'embedded=true';
}

function shareOf(url) {
  return (url || '').replace(/[?&]embedded=true/g, '');
}

function SurveyModule({ user, token }) {
  const role = user?.role || 'teacher';
  const isAdmin = role === 'admin';

  const [surveyUrl, setSurveyUrl] = useState('');
  const [adminInputUrl, setAdminInputUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/settings/survey`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : { googleFormUrl: '' }))
      .then((data) => {
        setSurveyUrl(data.googleFormUrl || '');
        setAdminInputUrl(data.googleFormUrl || (isAdmin ? '' : ''));
      })
      .catch(() => setSurveyUrl(''))
      .finally(() => setLoading(false));
  }, [token, isAdmin]);

  const handleCopyLink = () => {
    const share = shareOf(surveyUrl);
    if (!share) { toast.error('No survey link configured yet.', { duration: 2500 }); return; }
    navigator.clipboard.writeText(share);
    toast.success('Survey link copied to clipboard!', { duration: 3000, icon: '📋' });
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!adminInputUrl.trim()) {
      toast.error('Please enter a valid Google Form URL.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/settings/survey`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ googleFormUrl: adminInputUrl.trim() }),
      });
      if (!res.ok) throw new Error('Failed to save survey config.');
      const data = await res.json();
      setSurveyUrl(data.googleFormUrl || '');
      toast.success('Google Form Embed Link updated successfully!', { icon: '⚙️', duration: 3000 });
    } catch (err) {
      toast.error(err.message, { duration: 3000 });
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = shareOf(surveyUrl);
  const embedUrl = embedOf(surveyUrl);

  const whatsAppIntent = shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(`Dear Parent, please take a few minutes to fill out the BRIGHTMINDS Parent Feedback Survey: ${shareUrl}`)}`
    : '#';

  const emailIntent = shareUrl
    ? `mailto:?subject=${encodeURIComponent('BRIGHTMINDS LMS: Parent Feedback Survey Request')}&body=${encodeURIComponent(
        `Dear Parent,\n\nPlease click the link below to complete the Parent Feedback Survey. Your valuable input helps us improve academic program delivery:\n\nLink: ${shareUrl}\n\nThank you,\nBrightMinds Educator`)}`
    : '#';

  const qrCodeUrl = shareUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(shareUrl)}`
    : '';

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto flex justify-center py-16 animate-in fade-in duration-200">
        <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 1. ADMIN VIEW
  if (isAdmin) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
        <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-extrabold text-sm md:text-base text-brand-navy tracking-wider uppercase">
              [ SURVEY CONFIGURATION MANAGEMENT PANEL ]
            </h3>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Admin console to update Google Form sources for parent feedback evaluation.
            </p>
          </div>
          <span className="text-[10px] font-extrabold text-brand-gold uppercase bg-amber-50 border border-amber-100 px-3 py-1 rounded-full self-start sm:self-center">
            Admin Mode
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h4 className="font-heading font-extrabold text-base text-brand-navy">
              Google Form Link Configuration
            </h4>
            <p className="text-xs text-gray-500 font-medium">
              Update the Google Form URL distributed to educators. Changing this link automatically synchronizes both the embedded viewer frame and sharing intents for all users.
            </p>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-navy block">
                Google Form URL
              </label>
              <input
                type="text"
                value={adminInputUrl}
                onChange={(e) => setAdminInputUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/.../viewform"
                className="w-full bg-white border border-slate-300 hover:border-slate-400 rounded-2xl px-4 py-3.5 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal shadow-sm font-medium"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#1A7A6E] hover:bg-brand-navy text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h5 className="font-heading font-extrabold text-xs text-brand-navy uppercase tracking-wide">
              Live Preview
            </h5>
            <span className="text-[9px] font-bold text-gray-400 uppercase">
              Embedded Frame Preview
            </span>
          </div>
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title="Admin Survey Link Live Preview"
              className="w-full h-80 border-0"
              loading="lazy"
            >
              Loading survey embed preview...
            </iframe>
          ) : (
            <div className="w-full h-80 flex flex-col items-center justify-center gap-2 text-center px-6">
              <div className="text-3xl">📋</div>
              <p className="text-xs text-gray-500 font-medium">No survey configured yet.</p>
              <p className="text-[10px] text-gray-400">Enter a Google Form URL above and save — it will appear here and for all teachers.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. TEACHER VIEW (DEFAULT)
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-in fade-in duration-200">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '13px', fontWeight: 600 } }} />

      <div className="border-b border-gray-100 pb-4 text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase">
            [ PARENT FEEDBACK EVALUATION PORTAL ]
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Embed, preview, and share the official Parent Feedback survey link.
          </p>
        </div>
        <div className="flex justify-center md:justify-end">
          <span className="text-[10px] font-bold text-brand-navy uppercase bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
            Program: Ascendia Global LMS
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="bg-[#1B3A6B] p-4 flex items-center justify-between border-b border-slate-100">
            <h4 className="font-heading font-bold text-sm text-white flex items-center gap-2">
              <svg className="w-4 h-4 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Google Form Preview
            </h4>
            <span className="text-[9px] font-extrabold text-brand-teal uppercase bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
              Live Embed
            </span>
          </div>

          {embedUrl ? (
            <div className="w-full relative bg-slate-50 min-h-[600px] h-[650px]">
              <iframe
                src={embedUrl}
                title="Parent Feedback Survey Embed"
                className="w-full h-full border-0 rounded-b-3xl"
                allow="autoplay"
                loading="lazy"
              >
                Loading parent feedback questionnaire...
              </iframe>
            </div>
          ) : (
            <div className="w-full min-h-[400px] flex flex-col items-center justify-center gap-3 bg-slate-50 text-center px-6 py-10">
              <div className="text-4xl">📋</div>
              <p className="text-sm text-gray-500 font-semibold">Survey not configured yet.</p>
              <p className="text-xs text-gray-400">Your school administrator has not set a Parent Feedback survey link. Check back later.</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6 hover:shadow-md transition-shadow duration-300">
            <div className="space-y-1">
              <h4 className="font-heading font-extrabold text-base text-brand-navy">
                Share Feedback Link
              </h4>
              <p className="text-xs text-gray-500 font-medium">
                Distribute this questionnaire to parents via message, email, or printable handout.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={whatsAppIntent}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-between bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-xs px-4 py-3 rounded-2xl transition-all duration-200 shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 2.519 1.483 4.53 1.485 5.705.003 10.29-4.586 10.293-10.294.002-2.761-1.073-5.357-3.027-7.313C16.49 1.075 13.895.003 11.13.003 5.422.002.84 4.588.837 10.293c-.001 2.011.521 3.014 1.486 4.619L1.319 20.8l5.328-1.646c1.6.95 2.519 1.483 4.53 1.485 5.706.003 10.291-4.586 10.294-10.294a10.24 10.24 0 00-2.787-7.283z" />
                  </svg>
                  Share via WhatsApp
                </span>
                <span className="text-[9px] uppercase tracking-wider opacity-85">Open &rarr;</span>
              </a>

              <a
                href={emailIntent}
                className="w-full flex items-center justify-between bg-brand-teal hover:bg-[#1B3A6B] text-white font-extrabold text-xs px-4 py-3 rounded-2xl transition-all duration-200 shadow-sm hover:shadow"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email parents
                </span>
                <span className="text-[9px] uppercase tracking-wider opacity-85">Mail &rarr;</span>
              </a>

              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between border border-slate-300 hover:border-slate-400 bg-white text-slate-700 hover:bg-slate-50 font-extrabold text-xs px-4 py-3 rounded-2xl transition-all duration-200 shadow-sm cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h2m8-16h2a2 2 0 012 2v12a2 2 0 01-2 2h-2M9 5h6m-6 4h6m-6 4h6" />
                  </svg>
                  Copy Survey URL
                </span>
                <span className="text-[9px] uppercase tracking-wider text-slate-400">Copy</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm text-center space-y-4 hover:shadow-md transition-shadow duration-300">
            <h5 className="font-heading font-extrabold text-sm text-brand-navy">
              Mobile QR Code
            </h5>
            {qrCodeUrl ? (
              <>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl inline-flex justify-center items-center shadow-inner">
                  <img
                    src={qrCodeUrl}
                    alt="Survey Link QR Code"
                    className="w-36 h-36 object-contain"
                    loading="lazy"
                  />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  Scan to open on mobile
                </p>
              </>
            ) : (
              <p className="text-xs text-gray-400 py-6">QR code appears once the admin configures a survey link.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SurveyModule;