import React, { createContext, useContext, useState } from 'react';

// Settings data structure - single source of truth - COMPLETE from PM Dashboard
const settingsModules = {
  'note-settings': {
    name: 'Note Settings',
    subtitle: 'Settings that affect your notes and other documents',
    settings: [
      {
        id: 1,
        name: 'Default Patient Pronoun',
        type: 'dropdown',
        options: ['He', 'She', 'They'],
        default: 'He', // TEST: Changed by Ops for Test Practice
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: ''
      },
      {
        id: 2,
        name: 'Patient Name',
        type: 'dropdown',
        options: ['As Entered', 'Infer from Audio', '"The Patient"'],
        default: 'As Entered',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'As Entered': 'AI will use the entered patient name',
          'Infer from Audio': 'AI will infer the patient name from the audio',
          '"The Patient"': 'AI will refer to the patient as "The patient"'
        }
      },
      {
        id: 3,
        name: 'Default Visit Type',
        type: 'dropdown',
        options: ['First Visit', 'Follow up'],
        default: 'Follow up',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: ''
      },
      {
        id: 4,
        name: 'Default Note View',
        type: 'dropdown',
        options: ['Section View', 'Full Note View'],
        default: 'Full Note View',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'Section View': 'By default, notes will open in Section View, each section in its own text box',
          'Full Note View': 'By default, notes will open in Full Note View, everything in a single text box'
        }
      },
      {
        id: 5,
        name: 'Capture Dictation Separately',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': 'A new section "Verbatim Dictation" will be inserted in the note',
          'False': 'Enable to insert a new section "Verbatim Dictation" to capture all dictation'
        }
      },
      {
        id: 6,
        name: 'Skip empty sections in Note',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'True',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': '',
          'False': 'Enable to hide empty sections in your notes'
        }
      }
    ]
  },
  'controls': {
    name: 'Controls',
    subtitle: 'Settings that affect app behaviour',
    settings: [
      {
        id: 20,
        name: 'Timezone',
        type: 'dropdown',
        options: [
          'Eastern (America/New York)',
          'Central (America/Chicago)',
          'Mountain (America/Denver)',
          'Pacific (America/Los Angeles)'
        ],
        default: 'Pacific (America/Los Angeles)', // TEST: Changed by Ops for Test Practice
        opsLockState: 'locked-visible', // Ops → PM access control (TEST: PM can only view)
        pmLockState: 'unlocked', // PM → Doctor access control (not available since Ops locked it)
        subtext: '',
        required: true
      },
      {
        id: 21,
        name: '2-factor Authentication',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'True', // TEST: Changed by Ops for Test Practice
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': 'You will receive an OTP on email for every login in addition to your access code',
          'False': 'Enable to receive an OTP on email for every login in addition to your access code'
        }
      },
      {
        id: 22,
        name: 'Send Note on Email',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': '',
          'False': 'Enable only if your email complies with Privacy and Data Protection laws'
        },
        requiresAttestation: true
      },
      {
        id: 23,
        name: 'Send Transcript in Email',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: '',
        dependency: 22
      },
      {
        id: 24,
        name: 'Play Recording Consent Disclaimer',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': 'Recording consent disclaimer will play every time a new consult is started',
          'False': 'Enable to play a recording consent disclaimer before every consult'
        }
      },
      {
        id: 25,
        name: 'Delete Consults',
        type: 'dropdown',
        options: [
          '1 day', '2 days', '3 days', '4 days', '5 days', '6 days',
          '1 week', '2 weeks', '3 weeks',
          '1 month', '2 months', '3 months', '4 months',
          'Custom',
          'Never'
        ],
        default: '1 month',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: ''
      }
    ]
  },
  'em-settings': {
    name: 'E/M Settings',
    subtitle: 'Settings that affect E/M codes',
    settings: [
      {
        id: 41,
        name: 'Service Settings',
        type: 'service-settings-combined',
        options: ['Outpatient', 'Inpatient', 'Emergency Services', 'Home Services', 'Nursing Facilities'],
        default: ['Outpatient'], // enabled services
        defaultService: 'Outpatient', // default service
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Configure which service settings are available and set the default.'
      },
      {
        id: 43,
        name: 'Enable Preventive Medicine Service',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtexts: {
          'True': '',
          'False': 'Enable to see Preventive Visit (eg. Annual check up) as a consult option for E/M codes'
        }
      }
    ]
  },
  'ehr-settings-amd': {
    name: 'EHR Settings - AMD',
    subtitle: 'Settings that control AMD EHR integration and synchronization',
    settings: [
      {
        id: 71,
        name: 'Appointments Range',
        type: 'range-selector',
        options: ['1 day', '3 days', '7 days', '14 days', '21 days', '30 days', '45 days', '60 days', '90 days'],
        default: '30 days',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'How far in the future should the appointments be pulled from the EHR / PMS / Calendar'
      },
      {
        id: 72,
        name: 'Appointments Order',
        type: 'order-list',
        options: ['Today', 'Future', 'Past', 'Day After Tomorrow'],
        default: ['Today', 'Future', 'Past'],
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'In which order should they show up in the "Link Appointment" popup? Drag to reorder'
      },
      {
        id: 73,
        name: 'Daily appointment sync time',
        type: 'time-multiselect',
        options: [
          '5:00 AM', '5:30 AM', '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM',
          '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
          '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
          '5:00 PM'
        ],
        default: [],
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Times shown in selected timezone (30min increments). Max 6 times'
      },
      {
        id: 75,
        name: 'Auto-create Consult Cards',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off', // TEST: Changed by Ops for Test Practice
        opsLockState: 'locked-hidden', // Ops → PM access control (TEST: Hidden from PM)
        pmLockState: 'unlocked', // PM → Doctor access control (not available since Ops hid it)
        subtext: 'Automatically create consultation cards for appointments'
      },
      {
        id: 76,
        name: 'Allow repeat note push',
        type: 'toggle',
        options: ['Yes', 'No'],
        default: 'Off',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Allow pushing updated notes to EHR more than once'
      },
      {
        id: 77,
        name: 'Push to EHR automatically',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Automatically push completed notes to EHR system'
      }
    ]
  },
  'ehr-settings-athena': {
    name: 'EHR Settings - Athena',
    subtitle: 'Settings that control Athena EHR integration and synchronization',
    settings: [
      {
        id: 81,
        name: 'Appointments Range',
        type: 'range-selector',
        options: ['1 day', '3 days', '7 days', '14 days', '21 days', '30 days', '45 days', '60 days', '90 days'],
        default: '30 days',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'How far in the future should the appointments be pulled from the EHR / PMS / Calendar'
      },
      {
        id: 82,
        name: 'Appointments Order',
        type: 'order-list',
        options: ['Today', 'Future', 'Past', 'Day After Tomorrow'],
        default: ['Today', 'Future', 'Past'],
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'In which order should they show up in the "Link Appointment" popup? Drag to reorder'
      },
      {
        id: 83,
        name: 'Daily appointment sync time',
        type: 'time-multiselect',
        options: [
          '5:00 AM', '5:30 AM', '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM',
          '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
          '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
          '5:00 PM'
        ],
        default: [],
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Times shown in selected timezone (30min increments). Max 6 times'
      },
      {
        id: 85,
        name: 'Auto-create Consult Cards',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'On',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Automatically create consultation cards for appointments'
      },
      {
        id: 86,
        name: 'Allow repeat note push',
        type: 'toggle',
        options: ['Yes', 'No'],
        default: 'Off',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Allow pushing updated notes to EHR more than once'
      },
      {
        id: 87,
        name: 'Push to EHR automatically',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off',
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Automatically push completed notes to EHR system'
      },
      {
        id: 88,
        name: 'Document Types to Pull From EHR',
        type: 'multiselect',
        options: [
          'Lab Reports',
          'Discharge Summary',
          'Radiology Reports',
          'Pathology Reports',
          'Consultation Notes',
          'Operative Reports',
          'Progress Notes',
          'Medication Lists',
          'Immunization Records',
          'Imaging Studies'
        ],
        default: ['Lab Reports', 'Discharge Summary', 'Radiology Reports'],
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Select which document types should be automatically pulled from the EHR'
      }
    ]
  },
  'teleconsult-settings': {
    name: 'Teleconsult Settings',
    subtitle: 'Configure your teleconsult integrations',
    settings: [
      {
        id: 71,
        name: 'Google Calendar',
        type: 'google-signin',
        options: [],
        default: false,
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'This option is only visible to users who have signed up for "Google Calendar" as EHR.'
      },
      {
        id: 72,
        name: 'Zoom',
        type: 'zoom-check',
        options: [],
        default: false,
        opsLockState: 'unlocked', // Ops → PM access control
        pmLockState: 'unlocked', // PM → Doctor access control
        subtext: 'Connect Marvix app via Zoom marketplace. Consults via Zoom are not linked to an appointment - new consult is created.'
      }
    ]
  }
};

// Mock users for testing override functionality
const mockUsers = [
  { id: 'user1', name: 'Dr. Sarah Chen', type: 'primary', specialty: 'Cardiology' },
  { id: 'user2', name: 'Dr. Michael Rodriguez', type: 'primary', specialty: 'Internal Medicine' },
  { id: 'user3', name: 'Dr. Emily Johnson', type: 'primary', specialty: 'Pediatrics' },
  { id: 'user4', name: 'Jane Smith', type: 'secondary', role: 'Nurse' },
  { id: 'user5', name: 'Robert Lee', type: 'secondary', role: 'Medical Assistant' }
];

// Initial users data (all practice users) - Single source of truth for User Management
const initialUsers = [
  { id: 1, name: 'Dr. Sarah Johnson', type: 'primary', specialty: 'Cardiology', email: 'sarah.johnson@clinic.com', permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: true, pushToEHR: true } },
  { id: 2, name: 'Dr. Michael Chen', type: 'primary', specialty: 'Neurology', email: 'michael.chen@clinic.com', permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: true, pushToEHR: true } },
  { id: 3, name: 'Dr. Emily Rodriguez', type: 'primary', specialty: 'Pediatrics', email: 'emily.rodriguez@clinic.com', permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: true, pushToEHR: true } },
  { id: 4, name: 'Dr. James Wilson', type: 'primary', specialty: 'Orthopedics', email: 'james.wilson@clinic.com', permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: false, pushToEHR: false } },
  { id: 5, name: 'Dr. Lisa Anderson', type: 'primary', specialty: 'Dermatology', email: 'lisa.anderson@clinic.com', permissions: { createConsults: true, canGenerateNotes: false, editGeneratedNotes: false, pushToEHR: false } },
  { id: 6, name: 'Maria Garcia', type: 'secondary', role: 'Nurse Practitioner', email: 'maria.garcia@clinic.com', permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: false, pushToEHR: false } },
  { id: 7, name: 'David Kim', type: 'secondary', role: 'Physician Assistant', email: 'david.kim@clinic.com', permissions: { createConsults: true, canGenerateNotes: false, editGeneratedNotes: false, pushToEHR: false } },
  { id: 8, name: 'Jennifer Martinez', type: 'secondary', role: 'Medical Assistant', email: 'jennifer.martinez@clinic.com', permissions: { createConsults: false, canGenerateNotes: false, editGeneratedNotes: false, pushToEHR: false } }
];

// User addition requests - PM requests, Ops approves
const initialUserRequests = [
  {
    id: 'req-001',
    requestedBy: 'PM-001',
    requestedByName: 'Practice Manager John',
    requestedAt: '2025-11-20T10:30:00Z',
    status: 'pending',
    userType: 'doctor',
    isCopiedFrom: null,
    userData: {
      name: 'Dr. Robert Taylor',
      email: 'robert.taylor@clinic.com',
      specialty: 'Oncology',
      permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: true, pushToEHR: true }
    }
  },
  {
    id: 'req-002',
    requestedBy: 'PM-001',
    requestedByName: 'Practice Manager John',
    requestedAt: '2025-11-22T14:15:00Z',
    status: 'pending',
    userType: 'doctor',
    isCopiedFrom: { id: 1, name: 'Dr. Sarah Johnson' },
    userData: {
      name: 'Dr. Amanda Foster',
      email: 'amanda.foster@clinic.com',
      specialty: 'Cardiology',
      permissions: { createConsults: true, canGenerateNotes: true, editGeneratedNotes: true, pushToEHR: true }
    }
  },
  {
    id: 'req-003',
    requestedBy: 'PM-001',
    requestedByName: 'Practice Manager John',
    requestedAt: '2025-11-24T09:00:00Z',
    status: 'pending',
    userType: 'secondary',
    isCopiedFrom: null,
    userData: {
      name: 'Susan Brown',
      email: 'susan.brown@clinic.com',
      role: 'Lab Technician',
      permissions: { createConsults: false, canGenerateNotes: false, editGeneratedNotes: false, pushToEHR: false }
    }
  }
];

// Deleted consults for retrieve functionality
const initialDeletedConsults = [];

// Initial mock override data for demonstration
// These are USER-specific overrides created by PM
// Each override can have its own lock state (PM controls doctor access)
const initialUserSettings = {
  // Dr. Sarah Chen has custom pronoun setting (unlocked - can change)
  'user1-note-settings-1': { value: 'She', pmLockState: 'unlocked' },
  // Dr. Michael Rodriguez has custom timezone (locked - can only view)
  'user2-controls-20': { value: 'Pacific (America/Los Angeles)', pmLockState: 'locked-visible' },
  // Dr. Emily Johnson has custom note view (hidden from this doctor)
  'user3-note-settings-4': { value: 'Section View', pmLockState: 'locked-hidden' }
};

// Create context
const SettingsContext = createContext();

// Provider component
export const SettingsProvider = ({ children }) => {
  // Single source of truth for all settings
  const [settings, setSettings] = useState(settingsModules);

  // User-specific settings (PM/Ops creates these for individual users)
  const [userSettings, setUserSettings] = useState(initialUserSettings);

  // USER MANAGEMENT - Single source of truth
  const [allUsers, setAllUsers] = useState(initialUsers);
  const [userRequests, setUserRequests] = useState(initialUserRequests);
  const [deletedConsults, setDeletedConsults] = useState(initialDeletedConsults);

  // Update a setting's default value
  const updateSettingDefault = (moduleId, settingId, newValue) => {
    setSettings(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        settings: prev[moduleId].settings.map(setting =>
          setting.id === settingId
            ? { ...setting, default: newValue }
            : setting
        )
      }
    }));
  };

  // Update a setting's PM lock state (PM controls doctor access)
  const updateSettingPMLockState = (moduleId, settingId, pmLockState) => {
    setSettings(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        settings: prev[moduleId].settings.map(setting =>
          setting.id === settingId
            ? { ...setting, pmLockState }
            : setting
        )
      }
    }));
  };

  // Update a setting's Ops lock state (Ops controls PM access)
  const updateSettingOpsLockState = (moduleId, settingId, opsLockState) => {
    setSettings(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        settings: prev[moduleId].settings.map(setting =>
          setting.id === settingId
            ? { ...setting, opsLockState }
            : setting
        )
      }
    }));
  };

  // Update service settings (enabledServices and defaultService)
  const updateServiceSettings = (moduleId, settingId, enabledServices, defaultService) => {
    setSettings(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        settings: prev[moduleId].settings.map(setting =>
          setting.id === settingId
            ? { ...setting, enabledServices, defaultService }
            : setting
        )
      }
    }));
  };

  // Get user-specific setting
  const getUserSetting = (userId, moduleId, settingId) => {
    const key = `${userId}-${moduleId}-${settingId}`;
    return userSettings[key];
  };

  // Set user-specific setting (PM creates overrides for users)
  const setUserSetting = (userId, moduleId, settingId, field, value) => {
    const key = `${userId}-${moduleId}-${settingId}`;
    setUserSettings(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value
      }
    }));
  };

  // Remove user-specific setting
  const removeUserSetting = (userId, moduleId, settingId) => {
    const key = `${userId}-${moduleId}-${settingId}`;
    setUserSettings(prev => {
      const newSettings = { ...prev };
      delete newSettings[key];
      return newSettings;
    });
  };

  // Get all overrides for a specific setting
  const getSettingOverrides = (moduleId, settingId) => {
    const overrides = [];
    Object.keys(userSettings).forEach(key => {
      // Match keys that end with -${moduleId}-${settingId}
      const suffix = `-${moduleId}-${settingId}`;
      if (key.endsWith(suffix)) {
        const override = userSettings[key];
        if (override && override.value !== undefined) {
          // Extract userId from key (format: userId-moduleId-settingId)
          const userId = key.substring(0, key.length - suffix.length);
          const user = mockUsers.find(u => u.id === userId);
          if (user) {
            overrides.push({
              userId,
              userName: user.name,
              value: override.value,
              pmLockState: override.pmLockState || 'unlocked' // PM controls doctor access
            });
          }
        }
      }
    });
    return overrides;
  };

  // Get filtered settings for PM view (based on opsLockState)
  const getFilteredSettingsForPM = () => {
    const filtered = {};
    Object.keys(settings).forEach(moduleId => {
      filtered[moduleId] = {
        ...settings[moduleId],
        settings: settings[moduleId].settings.filter(
          setting => setting.opsLockState !== 'locked-hidden'
        )
      };
    });
    return filtered;
  };

  // ============ USER MANAGEMENT METHODS ============

  // Add user directly (for secondary accounts - no approval needed)
  const addUserDirectly = (userData) => {
    const newUser = {
      id: Date.now(),
      ...userData,
      permissions: userData.permissions || { createConsults: false, canGenerateNotes: false, editGeneratedNotes: false, pushToEHR: false }
    };
    setAllUsers(prev => [...prev, newUser]);
    return newUser;
  };

  // Create user request (for doctors - requires Ops approval)
  const createUserRequest = (userData, isCopiedFrom = null, requestedBy = 'PM-001', requestedByName = 'Practice Manager') => {
    const newRequest = {
      id: `req-${Date.now()}`,
      requestedBy,
      requestedByName,
      requestedAt: new Date().toISOString(),
      status: 'pending',
      userType: userData.type === 'primary' ? 'doctor' : 'secondary',
      isCopiedFrom,
      userData
    };
    setUserRequests(prev => [...prev, newRequest]);
    return newRequest;
  };

  // Approve user request (Ops action)
  const approveUserRequest = (requestId) => {
    const request = userRequests.find(r => r.id === requestId);
    if (!request) return null;

    // Add user to allUsers
    const newUser = {
      id: Date.now(),
      ...request.userData,
      type: request.userType === 'doctor' ? 'primary' : 'secondary'
    };
    setAllUsers(prev => [...prev, newUser]);

    // Update request status
    setUserRequests(prev =>
      prev.map(r => r.id === requestId ? { ...r, status: 'approved', approvedAt: new Date().toISOString() } : r)
    );

    return newUser;
  };

  // Reject user request (Ops action)
  const rejectUserRequest = (requestId, reason = '') => {
    setUserRequests(prev =>
      prev.map(r => r.id === requestId ? { ...r, status: 'rejected', rejectedAt: new Date().toISOString(), rejectionReason: reason } : r)
    );
  };

  // Remove user
  const removeUser = (userId) => {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
    // Also remove all user settings for this user
    setUserSettings(prev => {
      const newSettings = { ...prev };
      Object.keys(newSettings).forEach(key => {
        if (key.startsWith(`${userId}-`)) {
          delete newSettings[key];
        }
      });
      return newSettings;
    });
  };

  // Update user
  const updateUser = (userId, updates) => {
    setAllUsers(prev =>
      prev.map(u => u.id === userId ? { ...u, ...updates } : u)
    );
  };

  // Update user permissions
  const updateUserPermissions = (userId, permissions) => {
    setAllUsers(prev =>
      prev.map(u => u.id === userId ? { ...u, permissions: { ...u.permissions, ...permissions } } : u)
    );
  };

  const value = {
    settings,
    userSettings,
    mockUsers,
    updateSettingDefault,
    updateSettingPMLockState, // PM controls doctor access
    updateSettingOpsLockState, // Ops controls PM access
    updateServiceSettings,
    getUserSetting,
    setUserSetting,
    removeUserSetting,
    getSettingOverrides,
    getFilteredSettingsForPM,
    // User Management
    allUsers,
    setAllUsers,
    userRequests,
    deletedConsults,
    setDeletedConsults,
    addUserDirectly,
    createUserRequest,
    approveUserRequest,
    rejectUserRequest,
    removeUser,
    updateUser,
    updateUserPermissions
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

// Custom hook to use settings context
export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext;
