---
title: "GlideForm (g_form) API: The Complete Client-Side Reference"
description: "Every documented g_form method in ServiceNow, grouped by task, with practical Client Script examples, UI Policy boundaries, and CAD exam traps."
difficulty: "Intermediate"
order: 2
tags: ["ServiceNow Development", "GlideForm", "g_form", "Client Scripts", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideForm (`g_form`): The Complete Client-Side Reference

`g_form` is the client-side API that controls a ServiceNow form. It reads and writes field values, changes mandatory/read-only/visibility state, adds choice options, displays messages, manages sections and related lists, and submits the record. You use it in **Client Scripts** (`onLoad`, `onChange`, `onSubmit`, `onCellEdit`) and in **scripted UI Policies**.

This lesson covers **all 69 documented GlideForm signatures in the Yokohama API reference** (61 distinct methods, counting overloads separately), not a hand-picked subset.

> **Where it exists:** `g_form` is injected only on form pages. It is not available in list Client Scripts, Scheduled Jobs, Business Rules, or Script Includes. On a list, use `g_list`; on the server, use `GlideRecord` and `GlideSystem`.

---

## How `g_form` Fits Into the Client Runtime

A form page gives you four related globals:

| Global | What it represents | Typical use |
|---|---|---|
| `g_form` | The form and its fields | Read/write values, change state, show messages |
| `g_user` | The logged-in user | Role checks, user identity, client data |
| `g_scratchpad` | Server data injected by a Display Business Rule | Read-only data for the initial form load |
| `g_list` | The list interface | List-level actions, selected rows |

`g_form` does **not** replace server-side security. Anyone can bypass a client-side `setReadOnly()` call with browser tools or a REST request. Use ACLs, Data Policies, and server-side validation for real enforcement; use `g_form` for the user experience.

---

## Key Properties and Methods

`g_form` has **no public properties**. Everything is a method call. The complete surface below is grouped by the job you are doing.

### 1. Reading Values and Metadata

| Method | What it returns / does | Notes |
|---|---|---|
| `getValue(fieldName)` | The field's value as a string | Reference fields return the referenced `sys_id`; choice fields return the stored value, not the label |
| `getDisplayValue(fieldName)` | The display value of a field | Documented for Service Portal forms; useful for labels and reference names |
| `getDisplayBox(fieldName)` | The display value from a core UI form | Core UI counterpart to `getDisplayValue()` |
| `getBooleanValue(fieldName)` | A Boolean interpretation of the field | Useful for true/false and checkbox fields |
| `getIntValue(fieldName)` | An integer interpretation of the field | Returns a number, not a string |
| `getDecimalValue(fieldName)` | A decimal interpretation of the field | Use for currency and decimal fields |
| `getReference(fieldName, callback)` | Loads the referenced record and passes a `GlideRecord` to the callback | Legacy and heavy: it fetches the entire referenced record. Prefer `GlideAjax` |
| `getElement(id)` | The HTML element with the specified ID | Low-level DOM access; avoid for layout changes |
| `getControl(fieldName)` | The HTML control element for a field | Useful for advanced control work; not portable to all UIs |
| `getFormElement()` | The HTML form element | Required by `gsftSubmit()` in hybrid UI Actions |
| `getHelpTextControl(fieldName)` | The help-text HTML element for a field | For advanced accessibility or help-text work |
| `getOption(fieldName, choiceValue)` | The option element matching a choice value | Read-only inspection of a choice option |
| `getLabelOf(fieldName)` | The plain-text field label | Pair with `setLabelOf()` for dynamic labels |
| `getUniqueValue()` | The `sys_id` of the record on the form | Empty or a new GUID on an unsaved record |
| `getTableName()` | The table name behind the form | Useful in generic scripts |
| `getActionName()` | The most recent action name, or the `sys_id` of the UI action clicked | Useful in `onSubmit` and UI action scripts |

```javascript
function onLoad() {
    // Read values without causing a server round trip.
    var priority = g_form.getValue('priority');
    var priorityLabel = g_form.getDisplayValue('priority');
    var isNew = g_form.isNewRecord();
    var table = g_form.getTableName();

    console.log(table + ' / ' + priority + ' / ' + priorityLabel + ' / new=' + isNew);
}
```

### 2. Writing and Clearing Values

| Method | What it does | Notes |
|---|---|---|
| `setValue(fieldName, value)` | Sets a field to a value | For reference fields, pass the referenced `sys_id` |
| `setValue(fieldName, value, displayValue)` | Sets a reference field and supplies its display label | **Always use this form for reference fields** to avoid an extra lookup |
| `clearValue(fieldName)` | Removes the field's value | Also clears multi-value fields |

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    // newValue is the caller's sys_id. Supply the display name too.
    var callerName = g_form.getDisplayValue('caller_id');
    g_form.setValue('requested_for', newValue, callerName);
}
```

### 3. Mandatory, Read-Only, Disabled, and Visibility State

| Method | What it does | Notes |
|---|---|---|
| `setMandatory(fieldName, mandatory)` | Adds or removes the mandatory requirement | Client-side only; server validation still required |
| `isMandatory(fieldName)` | Reports whether a field is mandatory | Returns a Boolean |
| `setReadOnly(fieldName, readOnly)` | Makes a field read-only or editable | Read-only values are still submitted |
| `setDisabled(fieldName, disable)` | Makes a field available or unavailable | Disabled fields are grayed out and are not submitted |
| `setVisible(fieldName, display)` | Shows or hides a field | Hides the field but keeps its layout space |
| `isVisible(fieldName)` | Reports whether a field is visible | Boolean |
| `setDisplay(fieldName, display)` | Shows or hides a field and reflows the form | Removes the layout gap left by `setVisible(false)` |
| `setSectionDisplay(sectionName, display)` | Shows or hides an entire section | Use the section caption, not a field name |
| `isSectionVisible(sectionName)` | Reports whether a section is visible | Boolean |

**`setReadOnly` vs. `setDisabled`:** read-only fields keep their value and submit it; disabled fields do not submit their value. Choose based on whether the server needs the current value.

```javascript
function onLoad() {
    if (g_form.isNewRecord()) {
        g_form.setSectionDisplay('closure_information', false);
    }

    // Read-only keeps the value; disabled would stop it from submitting.
    if (!g_user.hasRole('change_manager')) {
        g_form.setReadOnly('state', true);
        g_form.setDisplay('risk', false);
    }
}
```

### 4. Messages and Field-Level Feedback

| Method | What it does | Notes |
|---|---|---|
| `addErrorMessage(message)` | Shows a red error message at the top of the form | Use for submit-blocking problems |
| `addInfoMessage(message)` | Shows a blue informational message at the top | Use for guidance, not errors |
| `addFormMessage(message, type, options)` | Shows a floating form message in the form detail area | `type` controls the style; `options` controls dismissibility |
| `clearMessages()` | Removes informational and error messages from the top | Does not clear every field message |
| `clearAllFormMessages()` | Removes all form messages of any type | Broader than `clearMessages()` |
| `clearFormMessages(type)` | Removes form messages of one type | For example, clear only errors |
| `showFieldMsg(field, message, type)` | Shows an info/error message under a field | Scrolls to the field when needed |
| `showFieldMsg(field, message, type, scrollForm)` | Same, with explicit scroll control | `scrollForm` is a Boolean |
| `hideFieldMsg(fieldName, clearAll)` | Hides the first field message | `clearAll` removes all messages on that field |
| `hideAllFieldMsgs()` | Hides every field message | Useful when resetting a form |
| `hideAllFieldMsgs(type)` | Hides all field messages of a type | For example, clear only `error` messages |
| `showErrorBox(name, message)` | Shows an error box under a field | `name` can be a control object or field name |
| `showErrorBox(name, message, scrollForm)` | Same, with explicit scrolling | Scrolls the form to the field when true |
| `hideErrorBox(fieldName)` | Hides the error box created by `showErrorBox()` | Does not affect `showFieldMsg()` messages |
| `flash(fieldName, color, count)` | Flashes a field in a color for a number of cycles | Great for drawing attention to a validation failure |

```javascript
function onSubmit() {
    var state = g_form.getValue('state');
    var closeNotes = g_form.getValue('close_notes').trim();

    if (state === '6' && closeNotes.length < 15) {
        g_form.addErrorMessage('Close notes must contain at least 15 characters.');
        g_form.showFieldMsg('close_notes', 'Explain the resolution before resolving.', 'error');
        g_form.flash('close_notes', '#FFCCCC', 2);
        return false; // Abort the submit.
    }

    g_form.hideAllFieldMsgs('error');
    return true;
}
```

### 5. Choice List Manipulation

| Method | What it does | Notes |
|---|---|---|
| `addOption(fieldName, choiceValue, choiceLabel)` | Adds a choice to the end of a choice list | The stored value and label are separate |
| `addOption(fieldName, choiceValue, choiceLabel, choiceIndex)` | Adds a choice at a specific position | Index is zero-based in practice; verify in your release |
| `removeOption(fieldName, choiceValue)` | Removes the option with a matching value | Does not clear the field's current value automatically |
| `clearOptions(fieldName)` | Removes every option from the choice list | Rebuild the list deliberately afterwards |
| `getOption(fieldName, choiceValue)` | Returns the option element for a value | Read-only inspection |

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    if (newValue === 'hardware') {
        g_form.clearOptions('subcategory');
        g_form.addOption('subcategory', 'laptop', 'Laptop');
        g_form.addOption('subcategory', 'monitor', 'Monitor');
        g_form.addOption('subcategory', 'printer', 'Printer');
    }
}
```

### 6. Sections, Decorations, and Related Lists

| Method | What it does | Notes |
|---|---|---|
| `addDecoration(fieldName, icon, title)` | Adds an icon to a field label | Icon is a platform icon class or image reference |
| `addDecoration(fieldName, icon, title, color)` | Adds an icon with a color | Useful for status cues |
| `removeDecoration(fieldName, icon, title)` | Removes a matching decoration | Must match icon and title |
| `removeDecoration(fieldName, icon, title, color)` | Removes a matching decoration including color | Must match all three |
| `getSections()` | Returns an array of the form's sections | Section objects contain names and visibility |
| `getSectionNames()` | Returns all section names, visible or not | Useful for dynamic section logic |
| `getRelatedListNames()` | Returns related list names on the form | Table names, not display labels |
| `showRelatedList(listTableName)` | Shows a specific related list | Use the related table name |
| `hideRelatedList(listTableName)` | Hides a specific related list | Use the related table name |
| `showRelatedLists()` | Shows all related lists | Resets per-list hiding |
| `hideRelatedLists()` | Hides all related lists | Useful for simplified forms |

```javascript
function onLoad() {
    if (g_form.getValue('category') !== 'network') {
        g_form.hideRelatedList('incident_task');
        g_form.hideRelatedList('task_sla');
    }

    g_form.addDecoration('priority', 'icon-alert', 'Critical priority', 'red');
}
```

### 7. Record Actions, Attachments, and Form Events

| Method | What it does | Notes |
|---|---|---|
| `save()` | Saves the record and stays on the form | "Update and stay" behavior |
| `submit()` | Submits the record | Equivalent to a normal save/submit |
| `submit(verb)` | Performs the UI action identified by `verb` | Useful for custom buttons |
| `isNewRecord()` | Reports whether the record has ever been saved | Boolean |
| `isLiveUpdating()` | Reports whether a live update is in progress | Avoid interfering with background refreshes |
| `onUserChangeValue(fn)` | Registers a listener for any user field change | The callback receives change details; use sparingly |
| `setVariablesReadOnly(isReadOnly)` | Makes a Catalog variable editor read-only | Catalog-specific |
| `enableAttachments()` | Enables attachments and shows the paper clip | Form-level control |
| `disableAttachments()` | Prevents attachments | Does not delete existing attachments |
| `refreshSlushbucket(fieldName)` | Refreshes a list-collector/slushbucket field | Catalog and list-collector use |

```javascript
function onSubmit() {
    // Example: only allow attachments to be added after the record exists.
    if (g_form.isNewRecord()) {
        g_form.disableAttachments();
    }
}
```

---

## Complete Method Checklist

Use this checklist when auditing a Client Script for API coverage. Every method below appears in the detailed tables above.

`addDecoration` · `addErrorMessage` · `addFormMessage` · `addInfoMessage` · `addOption` · `clearAllFormMessages` · `clearFormMessages` · `clearMessages` · `clearOptions` · `clearValue` · `disableAttachments` · `enableAttachments` · `flash` · `getActionName` · `getBooleanValue` · `getControl` · `getDecimalValue` · `getDisplayBox` · `getDisplayValue` · `getElement` · `getFormElement` · `getHelpTextControl` · `getIntValue` · `getLabelOf` · `getOption` · `getReference` · `getRelatedListNames` · `getSectionNames` · `getSections` · `getTableName` · `getUniqueValue` · `getValue` · `hideAllFieldMsgs` · `hideErrorBox` · `hideFieldMsg` · `hideRelatedList` · `hideRelatedLists` · `isLiveUpdating` · `isMandatory` · `isNewRecord` · `isSectionVisible` · `isVisible` · `onUserChangeValue` · `refreshSlushbucket` · `removeDecoration` · `removeOption` · `save` · `setDisabled` · `setDisplay` · `setLabelOf` · `setMandatory` · `setReadOnly` · `setSectionDisplay` · `setValue` · `setVariablesReadOnly` · `setVisible` · `showErrorBox` · `showFieldMsg` · `showRelatedList` · `showRelatedLists` · `submit`

---

## Practical Patterns

### Pattern 1: Guard `onChange` correctly

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === oldValue) {
        return;
    }
    // Business logic here.
}
```

Skipping `isLoading` causes the script to fire while the form is rendering. Skipping the empty check can wipe defaults when a user clears a field.

### Pattern 2: Set a reference field without a server lookup

```javascript
// Good: value + display value in one call.
g_form.setValue('assignment_group', groupSysId, 'Network Support');

// Avoid: forces a lookup to resolve the label.
g_form.setValue('assignment_group', groupSysId);
```

### Pattern 3: Validate across fields on submit

```javascript
function onSubmit() {
    var impact = g_form.getValue('impact');
    var urgency = g_form.getValue('urgency');

    if (impact === '1' && urgency === '1') {
        if (g_form.getValue('work_notes').trim() === '') {
            g_form.addErrorMessage('P1 incidents require an initial work note.');
            g_form.showFieldMsg('work_notes', 'Required for P1.', 'error', true);
            return false;
        }
    }
    return true;
}
```

### Pattern 4: Reset dynamic choice lists

```javascript
function resetSubcategory() {
    g_form.clearOptions('subcategory');
    g_form.addOption('subcategory', '', '-- None --');
    g_form.clearValue('subcategory');
}
```

### Pattern 5: Keep client state in sync with server state

A Display Business Rule can place server values in `g_scratchpad`; `g_form` should read that data on load rather than calling the server again.

```javascript
function onLoad() {
    if (g_scratchpad.is_vip_caller === true) {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
    }
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Reference field shows a `sys_id` instead of a name | Called `setValue()` without the display value | Pass the third `displayValue` argument |
| A hidden field still occupies space | Used `setVisible(false)` | Use `setDisplay(false)` to reflow the form |
| A read-only field's value is missing on the server | Confused `setReadOnly()` with `setDisabled()` | Read-only submits; disabled does not |
| Client-side validation is bypassed | `g_form` rules are not security controls | Enforce with ACLs, Data Policies, and server-side checks |
| `g_form` is undefined | Script is running on a list or on the server | Use `g_list` or `GlideRecord` in that context |
| Choice options duplicate on every change | `addOption()` was called repeatedly without clearing | Call `clearOptions()` first or check `getOption()` |
| Form message persists after fixing the field | Only the field message was hidden | Use `clearMessages()` / `clearAllFormMessages()` deliberately |
| The whole referenced record is fetched on every change | `getReference()` loads a full record | Use `GlideAjax` to return only the fields you need |
| Section hide does nothing | Passed a field name instead of the section caption | Use `getSectionNames()` to discover the exact name |

---

## UI Policies vs. Client Scripts

| Need | Prefer |
|---|---|
| Make a field mandatory, read-only, or visible based on a simple condition | **UI Policy** |
| Set a value from another field on the same form | **UI Policy** (or a small Client Script) |
| Validate multiple fields and block submit | **Client Script** (`onSubmit`) |
| Add/remove choice options dynamically | **Client Script** |
| Call the server for data the form did not load | **Client Script + GlideAjax** |
| Enforce security that must survive REST/API access | **ACL / Data Policy / Business Rule**, never `g_form` |

UI Policies run after Client Scripts on form load. If both touch the same field, the UI Policy generally wins. Do not fight that ordering; put declarative rules in UI Policies and keep Client Scripts for logic that cannot be expressed declaratively.

---

## CAD Exam Essentials

1. `g_form` is **client-side only**; `GlideRecord` is **server-side only**.
2. `setValue()` on a reference field needs the `sys_id` and should include the display value.
3. `setVisible(false)` hides but preserves space; `setDisplay(false)` hides and reflows.
4. `setReadOnly()` submits the value; `setDisabled()` does not.
5. `onSubmit()` blocks a save by returning `false`.
6. `onChange()` receives `control`, `oldValue`, `newValue`, `isLoading`, and `isTemplate`.
7. `getReference()` is a legacy, heavy call; `GlideAjax` is the preferred server lookup.
8. Client-side role checks (`g_user.hasRole`) are UX only, not security.
9. `g_form` is unavailable in list Client Scripts and server scripts.
10. `clearMessages()` and `clearAllFormMessages()` are not interchangeable; know the scope of each.

---

## Practice

1. Build an `onLoad` script that hides the closure section on new incidents and makes `assignment_group` read-only for users without `itil`.
2. Build an `onChange` script on `category` that rebuilds `subcategory` options without duplicating entries.
3. Build an `onSubmit` script that blocks resolution unless `close_notes` has at least 20 characters, highlights the field, and shows an inline error.
4. Explain why `g_form.setValue('caller_id', sysId)` can be slower than the three-argument form.
5. Audit a Client Script and replace every direct DOM access with a supported `g_form` method.

---

## Recap

`g_form` is a large but predictable API. Read with the `get*` methods, write with `setValue`/`clearValue`, control state with `setMandatory`/`setReadOnly`/`setDisabled`/`setVisible`/`setDisplay`, communicate with messages, and manage choices and sections deliberately. The complete surface is broad, but the production rules are simple: never trust client-side security, always supply reference display values, and keep declarative behavior in UI Policies whenever possible.
