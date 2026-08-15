import { useState, useEffect, useCallback } from 'react';

function UserManagement({ token, currentUser }) {
  // State Declarations
  const [teachers, setTeachers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Form states
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    schoolId: '',
  });

  const [editForm, setEditForm] = useState({
    schoolId: '',
    email: '',
  });

  // UI status states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Fetch all initial data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch teachers
      const tResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/teachers`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!tResponse.ok) throw new Error('Failed to fetch teachers roster.');
      const tData = await tResponse.json();
      setTeachers(tData);

      // Fetch schools
      const sResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/schools`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!sResponse.ok) throw new Error('Failed to fetch schools directory.');
      const sData = await sResponse.json();
      setSchools(sData);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const id = setTimeout(() => fetchData(), 0);
    return () => clearTimeout(id);
  }, [fetchData]);

  // Handle Search Filter
  const filteredTeachers = teachers.filter((t) => {
    const fullName = `${t.first_name} ${t.last_name}`.toLowerCase();
    const schoolName = (t.school_name || '').toLowerCase();
    const email = t.email.toLowerCase();
    const username = (t.username || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return (
      fullName.includes(query) ||
      schoolName.includes(query) ||
      email.includes(query) ||
      username.includes(query)
    );
  });

  // Handle Create Teacher submission
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const { firstName, lastName, email, schoolId } = createForm;
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/teachers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          schoolId: schoolId || null,
        }),
      });

      let data;
      try { data = await response.json(); } catch { throw new Error('Server returned an invalid response.'); }
      if (!response.ok) throw new Error(data.error || 'Failed to create teacher account.');

      setSuccess(`Teacher account created successfully! Temporary password is 'Welcome123!'`);
      setShowCreateModal(false);
      
      // Reset Form
      setCreateForm({
        firstName: '',
        lastName: '',
        email: '',
        schoolId: '',
      });

      // Refresh list
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Open Edit Modal and fill state
  const openEditModal = (teacher) => {
    setSelectedTeacher(teacher);
    setEditForm({
      schoolId: teacher.school_id || '',
      email: teacher.email || '',
    });
    setShowEditModal(true);
  };

  // Handle Edit Teacher submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/teachers/${selectedTeacher.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: editForm.email.trim(),
          schoolId: editForm.schoolId || null,
        }),
      });

      let data;
      try { data = await response.json(); } catch { throw new Error('Server returned an invalid response.'); }
      if (!response.ok) throw new Error(data.error || 'Failed to update teacher account.');

      setSuccess('Teacher account updated successfully.');
      setShowEditModal(false);
      setSelectedTeacher(null);

      // Refresh list
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle Toggle Account Status
  const handleToggleStatus = async (teacherId) => {
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/teachers/${teacherId}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      let data;
      try { data = await response.json(); } catch { throw new Error('Server returned an invalid response.'); }
      if (!response.ok) throw new Error(data.error || 'Failed to toggle account status.');

      // Instant UI State update without reloading the page
      setTeachers((prev) =>
        prev.map((t) => (t.id === teacherId ? { ...t, is_active: data.is_active } : t))
      );

      setSuccess(`Teacher account status updated successfully to ${data.is_active ? 'Active' : 'Deactivated'}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  // Strict UI Access Control (guard after hooks so they run unconditionally)
  if (currentUser?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto my-12 bg-red-50 border-l-4 border-red-500 rounded-2xl p-6 shadow-lg animate-pulse">
        <div className="flex items-center space-x-3">
          <div className="shrink-0 text-red-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h4 className="font-heading font-extrabold text-red-900 text-lg">Access Prohibited</h4>
            <p className="text-sm font-medium text-red-800 mt-1">
              403 Forbidden: You do not possess Administrative Privileges to view or modify the School Roster.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Messages */}
      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200/50 p-4 rounded-xl text-sm flex items-start space-x-2">
          <svg className="w-5 h-5 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 border border-green-200/50 p-4 rounded-xl text-sm flex items-start space-x-2">
          <svg className="w-5 h-5 shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#1B3A6B] p-5 rounded-3xl text-white shadow-md">
        
        {/* Live Search Input */}
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search by name, school, email..."
            className="w-full bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold placeholder-gray-300 focus:outline-none transition-all duration-300 border border-white/10 focus:border-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Create Button */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-full sm:w-auto bg-[#C8962E] hover:bg-yellow-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Create New Teacher Account</span>
        </button>
      </div>

      {/* Roster Data Table Container */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-md overflow-hidden">
        
        <div className="px-6 py-4 bg-brand-grey border-b border-gray-200/60 flex justify-between items-center">
          <h3 className="font-heading font-extrabold text-sm text-[#1B3A6B]">School Teacher Roster</h3>
          <span className="text-[10px] bg-brand-navy/10 text-brand-navy font-bold px-2 py-0.5 rounded-full">
            {filteredTeachers.length} Total Accounts
          </span>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-gray-500 font-semibold flex flex-col items-center justify-center space-y-2">
            <svg className="w-8 h-8 animate-spin text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89" />
            </svg>
            <span className="text-xs">Fetching teachers directory...</span>
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="py-20 text-center text-gray-400 font-semibold text-xs">
            No teacher accounts found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-3">Full Name</th>
                  <th className="px-6 py-3">Assigned Username</th>
                  <th className="px-6 py-3">Registered Email</th>
                  <th className="px-6 py-3">Assigned School</th>
                  <th className="px-6 py-3">Account Status</th>
                  <th className="px-6 py-3 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-brand-grey/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-800">
                      {teacher.first_name} {teacher.last_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-600 bg-gray-50/50">
                      {teacher.username}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {teacher.email}
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">
                      {teacher.school_name || (
                        <span className="text-gray-400 italic">None Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {teacher.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                          Deactivated
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 shrink-0">
                      {/* Edit Button */}
                      <button
                        onClick={() => openEditModal(teacher)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-brand-grey text-gray-600 hover:text-brand-navy font-bold transition-all cursor-pointer"
                        title="Edit Account Details"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span>Edit</span>
                      </button>

                      {/* Deactivate/Activate Status Switch */}
                      <button
                        onClick={() => handleToggleStatus(teacher.id)}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${
                          teacher.is_active
                            ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200/50'
                            : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200/50'
                        }`}
                      >
                        {teacher.is_active ? (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                            <span>Deactivate</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Activate</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE NEW TEACHER MODAL POPUP */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-4">
              <div>
                <h3 className="font-heading font-extrabold text-2xl text-[#1B3A6B]">Create Teacher</h3>
                <p className="text-xs text-gray-400 mt-1">Register a new teacher profile in the LMS system</p>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="firstName">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    placeholder="John"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, firstName: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="lastName">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    placeholder="Doe"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, lastName: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="email">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="john.doe@school.edu"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={createForm.email}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="schoolId">
                    Assigned School
                  </label>
                  <select
                    id="schoolId"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={createForm.schoolId}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, schoolId: e.target.value }))}
                  >
                    <option value="">-- No Assigned School --</option>
                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.school_name} ({school.state})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-xs cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

      {/* EDIT TEACHER MODAL POPUP */}
      {showEditModal && selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-gray-200/50 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            
            <button
              onClick={() => {
                setShowEditModal(false);
                setSelectedTeacher(null);
              }}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-4">
              <div>
                <h3 className="font-heading font-extrabold text-2xl text-[#1B3A6B]">Edit Teacher</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Modify details for {selectedTeacher.first_name} {selectedTeacher.last_name}
                </p>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="editEmail">
                    Email Address
                  </label>
                  <input
                    id="editEmail"
                    type="email"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={editForm.email}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-1.5" htmlFor="editSchoolId">
                    Assigned School
                  </label>
                  <select
                    id="editSchoolId"
                    className="w-full bg-brand-grey border border-gray-300 rounded-xl px-4 py-2.5 text-gray-700 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all duration-300 text-xs"
                    value={editForm.schoolId}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, schoolId: e.target.value }))}
                  >
                    <option value="">-- No Assigned School --</option>
                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.school_name} ({school.state})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedTeacher(null);
                    }}
                    className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-[#1B3A6B] hover:bg-brand-teal text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-xs cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default UserManagement;
