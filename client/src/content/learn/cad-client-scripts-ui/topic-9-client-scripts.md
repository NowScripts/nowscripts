---
title: "Client Scripts: Complete Guide to Form and List Behavior"
description: "Master all four Client Script types, execution order, g_form patterns, GlideAjax integration, UI Policy boundaries, and the mistakes that break forms and lists."
difficulty: "Beginner"
order: 9
tags: ["ServiceNow Development", "Client Scripts", "GlideForm", "UI Policy", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Client Scripts: Complete Guide to Form and List Behavior

Client Scripts are JavaScript that runs **in the user's browser** to change how a form or list behaves. They validate input, show and hide fields, react to field changes, and call the server when the browser needs data it was not given at page load.

Client Scripts are fast and interactive, but they are not a security layer. Everything they do can be bypassed with browser tools or a direct API call. Use them for experience and convenience; enforce rules in ACLs, Data Policies, and Business Rules.

---

## Where Client Scripts Run

| Context | Available globals | Typical use |
|---|---|---|
| Form (`onLoad`, `onChange`, `onSubmit`) | `g_form`, `g_user`, `g_scratchpad` | Field state, validation, messages |
| List (`onCellEdit`) | `g_list`, `g_form` in cell context | Validate inline edits |
| Service Catalog | `g_form`, `g_user`, `g_scratchpad`, catalog variables | Variable behavior |
| Service Portal widget | Client controller + `g_form`-like APIs | Portal-specific forms |
| Server (Business Rule, Script Include) | `GlideRecord`, `gs` | Never place Client Script code here |

> **Client Scripts do not have `GlideRecord`.** Server database access from the browser goes through `GlideAjax` and a client-callable Script Include. Instantiating `GlideRecord` in a Client Script is unsupported and blocks the UI thread.

---

## The Four Client Script Types

| Type | Fires when | Runs on | Common use |
|---|---|---|---|
| `onLoad` | The form finishes loading | Form | Set defaults, hide sections, show guidance |
| `onChange` | A specific field's value changes | Form | Cascading choices, dependent field updates, warnings |
| `onSubmit` | The user saves/submits the form | Form | Cross-field validation, blocking saves |
| `onCellEdit` | A user edits a cell in a list | List | Inline validation before the cell saves |

### Execution order on form load

1. A **Display Business Rule** runs on the server and populates `g_scratchpad`.
2. The form is sent to the browser.
3. **`onLoad` Client Scripts** run.
4. **UI Policies** run and apply their actions.
5. The user interacts with the form; **`onChange`** and **`onSubmit`** fire as needed.

If an `onLoad` script and a UI Policy both set the same field, the UI Policy generally wins. Do not build logic that depends on fighting that order; put declarative rules in UI Policies.

---

## `onLoad`: Prepare the Form

`onLoad` receives no arguments. It runs once per form load, after the record data is available.

```javascript
function onLoad() {
    // New records get a shorter form.
    if (g_form.isNewRecord()) {
        g_form.setSectionDisplay('closure_information', false);
        g_form.setValue('contact_type', 'self-service');
    }

    // Read a server value passed through g_scratchpad.
    if (g_scratchpad.has_open_problems === true) {
        g_form.addInfoMessage('This caller has open problem records.');
    }

    // Role-aware guidance, not role-based security.
    if (!g_user.hasRole('change_manager')) {
        g_form.setReadOnly('state', true);
        g_form.showFieldMsg(
            'state',
            'Only Change Managers can advance this record.',
            'info'
        );
    }
}
```

**Use `onLoad` for:**

- Defaults that depend on the user, the record, or server data.
- Hiding sections or related lists that are irrelevant.
- Informational banners and field guidance.
- Registering behavior that must be in place before the user edits.

**Do not use `onLoad` for:**

- Heavy server calls. Use a Display Business Rule and `g_scratchpad`.
- Security decisions.
- DOM manipulation that bypasses `g_form`.

---

## `onChange`: React to a Field

`onChange` receives five parameters:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === oldValue) {
        return;
    }
    // Business logic here.
}
```

| Parameter | Meaning | Why it matters |
|---|---|---|
| `control` | The HTML control for the field | Rarely needed; prefer `g_form` |
| `oldValue` | Value before the change | Useful for comparisons and undo logic |
| `newValue` | New value | The value you usually act on |
| `isLoading` | True while the form is loading | Prevents the script from firing on render |
| `isTemplate` | True when a template applied the value | Prevents side effects from templates |

### The guard is not optional

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    // Without this guard, the script runs during form load and can wipe defaults.
    if (isLoading || isTemplate) {
        return;
    }

    // Handle a cleared field deliberately, not accidentally.
    if (newValue === '') {
        g_form.clearValue('subcategory');
        return;
    }
}
```

### Cascading choice lists

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === oldValue) {
        return;
    }

    // Rebuild the child list from scratch to avoid duplicate options.
    g_form.clearOptions('subcategory');
    g_form.clearValue('subcategory');

    var options = {
        hardware: [
            ['laptop', 'Laptop'],
            ['monitor', 'Monitor'],
            ['printer', 'Printer']
        ],
        software: [
            ['email', 'Email'],
            ['office', 'Office Suite']
        ]
    };

    var list = options[newValue] || [];
    list.forEach(function (choice) {
        g_form.addOption('subcategory', choice[0], choice[1]);
    });
}
```

### Set reference fields correctly

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    // newValue is the referenced sys_id. Pass the display value too.
    var callerName = g_form.getDisplayValue('caller_id');
    g_form.setValue('requested_for', newValue, callerName);
}
```

> **Performance note:** `onChange` runs on the client, but a careless `GlideAjax` call on every keystroke-like change can still flood the server. Debounce expensive lookups or trigger them only on meaningful values.

---

## `onSubmit`: Validate Before Saving

`onSubmit` runs when the user attempts to save. Return `false` to block the submit; return `true` to allow it.

```javascript
function onSubmit() {
    var state = g_form.getValue('state');
    var closeNotes = g_form.getValue('close_notes').trim();

    if (state === '6' && closeNotes.length < 20) {
        g_form.addErrorMessage('Close notes must contain at least 20 characters.');
        g_form.showFieldMsg('close_notes', 'Explain the resolution.', 'error', true);
        g_form.flash('close_notes', '#FFCCCC', 2);
        return false;
    }

    // Clear stale messages from a previous failed submit.
    g_form.hideAllFieldMsgs('error');
    return true;
}
```

**`onSubmit` rules:**

- Always return a Boolean. A missing return value is treated as `undefined`, which can produce surprising behavior.
- Use `addErrorMessage()` for the form-level message and `showFieldMsg()` for the field.
- Do not perform the save yourself. Let the platform save after validation passes.
- Client-side validation is UX. Repeat critical checks in a Before Business Rule or Data Policy.

### `onSubmit` vs. `onChange` validation

| Need | Use |
|---|---|
| Immediate feedback while typing/selecting | `onChange` |
| Block the save until several fields agree | `onSubmit` |
| Enforce a rule regardless of UI | Business Rule / Data Policy / ACL |
| Simple mandatory/read-only/visible logic | UI Policy |

---

## `onCellEdit`: Validate List Edits

`onCellEdit` is a **list** Client Script. It fires when a user edits a cell inline. The callback decides whether the edit is saved.

```javascript
function onCellEdit(sysIDs, table, oldValues, newValue, callback) {
    // sysIDs is a comma-separated list of selected record IDs.
    if (table === 'incident' && newValue === '') {
        alert('Priority cannot be blank.');
        callback(false); // Reject the edit.
        return;
    }

    callback(true); // Accept the edit.
}
```

| Parameter | Meaning |
|---|---|
| `sysIDs` | The records being edited |
| `table` | The table name |
| `oldValues` | Previous values |
| `newValue` | The proposed new value |
| `callback` | `callback(true)` saves; `callback(false)` cancels |

`onCellEdit` only applies to lists, not forms. It is easy to forget in a form-only test plan and easy to break when a list uses a different edit mode.

---

## Client Scripts vs. UI Policies vs. Data Policies

| Requirement | Best tool | Why |
|---|---|---|
| Field becomes mandatory when Stage = Closed | UI Policy | Declarative, fast, no code |
| Show a message when Priority = 1 | Client Script (`onChange`) | UI Policies cannot show arbitrary messages |
| Rebuild a choice list from another field | Client Script | Requires logic |
| Validate that two fields agree on submit | Client Script (`onSubmit`) | Cross-field validation |
| Prevent a REST call from setting an invalid value | Data Policy / Business Rule | Client scripts do not run for API writes |
| Hide a field from users without a role | ACL + UI Policy | Client-side hiding is not security |
| Set a default from server data | Display Business Rule + `g_scratchpad` | Avoids a client round trip |

**Rule of thumb:** if a UI Policy can express it, use a UI Policy. Write a Client Script only for behavior that cannot be declared.

---

## Calling the Server: `g_scratchpad` vs. `GlideAjax`

| Mechanism | When the data is fetched | Best for |
|---|---|---|
| `g_scratchpad` | During form load, on the server | Values needed immediately on load |
| `GlideAjax` | On demand, after a user action | Values that depend on a field change |
| `g_form.getReference()` | On demand, fetches the whole referenced record | Legacy, small one-off lookups |

```javascript
// Display Business Rule: put server data on the form.
(function executeRule(current, previous) {
    g_scratchpad.caller_tier = current.caller_id.u_support_tier.toString();
})(current, previous);
```

```javascript
// onLoad: read it without a server call.
function onLoad() {
    if (g_scratchpad.caller_tier === 'platinum') {
        g_form.addInfoMessage('Platinum caller: use the priority support procedure.');
    }
}
```

For dynamic lookups after a change, use `GlideAjax` with `getXMLAnswer()`. The GlideAjax lesson covers the full pattern.

---

## Practical Patterns

### Pattern 1: Hide closure fields until the record is resolvable

```javascript
function onLoad() {
    var state = g_form.getValue('state');
    var showClosure = state === '6' || state === '7';
    g_form.setDisplay('close_code', showClosure);
    g_form.setDisplay('close_notes', showClosure);
}
```

### Pattern 2: Keep a dependent field in sync

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    // Copy the caller into requested_for only when the latter is empty.
    if (control.name === 'caller_id' && g_form.getValue('requested_for') === '') {
        g_form.setValue('requested_for', newValue, g_form.getDisplayValue('caller_id'));
    }
}
```

### Pattern 3: Validate a date range

```javascript
function onSubmit() {
    var start = g_form.getValue('start_date');
    var end = g_form.getValue('end_date');

    if (start && end && start > end) {
        g_form.addErrorMessage('The end date must be after the start date.');
        g_form.showFieldMsg('end_date', 'End date is before the start date.', 'error', true);
        return false;
    }
    return true;
}
```

> Date strings in `yyyy-MM-dd` format can be compared lexically. For date-time values with time zones, compare `GlideDateTime` objects on the server instead.

### Pattern 4: Clear messages before revalidating

```javascript
function onSubmit() {
    g_form.clearMessages();
    g_form.hideAllFieldMsgs('error');

    if (!isValid()) {
        g_form.addErrorMessage('Fix the highlighted fields before saving.');
        return false;
    }
    return true;
}
```

Without the clear step, messages from an earlier attempt remain and confuse the user.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Script runs while the form is loading | Missing `isLoading` guard | Return early when `isLoading` is true |
| Default values disappear on load | `onChange` fired during rendering and cleared the field | Guard with `isLoading` and handle empty values deliberately |
| Choice options duplicate | `addOption()` called repeatedly without clearing | Call `clearOptions()` first |
| Reference field shows a `sys_id` | `setValue()` called without a display value | Use the three-argument form |
| Hidden field leaves a gap | Used `setVisible(false)` | Use `setDisplay(false)` to reflow |
| Read-only field value is missing on save | Confused read-only with disabled | Read-only submits; disabled does not |
| Validation is bypassed by an API call | Client-side rules are not security | Add a server-side check |
| `g_form` is undefined | Script is on a list or server | Use `g_list` on lists; `GlideRecord` on the server |
| `onSubmit` does not block the save | Returned nothing or `"false"` (a truthy string) | Return the Boolean `false` |
| Page freezes on a lookup | Used synchronous `getXMLWait()` or a client-side query | Use asynchronous `GlideAjax` |

---

## CAD Exam Essentials

1. There are four form/list Client Script types: **`onLoad`**, **`onChange`**, **`onSubmit`**, **`onCellEdit`**.
2. `onChange` parameters are `control`, `oldValue`, `newValue`, `isLoading`, `isTemplate`.
3. `onSubmit` blocks a save by returning **`false`**.
4. `onCellEdit` uses a **callback**: `callback(true)` saves, `callback(false)` cancels.
5. Client Scripts run in the browser and have **no `GlideRecord`**.
6. `g_scratchpad` is filled by a **Display Business Rule** before the form loads.
7. `GlideAjax` is the supported way to query the server after a user action.
8. UI Policies are preferred for mandatory, read-only, and visibility rules.
9. Client-side validation is not a security control.
10. `setReadOnly()` submits the value; `setDisabled()` does not.
11. `g_form.setVisible(false)` hides but keeps space; `setDisplay(false)` reflows.
12. `onLoad` runs before UI Policies; UI Policies generally win conflicts.

---

## Practice

1. Build an `onLoad` script that hides the closure section on new incidents and shows a message if the caller is a VIP.
2. Build an `onChange` script on Category that rebuilds Subcategory without duplicating options.
3. Build an `onSubmit` script that blocks resolution unless Close notes contains at least 20 characters.
4. Add an `onCellEdit` script that prevents an empty Priority in a list.
5. Convert a simple `onChange` mandatory rule into a UI Policy and compare the maintenance effort.
6. Explain why moving a validation from `onSubmit` to a Before Business Rule changes who can bypass it.

---

## Recap

Client Scripts control the browser experience. `onLoad` prepares the form, `onChange` reacts to field edits, `onSubmit` validates the whole record, and `onCellEdit` guards list edits. Use the `isLoading` and `isTemplate` guards, keep server calls asynchronous, and move declarative rules into UI Policies. Then repeat every critical validation on the server, because the browser is never a trust boundary.
