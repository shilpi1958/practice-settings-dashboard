import React, { useState } from 'react';
import { Users, RotateCcw, Search, Shield, X, ChevronRight, CheckCircle, XCircle, Clock, Copy } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

const OpsUserManagement = ({ onBack }) => {
  const {
    allUsers,
    setAllUsers,
    updateUserPermissions,
    userRequests,
    approveUserRequest,
    rejectUserRequest,
    deletedConsults,
    setDeletedConsults
  } = useSettings();

  const [currentView, setCurrentView] = useState('user-management');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserView, setSelectedUserView] = useState('permissions');
  const [searchTerm, setSearchTerm] = useState('');

  // Retrieve Deleted Consults states
  const [selectedRetrieveDoctor, setSelectedRetrieveDoctor] = useState('');
  const [retrieveStartDate, setRetrieveStartDate] = useState('');
  const [retrieveEndDate, setRetrieveEndDate] = useState('');
  const [searchConsultId, setSearchConsultId] = useState('');
  const [searchPatientName, setSearchPatientName] = useState('');
  const [retrievedConsults, setRetrievedConsults] = useState([]);

  const filteredUsers = allUsers.filter(user => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      (user.specialty && user.specialty.toLowerCase().includes(term)) ||
      (user.role && user.role.toLowerCase().includes(term))
    );
  });

  const updateUserPermission = (userId, permission, value) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;

    const newPermissions = { ...user.permissions, [permission]: value };

    // Handle dependencies
    if (permission === 'canGenerateNotes' && !value) {
      newPermissions.editGeneratedNotes = false;
      newPermissions.pushToEHR = false;
    } else if (permission === 'editGeneratedNotes' && !value) {
      newPermissions.pushToEHR = false;
    }

    updateUserPermissions(userId, newPermissions);
  };

  // Left Navigation Component
  const LeftNav = () => (
    <nav className="w-64 bg-white border-r border-gray-200 p-4 space-y-2">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors mb-4"
        >
          ← Back to Dashboard
        </button>
        <h2 className="text-xl font-bold text-gray-900">User Management</h2>
      </div>

      <button
        onClick={() => {
          setCurrentView('user-management');
          setSelectedUser(null);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
          currentView === 'user-management'
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <Users className="w-5 h-5" />
        User Management
      </button>

      <button
        onClick={() => {
          setCurrentView('retrieve-consults');
          setSelectedUser(null);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
          currentView === 'retrieve-consults'
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <RotateCcw className="w-5 h-5" />
        Retrieve Deleted Consults
      </button>

      <button
        onClick={() => {
          setCurrentView('user-requests');
          setSelectedUser(null);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
          currentView === 'user-requests'
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <Clock className="w-5 h-5" />
        Add New User Requests
        {userRequests.filter(r => r.status === 'pending').length > 0 && (
          <span className="ml-auto bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {userRequests.filter(r => r.status === 'pending').length}
          </span>
        )}
      </button>
    </nav>
  );

  // User Management View
  const UserManagementView = () => {
    if (!selectedUser) {
      return (
        <div className="flex-1 p-8 bg-gray-50 min-h-screen">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            </div>

            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search users by name, specialty, or role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid gap-6">
              {filteredUsers.map(user => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg cursor-pointer transition-all duration-200 hover:border-blue-300"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                        {user.type === 'primary' && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Primary
                          </span>
                        )}
                        {user.type === 'secondary' && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Secondary
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-blue-600 font-medium">{user.specialty || user.role}</p>
                      <p className="text-sm text-gray-500 mt-1">{user.email}</p>
                    </div>
                    <div className="text-blue-600">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // User Detail View
    return (
      <div className="flex-1 min-h-screen">
        <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="mb-6">
            <button
              onClick={() => setSelectedUser(null)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors mb-3"
            >
              ← Back to Users
            </button>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{selectedUser.name}</h3>
              <p className="text-sm text-blue-600 font-medium">{selectedUser.specialty || selectedUser.role} • {selectedUser.email}</p>
            </div>
          </div>

          <nav className="flex space-x-1">
            {selectedUser.type === 'secondary' && (
              <button
                onClick={() => setSelectedUserView('permissions')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedUserView === 'permissions'
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Permissions
                </div>
              </button>
            )}
          </nav>
        </div>

        <div className="p-8 bg-gray-50 min-h-screen">
          <div className="max-w-6xl mx-auto">
            {selectedUserView === 'permissions' && (
              <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">User Permissions</h3>

                <div className="bg-gray-50 rounded-lg p-6 space-y-6">
                  {/* Create Consults */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 text-lg">Create Consults</p>
                      <p className="text-sm text-gray-500 mt-1">Create consult cards. Create recordings and upload docs.</p>
                    </div>
                    <div
                      className={`relative w-14 h-8 rounded-full cursor-pointer transition-colors duration-300 ${
                        selectedUser.permissions.createConsults ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateUserPermission(selectedUser.id, 'createConsults', !selectedUser.permissions.createConsults)}
                    >
                      <div
                        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                          selectedUser.permissions.createConsults ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Can Generate Notes */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 text-lg">Can Generate Notes</p>
                      <p className="text-sm text-gray-500 mt-1">Can generate notes from consults</p>
                    </div>
                    <div
                      className={`relative w-14 h-8 rounded-full cursor-pointer transition-colors duration-300 ${
                        selectedUser.permissions.canGenerateNotes ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateUserPermission(selectedUser.id, 'canGenerateNotes', !selectedUser.permissions.canGenerateNotes)}
                    >
                      <div
                        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                          selectedUser.permissions.canGenerateNotes ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Edit Generated Notes */}
                  <div className={`flex items-center justify-between ${!selectedUser.permissions.canGenerateNotes ? 'opacity-50' : ''}`}>
                    <div>
                      <p className="font-medium text-gray-700 text-lg">Edit Generated Notes</p>
                      <p className="text-sm text-gray-500 mt-1">Can modify generated notes</p>
                      {!selectedUser.permissions.canGenerateNotes && (
                        <p className="text-xs text-orange-600 mt-1">Requires "Can Generate Notes" to be enabled</p>
                      )}
                    </div>
                    <div
                      className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${
                        selectedUser.permissions.canGenerateNotes
                          ? 'cursor-pointer' + (selectedUser.permissions.editGeneratedNotes ? ' bg-green-500' : ' bg-gray-300')
                          : 'cursor-not-allowed bg-gray-300'
                      }`}
                      onClick={() => {
                        if (!selectedUser.permissions.canGenerateNotes) return;
                        updateUserPermission(selectedUser.id, 'editGeneratedNotes', !selectedUser.permissions.editGeneratedNotes);
                      }}
                    >
                      <div
                        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                          selectedUser.permissions.editGeneratedNotes && selectedUser.permissions.canGenerateNotes ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Push to EHR */}
                  <div className={`flex items-center justify-between ${!selectedUser.permissions.canGenerateNotes || !selectedUser.permissions.editGeneratedNotes ? 'opacity-50' : ''}`}>
                    <div>
                      <p className="font-medium text-gray-700 text-lg">Push to EHR</p>
                      <p className="text-sm text-gray-500 mt-1">Can push generated notes to EHR</p>
                      {(!selectedUser.permissions.canGenerateNotes || !selectedUser.permissions.editGeneratedNotes) && (
                        <p className="text-xs text-orange-600 mt-1">Requires both "Can Generate Notes" and "Edit Generated Notes"</p>
                      )}
                    </div>
                    <div
                      className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${
                        selectedUser.permissions.canGenerateNotes && selectedUser.permissions.editGeneratedNotes
                          ? 'cursor-pointer' + (selectedUser.permissions.pushToEHR ? ' bg-green-500' : ' bg-gray-300')
                          : 'cursor-not-allowed bg-gray-300'
                      }`}
                      onClick={() => {
                        if (!selectedUser.permissions.canGenerateNotes || !selectedUser.permissions.editGeneratedNotes) return;
                        updateUserPermission(selectedUser.id, 'pushToEHR', !selectedUser.permissions.pushToEHR);
                      }}
                    >
                      <div
                        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                          selectedUser.permissions.pushToEHR && selectedUser.permissions.canGenerateNotes && selectedUser.permissions.editGeneratedNotes ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mt-6 pt-6 border-t border-gray-300 bg-blue-50 p-4 rounded-lg">
                    <strong className="text-blue-900">Permission Dependencies:</strong>
                    <ul className="mt-2 space-y-1 ml-4 list-disc text-blue-800">
                      <li>"Edit Generated Notes" requires "Can Generate Notes" to be enabled</li>
                      <li>"Push to EHR" requires both "Can Generate Notes" and "Edit Generated Notes" to be enabled</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Retrieve Deleted Consults View (copied from PM)
  const RetrieveConsultsView = () => (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Retrieve Deleted Consults</h1>
          <p className="text-gray-600 text-lg">Search and retrieve consults deleted by doctors within the last 6 months</p>
        </div>

        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-400 p-4 rounded">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-amber-600 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-amber-900">Important Information</p>
                <p className="text-sm text-amber-800 mt-1">
                  Consults deleted by users are kept for <strong>6 months</strong> before permanent deletion. You can only retrieve consults deleted within this period.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Step 1: Doctor Selection */}
            <div className="border-l-4 border-blue-400 bg-blue-50 p-6 rounded-lg">
              <h4 className="text-lg font-semibold text-blue-800 mb-4">Step 1: Select Doctor</h4>
              <p className="text-sm text-blue-700 mb-4">
                First, select the doctor whose deleted consults you want to search.
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Doctor *
                </label>
                <select
                  value={selectedRetrieveDoctor}
                  onChange={(e) => {
                    setSelectedRetrieveDoctor(e.target.value);
                    setRetrievedConsults([]);
                    setRetrieveStartDate('');
                    setRetrieveEndDate('');
                    setSearchConsultId('');
                    setSearchPatientName('');
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">-- Select a Doctor --</option>
                  {allUsers.filter(u => u.type === 'primary').map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 2: Search Options */}
            {selectedRetrieveDoctor && (
              <div className="border-l-4 border-green-400 bg-green-50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold text-green-800 mb-4">Step 2: Search Consults</h4>
                <p className="text-sm text-green-700 mb-4">
                  Search by consult ID OR select a date range to find deleted consults.
                </p>

                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-lg border-2 border-green-200">
                    <h5 className="text-sm font-semibold text-gray-900 mb-3">Option A: Search by Consult ID</h5>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Consult ID
                      </label>
                      <input
                        type="text"
                        value={searchConsultId}
                        onChange={(e) => setSearchConsultId(e.target.value)}
                        placeholder="Enter consult ID (e.g., CONS-2025-001)..."
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 border-t-2 border-gray-300"></div>
                    <span className="text-sm font-semibold text-gray-500 uppercase px-3">OR</span>
                    <div className="flex-1 border-t-2 border-gray-300"></div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border-2 border-green-200">
                    <h5 className="text-sm font-semibold text-gray-900 mb-3">Option B: Search by Date Range</h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={retrieveStartDate}
                          onChange={(e) => setRetrieveStartDate(e.target.value)}
                          max={new Date().toISOString().split('T')[0]}
                          min={new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={retrieveEndDate}
                          onChange={(e) => setRetrieveEndDate(e.target.value)}
                          max={new Date().toISOString().split('T')[0]}
                          min={retrieveStartDate || new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                      </div>
                    </div>

                    {(retrieveStartDate || retrieveEndDate) && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Optional: Filter by Patient Name
                        </label>
                        <input
                          type="text"
                          value={searchPatientName}
                          onChange={(e) => setSearchPatientName(e.target.value)}
                          placeholder="Enter patient name to narrow results..."
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    const hasConsultId = searchConsultId.trim().length > 0;
                    const hasDateRange = retrieveStartDate && retrieveEndDate;

                    if (!hasConsultId && !hasDateRange) {
                      alert('Please enter a Consult ID OR select a date range to search');
                      return;
                    }

                    const selectedDoctor = allUsers.find(u => u.id.toString() === selectedRetrieveDoctor || u.id === parseInt(selectedRetrieveDoctor));
                    const doctorName = selectedDoctor?.name || '';

                    // Mock data
                    const mockDeletedConsults = [
                      {
                        id: 'CONS-2025-001',
                        consultId: 'CONS-2025-001',
                        patientName: 'John Doe',
                        deletedDate: '2025-10-15',
                        consultDate: '2025-10-10',
                        reason: 'Follow-up consultation',
                        doctorName: doctorName,
                        doctorId: selectedRetrieveDoctor,
                        canRetrieve: true
                      },
                      {
                        id: 'CONS-2025-002',
                        consultId: 'CONS-2025-002',
                        patientName: 'Jane Smith',
                        deletedDate: '2025-09-20',
                        consultDate: '2025-09-18',
                        reason: 'Initial consultation',
                        doctorName: doctorName,
                        doctorId: selectedRetrieveDoctor,
                        canRetrieve: true
                      }
                    ];

                    let filtered = mockDeletedConsults.filter(c => {
                      if (c.doctorId !== selectedRetrieveDoctor && c.doctorId !== parseInt(selectedRetrieveDoctor)) return false;

                      if (hasConsultId && !hasDateRange) {
                        return c.consultId.toLowerCase().includes(searchConsultId.toLowerCase());
                      }

                      if (hasDateRange && !hasConsultId) {
                        const deletedDate = new Date(c.deletedDate);
                        const start = new Date(retrieveStartDate);
                        const end = new Date(retrieveEndDate);
                        const inDateRange = deletedDate >= start && deletedDate <= end;

                        if (searchPatientName && inDateRange) {
                          return c.patientName.toLowerCase().includes(searchPatientName.toLowerCase());
                        }
                        return inDateRange;
                      }

                      if (hasConsultId && hasDateRange) {
                        const deletedDate = new Date(c.deletedDate);
                        const start = new Date(retrieveStartDate);
                        const end = new Date(retrieveEndDate);
                        const matchesId = c.consultId.toLowerCase().includes(searchConsultId.toLowerCase());
                        const inDateRange = deletedDate >= start && deletedDate <= end;

                        return matchesId && inDateRange;
                      }

                      return true;
                    });

                    setRetrievedConsults(filtered);
                  }}
                  className="mt-4 px-6 py-3 rounded-lg font-medium transition-colors bg-green-600 text-white hover:bg-green-700"
                >
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    Search Deleted Consults
                  </div>
                </button>
              </div>
            )}

            {/* Results */}
            {retrievedConsults.length > 0 && (
              <div className="border border-gray-200 rounded-lg p-6">
                <h5 className="font-medium text-gray-900 mb-4">
                  Deleted Consults ({retrievedConsults.length} found)
                </h5>

                <div className="space-y-4">
                  {retrievedConsults.map((consult) => (
                    <div
                      key={consult.id}
                      className={`border rounded-lg p-5 ${
                        consult.canRetrieve
                          ? 'border-gray-200 bg-white'
                          : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h6 className="font-semibold text-gray-900">{consult.patientName}</h6>
                            {!consult.canRetrieve && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                Permanently Deleted
                              </span>
                            )}
                          </div>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p><span className="font-medium">Consult ID:</span> {consult.consultId}</p>
                            <p><span className="font-medium">Doctor:</span> {consult.doctorName}</p>
                            <p><span className="font-medium">Consult Date:</span> {new Date(consult.consultDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            <p><span className="font-medium">Deleted On:</span> {new Date(consult.deletedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            <p><span className="font-medium">Reason:</span> {consult.reason}</p>
                          </div>
                        </div>

                        <div className="ml-4">
                          {consult.canRetrieve ? (
                            <button
                              onClick={() => {
                                alert(`Retrieving consult for ${consult.patientName}`);
                                setRetrievedConsults(prev => prev.filter(c => c.id !== consult.id));
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                            >
                              <div className="flex items-center gap-2">
                                <RotateCcw className="w-4 h-4" />
                                Retrieve
                              </div>
                            </button>
                          ) : (
                            <div className="text-xs text-red-600 text-center max-w-[120px]">
                              Cannot retrieve (beyond 6 month limit)
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {retrievedConsults.length === 0 && retrieveStartDate && retrieveEndDate && selectedRetrieveDoctor && (
              <div className="border border-gray-200 rounded-lg p-8 text-center">
                <div className="text-gray-400 mb-3">
                  <Search className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-600 font-medium">No deleted consults found</p>
                <p className="text-sm text-gray-500 mt-2">
                  No consults matching your search criteria were found for the selected doctor during the specified time period.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Add New User Requests View
  const UserRequestsView = () => {
    const pendingRequests = userRequests.filter(r => r.status === 'pending');

    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New User Requests</h1>
            <p className="text-gray-600 text-lg">Review and approve user addition requests from Practice Managers</p>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-200 text-center">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Pending Requests</h3>
              <p className="text-gray-500">All user requests have been processed.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingRequests.map(request => (
                <div key={request.id} className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold text-gray-900">{request.userData.name}</h3>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          request.userType === 'doctor' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {request.userType === 'doctor' ? 'Doctor' : 'Secondary Account'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Requested by <span className="font-medium">{request.requestedByName}</span> on{' '}
                        {new Date(request.requestedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  {/* User Details */}
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-base text-gray-900">{request.userData.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        {request.userType === 'doctor' ? 'Specialty' : 'Role'}
                      </label>
                      <p className="text-base text-gray-900">{request.userData.specialty || request.userData.role}</p>
                    </div>
                  </div>

                  {/* Copied From */}
                  {request.isCopiedFrom && (
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 text-blue-800">
                        <Copy className="w-5 h-5" />
                        <span className="font-medium">Copied from existing doctor</span>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">
                        Permissions and settings copied from: <strong>{request.isCopiedFrom.name}</strong>
                      </p>
                    </div>
                  )}

                  {/* Permissions */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Requested Permissions:</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`p-3 rounded-lg border ${
                        request.userData.permissions.createConsults
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-700">Create Consults</p>
                        <p className={`text-xs mt-1 ${
                          request.userData.permissions.createConsults ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {request.userData.permissions.createConsults ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg border ${
                        request.userData.permissions.canGenerateNotes
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-700">Generate Notes</p>
                        <p className={`text-xs mt-1 ${
                          request.userData.permissions.canGenerateNotes ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {request.userData.permissions.canGenerateNotes ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg border ${
                        request.userData.permissions.editGeneratedNotes
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-700">Edit Generated Notes</p>
                        <p className={`text-xs mt-1 ${
                          request.userData.permissions.editGeneratedNotes ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {request.userData.permissions.editGeneratedNotes ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg border ${
                        request.userData.permissions.pushToEHR
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-700">Push to EHR</p>
                        <p className={`text-xs mt-1 ${
                          request.userData.permissions.pushToEHR ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {request.userData.permissions.pushToEHR ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Notice for Secondary Accounts */}
                  {request.userType === 'secondary' && (
                    <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-800">
                        <strong>Note:</strong> This is a secondary account addition. The Practice Manager has been notified that billing will be adjusted.
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        approveUserRequest(request.id);
                        alert(`User "${request.userData.name}" has been approved and added to the practice!`);
                      }}
                      className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Approve User
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Please provide a reason for rejection (optional):');
                        rejectUserRequest(request.id, reason || 'No reason provided');
                        alert(`Request for "${request.userData.name}" has been rejected.`);
                      }}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-5 h-5" />
                      Reject Request
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <LeftNav />
      {currentView === 'user-management' && <UserManagementView />}
      {currentView === 'retrieve-consults' && <RetrieveConsultsView />}
      {currentView === 'user-requests' && <UserRequestsView />}
    </div>
  );
};

export default OpsUserManagement;
