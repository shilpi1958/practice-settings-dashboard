# Architecture Documentation

System architecture and data flow for the Practice Settings Dashboard.

---

## Overview

A React-based healthcare settings management system with dual-role access (Operations and Practice Managers) built on a single source of truth architecture.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Application                           │
│                                                              │
│  ┌────────────────┐              ┌──────────────────┐      │
│  │   PM View      │              │    Ops View      │      │
│  │                │              │                  │      │
│  │  - Settings    │◄────────────►│  - Practice List │      │
│  │  - Users       │    Shared    │  - Config        │      │
│  │  - Overrides   │    Context   │  - Approval      │      │
│  └────────────────┘              └──────────────────┘      │
│           │                               │                 │
│           └───────────────┬───────────────┘                 │
│                           │                                 │
│                  ┌────────▼─────────┐                       │
│                  │ SettingsContext  │ ◄── Single Source     │
│                  │                  │     of Truth          │
│                  │  - Settings Data │                       │
│                  │  - Update Methods│                       │
│                  └──────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Structure

```
src/
├── index.js                      # Entry point + SettingsProvider
├── App.js                        # View switcher (PM ↔ Ops)
│
├── contexts/
│   └── SettingsContext.jsx       # Single source of truth
│
├── views/
│   ├── PracticeSettingsDashboard.jsx    # PM main view
│   ├── OpsDashboard.jsx                  # Ops practice list
│   └── OpsSettingsView.jsx               # Ops configuration
│
└── components/                    # Reusable components
```

---

## Data Flow: Single Source of Truth

### Core Principle
Both PM and Ops views read from and write to the **same** `SettingsContext`. No data duplication.

### Flow Diagram

```
┌─────────────┐
│  PM Changes │
│  Setting    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│   SettingsContext               │
│   updateSettingDefault()        │
│                                 │
│   settingsModules = {           │
│     'controls': {               │
│       settings: [               │
│         { id: 20, default: ... }│◄─── Single storage
│       ]                         │
│     }                           │
│   }                             │
└─────────────────────────────────┘
       │
       ▼
┌─────────────┐
│  Ops Views  │
│  Same Data  │
└─────────────┘
```

---

## State Management

### SettingsContext Structure

```javascript
{
  // Settings data (45+ settings across 6 modules)
  settingsModules: {
    'note-settings': { name, settings: [...] },
    'controls': { name, settings: [...] },
    'em-settings': { name, settings: [...] },
    'ehr-amd': { name, settings: [...] },
    'ehr-athena': { name, settings: [...] },
    'teleconsult': { name, settings: [...] }
  },

  // Update methods
  updateSettingDefault(moduleId, settingId, value),
  updateSettingLockState(moduleId, settingId, userId, newValue),
  updateServiceSettings(moduleId, serviceType, newDefault),

  // Access control
  getFilteredSettingsForPM() // Filters out hidden settings
}
```

### Setting Object

```javascript
{
  id: 20,
  name: 'Timezone',
  type: 'dropdown',
  options: ['Eastern', 'Central', 'Mountain', 'Pacific'],
  default: 'Eastern',

  // Access control (Ops-managed)
  opsLockState: 'unlocked', // or 'locked-visible', 'locked-hidden'

  // User overrides (PM-managed)
  userLockStates: {
    'user-1': { value: 'Pacific' },  // Dr. Smith override
    'user-2': { value: 'Central' }   // Dr. Jones override
  }
}
```

---

## Access Control System

### How Lock States Work

**Ops sets `opsLockState` on each setting:**
- `unlocked` → PM can view and edit
- `locked-visible` → PM can view but not edit (disabled)
- `locked-hidden` → PM cannot see setting at all

**PM calls `getFilteredSettingsForPM()`:**
```javascript
getFilteredSettingsForPM: (moduleId) => {
  const module = settingsModules[moduleId];
  return {
    ...module,
    settings: module.settings.filter(
      s => s.opsLockState !== 'locked-hidden'
    )
  };
}
```

---

## User Override System

### Override Priority

```
User Override  >  Practice Default
```

### How Overrides Work

```javascript
setting: {
  default: 'Eastern',           // Practice-wide default
  userLockStates: {
    'user-1': { value: 'Pacific' }  // User override
  }
}
```

**Key Behavior:**
- Changing default does NOT affect users with overrides
- Overrides are independent of defaults
- Deleting override reverts user to default

---

## Practice Workflow States

### State Diagram

```
Initial Setup:
    IN_SETUP → PENDING_APPROVAL → ACTIVE

Modification:
    ACTIVE → LOCKED_FOR_CHANGES → PENDING_RE_APPROVAL → ACTIVE

Rejection:
    PENDING_APPROVAL → IN_SETUP
    PENDING_RE_APPROVAL → IN_SETUP
```

### State Access Table

| State | PM Access | Ops Can Edit | Approver Action |
|-------|-----------|--------------|-----------------|
| IN_SETUP | ❌ | ✅ | - |
| PENDING_APPROVAL | ❌ | ❌ | Review |
| ACTIVE | ✅ | ❌ | - |
| LOCKED_FOR_CHANGES | ❌ | ✅ | - |
| PENDING_RE_APPROVAL | ❌ | ❌ | Review |

---

## Technology Stack

- **React 18.2.0**: UI framework
- **React Context API**: State management
- **Tailwind CSS**: Styling
- **Lucide React**: Icons
- **Create React App**: Build tool

---

## Key Architectural Decisions

### 1. Single Source of Truth
**Why**: Eliminates sync issues, ensures real-time updates, simpler data flow

### 2. React Context vs Redux
**Why**: App scale doesn't require Redux complexity, Context is sufficient

### 3. Access Control in Settings
**Why**: Simple to query/filter, clear ownership (Ops sets, PM reads)

### 4. Overrides in Settings
**Why**: Co-located with related data, easy priority logic, no separate store

---

## Performance

**Current Scale:**
- 45+ settings across 6 modules
- ~20 users per practice
- 10-50 practices per Ops dashboard

**Optimizations:**
- PM view loads only accessible settings (filtered)
- Local UI state (modals, dropdowns)
- Context memoization

---

**Last Updated:** November 26, 2025
**Version:** 2.0
