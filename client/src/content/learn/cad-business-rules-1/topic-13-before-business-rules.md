---
title: "Before Business Rules: Validation, Defaults, and Calculations"
description: "Use Before Business Rules to change records before they are saved. Covers current, setAbortAction, field changes, defaults, calculations, and the update() recursion trap."
difficulty: "Intermediate"
order: 13
tags: ["ServiceNow Development", "Business Rules", "Before", "Validation", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Before Business Rules: Validation, Defaults, and Calculations

A **Before Business Rule** runs after the record is prepared but **before it is written to the database**. It is the only Business Rule type that can change the record as part of the same write without a second database operation.

Use Before rules for:

- Defaulting fields.
- Normalizing input.
- Calculating values from other fields.
- Validating combinations of fields.
- Blocking an operation with `setAbortAction(true)`.

Do **not** use Before rules for slow integrations, unrelated record updates, or notifications. Those belong in After or Async rules.

---

## The Lifecycle of a Before Rule

```text
User/API submits values
        ↓
Before Business Rules (ascending Order)
  - read current
  - set fields
  - validate
  - abort if invalid
        ↓
Database write
        ↓
After Business Rules
        ↓
Async Business Rules (queued)
```

Because the write has not happened yet:

- Changes to `current` are saved automatically; no `update()` is needed.
- `previous` is **not available** (the previous record is not loaded for this path).
- An abort prevents the write entirely.
- The transaction is still open, so a failure rolls back the operation.

---

## `current` in a Before Rule

`current` is a `GlideRecord` for the record being saved. It contains the incoming values, including values set by earlier Before rules.

```javascript
(function executeRule(current, previous /* null when async */) {
    // Read the incoming values.
    var priority = current.getValue('priority');
    var impact = current.getValue('impact');
    var urgency = current.getValue('urgency');

    // Set a value that will be written with this same operation.
    if (!current.getValue('u_priority_source')) {
        current.setValue('u_priority_source', 'user');
    }
})(current, previous);
```

### Reading the "old" value in a Before rule

`previous` is null in Before rules. If you need to know whether a value changed, use the `changes()` / `changesTo()` helpers on the element:

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.state.changesTo('6')) {
        // State is being changed to Resolved in this update.
        current.setValue('u_resolved_by_rule', 'true');
    }
})(current, previous);
```

For complex comparisons that require the old value, use an After rule or query the stored record before changing it.

---

## Pattern 1: Default a field

```javascript
(function executeRule(current, previous /* null when async */) {
    if (!current.getValue('contact_type')) {
        current.setValue('contact_type', 'phone');
    }

    if (!current.getValue('assignment_group')) {
        var group = new GlideRecord('sys_user_group');
        if (group.get('name', 'Service Desk')) {
            current.setValue('assignment_group', group.getUniqueValue());
        }
    }
})(current, previous);
```

**Why check first?** A Before rule runs on both insert and update if both are checked. Without the empty check, you would overwrite values the user deliberately set.

---

## Pattern 2: Calculate a field

```javascript
(function executeRule(current, previous /* null when async */) {
    var impact = parseInt(current.getValue('impact'), 10) || 3;
    var urgency = parseInt(current.getValue('urgency'), 10) || 3;

    // Simple priority matrix: lower number = higher priority.
    var priority = Math.min(5, Math.max(1, Math.round((impact + urgency) / 2)));
    current.setValue('priority', priority);
})(current, previous);
```

Calculations in Before rules are atomic with the save. If the calculation fails, the record is not written with a partial result.

> **Use the platform's priority matrix when it exists.** Reimplementing priority logic in a rule can disagree with the UI and with SLA processing.

---

## Pattern 3: Validate and abort

```javascript
(function executeRule(current, previous /* null when async */) {
    var state = current.getValue('state');

    if ((state === '6' || state === '7') && !current.getValue('close_notes')) {
        gs.addErrorMessage('Close notes are required before resolving or closing.');
        current.setAbortAction(true);
        return;
    }

    if (current.getValue('priority') === '1' && !current.getValue('assignment_group')) {
        gs.addErrorMessage('Priority 1 incidents require an assignment group.');
        current.setAbortAction(true);
    }
})(current, previous);
```

### What the user sees

- In the UI, `gs.addErrorMessage()` appears at the top of the form, and the save is blocked.
- Through an API, the error is returned in the response.
- Through an import, the row fails with the message.

Always set a helpful message. An abort without a reason is a support ticket waiting to happen.

### `setAbortAction(true)` vs. `return false`

| Mechanism | Effect |
|---|---|
| `current.setAbortAction(true)` | Cancels the database operation |
| `return false` | Ends the script but does not necessarily cancel the operation |

Use `setAbortAction(true)` in a Business Rule. `return false` is a Client Script `onSubmit` pattern.

---

## Pattern 4: Normalize incoming data

```javascript
(function executeRule(current, previous /* null when async */) {
    // Trim whitespace and collapse internal runs.
    var description = current.getValue('short_description') || '';
    description = description.trim().replace(/\s+/g, ' ');
    current.setValue('short_description', description);

    // Normalize an email address.
    var email = current.getValue('u_contact_email') || '';
    current.setValue('u_contact_email', email.toLowerCase().trim());
})(current, previous);
```

Normalization in a Before rule applies to every write path: form, API, import, and script.

---

## Pattern 5: Derive a value from a reference

```javascript
(function executeRule(current, previous /* null when async */) {
    var callerId = current.getValue('caller_id');
    if (!callerId) {
        return;
    }

    var caller = new GlideRecord('sys_user');
    if (caller.get(callerId)) {
        current.setValue('u_caller_department', caller.getValue('department'));
        current.setValue('u_caller_vip', caller.getValue('vip'));
    }
})(current, previous);
```

This is one extra query per save. If the value is only needed for display and not stored, compute it in a Display rule or a Script Include instead.

---

## Pattern 6: Protect a state transition

```javascript
(function executeRule(current, previous /* null when async */) {
    // Only allow Closed when the record was Resolved.
    if (current.state.changesTo('7')) {
        var stored = new GlideRecord('incident');
        if (stored.get(current.getUniqueValue()) && stored.getValue('state') !== '6') {
            gs.addErrorMessage('An incident must be Resolved before it can be Closed.');
            current.setAbortAction(true);
        }
    }
})(current, previous);
```

Because `previous` is unavailable, this pattern re-reads the stored record. That is an extra query, but it is the correct way to validate a transition in a Before rule.

> If the check does not need to block the write, an After rule with `previous` is simpler and avoids the extra query.

---

## The `current.update()` Trap

```javascript
// NEVER DO THIS in a Before rule.
current.setValue('state', '7');
current.update();
```

What happens:

1. The Before rule is already running as part of an update.
2. `current.update()` starts another update on the same record.
3. The Before rule runs again.
4. The cycle repeats until the transaction hits a stack or time limit.

The correct version:

```javascript
// The save that triggered the rule will persist these values.
current.setValue('state', '7');
```

The same rule applies to `current.insert()` and `current.deleteRecord()` in a Before rule: the operation is already in progress.

---

## Before vs. After: A Decision Table

| Requirement | Before | After |
|---|---|---|
| Set a field on the same record | Yes | Yes, but needs another `update()` |
| Block the save | Yes, with `setAbortAction(true)` | Too late; the record is already saved |
| Compare old and new values | Limited (`changes()`) | Yes, with `previous` |
| Create a related record | Not ideal | Yes |
| Send an email/event | No | Yes, or Async |
| Call a slow API | No | Async |
| Calculate a value atomically | Yes | No; a second write is required |

---

## Performance Guidelines

1. **Filter first.** Put conditions in the Business Rule filter, not only in the script.
2. **Avoid queries you do not need.** Cache lookups or move them to a Script Include with memoization when appropriate.
3. **Do not dot-walk in a loop.** A Before rule runs once per record, so a single dot-walk is usually fine; a loop over related records is not.
4. **Keep the transaction short.** The user is waiting for a Before rule. Move non-essential work to Async.
5. **Watch for order dependence.** A rule that assumes another rule ran first is fragile; combine the logic or set explicit Order values.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Recursion / stack overflow | Called `current.update()` in Before | Remove the update; modify `current` only |
| `previous` is null | Before rules do not receive it | Use `changes()` or an After rule |
| Default overwrites user input | Did not check whether the field was empty | Guard with `if (!current.getValue(...))` |
| Validation can be bypassed | Rule is inactive or filter excludes the record | Check Active, filter, and operation checkboxes |
| Error message missing | Aborted without `addErrorMessage()` | Always add a clear message |
| Record saves with partial calculation | Calculation threw an exception | Validate inputs; use try/catch for parsing |
| Slow save | Heavy query or external call in Before | Move to Async or a related After rule |
| Rule runs on insert and update unexpectedly | Both checkboxes selected | Select only the operations you need |
| Admin passes role check | `gs.hasRole()` grants admins all roles | Use an explicit assignment check if required |

---

## CAD Exam Essentials

1. Before rules run **before** the database write.
2. Changes to `current` are saved **automatically**; do not call `update()`.
3. `previous` is **not available** in a Before rule.
4. `current.setAbortAction(true)` cancels the operation.
5. Before rules are used for defaults, calculations, normalization, and validation.
6. `current.update()` in a Before rule causes **recursion**.
7. `changesTo()` and `changes()` detect field changes without `previous`.
8. Filter conditions run before the script and should be specific.
9. A Before rule runs for forms, APIs, imports, and scripts.
10. Slow work belongs in After or Async, not Before.

---

## Practice

1. Write a Before Insert rule that defaults Category to `inquiry` when it is empty.
2. Write a Before Update rule that blocks Resolved when Close notes is blank.
3. Write a Before rule that trims and lowercases an email field.
4. Write a Before rule that sets Priority from Impact and Urgency, and explain why the platform's priority matrix might be preferable.
5. Reproduce the `current.update()` recursion in a test instance (carefully), then fix it.
6. Explain why `previous` is null in a Before rule and how to work around it.

---

## Recap

Before Business Rules are the atomic editing layer of the record lifecycle. They are perfect for defaults, calculations, normalization, and blocking invalid writes. They are the wrong place for slow integrations, related-record updates, and `current.update()`. Keep them fast, filtered, and explicit about what they change.
