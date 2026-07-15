import { useState, useEffect } from 'react';

function ChangePassword({ token, onChangePasswordSuccess }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Policy checklist state indicators
  const [rules, setRules] = useState({
    length: false,
    uppercase: false,
    number: false,
    specialChar: false,
    match: false,
  });

  useEffect(() => {
    // Perform dynamic check validations
    const lengthCheck = newPassword.length >= 8;
    const uppercaseCheck = /[A-Z]/.test(newPassword);
    const numberCheck = /[0-9]/.test(newPassword);
    const specialCharCheck = /[!@#$%^&*(){}[\]\.]/.test(newPassword);
    const matchCheck = newPassword !== '' && newPassword === confirmPassword;

    setRules({
      length: lengthCheck,
      uppercase: uppercaseCheck,
      number: numberCheck,
      specialChar: specialCharCheck,
      match: matchCheck,
    });
  }, [newPassword, confirmPassword]);

  // Submit button is disabled unless all requirements are met
  const isFormValid = rules.length && rules.uppercase && rules.number && rules.specialChar && rules.match;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          newPassword: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Password update failed.');
      }

      // Invoke success handler (e.g. log the user in or redirect to dashboard)
      onChangePasswordSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-brand-grey border border-gray-200/60 rounded-3xl p-8 shadow-xl transition-all duration-300">
      
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-gold/15 flex items-center justify-center text-brand-gold mx-auto mb-4">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 className="font-heading font-extrabold text-2xl text-brand-navy">Set Secure Password</h2>
        <p className="text-sm text-gray-500 mt-2">First-time login requires updating your password.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200/50 p-4 rounded-xl mb-6 text-sm flex items-start space-x-2">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="new-password">
            New Password
          </label>
          <input
            id="new-password"
            type="password"
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isLoading}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-brand-navy mb-2" htmlFor="confirm-password">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-sm"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isLoading}
            required
          />
        </div>

        {/* Real-time Checklist */}
        <div className="bg-white border border-gray-150 rounded-2xl p-5 space-y-3 shadow-inner">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Password Requirements</h4>
          
          <div className="flex items-center text-sm">
            <span className={`w-5 h-5 flex items-center justify-center mr-2 rounded-full font-bold text-xs ${
              rules.length ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {rules.length ? '✓' : '✗'}
            </span>
            <span className={rules.length ? 'text-gray-700' : 'text-gray-400'}>
              Minimum 8 characters
            </span>
          </div>

          <div className="flex items-center text-sm">
            <span className={`w-5 h-5 flex items-center justify-center mr-2 rounded-full font-bold text-xs ${
              rules.uppercase ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {rules.uppercase ? '✓' : '✗'}
            </span>
            <span className={rules.uppercase ? 'text-gray-700' : 'text-gray-400'}>
              At least one uppercase letter (A-Z)
            </span>
          </div>

          <div className="flex items-center text-sm">
            <span className={`w-5 h-5 flex items-center justify-center mr-2 rounded-full font-bold text-xs ${
              rules.number ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {rules.number ? '✓' : '✗'}
            </span>
            <span className={rules.number ? 'text-gray-700' : 'text-gray-400'}>
              At least one numeral (0-9)
            </span>
          </div>

          <div className="flex items-center text-sm">
            <span className={`w-5 h-5 flex items-center justify-center mr-2 rounded-full font-bold text-xs ${
              rules.specialChar ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {rules.specialChar ? '✓' : '✗'}
            </span>
            <span className={rules.specialChar ? 'text-gray-700' : 'text-gray-400'}>
              At least one special character (<code>!@#$%^&*()&#123;&#125;[].</code>)
            </span>
          </div>

          <div className="flex items-center text-sm border-t border-gray-100 pt-3">
            <span className={`w-5 h-5 flex items-center justify-center mr-2 rounded-full font-bold text-xs ${
              rules.match ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {rules.match ? '✓' : '✗'}
            </span>
            <span className={rules.match ? 'text-gray-700' : 'text-gray-400'}>
              Passwords must match
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={!isFormValid || isLoading}
          className={`w-full font-bold py-3.5 px-4 rounded-xl shadow-md transition-all duration-300 flex justify-center items-center space-x-2 ${
            isFormValid && !isLoading
              ? 'bg-brand-gold hover:bg-yellow-600 text-brand-navy cursor-pointer hover:shadow-lg'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89" />
            </svg>
          ) : (
            <span>Save & Proceed</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default ChangePassword;
