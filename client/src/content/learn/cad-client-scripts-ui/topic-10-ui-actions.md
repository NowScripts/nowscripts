---
title: "UI Actions: Buttons, Links, and Client-Server Workflows"
description: "Build form buttons, list actions, and hybrid client-server UI Actions. Learn the complete field model, gsftSubmit(), conditions, redirects, and CAD exam traps."
difficulty: "Intermediate"
order: 10
tags: ["ServiceNow Development", "UI Actions", "gsftSubmit", "Client Scripts", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# UI Actions: Buttons, Links, and Client-Server Workflows

A **UI Action** adds an action to the ServiceNow interface: a form button, a list banner button, a list row action, or a related link. Clicking it runs a script that can validate input in the browser, update records on the server, redirect the user, or all three.

UI Actions are how you turn a form into a workflow tool. "Assign to me", "Escalate", "Close incident", "Create problem", and "Refresh impact" are all UI Actions.

This lesson covers the UI Action model, the three execution modes (client, server, hybrid), the `gsftSubmit()` pattern, and the details that separate a working button from a production incident.

---

## Where UI Actions Appear

| Placement | Field on the UI Action form | Example |
|---|---|---|
| Form button | **Form button** | "Assign to me" on an incident |
| List banner button | **List banner button** | "Bulk close" on selected rows |
| List row action | **List choice** | "Escalate" in a row's action menu |
| Related link | **Related link** | "Create knowledge article" |

A UI Action is scoped to a table. It can appear on that table and, through table inheritance, on child tables. Conditions decide whether it is visible and executable for a given record or user.

---

## The UI Action Form: Fields That Matter

| Field | What it controls |
|---|---|
| **Name** | The label shown to users |
| **Table** | The table the action belongs to |
| **Action name** | The unique identifier used by `gsftSubmit()`; must be unique per table |
| **Form button** | Show the action as a form button |
| **List banner button** | Show it above a list with selected records |
| **List choice** | Show it in the list row menu |
| **Client** | Run the script in the browser |
| **Onclick** | The client function to call when **Client** is checked |
| **Condition** | Server-evaluated expression that controls visibility/availability |
| **Script** | The client and/or server logic |
| **Works on** | Form, list, or both |
| **Order** | Position among buttons |

> **Action name:** Use a lowercase, underscore-separated identifier such as `assign_to_me_cad`. It is not the label. `gsftSubmit()` needs the action name, not the display name.

---

## The Three Execution Modes

| Mode | **Client** checked? | Script runs | Can use `current`? | Can use `g_form`? |
|---|---|---|---|---|
| **Client** | Yes | Browser only | No | Yes |
| **Server** | No | Server only | Yes | No |
| **Hybrid** | Yes | Browser, then server block | Yes, in the server block | Yes, in the client block |

### Client-side UI Action

A client UI Action runs in the browser. It can read and change form fields, show messages, and decide whether to continue. It cannot query the database directly.

```javascript
function copyCallerToRequestedFor() {
    var callerId = g_form.getValue('caller_id');
    var callerName = g_form.getDisplayValue('caller_id');

    if (!callerId) {
        g_form.addErrorMessage('Select a caller first.');
        return false;
    }

    g_form.setValue('requested_for', callerId, callerName);
    g_form.addInfoMessage('Requested for copied from the caller.');
}
```

Set **Client** to true and **Onclick** to `copyCallerToRequestedFor`.

### Server-side UI Action

A server UI Action runs on the instance. It uses `current` for the record and `action` for redirects and messages.

```javascript
// "Assign to me" server-side action.
current.setValue('assigned_to', gs.getUserID());

if (current.getValue('state') === '1') {
    current.setValue('state', '2'); // In Progress
}

current.update();

gs.addInfoMessage('Incident ' + current.getValue('number') + ' assigned to you.');
action.setRedirectURL(current);
```

**Condition:**

```javascript
current.getValue('assigned_to') !== gs.getUserID() &&
current.getValue('state') !== '7' &&
gs.hasRole('itil')
```

### Hybrid UI Action

A hybrid action shows a button, validates in the browser, then submits the form to a server block. This is the standard pattern for "confirm, then update" buttons.

```javascript
// ---------- Client block (browser) ----------
function confirmClose() {
    var closeCode = g_form.getValue('close_code');
    var closeNotes = g_form.getValue('close_notes');

    if (!closeCode || !closeNotes || closeNotes.trim() === '') {
        g_form.setMandatory('close_code', true);
        g_form.setMandatory('close_notes', true);
        g_form.addErrorMessage('Close code and close notes are required.');
        return false;
    }

    if (!confirm('Close this incident now?')) {
        return false;
    }

    // Submit the form to the server block identified by the action name.
    gsftSubmit(null, g_form.getFormElement(), 'close_incident_cad');
}

// ---------- Server block (instance) ----------
if (typeof window === 'undefined') {
    closeIncidentOnServer();
}

function closeIncidentOnServer() {
    current.setValue('state', '7');
    current.setValue('closed_by', gs.getUserID());
    current.setValue('closed_at', gs.nowDateTime());
    current.update();

    gs.addInfoMessage('Incident ' + current.getValue('number') + ' closed.');
    action.setRedirectURL('incident_list.do');
}
```

**Why the `typeof window` check works:** In the browser, `window` exists, so the server function is not called. In the server block, `window` is undefined, so it runs. The action name passed to `gsftSubmit()` must match the **Action name** field exactly.

---

## `gsftSubmit()` in Detail

```javascript
gsftSubmit(control, form, actionName);
```

| Argument | What to pass |
|---|---|
| `control` | Usually `null` |
| `form` | `g_form.getFormElement()` |
| `actionName` | The UI Action's **Action name** |

`gsftSubmit()` submits the current form as if the named UI Action were clicked. It is only used in hybrid UI Actions. It does not work if the action name is wrong, the Client checkbox is off, or the action is not available for the table.

> **Do not call `gsftSubmit()` from a server-side-only action.** It is a client function. Server-only actions already run on the server.

---

## Conditions: The First Line of Defense

The **Condition** field is evaluated on the server when the form or list is rendered. It decides whether the action appears at all.

```javascript
// Only show for active records the user can update.
current.getValue('active') === 'true' &&
current.canWrite() &&
gs.hasRole('itil')
```

Rules for conditions:

- Use `current.getValue('field')`, not `current.field == 'x'` when comparing strings.
- Do not put database writes in a condition.
- Keep the condition and the script consistent. A condition that allows an action the script immediately rejects is a poor user experience.
- The condition is not security. Repeat the authorization check in the script, especially for destructive actions.

---

## The `action` Object

In server-side blocks, `action` provides response controls:

| Method | Purpose |
|---|---|
| `action.setRedirectURL(url)` | Send the user to a URL or record after the action |
| `action.setReturnURL(url)` | Set the return location |
| `action.setRedirectURL(current)` | Return to the current record, refreshing it |
| `action.setRedirectURL('incident_list.do')` | Return to a list |

```javascript
// After creating a follow-up task, go to the new task.
var task = new GlideRecord('incident_task');
task.initialize();
task.setValue('parent', current.getUniqueValue());
task.setValue('short_description', 'Follow up on ' + current.getValue('number'));
var taskId = task.insert();

action.setRedirectURL('/incident_task.do?sys_id=' + taskId);
```

Without a redirect, the platform usually reloads the current form. Set one deliberately when the user should land somewhere else.

---

## Practical Patterns

### Pattern 1: Guard against accidental double-clicks

A server action can run twice if the user clicks twice. Make the operation idempotent, or check the current state before acting.

```javascript
if (current.getValue('state') === '7') {
    gs.addErrorMessage('This incident is already closed.');
    action.setRedirectURL(current);
} else {
    current.setValue('state', '7');
    current.update();
}
```

### Pattern 2: Bulk list action

For a list banner action, `current` is not a single record. Use the selected `sys_ids` from the request.

```javascript
var selected = gs.getSession().getClientData('sys_selected_ids');
// Or read the request parameter used by your list action.
```

Bulk actions are easier to build as a **list choice** that loops over selected records with a `GlideRecord`, or as a Flow Designer action triggered from the list. Test with a small selection first.

### Pattern 3: Create a related record and redirect

```javascript
var problem = new GlideRecord('problem');
problem.initialize();
problem.setValue('short_description', current.getValue('short_description'));
problem.setValue('caller', current.getValue('caller_id'));
var problemId = problem.insert();

current.setValue('problem_id', problemId);
current.update();

action.setRedirectURL(problem);
```

### Pattern 4: Client-only quick copy

```javascript
function copyShortDescription() {
    g_form.setValue('work_notes', g_form.getValue('short_description'));
}
```

Client-only actions are ideal for pure UI conveniences that do not need a database write.

---

## Client vs Server vs Hybrid: Choosing

| Need | Choose |
|---|---|
| Copy a value between fields | Client |
| Confirm before saving | Client (with `confirm()`) or hybrid |
| Update the current record and refresh | Server |
| Validate, then update, then redirect | Hybrid |
| Run a query and show the result | Hybrid + `GlideAjax`, or a server action |
| Bulk update selected rows | Server list action / Flow |

**Default:** use a server action for record changes. Add a client block only when you need browser-side validation or a confirmation dialog.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Button does nothing | Client is checked but **Onclick** is empty or misspelled | Set Onclick to the function name |
| `gsftSubmit()` silently fails | Action name mismatch, Client unchecked, or action not on the table | Verify the exact action name and table |
| `current` is undefined | Client-only action tried to use server data | Move the logic to a server block |
| Record updates twice | User double-clicked or `update()` was called twice | Check state first; make the action idempotent |
| Redirect goes to a blank page | Wrong URL or record object | Use `action.setRedirectURL(current)` or a valid list URL |
| Condition hides the action for everyone | Overly strict role or state check | Test the condition as a non-admin user; log the values |
| Admin sees every action | Admin role often satisfies role checks | Test with a realistic fulfiller account |
| Action appears on child tables unexpectedly | Table inheritance | Use a condition on `current.getRecordClassName()` if needed |
| Server action calls `g_form` | `g_form` is client-side | Move UI logic to a client block |

---

## CAD Exam Essentials

1. UI Actions can appear as **form buttons**, **list banner buttons**, **list choices**, and **related links**.
2. **Action name** is the unique identifier used by `gsftSubmit()`.
3. A **client** UI Action runs in the browser and can use `g_form`, but not `current`.
4. A **server** UI Action runs on the instance and can use `current` and `action`.
5. A **hybrid** action uses `gsftSubmit(null, g_form.getFormElement(), 'action_name')` to reach the server block.
6. The server block is guarded with `if (typeof window === 'undefined')`.
7. The **Condition** field is evaluated on the server when the form/list is rendered.
8. `action.setRedirectURL()` controls where the user lands after the action.
9. Conditions are not security; repeat authorization in the script.
10. `current.update()` is normal in a server UI Action; it is wrong in a Before Business Rule.
11. Client-only actions cannot query the database; use `GlideAjax` or a server action.
12. Role checks in conditions should be tested with a non-admin account.

---

## Practice

1. Build a server-side "Assign to me" action for Incident with a condition that hides it when the record is already assigned to you or closed.
2. Build a client-only action that copies Short description into Work notes.
3. Build a hybrid "Verified Close" action that validates Close code and Close notes, asks for confirmation, sets the state to Closed, and redirects to the list.
4. Add a condition that requires the `itil` role and test it as a user without that role.
5. Explain why a UI Action condition is not sufficient security for a delete button.
6. Create a server action that inserts a related `incident_task` and redirects to it.

---

## Recap

UI Actions connect the interface to application logic. A client action handles browser behavior, a server action handles record changes, and a hybrid action combines both through `gsftSubmit()`. Use the action name consistently, put authorization in both the condition and the script, and always decide where the user should land after the click.
