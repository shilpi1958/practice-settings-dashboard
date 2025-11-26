# Testing Guide: Single Source of Truth

This guide explains how to test that the PM and Ops views correctly share the same settings data source.

## Overview

The application maintains a **single source of truth** for all practice settings in `SettingsContext`. Both the PM (Practice Manager) view and Ops (Operations) view read from and write to this same shared context. Any changes made in one view should be immediately visible in the other view.

## Test Practice Setup

A special **"🧪 Test Practice (Single Source of Truth Demo)"** has been configured with pre-set values to demonstrate this functionality.

### Pre-configured Test Values

The following settings have been modified from their defaults specifically for testing:

| Setting | Module | Default Value | Test Value | Ops Lock State |
|---------|--------|--------------|------------|----------------|
| Default Patient Pronoun | Note Settings | "They" | **"He"** | Unlocked |
| Timezone | Controls | "Eastern" | **"Pacific"** | Locked (View Only) |
| 2-factor Authentication | Controls | False | **True** | Unlocked |
| Auto-create Consult Cards | EHR Settings - AMD | On | **Off** | Hidden from PM |

## Step-by-Step Testing Instructions

### Step 1: View Ops-Configured Settings

1. **Open the application** at http://localhost:3000
2. Click the **"Ops View"** button at the top of the page
3. Locate **"🧪 Test Practice (Single Source of Truth Demo)"** - it should be the first practice in the list
4. Click the **"Configure"** button

**Verify the following pre-configured values:**

- **Note Settings**:
  - Default Patient Pronoun = **"He"** ✅

- **Controls**:
  - Timezone = **"Pacific (America/Los Angeles)"** ✅
  - PM Access dropdown shows **"Locked (View Only)"**
  - 2-factor Authentication toggle = **ON** (True) ✅

- **EHR Settings - AMD**:
  - Auto-create Consult Cards = **OFF** ✅
  - PM Access dropdown shows **"Hidden"**

### Step 2: Verify PM Sees the SAME Data

1. Click the **"PM View"** button at the top
2. Navigate through the same settings modules

**Verification checklist:**

- ✅ **Note Settings** → Patient Pronoun shows **"He"** (not the default "They")
- ✅ **Controls** → Timezone shows **"Pacific"** (not the default "Eastern")
  - **Important**: The timezone dropdown should be **disabled** (grayed out) because Ops set it to "View Only"
  - You can see the value but cannot change it
- ✅ **Controls** → 2-factor Authentication toggle is **ON**
- ✅ **EHR Settings - AMD** → Auto-create Consult Cards is **NOT VISIBLE** (hidden by Ops)

### Step 3: Test Real-Time Data Synchronization

#### Test 3A: PM Changes → Visible in Ops

1. **In PM View**:
   - Go to **Note Settings**
   - Change **Default Patient Pronoun** from "He" to **"She"**
   - Observe the change takes effect immediately

2. **Switch to Ops View**:
   - Click "Ops View" button
   - Click "Configure" on 🧪 Test Practice
   - Navigate to **Note Settings**
   - **Verify**: Patient Pronoun now shows **"She"** ✅
   - This proves PM writes to the shared context!

#### Test 3B: Ops Changes → Visible in PM

1. **In Ops View** (🧪 Test Practice → Controls):
   - Change **2-factor Authentication** from ON to **OFF**
   - Observe the change

2. **Switch to PM View**:
   - Click "PM View" button
   - Navigate to **Controls**
   - **Verify**: 2-factor Authentication toggle is now **OFF** ✅
   - This proves Ops writes to the shared context!

### Step 4: Test Ops Access Control

#### Test 4A: Locked (View Only) Setting

1. **In Ops View** (🧪 Test Practice → Controls):
   - Find the **Timezone** setting
   - Observe the **"PM Access"** dropdown on the right shows **"Locked (View Only)"**

2. **In PM View** (Controls):
   - Find the **Timezone** setting
   - **Verify**:
     - You CAN see the current value ("Pacific") ✅
     - The dropdown is **disabled/grayed out** ✅
     - You CANNOT change the value ✅

#### Test 4B: Hidden Setting

1. **In Ops View** (🧪 Test Practice → EHR Settings - AMD):
   - Find **"Auto-create Consult Cards"**
   - Observe the **"PM Access"** dropdown shows **"Hidden"**

2. **In PM View** (EHR Settings - AMD):
   - Scan through all settings in this module
   - **Verify**: "Auto-create Consult Cards" is **completely absent** ✅
   - PM cannot see settings that Ops has hidden

#### Test 4C: Change Access Control

1. **In Ops View** (🧪 Test Practice → Note Settings):
   - Find **"Default Patient Pronoun"**
   - Change the **"PM Access"** dropdown from "Unlocked (View & Edit)" to **"Locked (View Only)"**

2. **In PM View** (Note Settings):
   - Find **"Default Patient Pronoun"**
   - **Verify**: The dropdown is now **disabled** ✅
   - PM can see but not edit it

3. **Switch back to Ops View**:
   - Change PM Access back to **"Unlocked (View & Edit)"**

4. **In PM View**:
   - **Verify**: The dropdown is now **enabled** again ✅

## Success Criteria

✅ **All tests pass** if:

1. Pre-configured values in Ops View match the test values table above
2. PM View shows the exact same values as Ops View
3. Changes made in PM View appear immediately in Ops View
4. Changes made in Ops View appear immediately in PM View
5. Locked settings are visible but not editable in PM View
6. Hidden settings are completely invisible in PM View
7. Access control changes take effect immediately in PM View

## What This Proves

These tests demonstrate:

- ✅ **Single Source of Truth**: Both views share the same `SettingsContext` data
- ✅ **No Data Duplication**: There are no separate copies of settings
- ✅ **Real-Time Sync**: Changes in one view are instantly visible in the other
- ✅ **Access Control**: Ops can control PM's access to settings (view-only or hidden)
- ✅ **Proper Architecture**: The refactoring successfully eliminated data duplication

## Troubleshooting

### Values Don't Match Between Views

- **Problem**: Settings in PM view don't match Ops view
- **Solution**: Ensure you're looking at the 🧪 Test Practice in both views
- **Check**: Make sure the app has been restarted after the refactoring

### Changes Don't Sync

- **Problem**: Changes in one view don't appear in the other
- **Solution**: This indicates the single source of truth implementation failed
- **Action**: Check that both `OpsDashboard.jsx` and `PracticeSettingsDashboard.jsx` import `useSettings` from `../contexts/SettingsContext`

### Lock States Don't Work

- **Problem**: PM can edit locked settings or see hidden settings
- **Solution**: Check that `PracticeSettingsDashboard` is using `getFilteredSettingsForPM()` method
- **Verify**: Ensure opsLockState is being checked in the rendering logic

## Additional Testing

You can also create your own test scenarios:

1. Create a new setting value in Ops View
2. Lock it with "View Only"
3. Switch to PM View and verify it's read-only
4. Change access back to "Unlocked"
5. Verify PM can now edit it

This flexible testing approach confirms the architecture works for any setting, not just the pre-configured test values.

---

**Last Updated**: November 25, 2025
**Version**: 1.0 (Single Source of Truth Implementation)
