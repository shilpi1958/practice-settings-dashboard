# Practice Manager Guide

Complete guide for Practice Managers to configure and manage practice settings.

---

## Overview

As a Practice Manager (PM), you control practice-wide settings and user permissions. You can:
- Configure default settings for your practice
- Manage users (doctors and staff)
- Set user-specific overrides
- Control which settings users can modify

**Note**: Some settings may be locked or hidden by Operations based on your practice setup.

---

## Getting Started

1. Open the application
2. Ensure you're in **PM View** (toggle in bottom-left corner)
3. Navigate through settings modules using the left sidebar

---

## Managing Settings

### Setting Defaults

**What are defaults?**
- Default values apply to all users unless overridden
- When you change a default, users WITHOUT overrides see the new value
- Users WITH overrides keep their custom values

**How to set defaults:**
1. Navigate to any settings module
2. Click on a setting's dropdown/toggle
3. Select the new default value
4. Changes save automatically

**Example:**
- Default Patient Pronoun = "They"
- All new users will use "They" by default
- Users with overrides still use their custom pronouns

---

## User Management

### Adding Users

1. Go to **User Management** section
2. Click **"Add Doctor"** or **"Add Secondary Account"**
3. Fill in:
   - Name
   - Email
   - Role (Doctor/Staff)
4. Click **"Add User"**

### User Types

**Doctors:**
- Primary practice users
- Can have individual overrides
- Appear in user override sections

**Secondary Accounts:**
- Support staff
- Limited permissions
- Can have overrides

---

## User Overrides

### What are Overrides?

Overrides are user-specific values that take precedence over defaults. Use them when a specific user needs different settings.

### Creating Overrides

1. Navigate to any setting
2. Click **"User Overrides"** button
3. Click **"Add Override"**
4. Select user and set custom value
5. Click **"Save Override"**

### Override Behavior

**Key Points:**
- User overrides are independent of defaults
- Changing the default does NOT affect users with overrides
- Deleting an override makes the user use the default

**Example:**
```
Default Timezone: Eastern
Dr. Smith Override: Pacific

If you change default to Central:
- Dr. Smith still uses Pacific (unchanged)
- Other users now use Central (new default)
```

### Viewing & Editing Overrides

- Blue pill badges show active overrides
- Click any override to edit or delete
- Hover to see which user has the override

---

## Lock States

### What are Lock States?

Settings can have different access levels controlled by Operations:

1. **Unlocked (View & Edit)**
   - You can see and modify the setting
   - Full control

2. **Locked (View Only)**
   - You can see the setting value
   - Cannot modify it
   - Controlled by Operations

3. **Hidden**
   - Setting is completely hidden from your view
   - Managed entirely by Operations

### Identifying Locked Settings

- Disabled dropdowns = View Only
- Missing settings = Hidden by Ops
- Normal dropdowns = Unlocked

---

## Service Settings

### What are Service Settings?

Some settings apply to entire service types (e.g., all E/M services, all preventive medicine).

### How Service Settings Work

**When you change a service-level setting:**
1. The service default changes
2. Individual service overrides remain unchanged
3. Services without overrides use the new default

**Example:**
```
E/M Services - Default Time: 15 min

Individual services:
- Office Visit: 15 min (uses default)
- New Patient: 30 min (has override)

If you change service default to 20 min:
- Office Visit: 20 min (updated)
- New Patient: 30 min (keeps override)
```

---

## Best Practices

### When to Use Defaults
- Settings that apply to most users
- Practice-wide standards
- Common configurations

### When to Use Overrides
- User-specific preferences
- Individual workflows
- Special cases

### Organizing Users
- Add all doctors first
- Set defaults before creating overrides
- Review overrides regularly

---

## Troubleshooting

**Q: Why can't I change a setting?**
- It's locked by Operations (View Only)
- Contact Ops if you need access

**Q: Setting is missing?**
- It's hidden by Operations
- Not all practices need all settings

**Q: User override not working?**
- Verify the override is saved (blue badge)
- Check user is selected correctly
- Try removing and re-adding override

**Q: Changed default but user still sees old value?**
- User has an override (check for blue badge)
- Override takes precedence over default

---

**Need Help?**
Contact your Operations team for settings access or practice configuration issues.
