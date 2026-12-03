---
title: "Business Rules: The Complete Server-Side Automation Guide"
description: "Learn every Business Rule type, the when/order/filter model, current and previous, execution order, recursion control, and production patterns for the CAD exam."
difficulty: "Intermediate"
order: 12
tags: ["ServiceNow Development", "Business Rules", "Server-Side", "CAD Exam", "Automation"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Business Rules: The Complete Server-Side Automation Guide

A **Business Rule** is server-side JavaScript that runs when a record is displayed, inserted, updated, deleted, or queried. It is the main tool for enforcing data rules, calculating fields, synchronizing related records, and triggering server-side work.

Business Rules run on the instance, not in the browser. They apply to every path that touches the record: forms, lists, imports, REST APIs, Flow Designer, and other scripts. That is why they are the right place for rules that must survive a client bypass.

---

## The Business Rule Model

Every Business Rule answers four questions:

| Question | Field / concept |
|---|---|
| **Which table?** | Table |
| **When?** | Before, After, Async, Display |
| **On which operations?** | Insert, Update, Delete, Query |
| **For which records?** | Filter conditions and/or the script's own checks |

A fifth question is usually implicit: **in what order relative to other rules?** The **Order** field answers that.

---

## The Four Business Rule Types

| Type | Runs | Record saved yet? | Can change `current`? | Typical use |
|---|---|---|---|---|
| **Before** | Before the database write | No | Yes, saved automatically | Validation, defaults, calculations, abort |
| **After** | After the database write | Yes | Yes, but requires another `update()` | Related records, notifications, integrations |
| **Async** | In a background job, after the transaction | Yes | Yes, with its own transaction | Heavy work, external calls, non-blocking side effects |
| **Display** | When a form is loaded | Record exists | No database write | Populate `g_scratchpad`, compute display-only data |

> **The most important sentence in this lesson:** never call `current.update()` in a **Before** rule. The record is not saved yet, so the update re-enters the same rule and can recurse until the transaction fails.

---

## The Business Rule Form

### When to run

| Option | Meaning |
|---|---|
| **Before** | Run before the insert/update/delete is committed |
| **After** | Run after the commit |
| **Async** | Queue the rule and return control to the user immediately |
| **Display** | Run when a form is rendered |

### Operation checkboxes

| Checkbox | Fires on |
|---|---|
| **Insert** | New record creation |
| **Update** | Existing record changes |
| **Delete** | Record deletion |
| **Query** | Record queries (use with extreme care) |

Most rules use Insert, Update, or both. Delete rules are common for cleanup and referential integrity. Query rules are rare and potentially expensive; they run for every query on the table.

### Filter conditions vs. script conditions

The **Filter Conditions** builder is evaluated by the database before the script runs. It is faster and clearer than an `if` at the top of the script.

```text
[State] [changes to] [Resolved]
AND [Close notes] [is empty]
```

Use **Advanced** conditions when the logic cannot be expressed in the builder. Use script checks for values that only exist at runtime, such as the previous record's state or the current user's roles.

> **Put the condition in the filter whenever possible.** A rule that runs on every update and immediately returns is still a rule that runs on every update.

### Order

When multiple rules match, they run in ascending **Order**. Lower numbers run first. Use gaps (10, 20, 30) so you can insert a rule later without renumbering everything.

Order matters most when rules depend on each other's field changes. Prefer independent rules over a chain of order-dependent side effects.

---

## `current` and `previous`

| Object | What it represents | Available in |
|---|---|---|
| `current` | The record being processed | All rule types |
| `previous` | The record's values before the change | After rules only; null in Before and Async |

```javascript
(function executeRule(current, previous /* null when async */) {
    // Before: current already holds the new values being saved.
    // After: current holds the saved values; previous holds the old values.
    if (previous && current.getValue('state') !== previous.getValue('state')) {
        gs.info('State changed from {0} to {1}',
            previous.getValue('state'), current.getValue('state'));
    }
})(current, previous);
```

### Reading values correctly

```javascript
// Good: primitive string comparisons.
if (current.getValue('priority') === '1') {
    // ...
}

// Good: display value for a reference.
var callerName = current.getDisplayValue('caller_id');

// Avoid: relying on implicit GlideElement coercion in comparisons.
if (current.priority == 1) {
    // Works sometimes, but is less explicit.
}
```

Use `getValue()` for storage and comparison, `getDisplayValue()` for messages, and `getUniqueValue()` when you need the `sys_id` as a string.

---

## Before Business Rules

Before rules are for decisions that must be part of the same database write.

```javascript
// Default the assignment group from the category.
(function executeRule(current, previous /* null when async */) {
    if (!current.getValue('assignment_group')) {
        var mapping = {
            hardware: 'Network Support',
            software: 'Service Desk',
            network: 'Network Support'
        };
        var groupName = mapping[current.getValue('category')];
        if (groupName) {
            var group = new GlideRecord('sys_user_group');
            if (group.get('name', groupName)) {
                current.setValue('assignment_group', group.getUniqueValue());
            }
        }
    }
})(current, previous);
```

### Aborting an operation

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.getValue('state') === '7' && !current.getValue('close_notes')) {
        gs.addErrorMessage('Close notes are required before closing.');
        current.setAbortAction(true);
    }
})(current, previous);
```

`setAbortAction(true)` cancels the insert/update/delete. Use it for validation failures that must block the write. Do not use it to silently discard work without telling the user why.

### What not to do in Before

| Anti-pattern | Why it fails |
|---|---|
| `current.update()` | Recursion and duplicate writes |
| `current.insert()` | The record is already being inserted |
| Long external calls | The user waits; timeouts roll back the transaction |
| Updating unrelated records | The transaction may partially fail; use After or Async |

---

## After Business Rules

After rules run once the record is saved. They are for side effects: updating related records, creating tasks, queueing events, and calling integrations that should not block the write.

```javascript
// Create a follow-up task when a P1 incident is assigned.
(function executeRule(current, previous /* null when async */) {
    if (current.getValue('priority') !== '1') {
        return;
    }

    var task = new GlideRecord('incident_task');
    task.initialize();
    task.setValue('parent', current.getUniqueValue());
    task.setValue('short_description', 'P1 follow-up for ' + current.getValue('number'));
    task.setValue('assignment_group', current.getValue('assignment_group'));
    task.insert();
})(current, previous);
```

**After rules can update `current`**, but doing so requires a second write:

```javascript
current.setValue('u_processed', true);
current.update();
```

That `update()` triggers another update transaction, including After rules. Guard against recursion.

---

## Async Business Rules

Async rules are queued and run in the background after the transaction commits. The user does not wait.

```javascript
// Async: call a slow external service without blocking the save.
(function executeRule(current, previous /* null when async */) {
    try {
        var response = callExternalInventoryService(current.getValue('ci_id'));
        gs.info('[Async] Inventory response: {0}', response);
    } catch (ex) {
        gs.error('[Async] Inventory call failed: {0}', ex.getMessage());
    }
})(current, previous);
```

Async is the right choice for:

- REST/SOAP calls with unpredictable latency.
- Large recalculations that do not need to finish before the user continues.
- Notifications and audit trails that can tolerate a short delay.
- Work that should not roll back the user's save if it fails.

Async is the wrong choice when the user must see the result immediately or when the side effect must be atomic with the save.

---

## Display Business Rules

Display rules run when a form loads. They cannot modify the database record. Their main job is to fill `g_scratchpad` for Client Scripts.

```javascript
(function executeRule(current, previous /* null when async */) {
    g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
    g_scratchpad.open_problem_count = countOpenProblems(current.getValue('caller_id'));
})(current, previous);
```

```javascript
// Client Script reads the value without a server round trip.
function onLoad() {
    if (g_scratchpad.caller_is_vip === 'true') {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
    }
}
```

Do not perform database writes in a Display rule. Do not assume it runs for lists, APIs, or imports; it is a form-rendering hook.

---

## Execution Order

For a single insert or update, the general order is:

1. **Before** rules, in ascending order.
2. The database write.
3. **After** rules, in ascending order.
4. **Async** rules are queued and run later in a background worker.

Display rules run separately when a form is loaded.

Two practical consequences:

- A Before rule cannot read a value that an After rule sets during the same transaction.
- An After rule sees the committed values, so it can safely compare `current` and `previous`.

If you need a strict sequence across rules, prefer one rule with clear steps over several rules that depend on order.

---

## Recursion and Re-entrancy

Recursion happens when a rule's side effect triggers the same rule again.

```javascript
// Dangerous: After Update rule on incident.
current.setValue('u_last_reviewed', gs.nowDateTime());
current.update(); // Fires this rule again.
```

### Defenses

| Defense | How it works | Trade-off |
|---|---|---|
| Do not update `current` in After | Eliminates the common cause | May need a different record or async job |
| Filter on a specific field change | `[u_last_reviewed] [changes]` | Still recurses if the field changes again |
| Check a guard field | `if (current.getValue('u_processing') === 'true') return;` | Requires a flag and cleanup |
| `setWorkflow(false)` on related updates | Suppresses business rules for that write | Also suppresses legitimate logic |
| Move the work to Async | Breaks the synchronous chain | Adds delay and a separate transaction |

The cleanest fix is usually to avoid updating the same record in an After rule. Update a related record, queue an event, or let the user's next save handle it.

---

## Business Rules vs. Other Automation

| Need | Best tool |
|---|---|
| Validate or calculate a field on save | Before Business Rule |
| Update a related record after save | After Business Rule |
| Call a slow external API | Async Business Rule or Flow |
| Set a default visible only on the form | Client Script + `g_scratchpad` |
| Simple mandatory/read-only/visible behavior | UI Policy |
| Enforce a rule for UI and API writes | Business Rule / Data Policy |
| Multi-step business process with approvals | Flow Designer |
| Recurring batch job | Scheduled Job |

---

## Practical Patterns

### Pattern 1: Copy a field only when it changes

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.short_description.changes()) {
        current.setValue('u_summary_hash', gs.generateGUID());
    }
})(current, previous);
```

`changes()` is true only when the field changed in this update.

### Pattern 2: Validate a cross-field rule

```javascript
(function executeRule(current, previous /* null when async */) {
    var impact = current.getValue('impact');
    var urgency = current.getValue('urgency');

    if (impact === '1' && urgency === '1' && !current.getValue('assignment_group')) {
        gs.addErrorMessage('P1 incidents require an assignment group.');
        current.setAbortAction(true);
    }
})(current, previous);
```

### Pattern 3: Queue an event instead of sending directly

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.priority.changesTo('1')) {
        gs.eventQueue(
            'incident.p1.created',
            current,
            current.getValue('assignment_group'),
            gs.getUserName()
        );
    }
})(current, previous);
```

The event manager decides what happens next; the user's save is not blocked by notification processing.

### Pattern 4: Guard a related update

```javascript
(function executeRule(current, previous /* null when async */) {
    var child = new GlideRecord('incident_task');
    child.addQuery('parent', current.getUniqueValue());
    child.addQuery('state', '!=', '4');
    child.query();

    while (child.next()) {
        child.setValue('assignment_group', current.getValue('assignment_group'));
        child.setWorkflow(false); // Prevent cascading rules on the child.
        child.update();
    }
})(current, previous);
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Stack overflow or transaction abort | `current.update()` in a Before rule | Remove the update; modify `current` and let the save proceed |
| Rule runs on every update | Filter conditions are empty | Add a precise condition |
| `previous` is null | Used in a Before or Async rule | Move to After, or use `changesTo()` in Before |
| Related update triggers the same rule | After rule updates its own table | Guard with a field check, `setWorkflow(false)`, or Async |
| User waits too long | Slow call in a Before/After rule | Move to Async |
| Validation can be bypassed | Only a Client Script checks it | Add a Before Business Rule or Data Policy |
| Rule runs for imports unexpectedly | Business Rules run for all write paths | Add a source/condition check or use import-specific logic |
| Order-dependent failures | Rules assume another rule ran first | Combine logic or set explicit Order values and test |
| Error message not visible | Added in an Async rule | Async has no user session; use notifications or logs |

---

## CAD Exam Essentials

1. Business Rules run **server-side** for insert, update, delete, and query.
2. **Before** rules run before the database write and can modify `current`; changes save automatically.
3. **After** rules run after the write and are for related records and side effects.
4. **Async** rules run in the background and do not block the user.
5. **Display** rules run when a form loads and populate `g_scratchpad`.
6. Never call `current.update()` in a **Before** rule; it causes recursion.
7. `previous` is available in After rules only; it is null in Before and Async rules.
8. `current.setAbortAction(true)` cancels the operation.
9. **Order** controls the sequence of matching rules, lowest first.
10. **Filter Conditions** are evaluated before the script and should be as specific as possible.
11. Business Rules apply to forms, APIs, imports, and scripts, unlike Client Scripts.
12. `setWorkflow(false)` suppresses business rules/workflows for a specific write.

---

## Practice

1. Write a Before Insert rule that defaults Assignment group from Category.
2. Write a Before Update rule that blocks closing an incident without Close notes.
3. Write an After Insert rule that creates a follow-up task for P1 incidents.
4. Write an Async rule that logs a message without blocking the save.
5. Write a Display rule that passes a caller's VIP flag to `g_scratchpad`.
6. Explain why an After rule that updates its own record can recurse, and list two fixes.
7. Compare a Business Rule and a Client Script for enforcing a mandatory field.

---

## Recap

Business Rules are the backbone of server-side record logic. Choose the type by **when the work must happen**, the filter by **which records matter**, and the order by **what depends on what**. Keep Before rules fast and local, move side effects to After, move slow work to Async, and never update `current` inside a Before rule. When a rule must survive every write path, the server is the right place.
