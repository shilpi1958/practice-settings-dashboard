import React, { useState } from 'react';
import OpsSettingsView from './OpsSettingsView';
import { Settings, CheckCircle, Clock, Lock, AlertCircle, ChevronLeft, Eye, EyeOff, Users, FileText, Activity } from 'lucide-react';

const OpsDashboard = () => {
  // Mock current Ops user - change to test different views
  const [currentOpsUser, setCurrentOpsUser] = useState({
    id: 'ops-001',
    name: 'Alice Johnson',
    email: 'alice@company.com',
    role: 'ops-member' // or 'ops-approver'
  });

  // View states
  const [viewMode, setViewMode] = useState('list'); // 'list', 'practice-config', 'approval'
  const [selectedPractice, setSelectedPractice] = useState(null);

  // Mock practices data - use state so we can update it
  const [practices, setPractices] = useState([
    {
      id: 'practice-test',
      name: '🧪 Test Practice (Single Source of Truth Demo)',
      type: 'Testing',
      opsState: 'ACTIVE',
      createdBy: 'ops-001',
      createdByName: 'Alice Johnson',
      lastModifiedAt: '2025-11-25T10:00:00Z',
      approvedBy: 'ops-004',
      approvedAt: '2025-11-25T10:30:00Z',
      pmName: 'Test PM User',
      pmEmail: 'pm-test@example.com',
      settingsCount: 45,
      lockedSettings: 1,
      unlockedSettings: 43,
      hiddenSettings: 1,
      description: 'Use this practice to test that PM and Ops views share the same settings data. Changes in one view should appear in the other.',
      // Usage Metrics
      metrics: {
        totalUsers: 5,
        dailyActiveUsers: 3,
        totalDailyActiveUsers: 4,
        notesCreatedToday: 12,
        notesCreatedThisMonth: 450
      }
    },
    {
      id: 'practice-001',
      name: 'Downtown Cardiology',
      type: 'Cardiology',
      opsState: 'ACTIVE',
      createdBy: 'ops-001',
      createdByName: 'Alice Johnson',
      lastModifiedAt: '2025-11-20T10:00:00Z',
      approvedBy: 'ops-004',
      approvedAt: '2025-11-20T11:00:00Z',
      pmName: 'John Smith',
      pmEmail: 'john@downtowncardio.com',
      settingsCount: 45,
      lockedSettings: 20,
      unlockedSettings: 12,
      hiddenSettings: 13,
      metrics: {
        totalUsers: 28,
        dailyActiveUsers: 18,
        totalDailyActiveUsers: 22,
        notesCreatedToday: 145,
        notesCreatedThisMonth: 4320
      }
    },
    {
      id: 'practice-002',
      name: 'Riverside Family Medicine',
      type: 'General Practice',
      opsState: 'PENDING_APPROVAL',
      createdBy: 'ops-002',
      createdByName: 'Bob Smith',
      lastModifiedAt: '2025-11-24T09:30:00Z',
      pmName: 'Sarah Williams',
      pmEmail: 'sarah@riversidefm.com',
      settingsCount: 45,
      lockedSettings: 15,
      unlockedSettings: 18,
      hiddenSettings: 12,
      metrics: {
        totalUsers: 15,
        dailyActiveUsers: 0,
        totalDailyActiveUsers: 0,
        notesCreatedToday: 0,
        notesCreatedThisMonth: 0
      }
    },
    {
      id: 'practice-003',
      name: 'Metro Orthopedics',
      type: 'Orthopedics',
      opsState: 'IN_SETUP',
      createdBy: 'ops-001',
      createdByName: 'Alice Johnson',
      lastModifiedAt: '2025-11-24T08:00:00Z',
      pmName: 'Dr. Michael Chen',
      pmEmail: 'mchen@metroortho.com',
      settingsCount: 0,
      lockedSettings: 0,
      unlockedSettings: 0,
      hiddenSettings: 0,
      metrics: {
        totalUsers: 10,
        dailyActiveUsers: 0,
        totalDailyActiveUsers: 0,
        notesCreatedToday: 0,
        notesCreatedThisMonth: 0
      }
    },
    {
      id: 'practice-004',
      name: 'Wellness Pediatrics',
      type: 'Pediatrics',
      opsState: 'PENDING_RE_APPROVAL',
      createdBy: 'ops-003',
      createdByName: 'Carol Williams',
      lastModifiedBy: 'ops-001',
      lastModifiedAt: '2025-11-24T11:00:00Z',
      approvedBy: 'ops-004',
      approvedAt: '2025-11-18T10:00:00Z',
      pmName: 'Emily Rodriguez',
      pmEmail: 'emily@wellnesspeds.com',
      settingsCount: 45,
      lockedSettings: 18,
      unlockedSettings: 15,
      hiddenSettings: 12,
      pendingChanges: [
        { settingName: 'Send Note on Email', oldValue: 'False', newValue: 'True' },
        { settingName: 'Auto-create Consult Cards', oldValue: 'On', newValue: 'Off' }
      ],
      metrics: {
        totalUsers: 22,
        dailyActiveUsers: 14,
        totalDailyActiveUsers: 18,
        notesCreatedToday: 89,
        notesCreatedThisMonth: 2670
      }
    },
    {
      id: 'practice-005',
      name: 'Summit Neurology',
      type: 'Neurology',
      opsState: 'LOCKED_FOR_CHANGES',
      createdBy: 'ops-002',
      createdByName: 'Bob Smith',
      lastModifiedBy: 'ops-002',
      lastModifiedAt: '2025-11-24T12:00:00Z',
      lockedBy: 'ops-002',
      lockedAt: '2025-11-24T12:00:00Z',
      approvedBy: 'ops-004',
      approvedAt: '2025-11-15T10:00:00Z',
      pmName: 'Dr. Lisa Park',
      pmEmail: 'lpark@summitneuro.com',
      settingsCount: 45,
      lockedSettings: 22,
      unlockedSettings: 10,
      hiddenSettings: 13,
      metrics: {
        totalUsers: 35,
        dailyActiveUsers: 24,
        totalDailyActiveUsers: 28,
        notesCreatedToday: 178,
        notesCreatedThisMonth: 5340
      }
    }
  ]);

  // Get state badge
  const getStateBadge = (state) => {
    const styles = {
      'ACTIVE': 'bg-green-100 text-green-800',
      'IN_SETUP': 'bg-blue-100 text-blue-800',
      'PENDING_APPROVAL': 'bg-yellow-100 text-yellow-800',
      'PENDING_RE_APPROVAL': 'bg-orange-100 text-orange-800',
      'LOCKED_FOR_CHANGES': 'bg-red-100 text-red-800'
    };

    const labels = {
      'ACTIVE': 'Active',
      'IN_SETUP': 'In Setup',
      'PENDING_APPROVAL': 'Pending Approval',
      'PENDING_RE_APPROVAL': 'Pending Re-Approval',
      'LOCKED_FOR_CHANGES': 'Locked for Changes'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[state]}`}>
        {labels[state]}
      </span>
    );
  };

  // Practices needing approval
  const practicesNeedingApproval = practices.filter(p =>
    p.opsState === 'PENDING_APPROVAL' || p.opsState === 'PENDING_RE_APPROVAL'
  );

  // Toggle role for prototype
  const toggleRole = () => {
    setCurrentOpsUser(prev => ({
      ...prev,
      role: prev.role === 'ops-member' ? 'ops-approver' : 'ops-member',
      name: prev.role === 'ops-member' ? 'David Brown' : 'Alice Johnson',
      id: prev.role === 'ops-member' ? 'ops-004' : 'ops-001'
    }));
  };

  // Practice List View
  const PracticeListView = () => (
    <div className="max-w-7xl mx-auto p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ops Dashboard</h1>
          <p className="text-gray-600 mt-1">
            {currentOpsUser.role === 'ops-approver' ? 'Approver View' : 'Ops Member View'} • {currentOpsUser.name}
          </p>
        </div>

        {/* Role switcher for prototype */}
        <button
          onClick={toggleRole}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
        >
          Switch to {currentOpsUser.role === 'ops-member' ? 'Approver' : 'Ops Member'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Practices</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{practices.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {practices.filter(p => p.opsState === 'ACTIVE').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Approval</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">
                {practicesNeedingApproval.length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Setup</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {practices.filter(p => p.opsState === 'IN_SETUP' || p.opsState === 'LOCKED_FOR_CHANGES').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Approver Alert */}
      {currentOpsUser.role === 'ops-approver' && practicesNeedingApproval.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-yellow-800">
                {practicesNeedingApproval.length} Practice{practicesNeedingApproval.length !== 1 ? 's' : ''} Awaiting Your Approval
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                Review and approve practices to activate PM access.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Practice Cards */}
      <div className="space-y-4">
        {practices.map(practice => (
          <div
            key={practice.id}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => {
              setSelectedPractice(practice);
              if (currentOpsUser.role === 'ops-approver' &&
                  (practice.opsState === 'PENDING_APPROVAL' || practice.opsState === 'PENDING_RE_APPROVAL')) {
                setViewMode('approval');
              } else {
                setViewMode('practice-config');
              }
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">{practice.name}</h3>
                  {getStateBadge(practice.opsState)}
                  {practice.lockedBy && (
                    <span className="flex items-center gap-1 text-sm text-red-600">
                      <Lock className="w-4 h-4" />
                      Locked
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-600 mb-3">
                  <span>Type: <span className="font-medium text-gray-900">{practice.type}</span></span>
                  <span>PM: <span className="font-medium text-gray-900">{practice.pmName}</span></span>
                  <span>By: <span className="font-medium text-gray-900">{practice.createdByName}</span></span>
                </div>

                {practice.pendingChanges && practice.pendingChanges.length > 0 && (
                  <div className="mb-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="text-sm font-semibold text-orange-800">
                      {practice.pendingChanges.length} Pending Change{practice.pendingChanges.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-orange-600 mt-1">
                      {practice.pendingChanges.map(c => c.settingName).join(', ')}
                    </p>
                  </div>
                )}

                {practice.settingsCount > 0 && (
                  <div className="flex items-center gap-4 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-green-600" />
                      <span className="text-gray-700">{practice.unlockedSettings} Unlocked</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-yellow-600" />
                      <span className="text-gray-700">{practice.lockedSettings} Locked-Visible</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <EyeOff className="w-4 h-4 text-red-600" />
                      <span className="text-gray-700">{practice.hiddenSettings} Locked-Hidden</span>
                    </div>
                  </div>
                )}

                {/* Usage Metrics Section */}
                {practice.metrics && practice.opsState === 'ACTIVE' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Usage Metrics</h4>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <Users className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Total Users</p>
                          <p className="text-base font-semibold text-gray-900">{practice.metrics.totalUsers}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-green-50 rounded-lg">
                          <Activity className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">DAU Today</p>
                          <p className="text-base font-semibold text-gray-900">
                            {practice.metrics.dailyActiveUsers}/{practice.metrics.totalDailyActiveUsers}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-purple-50 rounded-lg">
                          <FileText className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Notes Today</p>
                          <p className="text-base font-semibold text-gray-900">{practice.metrics.notesCreatedToday}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                          <FileText className="w-4 h-4 text-indigo-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Notes This Month</p>
                          <p className="text-base font-semibold text-gray-900">{practice.metrics.notesCreatedThisMonth}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="ml-4">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                  {currentOpsUser.role === 'ops-approver' && (practice.opsState === 'PENDING_APPROVAL' || practice.opsState === 'PENDING_RE_APPROVAL')
                    ? 'Review & Approve'
                    : 'Configure'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Practice Configuration View (wraps PM Dashboard with Ops context)
  const PracticeConfigView = () => {
    if (!selectedPractice) return null;

    const canEdit = selectedPractice.opsState === 'IN_SETUP' ||
                    selectedPractice.opsState === 'LOCKED_FOR_CHANGES';

    return (
      <div className="space-y-0">
        {/* Ops Header Bar */}
        <div className="bg-white p-4 shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setViewMode('list');
                  setSelectedPractice(null);
                }}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to List
              </button>

              <div className="border-l border-gray-300 pl-4">
                <h2 className="text-lg font-semibold text-gray-900">{selectedPractice.name}</h2>
                <p className="text-sm text-gray-600">Ops Configuration View</p>
              </div>

              {getStateBadge(selectedPractice.opsState)}
            </div>

            <div className="flex items-center gap-3">
              {selectedPractice.opsState === 'ACTIVE' && currentOpsUser.role === 'ops-member' && (
                <button
                  onClick={() => {
                    // Update practice state to LOCKED_FOR_CHANGES
                    setPractices(prev => prev.map(p =>
                      p.id === selectedPractice.id
                        ? { ...p, opsState: 'LOCKED_FOR_CHANGES', lockedBy: currentOpsUser.id, lockedAt: new Date().toISOString() }
                        : p
                    ));
                    // Update selected practice
                    setSelectedPractice(prev => ({
                      ...prev,
                      opsState: 'LOCKED_FOR_CHANGES',
                      lockedBy: currentOpsUser.id,
                      lockedAt: new Date().toISOString()
                    }));
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 text-sm font-medium"
                >
                  <Lock className="w-4 h-4" />
                  Lock for Changes
                </button>
              )}

              {canEdit && (
                <>
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                    Save Draft
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                    Submit for Approval
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Ops Settings View */}
        <OpsSettingsView canEdit={canEdit} />
      </div>
    );
  };

  // Approval View (for approver role)
  const ApprovalView = () => {
    if (!selectedPractice) return null;

    const isInitialSetup = selectedPractice.opsState === 'PENDING_APPROVAL';

    return (
      <div className="max-w-7xl mx-auto p-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setViewMode('list');
                  setSelectedPractice(null);
                }}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to List
              </button>

              <div className="border-l border-gray-300 pl-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {isInitialSetup ? 'Review Initial Setup' : 'Review Changes'}
                </h2>
                <p className="text-sm text-gray-600">{selectedPractice.name}</p>
              </div>

              {getStateBadge(selectedPractice.opsState)}
            </div>
          </div>
        </div>

        {/* Alert */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-yellow-800">Approval Required</h3>
              <p className="text-sm text-yellow-700 mt-1">
                {isInitialSetup
                  ? 'Review all settings before approving. PM will get access once approved.'
                  : 'Review changes before approving. PM access is currently blocked.'}
              </p>
            </div>
          </div>
        </div>

        {/* Practice Info */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Practice Information</h3>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Configured By</p>
              <p className="text-base font-medium text-gray-900 mt-1">{selectedPractice.createdByName}</p>
              <p className="text-sm text-gray-600">{new Date(selectedPractice.lastModifiedAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Practice Manager</p>
              <p className="text-base font-medium text-gray-900 mt-1">{selectedPractice.pmName}</p>
              <p className="text-sm text-gray-600">{selectedPractice.pmEmail}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Settings Summary</p>
              <p className="text-base font-medium text-gray-900 mt-1">{selectedPractice.settingsCount} Total</p>
              <div className="flex items-center gap-2 mt-1 text-sm">
                <span className="text-green-600">{selectedPractice.unlockedSettings} Unlocked</span>
                <span className="text-gray-400">•</span>
                <span className="text-yellow-600">{selectedPractice.lockedSettings} Locked</span>
                <span className="text-gray-400">•</span>
                <span className="text-red-600">{selectedPractice.hiddenSettings} Hidden</span>
              </div>
            </div>
          </div>
        </div>

        {/* Changes Diff */}
        {!isInitialSetup && selectedPractice.pendingChanges && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Changes</h3>
            <div className="space-y-3">
              {selectedPractice.pendingChanges.map((change, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div>
                    <p className="font-medium text-gray-900">{change.settingName}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="text-gray-600">
                        Old: <span className="font-medium">{change.oldValue}</span>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="text-orange-700">
                        New: <span className="font-semibold">{change.newValue}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Review (Read-only Ops Settings) */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">All Settings</h3>
          <OpsSettingsView canEdit={false} />
        </div>

        {/* Approval Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Approval Decision</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                placeholder="Add any notes about this approval..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  // Update practice state to ACTIVE
                  setPractices(prev => prev.map(p =>
                    p.id === selectedPractice.id
                      ? {
                          ...p,
                          opsState: 'ACTIVE',
                          approvedBy: currentOpsUser.id,
                          approvedAt: new Date().toISOString(),
                          pendingChanges: [] // Clear pending changes
                        }
                      : p
                  ));
                  // Show success message and return to list
                  alert(`Practice "${selectedPractice.name}" approved! PM access has been granted.`);
                  setViewMode('list');
                  setSelectedPractice(null);
                }}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Approve {isInitialSetup ? 'Setup' : 'Changes'}
              </button>

              <button
                onClick={() => {
                  // Return practice to IN_SETUP state for ops member to revise
                  setPractices(prev => prev.map(p =>
                    p.id === selectedPractice.id
                      ? {
                          ...p,
                          opsState: 'IN_SETUP'
                        }
                      : p
                  ));
                  alert(`Changes requested for "${selectedPractice.name}". Practice returned to setup state. Ops member will be notified.`);
                  setViewMode('list');
                  setSelectedPractice(null);
                }}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <AlertCircle className="w-5 h-5" />
                Request Changes
              </button>
            </div>

            <p className="text-sm text-gray-600 text-center">
              {isInitialSetup
                ? 'Approving will activate the practice and grant PM access.'
                : 'Approving will apply changes and restore PM access.'}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Main render
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {viewMode === 'list' && <PracticeListView />}
        {viewMode === 'practice-config' && <PracticeConfigView />}
        {viewMode === 'approval' && <ApprovalView />}
      </div>
    </div>
  );
};

export default OpsDashboard;
