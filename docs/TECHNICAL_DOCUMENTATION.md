# Technical Documentation

Developer-focused technical details for the Practice Settings Dashboard.

---

## Overview

React-based healthcare settings management with dual-role access (Operations & Practice Managers), built on React Context API for shared state management.

**Key Technologies:**
- React 18.2.0
- React Context API
- Tailwind CSS
- Lucide React icons

---

## Settings System Architecture

### Setting Structure

```javascript
{
  id: 20,
  name: 'Timezone',
  type: 'dropdown',
  options: ['Eastern', 'Central', 'Mountain', 'Pacific'],
  default: 'Eastern',

  // Ops access control
  opsLockState: 'unlocked', // 'unlocked' | 'locked-visible' | 'locked-hidden'

  // User overrides (PM-managed)
  userLockStates: {
    'user-1': { value: 'Pacific' },
    'user-2': { value: 'Central' }
  }
}
```

### Setting Types

- **toggle**: Boolean on/off
- **dropdown**: Single selection
- **multiselect**: Multiple selections
- **order-list**: Drag-and-drop reorderable
- **service-settings-combined**: Enabled services + default service
- **google-signin**: Google Calendar integration
- **zoom-check**: Zoom integration status

---

## User Override System

### How Overrides Work

**Priority Hierarchy:**
```
User Override > Practice Default
```

**Key Principles:**
1. User overrides are user-specific values
2. Independent of practice defaults
3. Changing default does NOT affect overridden users
4. Deleting override reverts user to default

### Override Resolution

```javascript
function getUserSettingValue(userId, moduleId, settingId) {
  const setting = settings[moduleId].settings.find(s => s.id === settingId);

  // Check for user override
  if (setting.userLockStates?.[userId]) {
    return setting.userLockStates[userId].value;  // Return override
  }

  // Fallback to default
  return setting.default;
}
```

### What Happens When Defaults Change?

**Scenario**: PM changes practice default from "Eastern" to "Pacific"

**Result:**
- Users **WITHOUT** overrides: Now see "Pacific"
- Users **WITH** overrides: Keep their custom values (unchanged)

**Example:**
```
Before:
- Default: Eastern
- Dr. Smith override: Pacific
- Dr. Jones: (no override, uses default)

After PM changes default to "Central":
- Default: Central
- Dr. Smith: Pacific (unchanged - has override)
- Dr. Jones: Central (changed - uses new default)
```

---

## Access Control System

### Ops Lock States

**Three Access Levels:**

#### 1. Unlocked (`unlocked`)
- PM can **view and edit**
- Default access level
- For practice-customizable settings

#### 2. Locked - Visible (`locked-visible`)
- PM can **view only** (disabled in UI)
- Cannot modify
- For organization-wide standards

#### 3. Locked - Hidden (`locked-hidden`)
- **Completely invisible** to PM
- For sensitive/technical settings
- Managed entirely by Operations

### Filter Implementation

```javascript
getFilteredSettingsForPM(moduleId) {
  return settings[moduleId].settings.filter(
    setting => setting.opsLockState !== 'locked-hidden'
  );
}
```

PM view only loads settings where `opsLockState !== 'locked-hidden'`.

---

## Service Settings

### Service-Settings-Combined Type

Special setting type that combines:
1. **Enabled Services**: List of active services (multiselect)
2. **Default Service**: Default selected service (dropdown)
3. **Lock State**: Access control

**Structure:**
```javascript
{
  type: 'service-settings-combined',
  default: ['Outpatient', 'Inpatient'],  // Enabled services
  defaultService: 'Outpatient',           // Default service
  opsLockState: 'unlocked'
}
```

### Service Override Behavior

When service-level default changes:
- Individual services **without overrides**: Use new default
- Individual services **with overrides**: Keep their values

**Example:**
```
Service Category: E/M Services
Default Time: 15 minutes

Individual Services:
- Office Visit: 15 min (uses default)
- New Patient: 30 min (has override)

PM changes default to 20 min:
- Office Visit: 20 min (updated)
- New Patient: 30 min (unchanged - has override)
```

---

## Practice Workflow States

### State Transitions

```
Initial Setup:
IN_SETUP → PENDING_APPROVAL → ACTIVE

Modification:
ACTIVE → LOCKED_FOR_CHANGES → PENDING_RE_APPROVAL → ACTIVE

Rejection:
PENDING_APPROVAL → IN_SETUP
PENDING_RE_APPROVAL → IN_SETUP
```

### State Definitions

| State | Description | PM Access | Ops Access |
|-------|-------------|-----------|------------|
| **IN_SETUP** | Ops configuring | ❌ | ✅ Edit |
| **PENDING_APPROVAL** | Awaiting approver | ❌ | ❌ Read-only |
| **ACTIVE** | Live practice | ✅ | ❌ View only |
| **LOCKED_FOR_CHANGES** | Ops modifying | ❌ | ✅ Edit |
| **PENDING_RE_APPROVAL** | Awaiting re-approval | ❌ | ❌ Read-only |

---

## Edge Cases & Solutions

### 1. Default Change with Existing Overrides

**Issue**: What happens when PM changes default but users have overrides?

**Solution**: Users with overrides are **unaffected**. Only users without overrides see the new default.

**Example:**
```
Practice Default: Timezone = "Eastern"
Dr. Smith Override: "Pacific"
Dr. Jones: No override

PM changes default to "Central":
- Dr. Smith: Still sees "Pacific" (override unchanged)
- Dr. Jones: Now sees "Central" (uses new default)
```

---

### 2. Lock State Change on Active Practice

**Issue**: Ops changes lock state while practice is active and PM is using it.

**Solution**: PM view updates immediately. Setting becomes locked/unlocked in real-time (shared context).

**Example:**
```
Practice is ACTIVE, PM viewing settings
Ops changes "Timezone" lock state: unlocked → locked-visible

PM view:
- Timezone dropdown immediately becomes disabled
- PM can see value but cannot change it
```

---

### 3. Service Setting Override Behavior

**Issue**: Service default changes, what about individual service overrides?

**Solution**: Individual service overrides remain unchanged.

**Example:**
```
E/M Category Default: 15 min
Individual Service Overrides:
- 99203: 30 min (override)
- 99204: 20 min (override)
- 99205: uses default (15 min)

PM changes category default to 20 min:
- 99203: 30 min (unchanged - has override)
- 99204: 20 min (unchanged - has override)
- 99205: 20 min (changed - uses new default)
```

---

### 4. User Deletion with Overrides

**Issue**: User is deleted but has overrides in settings.

**Solution**: All user overrides are deleted along with the user.

**Implementation**: When `removeUser(userId)` is called, cleanup all entries in `userLockStates` for that userId.

---

### 5. Practice Locked During PM Session

**Issue**: PM is actively using practice when Ops locks it for changes.

**Solution**:
1. PM receives notification (modal/alert)
2. PM access blocked immediately
3. PM can view read-only until lock is released
4. After Ops submits changes and gets approval, PM access restored

---

### 6. Dependent Settings

**Issue**: Setting B depends on Setting A. What happens to overrides when A changes?

**Example:**
- Setting A: "Send Note on Email" (parent)
- Setting B: "Send Transcript in Email" (depends on A)
- If A is disabled, what happens to user overrides of B?

**Current Solution**: Overrides of B remain in storage but are effectively disabled when A is off.

**Future Enhancement**: Consider cascade deletion or warning modal.

---

### 7. Override Creation Validation

**Issue**: PM tries to create override identical to practice default.

**Solution**: System prevents creation, shows error.

**Example:**
```
Practice Default: {value: "They", lockState: "unlocked"}

PM tries to create override:
User: Dr. Smith
Value: "They"
Lock: "unlocked"

Result: ❌ BLOCKED
Error: "Cannot create override matching practice default"
```

---

### 8. Multiselect Array Comparison

**Issue**: Arrays must be compared correctly (order-independent).

**Solution**: Sort arrays before comparison.

**Implementation:**
```javascript
function arraysEqual(arr1, arr2) {
  return JSON.stringify(arr1.sort()) === JSON.stringify(arr2.sort());
}
```

**Example:**
```
["Inpatient", "Outpatient"] === ["Outpatient", "Inpatient"]  // true
```

---

## Code Organization

### File Structure

```
src/
├── contexts/
│   └── SettingsContext.jsx        # Single source of truth
│
├── views/
│   ├── PracticeSettingsDashboard.jsx   # PM main dashboard (~3000 lines)
│   ├── OpsDashboard.jsx                # Ops practice list
│   └── OpsSettingsView.jsx             # Ops settings config
│
├── components/
│   └── (reusable UI components)
│
└── utils/
    └── (helper functions)
```

### Key Functions

**SettingsContext:**
- `updateSettingDefault(moduleId, settingId, value)` - Update practice default
- `updateSettingLockState(moduleId, settingId, userId, value)` - Update user override
- `getUserSetting(moduleId, settingId, userId)` - Get resolved setting value
- `getFilteredSettingsForPM(moduleId)` - Get PM-accessible settings

**Access Control:**
- Settings with `opsLockState === 'locked-hidden'` filtered out for PM
- Settings with `opsLockState === 'locked-visible'` shown as disabled for PM

---

## Performance Considerations

### Current Scale
- 45+ settings across 6 modules
- ~20 users per practice
- 10-50 practices in Ops dashboard

### Optimizations
1. **Filtered Loading**: PM only loads accessible settings
2. **Context Memoization**: Prevent unnecessary re-renders
3. **Local UI State**: Modals, dropdowns use local state
4. **Composite Keys**: O(1) override lookup using `userId-moduleId-settingId`

### Future Optimizations
- Virtual scrolling for large lists
- Lazy loading of settings modules
- IndexedDB for client-side caching
- WebSocket for real-time multi-user sync

---

## API Integration (Future)

### Required Endpoints

**Settings Management:**
```
GET    /api/practices/:id/settings           # Load all settings
PATCH  /api/practices/:id/settings/:settingId # Update setting
POST   /api/practices/:id/overrides          # Create override
DELETE /api/practices/:id/overrides/:overrideId # Delete override
```

**Practice Management:**
```
GET    /api/practices                 # List all practices (Ops)
POST   /api/practices                 # Create practice
PATCH  /api/practices/:id/state       # Update practice state
POST   /api/practices/:id/approve     # Approve practice (Approver)
```

**User Management:**
```
GET    /api/practices/:id/users       # List practice users
POST   /api/practices/:id/users       # Add user
DELETE /api/practices/:id/users/:userId # Remove user
```

---

## Testing

### Unit Test Coverage Needed

**Settings Context:**
- Override resolution logic
- Filter logic for PM view
- State update methods

**Override System:**
- Priority hierarchy (override > default)
- Array comparison logic
- Override creation validation

**Access Control:**
- Lock state filtering
- PM visibility rules

### Integration Tests

**PM-Ops Sync:**
- Changes in PM reflected in Ops
- Changes in Ops reflected in PM
- Real-time updates via shared context

**Approval Workflow:**
- State transitions
- PM access blocking/unblocking
- Approval/rejection flow

**See [TESTING_GUIDE.md](TESTING_GUIDE.md) for test procedures.**

---

## Security Considerations

### Current (Frontend Only)
- Lock states enforce UI-level access control
- PM cannot see hidden settings (filtered)
- PM cannot edit locked settings (UI disabled)

### Production Requirements
- **Backend Validation**: Don't trust frontend
- **Role-based Auth**: Verify Ops/PM/Approver roles
- **Audit Trail**: Log all changes with user/timestamp
- **Rate Limiting**: Prevent abuse
- **Input Sanitization**: Validate all user input

---

## Known Limitations

1. **Large Component File**: PracticeSettingsDashboard.jsx is ~3000 lines
   - **Solution**: Extract modal components, setting renderers

2. **No TypeScript**: JavaScript only, no compile-time type checking
   - **Solution**: Migrate to TypeScript

3. **No Automated Tests**: No unit/integration tests
   - **Solution**: Add Jest + React Testing Library

4. **In-Memory State**: Lost on refresh
   - **Solution**: Connect to backend API

5. **No Undo/Redo**: Cannot undo changes
   - **Solution**: Implement command pattern

---

## Development Guidelines

### Adding New Settings

1. Add setting definition to `SettingsContext.jsx`
2. Setting automatically appears in both PM and Ops views
3. No additional code needed (uses shared rendering logic)

### Adding New Setting Type

1. Add type definition in context
2. Add rendering logic in `PracticeSettingsDashboard.jsx`
3. Add rendering logic in `OpsSettingsView.jsx`
4. Update override handling if needed

### Modifying Access Control

1. All changes go through `opsLockState` property
2. PM view automatically filters based on lock state
3. No separate access control system needed

---

## Future Enhancements

### Phase 1: Code Quality
- Extract large components
- Add TypeScript
- Add unit tests
- Improve error handling

### Phase 2: Features
- Bulk operations (multi-user overrides)
- Override templates
- Search and filter
- Undo/redo support
- Practice templates

### Phase 3: Enterprise
- Backend API integration
- Audit trail and history
- Advanced role permissions
- Import/export functionality
- WebSocket real-time sync

---

**Last Updated:** November 26, 2025
**Version:** 2.0
