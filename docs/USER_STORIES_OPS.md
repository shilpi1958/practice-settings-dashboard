# User Stories: Operations (Ops)

**Version:** 1.1
**Last Updated:** November 28, 2025
**Status:** Active Development

---

## Ops User Persona

**Role:** Operations Team Member
**Goals:** Configure practice settings, control PM access, approve user additions, ensure compliance
**Context:** Works with multiple practices, sets configuration before PM access, maintains control over sensitive settings

---

## Story OPS-1: Configure Setting Default Values

**As an** Operations member
**I want to** configure default values for all 45+ settings across 6 modules
**So that** practices start with correct, organization-approved configurations

### Acceptance Criteria
- ✓ Modify default value for any setting
- ✓ Changes auto-save to single source of truth
- ✓ Dependent settings disabled when parent = False
- ✓ All 8 setting types render correctly
- ✓ Existing user overrides remain unchanged when default changes

### Happy Path
1. Select module → Settings displayed
2. Locate setting → Current default shown
3. Change value → Updates immediately
4. Auto-save → Single source of truth updated
5. PM/doctors see new default (if no overrides)

---

### Setting Types Reference

| Type | Config | UI Control | Key Edge Cases |
|------|--------|-----------|---------------|
| **toggle** | `options: ['True','False']`<br>`default: one option` | Toggle switch<br>Green/Gray | • Dependent disabled if parent = False<br>• Rapid clicking = multiple saves |
| **dropdown** | `options: array`<br>`default: one option` | Select dropdown | • Long option names overflow<br>• Options change → default invalid |
| **range-selector** | `options: ['1 day', '30 days']`<br>`default: one option` | Dropdown + visual | • Long ranges (90 days) = performance<br>• EHR sync uses new range next run |
| **order-list** | `options: all items`<br>`default: array ordered` | Drag-drop + arrows | • Single item = no reorder<br>• Can add items from options |
| **time-multiselect** | `options: array of times`<br>`default: array (max 6)` | Grid buttons<br>Max 6 | • Empty = valid (no auto-sync)<br>• Timezone change affects actual times |
| **multiselect** | `options: all items`<br>`default: array (0 to N)` | Checkboxes | • All/none selected = valid<br>• Many selected = performance |
| **service-settings-combined** | `default: enabled array`<br>`defaultService: single` | Checkboxes + dropdown | • Must keep 1 enabled minimum<br>• defaultService ∈ enabled |
| **google-signin / zoom-check** | `default: boolean` | Info box + button | • OAuth fails = disconnected<br>• Token expires = re-auth |

---

## Story OPS-2: Set opsLockState for PM Access Control

**As an** Operations member
**I want to** control what PM can see/edit by setting opsLockState for each setting
**So that** I can enforce organizational standards and hide sensitive configurations

### Acceptance Criteria
- ✓ Set opsLockState: unlocked, locked-visible, locked-hidden
- ✓ PM view updates immediately
- ✓ Locked settings show disabled controls in PM view
- ✓ Hidden settings completely invisible to PM
- ✓ Existing PM overrides persist but become read-only when locked

### Happy Path
1. Configure setting default
2. Select opsLockState from dropdown
3. Auto-save
4. PM sees changes immediately
5. PM attempts edit → Controls disabled if locked

---

### Lock States Comparison

| opsLockState | PM Sees | PM Can Edit | PM Can Create Overrides | When to Use |
|-------------|---------|-------------|------------------------|-------------|
| **unlocked** 👁️ | ✅ Yes | ✅ Yes | ✅ Yes | Practice-customizable (timezone, pronouns) |
| **locked-visible** 🔒 | ✅ Yes | ❌ No | ❌ No | Organization standards, compliance |
| **locked-hidden** 👁️‍🗨️ | ❌ No | ❌ N/A | ❌ N/A | Sensitive configs, billing, technical |

### Cascading Effects

| Lock State Change | Impact on PM | Impact on PM's Overrides | Impact on Doctors |
|------------------|-------------|------------------------|------------------|
| unlocked → locked-visible | Loses edit access, sees disabled | Visible but read-only, can't add/delete | No change |
| unlocked → locked-hidden | Setting disappears instantly | Invisible but still active | No change |
| locked → unlocked | Regains edit access | Become editable again | No change |

---

## Story OPS-3: Manage User Addition Requests

**As an** Operations member
**I want to** review and approve/reject user addition requests from PM
**So that** I can control user onboarding, ensure proper permissions, manage licensing

### Acceptance Criteria
- ✓ See all pending user requests
- ✓ View full details (name, email, specialty, permissions, requester)
- ✓ Approve doctor requests → user added to practice
- ✓ Approve secondary accounts → billing notification shown
- ✓ Reject with optional reason → PM notified
- ✓ Badge shows pending count

### Happy Path - Approve
1. Navigate to User Management → Add New User Requests tab
2. Review request details
3. Validate permissions hierarchy
4. Click "Approve User"
5. User added to allUsers, request marked approved
6. PM receives notification

### Happy Path - Reject
1. Review request
2. Click "Reject Request"
3. Enter reason (optional)
4. Request marked rejected with reason
5. PM receives rejection notification

---

### Request Types

| Type | Approval | Billing Impact | Actions |
|------|----------|---------------|---------|
| **Doctor (new)** 🔵 | Required | Increases license count | Approve, Reject with reason |
| **Doctor (copied)** 🔵📋 | Required | Increases license count | Approve, Reject with reason |
| **Secondary Account** 🟣 | Notification only | Minimal (adjusted) | Approve (acknowledge) |

### Permission Hierarchy

| Permission | Requires | Validation |
|-----------|----------|-----------|
| Create Consults | None | Always valid |
| Generate Notes | Create Consults | If true, Create must be true |
| Edit Generated Notes | Generate Notes | If true, Generate must be true |
| Push to EHR | Generate + Edit | If true, both must be true |

---

## Advanced Edge Cases

### 1. Override & Default Interactions

| Scenario | Expected Behavior |
|----------|------------------|
| **Ops changes default, PM has overrides** | All overrides unchanged, only non-override users see new default |
| **Override matches new default (value + pmLockState)** | System detects redundancy → Shows confirmation modal → Lists affected users → Ops confirms → Overrides auto-removed → Users revert to default |
| **Ops modifies PM-created override** | Ops can edit value/pmLockState directly → PM loses control if opsLockState = locked/hidden → Override active with new value |
| **Ops deletes PM-created override** | Override removed immediately → User reverts to default → No warning to user → PM cannot restore if locked |

---

### 2. Service-Settings-Combined Edge Cases

| Scenario | Risk | Expected Behavior |
|----------|------|------------------|
| **User override has service now disabled globally** | App crash / user sees error | **Need to define:** Auto-revert to first enabled service? Show error? Keep override but disable? |
| **Disable all services (0 enabled)** | Settings broken | System prevents: Must keep minimum 1 enabled, "Disable" button grayed out when only 1 left |
| **defaultService not in enabledServices** | Invalid state | System auto-corrects: Changes defaultService to first enabled service |
| **PM has 10 overrides with Inpatient, Ops disables Inpatient** | 10 users affected | **Need to define:** Show warning "10 overrides affected", force cleanup, or allow invalid state? |

---

### 3. Lock State Cascading & Conflicts

| Scenario | Risk | Expected Behavior |
|----------|------|------------------|
| **Ops changes opsLockState while PM editing** | PM loses work | PM's edit canceled immediately, alert shown: "Setting locked by Operations", changes not saved |
| **PM has 50+ overrides, Ops hides setting** | Management nightmare | All 50 overrides invisible to PM but still active, PM cannot manage them anymore, **Recommendation:** Show warning "X overrides will become unmanageable" |
| **opsLockState = unlocked, override has pmLockState = locked, Ops changes default's pmLockState** | Inconsistency | Override's pmLockState unchanged (independent), creates mixed states per user |
| **PM copies user with locked overrides** | Unclear inheritance | **Need to define:** Do copied overrides inherit same pmLockStates or start with default pmLockState? |

---

### 4. Concurrent Operations & Timing

| Scenario | Risk | Expected Behavior |
|----------|------|------------------|
| **Ops changes default while PM in "Add Override" modal** | Redundant override created | PM's modal shows old default → PM selects value → Meanwhile Ops changes default to same value → PM saves → **Need to define:** Block as redundant? Or allow (PM's intent was before change)? |
| **Two Ops members editing same setting** | Data loss | Last write wins, no conflict resolution, first Ops' changes overwritten |
| **Ops changes timezone while 100 doctors actively using it** | Session disruption, wrong times | Immediate change affects active sessions, timestamps might be wrong, **Recommendation:** Show warning "X active users affected" |
| **Ops approves user while PM viewing user list** | Sync issue | User appears in PM's list instantly (single source of truth), seamless update |
| **Two Ops approve same user request** | Duplicate user | **Need to define:** First approval succeeds, second shows "Already approved"? Or race condition creates duplicate? |

---

### 5. User Deletion & Orphaned Data

| Scenario | Risk | Expected Behavior |
|----------|------|------------------|
| **Delete user with overrides** | Orphaned data | Overrides auto-deleted on user removal (implemented) |
| **PM requests user, then deletes user, Ops approves** | Orphaned request | **Need to define:** Approval fails? User re-created? Request marked invalid? |
| **Ops deletes user while PM creating override for them** | Race condition | **Need to define:** Override creation fails? User dropdown refreshes? |

---

### 6. Dependency Chain Edge Cases

| Scenario | Impact | Recommendation |
|----------|--------|---------------|
| **Hide parent (A→B→C, hide A)** | B and C visible but non-functional | Hide entire chain, or show dependency warning |
| **Lock middle of chain (A→B→C, lock B)** | C depends on locked setting | PM can see C but cannot enable it, confusing UX |
| **Ops changes parent to False, child was True, PM has child overrides** | Child overrides exist but disabled | Overrides persist but non-functional, users see disabled state |

---

### 7. Permission Validation Edge Cases

| Scenario | Risk | Expected Behavior |
|----------|------|------------------|
| **Approve user with invalid permission combo** | Runtime errors | System blocks approval, shows validation error: "Push to EHR requires both Generate and Edit Notes" |
| **User request has pushToEHR=true, editGeneratedNotes=false** | Violates hierarchy | Cannot approve, must fix permissions first |
| **PM requests secondary account with full doctor permissions** | Billing implications | Allowed (permissions configurable), billing adjusts, no special validation |

---

### 8. Performance & Scale Considerations

| Scenario | Performance Impact | Mitigation |
|----------|-------------------|-----------|
| **Setting with 100+ overrides** | Slow rendering, large data transfer | Paginate overrides list, lazy load |
| **Change default affecting 500 users** | Slow redundancy detection | Show progress indicator, async processing |
| **PM has 50 active override modals open** | Memory leak | **Need to define:** Limit concurrent modals? Auto-close stale modals? |

---

## Cross-Story Edge Cases

| Scenario | Impact Across Stories | Resolution |
|----------|----------------------|-----------|
| **Ops changes default + opsLockState simultaneously** | Both auto-save independently, PM sees both changes instantly | No conflict, both persist |
| **Ops locks setting while PM creating override** | PM's override creation fails | Error: "Setting locked during operation", PM must refresh |
| **Multiple Ops editing same setting** | Last write wins | No conflict resolution (future enhancement needed) |

---

## Critical Warnings

### 🔴 Destructive Actions (No Undo)
- Delete user override → Immediate reversion to default
- Hide setting with overrides → PM loses all control
- Reject user request → Cannot un-reject

### ⚠️ High Impact Changes
- Change timezone → Affects active sessions, timestamps
- Disable service → Affects user overrides with that service
- Lock setting with many overrides → PM cannot manage them

### ⚡ Performance Concerns
- 100+ overrides per setting
- 500+ users affected by default change
- Redundancy detection on large datasets

---

## Future Enhancements

- Bulk lock state operations
- Undo/redo for setting changes
- Scheduled changes (apply at midnight)
- Active user warnings
- Conflict resolution for concurrent edits
- Override inheritance rules for copied users
- Audit log for all Ops actions

---

**Document Status:** Active
**Last Review:** November 28, 2025
**Next Steps:** Create PM and Doctor user stories
