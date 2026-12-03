---
title: "After Business Rules: Side Effects and Related Records"
description: "Use After Business Rules safely: previous vs current, related record updates, event queueing, recursion guards, transaction failure, and when to switch to Async."
difficulty: "Intermediate"
order: 14
tags: ["ServiceNow Development", "Business Rules", "After", "Related Records", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# After Business Rules: Side Effects and Related Records

An **After Business Rule** runs **after the record has been written to the database**. The save has already happened, so the rule is for side effects: creating related records, updating other tables, queueing events, and starting integrations.

The distinction from a Before rule is not cosmetic. By the time an After rule runs:

- The record has a committed `sys_id` and audit values.
- `previous` is available, so you can compare old and new values.
- Changes to `current` require a second `update()`.
- An unhandled error can jeopardize the transaction, so non-critical work should be guarded.

---

## Lifecycle Position

```text
Before Business Rules
        ↓
Database write (record is saved)
        ↓
After Business Rules (synchronous, current transaction)
        ↓
Transaction commits
        ↓
Async Business Rules (background, separate transaction)
```

After rules are still **synchronous**: the user's request waits for them. "After" means after the write, not after the user gets control back.

---

## `current` and `previous`

| Object | Meaning in an After rule |
|---|---|
| `current` | The record as saved |
| `previous` | The record's values before this update |

```javascript
(function executeRule(current, previous /* null when async */) {
    if (!previous) {
        return; // Insert: there is no previous state.
    }

    var oldState = previous.getValue('state');
    var newState = current.getValue('state');

    if (oldState !== newState) {
        gs.info('Incident {0} moved from {1} to {2}',
            current.getValue('number'), oldState, newState);
    }
})(current, previous);
```

### Common comparisons

```javascript
// Did the assignment group change?
if (current.assignment_group.changes()) {
    // ...
}

// Did priority become 1?
if (current.priority.changesTo('1')) {
    // ...
}

// Was this an insert?
if (!previous) {
    // ...
}
```

`previous` is null on insert, so always guard before calling `previous.getValue()`.

---

## Pattern 1: Create a related record

```javascript
(function executeRule(current, previous /* null when async */) {
    // On insert of a P1 incident, create a follow-up task.
    if (previous || current.getValue('priority') !== '1') {
        return;
    }

    var task = new GlideRecord('incident_task');
    task.initialize();
    task.setValue('parent', current.getUniqueValue());
    task.setValue('short_description', 'P1 follow-up for ' + current.getValue('number'));
    task.setValue('assignment_group', current.getValue('assignment_group'));
    task.setValue('assigned_to', current.getValue('assigned_to'));
    task.insert();
})(current, previous);
```

This is the canonical After rule: the parent exists, so the child can reference it by `sys_id`.

---

## Pattern 2: Synchronize a related record

```javascript
(function executeRule(current, previous /* null when async */) {
    // When an incident's assignment group changes, update its open tasks.
    if (!current.assignment_group.changes()) {
        return;
    }

    var task = new GlideRecord('incident_task');
    task.addQuery('parent', current.getUniqueValue());
    task.addQuery('active', true);
    task.query();

    while (task.next()) {
        task.setValue('assignment_group', current.getValue('assignment_group'));
        task.setWorkflow(false); // Do not re-run task business rules.
        task.update();
    }
})(current, previous);
```

### Why `setWorkflow(false)`?

Without it, each task update can trigger its own Business Rules, notifications, and workflows. That may be desirable, or it may create a cascade you did not intend. Decide deliberately and document the choice.

---

## Pattern 3: Queue an event instead of sending directly

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.priority.changesTo('1') && previous) {
        gs.eventQueue(
            'incident.p1.escalated',
            current,
            current.getValue('assignment_group'),
            gs.getUserName()
        );
    }
})(current, previous);
```

`eventQueue()` records the event and returns quickly. The event manager processes it and can trigger notifications, script actions, or flows. This decouples the user's save from notification latency.

---

## Pattern 4: Write an audit trail

```javascript
(function executeRule(current, previous /* null when async */) {
    if (!previous || !current.state.changes()) {
        return;
    }

    var audit = new GlideRecord('u_incident_state_audit');
    audit.initialize();
    audit.setValue('u_incident', current.getUniqueValue());
    audit.setValue('u_old_state', previous.getValue('state'));
    audit.setValue('u_new_state', current.getValue('state'));
    audit.setValue('u_changed_by', gs.getUserID());
    audit.setValue('u_changed_on', gs.nowDateTime());
    audit.insert();
})(current, previous);
```

The platform's audit history already records field changes. Build a custom audit table only when you need a business-specific view or retention policy.

---

## Pattern 5: Call a Script Include

```javascript
(function executeRule(current, previous /* null when async */) {
    if (previous) {
        return;
    }

    var provisioning = new ProvisioningService();
    provisioning.requestForIncident(current);
})(current, previous);
```

Move complex logic into a Script Include so it can be tested, reused, and called from other entry points. The Business Rule stays a thin trigger.

---

## Updating `current` in an After Rule

You can change `current` after the write, but you must call `update()`:

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.getValue('u_scored') === 'true') {
        return;
    }

    current.setValue('u_scored', 'true');
    current.setValue('u_score', calculateScore(current));
    current.update();
})(current, previous);
```

This starts a **second update transaction**. It will run Business Rules again, including this one. Guard with a flag (as above) or move the work to a Before rule if it can be calculated before the save.

### Recursion guard table

| Guard | How it works | Caveat |
|---|---|---|
| Check a flag field | Return if already processed | Must set and persist the flag |
| Check `changes()` | Only run when the target field changed | The flag update itself may trigger other rules |
| `setWorkflow(false)` | Suppresses rules for the second write | Suppresses all rules, not just this one |
| Move to Async | Breaks the synchronous chain | Adds delay |
| Update a different record | Avoids re-entering the same rule | Still may trigger rules on the other table |

---

## After vs. Async

| Requirement | After | Async |
|---|---|---|
| Related record must exist immediately after save | Yes | No |
| User must see the result before continuing | Yes | No |
| Slow external API | No | Yes |
| Work must not roll back the user's save | No | Yes |
| Access to `previous` and `changes*()` | Yes | No |
| Notification/event queueing | Yes | Yes |
| Heavy recalculation | No | Yes |

Async queues only the saved record. If the background work needs old values, persist them in an After rule or pass them as event parameters.

```javascript
// Async version of a slow integration.
(function executeRule(current, previous /* null when async */) {
    try {
        var result = externalService.sync(current);
        gs.info('[Async] Sync result: {0}', result);
    } catch (ex) {
        gs.error('[Async] Sync failed: {0}', ex.getMessage());
    }
})(current, previous);
```

Set **When: async** on the Business Rule. The platform queues a `sys_trigger` job, returns control to the user, and runs the script in the background.

---

## Transaction Failure and Error Handling

After rules run inside the transaction. An unhandled exception can cause the transaction to fail, even though the record was already written. Consequences include:

- The user sees an error.
- The save may be rolled back.
- Related work in the same transaction may be lost.

Guard non-critical side effects:

```javascript
(function executeRule(current, previous /* null when async */) {
    try {
        notifyDownstream(current);
    } catch (ex) {
        // Do not fail the user's save because a downstream call failed.
        gs.error('[After] Downstream notification failed for {0}: {1}',
            current.getValue('number'), ex.getMessage());
    }
})(current, previous);
```

If the work absolutely must not affect the save, move it to Async.

---

## Performance Guidelines

1. **Keep After rules short.** The user waits for them.
2. **Query narrowly.** Filter related records instead of loading an entire table.
3. **Avoid N+1 patterns.** Query once, then loop.
4. **Do not dot-walk repeatedly** in a loop; fetch the values once.
5. **Move integrations to Async.** Network calls are unpredictable.
6. **Bound loops.** A related-record update over thousands of rows belongs in a scheduled job.
7. **Log a stable prefix** so failures are easy to find.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `previous` is null | The rule fired on insert | Guard with `if (!previous) return;` |
| Infinite recursion | After rule updates its own record | Use a flag, filter, or Async |
| Related records update twice | Rule fires on insert and update | Restrict operation checkboxes |
| User waits too long | Slow API or large loop in After | Move to Async or a scheduled job |
| Save fails after the record was written | Unhandled error in the After rule | Wrap non-critical work in try/catch |
| Notification sent twice | Event queued on every update | Filter on `changesTo()` and guard `previous` |
| Related updates trigger unwanted rules | Business rules run on the child table | `setWorkflow(false)` when appropriate |
| Changes to `current` disappear | Set fields without calling `update()` | Call `update()` or move to Before |

---

## CAD Exam Essentials

1. After rules run **after** the database write, but still synchronously.
2. `previous` is available in After rules and is null on insert.
3. Changes to `current` require a second `update()`.
4. After rules are used for related records, events, notifications, and integrations.
5. Calling `update()` on `current` re-runs Business Rules and can recurse.
6. `setWorkflow(false)` suppresses business rules/workflows on a related update.
7. `gs.eventQueue()` queues work for the event manager; it does not send directly.
8. Heavy or failure-tolerant work belongs in an **Async** rule.
9. After rules participate in the transaction; unhandled errors can affect the save.
10. Filter on `changesTo()` and check `previous` to avoid duplicate side effects.
11. After rules should be short because the user waits for them.
12. A Script Include is the right home for complex reusable After-rule logic.

---

## Practice

1. Write an After Insert rule that creates a follow-up `incident_task` for P1 incidents.
2. Write an After Update rule that logs the old and new assignment group.
3. Write an After rule that queues an event when Priority changes to 1.
4. Add a recursion guard to an After rule that updates its own record.
5. Convert a slow integration from After to Async and explain the user-experience difference.
6. Explain why an unhandled error in an After rule can affect a save that already happened.

---

## Recap

After Business Rules are the side-effect layer. They run once the record is safely written, can compare `current` and `previous`, and are ideal for related-record work and event queueing. Keep them fast, guard recursion, and move unpredictable or heavy work to Async. The user's save should not depend on a downstream system being available.
