import { useState } from 'react';

function LandingPage({ onLoginClick }) {
  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    emailID: '',
    nameOfSchool: '',
    designation: '',
    yearsOfExperience: '',
  });

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [devResetLink, setDevResetLink] = useState(null);
  const [registeredEmail, setRegisteredEmail] = useState(null);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Front-end Validation
    const { fullName, phoneNumber, emailID, nameOfSchool, designation, yearsOfExperience } = formData;
    if (
      !fullName.trim() ||
      !phoneNumber.trim() ||
      !emailID.trim() ||
      !nameOfSchool.trim() ||
      !designation.trim() ||
      yearsOfExperience === ''
    ) {
      setError('All fields are required.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          emailID: emailID.trim(),
          nameOfSchool: nameOfSchool.trim(),
          designation: designation.trim(),
          yearsOfExperience: Number(yearsOfExperience),
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error(`Server returned an invalid response (${response.status}). Please check your connection.`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed. Please try again.');
      }

      // Toggle the success state on success
      setRegisteredEmail(emailID.trim());
      setDevResetLink(data.devResetLink || null);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-white flex flex-col font-body antialiased">
      
      {/* Top Navigation Bar */}
      <nav className="bg-[#1B3A6B] text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="bg-white/95 px-2 py-1 rounded shadow-sm flex items-center justify-center">
              <img src="/ascendia-logo.jpg" alt="Ascendia Global Logo" className="h-7 md:h-10 w-auto object-contain" />
            </div>
            <span className="font-heading font-extrabold text-xl tracking-wide text-white group-hover:text-brand-gold transition-colors duration-300">
              BRIGHT<span className="text-brand-gold">MINDS</span>
            </span>
          </div>

          {/* Nav Links */}
          <div className="flex items-center space-x-6 md:space-x-8">
            <button
              onClick={() => setShowAboutModal(true)}
              className="text-gray-200 hover:text-brand-gold font-semibold text-sm transition-all duration-300 py-2 relative group cursor-pointer"
            >
              About
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-brand-gold group-hover:w-full transition-all duration-300" />
            </button>
            
            <button
              onClick={onLoginClick}
              className="bg-[#C8962E] hover:bg-yellow-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
            >
              Login
            </button>
          </div>

        </div>
      </nav>

      {/* Main Content (Hero Section & Registration Form Card) */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col justify-center animate-fade-in">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Section */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-brand-gold/10 text-brand-gold border border-brand-gold/20 backdrop-blur-sm">
              ✨ Welcome to the Future of Leadership Education
            </div>
            <h1 className="font-heading font-extrabold text-5xl md:text-7xl text-brand-navy tracking-tight leading-none">
              BRIGHT<span className="text-brand-gold">MINDS</span>
            </h1>
            <p className="text-gray-600 text-lg md:text-xl font-medium leading-relaxed max-w-2xl border-l-4 border-brand-teal pl-4">
              Empowering Leaders | Elevating Organizations - Resilient Minds, Respectful Voices Programme
            </p>
            <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-xl">
              An advanced, interactive LMS dedicated to professional growth, communication resilience, and organizational leadership excellence. Join our community of teachers, administrators, and industry experts.
            </p>
            
            <div className="hidden md:flex gap-6 pt-4">
              <div className="flex items-center space-x-3 bg-brand-grey p-4 rounded-2xl border border-gray-200/50">
                <div className="w-10 h-10 rounded-xl bg-brand-navy/10 flex items-center justify-center text-brand-navy">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-brand-navy text-sm">Professional Networks</h4>
                  <p className="text-xs text-gray-400">Connect with global educators</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 bg-brand-grey p-4 rounded-2xl border border-gray-200/50">
                <div className="w-10 h-10 rounded-xl bg-brand-teal/10 flex items-center justify-center text-brand-teal">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-brand-navy text-sm">Certified Curriculum</h4>
                  <p className="text-xs text-gray-400 font-medium">Verify your training modules</p>
                </div>
              </div>
            </div>
          </div>

          {/* Registration Form Card Container */}
          <div className="lg:col-span-5">
            <div className="bg-[#FFFFFF] border border-gray-200/60 rounded-3xl p-8 shadow-2xl transition-all duration-300">
              
              {/* Form header */}
              <div className="mb-6">
                <h3 className="font-heading font-extrabold text-2xl text-brand-navy">Teacher Registration</h3>
                <p className="text-xs text-gray-400 mt-1">Register for the Resilient Minds, Respectful Voices Programme</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 text-red-700 border border-red-200/50 p-4 rounded-xl mb-6 text-sm flex items-start space-x-2 animate-pulse">
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Conditional Screen Toggle */}
              {success ? (
                /* Success screen replacing the form */
                <div className="bg-green-50 border border-green-200/60 text-green-800 p-6 rounded-2xl text-center space-y-4 py-8">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-md">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-heading font-extrabold text-lg text-green-900 mb-2">Registration Complete!</h4>
                    <p className="text-sm font-medium leading-relaxed">
                      A link has been sent to your email ID with your Login and Password.
                    </p>
                    {registeredEmail && (
                      <p className="text-sm font-medium leading-relaxed mt-1">
                        Your suggested username is <strong>{registeredEmail.split('@')[0].split('.').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')}</strong>'s firstname.lastname format — use it to log in after setting your password.
                      </p>
                    )}
                    {devResetLink && (
                      <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 text-left text-xs text-slate-600">
                        <p className="font-semibold text-slate-700 mb-1">
                          ⚙️ Local build only — email service is disabled. Open your password-set link directly:
                        </p>
                        <a href={devResetLink} className="break-all text-brand-teal hover:underline font-mono">
                          {devResetLink}
                        </a>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={onLoginClick}
                    className="mt-6 w-full bg-brand-navy hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors duration-300 text-sm cursor-pointer"
                  >
                    Proceed to Login
                  </button>
                </div>
              ) : (
                /* The Registration Form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="fullName">
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="Jane Doe"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.fullName}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="phoneNumber">
                      Phone Number
                    </label>
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="emailID">
                      Email ID
                    </label>
                    <input
                      id="emailID"
                      name="emailID"
                      type="email"
                      placeholder="jane.doe@school.edu"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.emailID}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="nameOfSchool">
                      Name of School
                    </label>
                    <input
                      id="nameOfSchool"
                      name="nameOfSchool"
                      type="text"
                      placeholder="Grand Academy High"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.nameOfSchool}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="designation">
                      Designation
                    </label>
                    <input
                      id="designation"
                      name="designation"
                      type="text"
                      placeholder="Lead Humanities Teacher"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.designation}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="yearsOfExperience">
                      Years of Experience
                    </label>
                    <input
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="5"
                      className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
                      value={formData.yearsOfExperience}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex justify-center items-center space-x-2 group disabled:opacity-50 mt-6 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89" />
                      </svg>
                    ) : (
                      <>
                        <span>Submit Registration</span>
                        <span className="group-hover:translate-x-1 transition-transform duration-300">&rarr;</span>
                      </>
                    )}
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>
      </main>

      {/* Premium Footer */}
      <footer className="bg-[#1B3A6B] text-gray-300 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <span className="font-heading font-extrabold text-lg text-white">BRIGHT<span className="text-brand-gold">MINDS</span></span>
            <span className="text-xs border border-gray-600 px-2 py-0.5 rounded text-gray-400">v1.0.0</span>
          </div>
          <p className="text-xs text-center md:text-left text-gray-400">
            &copy; 2026 Ascendia Global. All rights reserved. Resilient Minds, Respectful Voices Programme.
          </p>
        </div>
      </footer>

      {/* About Modal (upcoming 21stC Education page showcase) */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAboutModal(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="space-y-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                Coming Soon
              </span>
              <h3 className="font-heading font-extrabold text-2xl text-brand-navy">
                21stC Education
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                We are developing the <strong>21stC Education Page</strong> in partnership with Ascendia Global. This space will highlight pedagogical structures, modern digital curricula, and teacher support mechanisms for 21st-century classrooms.
              </p>
              <div className="p-4 bg-brand-grey rounded-2xl border border-gray-200/50 space-y-2">
                <h4 className="font-bold text-xs text-brand-navy uppercase tracking-wide">Key Pillars of 21stC Education:</h4>
                <ul className="text-xs text-gray-500 list-disc list-inside space-y-1">
                  <li>Resilient Communication & Civil Discourse</li>
                  <li>Critical Pedagogy for Diverse Classrooms</li>
                  <li>Inclusive Leadership Training</li>
                  <li>Digital Literacy & AI Ethics</li>
                </ul>
              </div>
              <button
                onClick={() => setShowAboutModal(false)}
                className="w-full bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 px-4 rounded-xl transition-colors duration-300 text-sm cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default LandingPage;
