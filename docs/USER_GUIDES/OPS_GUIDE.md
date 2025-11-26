# Operations Guide

Complete guide for Operations team members and approvers to manage practice configurations.

---

## Overview

The Operations team has two roles:

**Ops Member:**
- Configure new practices
- Modify existing practice settings
- Control PM access to settings
- Submit practices for approval

**Ops Approver:**
- Review practice configurations
- Approve/reject setups
- Approve/reject changes
- Grant PM access

---

## Getting Started

1. Open the application
2. Click **"Ops View"** toggle (bottom-left)
3. Use **"Switch to Approver/Ops Member"** button to change roles (prototype only)

---

## Ops Member Workflows

### 1. Creating a New Practice

**Initial Setup Flow:**
```
Create Practice → Configure Settings → Submit for Approval → Approver Reviews → Active
```

**Steps:**
1. Click **"Create New Practice"**
2. Enter practice details (name, type, PM info)
3. Practice enters **IN_SETUP** state
4. Configure all settings
5. Set access controls (lock/hide settings)
6. Click **"Submit for Approval"**
7. Practice moves to **PENDING_APPROVAL**
8. Wait for approver review

---

### 2. Configuring Practice Settings

**Access Settings:**
1. Find practice in list
2. Click **"Configure"** button
3. Navigate through settings modules

**Set Default Values:**
- Change setting values using dropdowns/toggles
- These become defaults for all PM users
- Changes save automatically

**Important:**
- Configure ALL required settings before submission
- Test configurations thoroughly
- Document any special configurations

---

### 3. Access Control System

Control what Practice Managers can see and edit using **PM Access** dropdowns.

**Three Access Levels:**

#### Unlocked (View & Edit)
- PM can see and modify the setting
- Default access level
- Use for settings PM should control

**When to use:**
- User preferences
- Practice-specific configurations
- Settings PM manages regularly

#### Locked (View Only)
- PM can see the value but cannot change it
- Setting appears disabled in PM view
- Use for organization-wide standards

**When to use:**
- Corporate policies
- Compliance settings
- Standardized configurations

#### Hidden (Locked-Hidden)
- Setting is completely invisible to PM
- Managed entirely by Operations
- Use for sensitive configurations

**When to use:**
- Integration credentials
- Advanced features
- Settings PM shouldn't know about

**Example Configuration:**
```
Timezone: Locked (View Only) - All practices must use standard timezone
Patient Pronoun: Unlocked - PM can customize
API Keys: Hidden - PM doesn't need to see these
```

---

### 4. Modifying Active Practices

**Change Flow:**
```
Active Practice → Lock for Changes → Modify → Submit → Approver Reviews → Re-activated
```

**Steps:**
1. Find active practice
2. Click **"Configure"**
3. Click **"Lock for Changes"** button
4. Practice state: **LOCKED_FOR_CHANGES**
5. Make modifications
6. Click **"Submit for Re-Approval"**
7. Practice state: **PENDING_RE_APPROVAL**
8. PM access is blocked until re-approved

**Important:**
- Locking blocks PM access immediately
- Document what you're changing
- Submit for approval as soon as done
- PM cannot access practice until re-approved

---

### 5. Practice Metrics Monitoring

**Available Metrics (Active practices only):**

- **Total Users**: Number of users in practice
- **Daily Active Users (DAU)**: Active users today / Total users seen today
- **Notes Created Today**: Patient notes created today
- **Notes This Month**: Monthly note count

**How to View:**
- Metrics appear in practice cards for ACTIVE practices
- No metrics for practices in setup or pending approval

**Use Metrics to:**
- Monitor practice engagement
- Identify inactive practices
- Track adoption rates
- Spot usage issues

---

## Ops Approver Workflows

### 1. Approval Queue Management

**Finding Practices Needing Approval:**
- Yellow alert banner shows count
- Practice badges show status:
  - **PENDING_APPROVAL** (yellow) - Initial setup
  - **PENDING_RE_APPROVAL** (orange) - Changes to active practice

**Priority:**
1. Re-approvals (blocking active practices)
2. Initial setups (new practices waiting)

---

### 2. Reviewing Initial Setups

**Review Process:**
1. Click **"Review & Approve"** on pending practice
2. Review practice information
3. Check settings configuration
4. Verify access controls (lock/hide states)
5. Review settings counts (unlocked/locked/hidden)

**What to Check:**
- All required settings configured
- Appropriate access controls set
- PM information correct
- No sensitive data exposed

**Decision:**
- **Approve Setup**: Practice goes ACTIVE, PM gets access
- **Request Changes**: Practice returns to IN_SETUP, Ops member notified

---

### 3. Reviewing Practice Changes

**Review Process:**
1. Click **"Review & Approve"** on practice with PENDING_RE_APPROVAL
2. View **Pending Changes** section showing:
   - Setting name
   - Old value → New value
3. Review all settings (read-only view)
4. Verify changes are appropriate

**Decision:**
- **Approve Changes**: Practice returns to ACTIVE, PM access restored
- **Request Changes**: Practice returns to IN_SETUP for revision

**Example Change Review:**
```
Pending Changes:
- Send Note on Email: False → True
- Auto-create Consult Cards: On → Off

Review: Understand why these changes were made
Approve: Changes are appropriate
```

---

### 4. Approval/Rejection Process

**Approving:**
1. Add approval notes (optional)
2. Click **"Approve Setup"** or **"Approve Changes"**
3. Practice becomes ACTIVE
4. PM gets immediate access
5. Approver & timestamp recorded

**Requesting Changes:**
1. Add detailed notes explaining issues
2. Click **"Request Changes"**
3. Practice returns to IN_SETUP
4. Ops member receives notification
5. PM access remains blocked

**Best Practices:**
- Always add notes when requesting changes
- Be specific about what needs fixing
- Approve quickly to minimize PM downtime
- Document approval decisions

---

## Practice State Diagram

```
Initial Setup:
IN_SETUP → PENDING_APPROVAL → ACTIVE

Modification:
ACTIVE → LOCKED_FOR_CHANGES → PENDING_RE_APPROVAL → ACTIVE

Rejection:
PENDING_APPROVAL → IN_SETUP
PENDING_RE_APPROVAL → IN_SETUP
```

---

## Best Practices

### For Ops Members

**Before Submission:**
- Test all configurations
- Verify access controls
- Check practice info is correct
- Document special setups

**During Changes:**
- Lock practice immediately before changes
- Work quickly to minimize PM downtime
- Submit for approval ASAP
- Communicate with PM about downtime

### For Approvers

**Review Standards:**
- Check compliance with org policies
- Verify sensitive settings are hidden
- Ensure PM has appropriate access
- Look for configuration errors

**Approval Speed:**
- Review initial setups within 24 hours
- Prioritize re-approvals (blocking active practices)
- Request changes with clear instructions
- Communicate approval status

---

## Troubleshooting

**Q: Can't modify active practice?**
- Must click "Lock for Changes" first
- Only works for Ops Members (not Approvers)

**Q: Practice stuck in PENDING_APPROVAL?**
- Wait for approver review
- Contact approver if urgent
- Check for notification to approver

**Q: PM complaining about blocked access?**
- Check if practice is locked for changes
- Check if in pending re-approval
- Complete and submit changes quickly

**Q: Lost changes after approval rejection?**
- Changes are not lost
- Practice returned to IN_SETUP
- Settings remain as you configured
- Fix issues and resubmit

**Q: Metrics not showing?**
- Only visible for ACTIVE practices
- No metrics during setup or approval
- Metrics appear after approval

---

## Access Control Decision Matrix

| Setting Type | Recommended Access | Reason |
|-------------|-------------------|---------|
| User Preferences | Unlocked | PM manages per-user |
| Compliance Settings | Locked | Corporate standard |
| API Credentials | Hidden | Security sensitive |
| Practice Hours | Unlocked | Practice-specific |
| Integration Config | Locked/Hidden | Technical, sensitive |
| Note Templates | Unlocked | Practice customization |

---

**Need Help?**
Contact your Operations lead for practice management or approval workflow questions.
