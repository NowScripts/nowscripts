---
title: "The GlideForm (g_form) API"
description: "Read and change form values, state, messages, and reference fields with the client-side GlideForm API."
difficulty: "Beginner"
order: 2
tags: ["ServiceNow", "JavaScript", "GlideForm", "Client Scripts"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# The GlideForm (g_form) API

`g_form` is the client-side object that represents the current form. It is available in Client Scripts, UI Actions, and other client-side code that runs on a form. With it, you can read field values, set values, change field state, add choice options, and show messages.

The API is large, but a small set of methods covers most form work. This lesson focuses on those methods and the details that cause bugs in production.

## Reading values

Use `getValue()` for the stored value and `getDisplayValue()` for the label the user sees.

```javascript
var state = g_form.getValue('state');
var stateLabel = g_form.getDisplayValue('state');
var callerId = g_form.getValue('caller_id');
var callerName = g_form.getDisplayValue('caller_id');
```

For a reference field, `getValue()` returns the referenced record's sys_id. `getDisplayValue()` returns the display value, such as the caller's name. For a choice field, `getValue()` returns the stored choice value and `getDisplayValue()` returns the label.

Do not compare a display value to a stored value. `g_form.getValue('priority') === '1'` is a value comparison. `g_form.getDisplayValue('priority') === '1 - Critical'` is a label comparison. Mixing them produces code that breaks when a label is translated or renamed.

## Setting values

`setValue(fieldName, value, displayValue)` sets a field. The optional third parameter is important for reference fields.

```javascript
// Simple field
g_form.setValue('short_description', 'Unable to connect to the VPN');

// Reference field: include the display value to avoid a server round trip
g_form.setValue('assignment_group', 'd625dccec0a8016700a222a0f7900d06', 'Service Desk');
```

The platform documentation recommends including the `displayValue` parameter when setting a reference field. Without it, the client may need to make a synchronous call to the server to resolve the display value, which slows the form.

`setValue()` cannot update fields that are configured as strict read only. If you call it on a strict read-only field, the field is not updated and a warning is logged in the browser console.

## Changing field state

The common state methods are:

| Method | Effect |
| --- | --- |
| `setVisible(fieldName, boolean)` | Show or hide a field |
| `setReadOnly(fieldName, boolean)` | Make a field read-only or editable |
| `setMandatory(fieldName, boolean)` | Make a field mandatory or optional |
| `setDisplayValue(fieldName, value)` | Set the display value of a field |

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    var isClosed = newValue === '7' || newValue === '8';

    g_form.setReadOnly('close_notes', !isClosed);
    g_form.setMandatory('close_notes', isClosed);
}
```

The documentation includes a clear recommendation: **whenever possible, use a UI policy rather than `setMandatory()`**. UI policies are easier to maintain, apply consistently, and do not require a script for simple mandatory, visible, or read-only behavior. Use the GlideForm methods when the state depends on logic that a UI policy cannot express.

## Adding choice options

`addOption(fieldName, choiceValue, choiceLabel)` adds an option to a choice field at runtime. An optional fourth parameter sets the index.

```javascript
function onLoad() {
    g_form.addOption('category', 'facilities', 'Facilities');
}
```

This changes the form only. It does not create a choice record in the database. If the value must be accepted on submit, make sure the underlying choice list or field validation allows it.

## Showing messages

The GlideForm API provides several message methods:

| Method | Use it for |
| --- | --- |
| `showFieldMsg(fieldName, message, type)` | A message attached to a specific field; `type` is usually `info` or `error` |
| `addInfoMessage(message)` | A general informational message at the top of the form |
| `addErrorMessage(message)` | A general error message at the top of the form |
| `clearMessages()` | Remove messages added by the client |

```javascript
function onSubmit() {
    var impact = g_form.getValue('impact');
    var priority = g_form.getValue('priority');

    if (impact === '3' && priority === '1') {
        g_form.showFieldMsg(
            'impact',
            'Low impact is not allowed with high priority.',
            'error'
        );
        return false;
    }
}
```

Do not confuse client-side `g_form.addInfoMessage()` with server-side `gs.addInfoMessage()`. The first shows a message immediately in the browser. The second adds a session message from the server and is subject to different timing and context rules.

## Reading a reference record

`getReference(fieldName, callback)` retrieves the referenced record and passes it to a callback. It is asynchronous, so the callback is where the data is available.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) {
        return;
    }

    g_form.getReference('cmdb_ci', function (ci) {
        if (ci && ci.support_group) {
            g_form.setValue('assignment_group', ci.support_group);
        }
    });
}
```

The platform's client-script guidance notes that `getReference()` and client-side `GlideRecord` are no longer recommended because they retrieve all fields in the requested record when most cases need only one field. Prefer an asynchronous GlideAjax call that returns exactly the value you need.

If you do use `getReference()`, remember:

- It is asynchronous. Code after the call runs before the callback.
- It can return `null` if the reference is empty or inaccessible.
- It retrieves the whole record, which has a performance cost.

## Saving and submitting

`g_form.save()` saves the current record without leaving the form. `g_form.submit()` submits the form. Both are powerful and easy to misuse.

```javascript
function onLoad() {
    // Example only: do not save automatically without a clear business reason.
    // g_form.save();
}
```

Avoid automatic saves in `onLoad()`. They can trigger Business Rules, notifications, and audit records before the user has reviewed the form. If a requirement calls for a save, make the timing and the side effects explicit.

## A practical pattern: dependent fields

A common requirement is to clear or set a field when another field changes. The pattern is:

1. Guard against `isLoading`.
2. Read the new value.
3. Change dependent fields.
4. Give the user feedback when the change is not obvious.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    if (newValue === '') {
        g_form.setValue('assignment_group', '');
        g_form.setValue('assigned_to', '');
        return;
    }

    if (newValue === 'network') {
        g_form.setValue('assignment_group', 'Network Support');
        g_form.showFieldMsg('category', 'Network Support has been selected.', 'info');
    }
}
```

Use a real sys_id or a lookup instead of a hard-coded display name in production. `setValue()` on a reference field expects the referenced sys_id.

## Key takeaways

- `getValue()` returns stored values; `getDisplayValue()` returns labels.
- Include the display value when setting a reference field to avoid a server round trip.
- `setVisible()`, `setReadOnly()`, and `setMandatory()` change the form, not the database.
- Prefer UI policies for simple field state.
- `showFieldMsg()` attaches a message to a field; `addInfoMessage()` and `addErrorMessage()` show general messages.
- `getReference()` is asynchronous and not recommended for performance-sensitive code.
- Strict read-only fields cannot be changed with `setValue()`.

## Check your understanding

1. Why should you pass a display value to `g_form.setValue()` for a reference field?
2. What is the difference between `g_form.setMandatory()` and a UI policy?
3. A developer calls `g_form.getReference()` and immediately reads the returned value on the next line. Why does it fail?

## Official documentation

- [GlideForm API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideFormAPI.html)
- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
