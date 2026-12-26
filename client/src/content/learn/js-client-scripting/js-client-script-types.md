---
title: "Client Script Types and Lifecycle"
description: "Understand onLoad, onChange, onSubmit, and onCellEdit client scripts, their parameters, and when each one runs."
difficulty: "Beginner"
order: 1
tags: ["ServiceNow", "JavaScript", "Client Scripts", "GlideForm"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Client Script Types and Lifecycle

A Client Script is browser-side JavaScript attached to a table. It runs when a form loads, a field changes, a form is submitted, or a list cell is edited. The platform uses the script **type** to decide which function signature to call and when.

Most client-script bugs are lifecycle bugs: the script runs at the wrong time, runs when it should not, or assumes a value is available before the form has loaded it. This lesson fixes that by walking through each type and its parameters.

## Where client scripts run

Client scripts apply to forms and search pages. With the exception of `onCellEdit()`, they do not apply to lists. If you create a client script to control a field on a form, you must use another mechanism to control the same field in a list, such as an ACL, a data policy, a Business Rule, or an `onCellEdit()` script.

This is the first place where client-side code stops being a complete solution. A form-only rule is easy to bypass by editing the record in a list, importing data, or calling an API.

> [!WARNING]
> Client scripts are intended to optimize the form experience. They are not a security control. Protect sensitive fields with ACLs or data policies, not with `g_form.setVisible()` or `g_form.setReadOnly()`.

## The four client script types

| Type | When it runs | Main use |
| --- | --- | --- |
| `onLoad()` | When the form is first rendered, before the user can enter data | Set defaults, adjust the form, read `g_scratchpad` |
| `onChange()` | When a specific field value changes | React to a field, validate a value, update related fields |
| `onSubmit()` | When the form is submitted | Validate the form and optionally cancel submission |
| `onCellEdit()` | When a list editor changes a cell | Validate or transform list edits |

The **UI Type** field controls where the script applies: **Desktop**, **Mobile / Service Portal**, or **All**. Test in the UI your users actually use. Client script support and available parameters can differ between UIs.

## onLoad()

`onLoad()` runs when the form is rendered. It is a good place to:

- Show a message based on a record value.
- Set a default value when the record is new.
- Read data passed through `g_scratchpad`.
- Adjust the form after the record has loaded.

```javascript
function onLoad() {
    var priority = g_form.getValue('priority');

    if (priority === '1') {
        g_form.addInfoMessage('This is a priority 1 incident. Follow the major incident process.');
    }
}
```

Do not use `onLoad()` to query the database directly. The form may not be fully loaded, and a synchronous lookup blocks the user. If you need server data, use `g_scratchpad` for data known at form load, or GlideAjax for data requested on demand.

## onChange()

`onChange()` runs when a particular field changes. It receives five parameters:

| Parameter | Meaning |
| --- | --- |
| `control` | The DHTML widget whose value changed. Not available in mobile and Service Portal. |
| `oldValue` | The value the field had when the record was loaded |
| `newValue` | The value after the change |
| `isLoading` | `true` when the change happens as part of the form load |
| `isTemplate` | `true` when the change happens as part of a template load |

The `isLoading` flag is the most important performance guard in client scripting. Without it, your `onChange()` logic runs when the form loads, even though the user did not change anything.

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || !newValue) {
        return;
    }

    if (newValue === oldValue) {
        return;
    }

    g_form.addInfoMessage('Category changed to: ' + newValue);
}
```

Use `newValue` to stop when the field is cleared. Use `newValue !== oldValue` when you only want to react to a real change. Remember that this comparison does not catch a user who changes a value and then changes it back to the original value.

## onSubmit()

`onSubmit()` runs when the form is submitted. It is the right place for client-side validation that improves the user experience.

Returning `false` cancels the submission.

```javascript
function onSubmit() {
    var shortDescription = g_form.getValue('short_description');

    if (!shortDescription || shortDescription.length < 10) {
        g_form.showFieldMsg(
            'short_description',
            'Enter at least 10 characters so the assignment group has enough context.',
            'error'
        );
        return false;
    }
}
```

Returning nothing, or returning `true`, allows the submission to continue. Do not rely on `onSubmit()` alone: the same validation must exist on the server if the data matters.

## onCellEdit()

`onCellEdit()` runs when the list editor changes a cell. It receives:

| Parameter | Meaning |
| --- | --- |
| `sysIDs` | Array of sys_ids for all items being edited |
| `table` | The table being edited |
| `oldValues` | Old values of the cells |
| `newValue` | New value for the cells |
| `callback` | Function that continues or cancels the edit |

Call `callback(true)` to continue and commit the change, or `callback(false)` to stop further scripts and cancel the edit.

```javascript
function onCellEdit(sysIDs, table, oldValues, newValue, callback) {
    if (newValue === '') {
        alert('A value is required for this field.');
        callback(false);
        return;
    }

    callback(true);
}
```

`onCellEdit()` is the exception to the "client scripts are form-only" rule. It is also easy to forget, which is why list editing can bypass a form-only validation.

## Execution order

Client scripts have an **Order** field. Lower numbers run first. Use it when two scripts touch the same field or depend on each other.

The platform's client-script guidance also notes that **UI policies apply after client scripts**. If a UI policy makes a field mandatory or read-only, do not fight it with a client script that runs earlier and sets a different state. Prefer a UI policy for simple field behavior and reserve scripts for logic that a UI policy cannot express.

A practical order:

1. Use a UI policy for visibility, mandatory, and read-only rules.
2. Use a client script for calculations, messages, or values that depend on multiple fields.
3. Set the client script's order deliberately if more than one script is involved.

## A complete example

The following script handles a common incident form requirement: when the **Category** changes to `network`, show a message and make the **Configuration item** field mandatory. The server-side rule still has to enforce the requirement.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    if (newValue === 'network') {
        g_form.setMandatory('cmdb_ci', true);
        g_form.showFieldMsg(
            'category',
            'Select the affected network configuration item.',
            'info'
        );
    } else {
        g_form.setMandatory('cmdb_ci', false);
        g_form.clearMessages();
    }
}
```

This is acceptable for a prototype, but the platform documentation recommends a UI policy whenever possible for mandatory/visible/read-only behavior. A UI policy is easier to maintain and does not require JavaScript.

## Key takeaways

- `onLoad()` runs when the form renders; `onChange()` runs when a field changes; `onSubmit()` runs on submit; `onCellEdit()` runs in list editing.
- `isLoading` prevents `onChange()` logic from running during form load.
- Returning `false` from `onSubmit()` cancels the submission.
- Client scripts apply to forms and search pages, except `onCellEdit()`.
- UI policies apply after client scripts and are preferred for simple field state.
- Client scripts are not a security boundary.

## Check your understanding

1. Why does an `onChange()` script need an `isLoading` check?
2. A user edits a record in a list and bypasses an `onSubmit()` validation. What should the developer add?
3. Why is a UI policy usually a better choice than `g_form.setMandatory()` for a simple mandatory field?

## Official documentation

- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [Client-side scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-side-scripting-overview.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [GlideForm API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideFormAPI.html)
