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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: ''
      },
      {
        id: 2,
        name: 'Patient Name',
        type: 'dropdown',
        options: ['As Entered', 'Infer from Audio', '"The Patient"'],
        default: 'As Entered',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: ''
      },
      {
        id: 4,
        name: 'Default Note View',
        type: 'dropdown',
        options: ['Section View', 'Full Note View'],
        default: 'Full Note View',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'locked-visible', // TEST: Set to "View Only" for PM
        subtext: '',
        required: true
      },
      {
        id: 21,
        name: '2-factor Authentication',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'True', // TEST: Changed by Ops for Test Practice
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: '',
        dependency: 22
      },
      {
        id: 24,
        name: 'Play Recording Consent Disclaimer',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Configure which service settings are available and set the default.'
      },
      {
        id: 43,
        name: 'Enable Preventive Medicine Service',
        type: 'toggle',
        options: ['True', 'False'],
        default: 'False',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'How far in the future should the appointments be pulled from the EHR / PMS / Calendar'
      },
      {
        id: 72,
        name: 'Appointments Order',
        type: 'order-list',
        options: ['Today', 'Future', 'Past', 'Day After Tomorrow'],
        default: ['Today', 'Future', 'Past'],
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Times shown in selected timezone (30min increments). Max 6 times'
      },
      {
        id: 75,
        name: 'Auto-create Consult Cards',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off', // TEST: Changed by Ops for Test Practice
        lockState: 'unlocked',
        opsLockState: 'locked-hidden', // TEST: Hidden from PM view
        subtext: 'Automatically create consultation cards for appointments'
      },
      {
        id: 76,
        name: 'Allow repeat note push',
        type: 'toggle',
        options: ['Yes', 'No'],
        default: 'Off',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Allow pushing updated notes to EHR more than once'
      },
      {
        id: 77,
        name: 'Push to EHR automatically',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'How far in the future should the appointments be pulled from the EHR / PMS / Calendar'
      },
      {
        id: 82,
        name: 'Appointments Order',
        type: 'order-list',
        options: ['Today', 'Future', 'Past', 'Day After Tomorrow'],
        default: ['Today', 'Future', 'Past'],
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Times shown in selected timezone (30min increments). Max 6 times'
      },
      {
        id: 85,
        name: 'Auto-create Consult Cards',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'On',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Automatically create consultation cards for appointments'
      },
      {
        id: 86,
        name: 'Allow repeat note push',
        type: 'toggle',
        options: ['Yes', 'No'],
        default: 'Off',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'Allow pushing updated notes to EHR more than once'
      },
      {
        id: 87,
        name: 'Push to EHR automatically',
        type: 'toggle',
        options: ['On', 'Off'],
        default: 'Off',
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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
        lockState: 'unlocked',
        opsLockState: 'unlocked',
        subtext: 'This option is only visible to users who have signed up for "Google Calendar" as EHR.'
      },
      {
        id: 72,
        name: 'Zoom',
        type: 'zoom-check',
        options: [],
        default: false,
        lockState: 'unlocked',
        opsLockState: 'unlocked',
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

// Initial mock override data for demonstration
const initialUserSettings = {
  // Dr. Sarah Chen has custom pronoun setting
  'user1-note-settings-1': { value: 'She', lockState: 'unlocked' },
  // Dr. Michael Rodriguez has custom timezone with locked state
  'user2-controls-20': { value: 'Pacific (America/Los Angeles)', lockState: 'locked-visible' },
  // Dr. Emily Johnson has custom note view setting hidden
  'user3-note-settings-4': { value: 'Section View', lockState: 'locked-hidden' }
};

// Create context
const SettingsContext = createContext();

// Provider component
export const SettingsProvider = ({ children }) => {
  // Single source of truth for all settings
  const [settings, setSettings] = useState(settingsModules);

  // User-specific settings (PM/Ops creates these for individual users)
  const [userSettings, setUserSettings] = useState(initialUserSettings);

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

  // Update a setting's PM lock state (PM controls user access)
  const updateSettingLockState = (moduleId, settingId, lockState) => {
    setSettings(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        settings: prev[moduleId].settings.map(setting =>
          setting.id === settingId
            ? { ...setting, lockState }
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
              lockState: override.lockState || 'unlocked'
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

  const value = {
    settings,
    userSettings,
    mockUsers,
    updateSettingDefault,
    updateSettingLockState,
    updateSettingOpsLockState,
    updateServiceSettings,
    getUserSetting,
    setUserSetting,
    removeUserSetting,
    getSettingOverrides,
    getFilteredSettingsForPM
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
