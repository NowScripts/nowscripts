---
title: "Async Business Rules: Background Processing Without Blocking Users"
description: "Run Business Rule logic asynchronously: how the queue works, when to use Async vs. After, error handling, session limits, and safe integration patterns."
difficulty: "Intermediate"
order: 15
tags: ["ServiceNow Development", "Business Rules", "Async", "Integrations", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Async Business Rules: Background Processing Without Blocking Users

An **Async Business Rule** runs in a background worker **after the user's transaction has completed**. The record is already saved, the user has moved on, and the rule executes in its own transaction.

Async is the answer to a specific problem: the business needs server-side work, but the user should not wait for it, and a failure should not undo the save.

---

## How Async Execution Works

```text
User clicks Save
        ↓
Before rules → database write → After rules
        ↓
Transaction commits; user gets control back
        ↓
Platform inserts a job into the event/trigger queue
        ↓
A background worker runs the Async Business Rule later
```

When an Async rule is queued, ServiceNow creates a `sys_trigger` record. The scheduler picks it up and runs the script as the **system user**. The delay is usually short, but it is not instantaneous.

> **Do not assume immediate execution.** An Async rule may run seconds later or be delayed under load. Never design a user-facing flow that requires the async result to be present on the next page load without a status check.

---

## When to Use Async

| Scenario | Why Async fits |
|---|---|
| Call an external REST/SOAP API | Network latency and failures should not block the save |
| Recalculate a large set of records | The user should not wait for a batch |
| Send a notification through an external provider | Delivery is not part of the database transaction |
| Write to an audit/log system | Failure should not roll back the business record |
| Perform a non-critical cleanup | Best-effort work belongs off the critical path |
| Integrate with a system that may be down | Retry logic can run independently |

### When not to use Async

- The user must see the result before continuing.
- The work must be atomic with the save (use Before).
- The side effect must happen immediately for data integrity (use After).
- You need `gs.addErrorMessage()` to appear on the form. Async has no user session.

---

## Async vs. After vs. Before

| Property | Before | After | Async |
|---|---|---|---|
| Runs before write | Yes | No | No |
| Runs in user transaction | Yes | Yes | No |
| User waits | Yes | Yes | No |
| `previous` available | No | Yes | **No** |
| `changes()` / `changesTo()` work | Yes | Yes | **No** |
| Can abort the save | Yes | No (write already happened) | No |
| Can show a form message | Yes | Yes | No |
| Failure affects the save | Yes | Can | No |
| Best for | Validation, defaults | Related records, events | Integrations, heavy work |

---

## The Async Rule Form

1. Create a Business Rule with **When: async**.
2. Select the operations (Insert, Update, Delete).
3. Add a filter so the rule only queues when needed.
4. Write the script using `current`. In an Async rule, `previous` is always null.

```javascript
(function executeRule(current, previous /* null when async */) {
    // current is the saved record. previous is null in Async rules.
    // This runs in a background worker with no browser session.
    try {
        var payload = {
            number: current.getValue('number'),
            priority: current.getValue('priority'),
            assignmentGroup: current.getDisplayValue('assignment_group')
        };

        var response = externalIncidentApi.createOrUpdate(payload);
        gs.info('[Async][incident-sync] {0} -> {1}',
            current.getValue('number'), response.status);
    } catch (ex) {
        gs.error('[Async][incident-sync] Failed for {0}: {1}',
            current.getValue('number'), ex.getMessage());
    }
})(current, previous);
```

### What is available

| Object | Available? | Notes |
|---|---|---|
| `current` | Yes | The record snapshot |
| `previous` | **No** | Always null in Async; capture old values in an After rule if needed |
| `gs` | Yes | Logging, properties, events |
| `GlideRecord` | Yes | Full server-side data access |
| `g_form` | No | No browser |
| `g_user` | No | Server code runs as the system user; capture the triggering user before queueing |
| `g_scratchpad` | No | Form-only |
| `action` | No | UI Action-only |

### No `previous` in Async

This is the most commonly missed Async limitation:

```javascript
(function executeRule(current, previous /* always null when async */) {
    // WRONG: previous is null in Async.
    if (previous && current.state.changes()) {
        gs.info('State changed');
    }
})(current, previous);
```

The queued job carries the saved record, not the transaction's old-value buffer. `changes()`, `changesTo()`, and `changesFrom()` therefore cannot detect what changed.

If you need the old value in background work, capture it before queueing:

```javascript
// After rule (previous is available): persist the transition.
(function executeRule(current, previous /* null when async */) {
    if (previous && current.state.changesTo('6')) {
        var audit = new GlideRecord('u_state_transition');
        audit.initialize();
        audit.setValue('u_record', current.getUniqueValue());
        audit.setValue('u_old_state', previous.getValue('state'));
        audit.setValue('u_new_state', current.getValue('state'));
        audit.insert();
    }
})(current, previous);
```

The Async rule can then read the audit record, or you can pass the old value through an event parameter. Do not design Async logic around `previous`.

---

## Pattern 1: External API call with logging

```javascript
(function executeRule(current, previous /* null when async */) {
    var LOG = '[Async][vendor-sync]';
    var started = new GlideDateTime();

    try {
        var result = vendorApi.updateContract({
            contractNumber: current.getValue('number'),
            endDate: current.getValue('ends'),
            status: current.getValue('state')
        });

        gs.info('{0} {1} synced in {2}ms', LOG, current.getValue('number'),
            new GlideDateTime().getNumericValue() - started.getNumericValue());
    } catch (ex) {
        gs.error('{0} {1} failed: {2}', LOG, current.getValue('number'), ex.getMessage());

        // Record the failure so support can retry it.
        current.setValue('u_sync_status', 'failed');
        current.setValue('u_sync_error', ex.getMessage().substring(0, 1000));
        current.update();
    }
})(current, previous);
```

> **Careful:** calling `current.update()` inside an Async rule starts another transaction and can re-queue the same Async rule. Guard with a status field or update a separate log record instead.

### Better failure handling: log to a queue table

```javascript
function recordFailure(record, message) {
    var failure = new GlideRecord('u_integration_failure');
    failure.initialize();
    failure.setValue('u_source_table', record.getTableName());
    failure.setValue('u_source_id', record.getUniqueValue());
    failure.setValue('u_message', message.substring(0, 4000));
    failure.setValue('u_status', 'pending_retry');
    failure.insert();
}
```

This keeps the original record untouched and gives operations a retry queue.

---

## Pattern 2: Fan-out to related records

```javascript
(function executeRule(current, previous /* null when async */) {
    // After a problem is closed, close its open tasks in the background.
    if (current.getValue('state') !== '4') {
        return;
    }

    var tasks = new GlideRecord('problem_task');
    tasks.addQuery('problem', current.getUniqueValue());
    tasks.addQuery('active', true);
    tasks.query();

    while (tasks.next()) {
        tasks.setValue('state', '4');
        tasks.setWorkflow(false);
        tasks.update();
    }

    gs.info('[Async] Closed open tasks for problem {0}', current.getValue('number'));
})(current, previous);
```

Fan-out work is a good Async candidate when the user does not need the related records updated immediately.

---

## Pattern 3: Retry with backoff

```javascript
(function executeRule(current, previous /* null when async */) {
    var attempts = parseInt(current.getValue('u_sync_attempts'), 10) || 0;

    if (attempts >= 3) {
        gs.warn('[Async] Giving up after {0} attempts for {1}',
            attempts, current.getValue('number'));
        return;
    }

    try {
        externalService.push(current);
        current.setValue('u_sync_status', 'synced');
    } catch (ex) {
        current.setValue('u_sync_status', 'retry');
        current.setValue('u_sync_attempts', attempts + 1);
        gs.error('[Async] Attempt {0} failed: {1}', attempts + 1, ex.getMessage());
    }

    // A state change here re-triggers the rule; bound it with the attempt count.
    current.update();
})(current, previous);
```

Retries need a maximum, a delay strategy, and a visible failure state. Otherwise a broken integration retries forever.

---

## Session and Context

Async rules do not have a browser session:

```javascript
// Always false (or unreliable) in Async.
if (gs.isInteractive()) {
    gs.addInfoMessage('This message has no user to see it.');
}
```

Use the record, email, notifications, or a dashboard to communicate outcomes. Do not call `addInfoMessage()` and expect a user to see it.

### Run-as user

Async rules have no **Run as** field. The scheduler executes the queued job as the **system user**, so `gs.getUserID()` returns the system user, not the person who saved the record.

```javascript
// In Async, this is the system user, not the triggering user.
var runAsUser = gs.getUserID();
gs.info('Async job running as {0}', runAsUser);
```

When the background work needs to know who made the change, capture that identity before queueing. Set it on the record, add it to an event parameter, or write it to an audit row from an After rule. Do not rely on the session user in Async.

---

## Monitoring Async Rules

| What to inspect | Where |
|---|---|
| Queued jobs | `sys_trigger` records for the rule |
| Execution history | **System Logs > Scheduled Jobs > Scheduled Job History** (for related jobs) |
| Script logs | **Application Logs**, filtered by your prefix |
| Failures | Search `syslog` for `[Async]` and `error` |
| Queue backlog | Check `sys_trigger` volume and age |

```javascript
// A useful completion log line.
gs.info('[Async][contract-sync] complete: record={0}, elapsed={1}ms',
    current.getValue('number'), elapsedMs);
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| User sees no message | Async has no session | Use email, notification, or a record field |
| Rule runs twice | `current.update()` re-queues it | Guard with a status/attempt field |
| Record changes are lost | Assumed `current` updates automatically | Call `update()` or update a related record |
| Async never seems to run | Queue is backed up or rule is inactive | Check `sys_trigger` and the rule's active flag |
| Rule sees more data than expected | Async runs as the system user, bypassing session ACL scoping | Add explicit domain and record filters; never rely on the user's ACLs to scope background work |
| Duplicate external updates | No idempotency key | Use the record `sys_id` or an external ID |
| Retry loop | Count not incremented or bounded | Add a maximum attempt count |
| Slow queue under load | Too many Async rules firing on every update | Filter aggressively; batch where possible |

---

## CAD Exam Essentials

1. Async rules run **after** the transaction, in the background.
2. The work is queued in `sys_trigger`; execution is not immediate.
3. Async rules do not block the user and their failure does not roll back the save.
4. `current` is available, but `previous` is null; `changes()`, `changesTo()`, and `changesFrom()` do not work in Async.
5. Async is best for external integrations, heavy work, and non-critical side effects.
6. Do not rely on `gs.addInfoMessage()` in Async; there is no user session.
7. `current.update()` inside Async can re-queue the rule; guard with a flag.
8. Use explicit try/catch and a retry limit for integrations.
9. Async runs as the system user; capture the triggering user before queueing and filter data explicitly.
10. Async is not a substitute for data integrity that must be atomic with the save.

---

## Practice

1. Write an Async rule that logs an incident's number and priority after insert.
2. Add a try/catch that records failures in a custom integration log table.
3. Explain why an Async rule cannot show a form error message.
4. Build a bounded retry pattern with an attempt-count field.
5. Compare After and Async for sending an email notification.
6. Inspect `sys_trigger` after triggering an Async rule and identify its queue record.

---

## Recap

Async Business Rules move work off the user's critical path. They are ideal for integrations and heavy side effects, but they are not immediate and they have no browser session. Design them to be idempotent, bounded, logged, and safe to retry. When the user must see the result or the write must be atomic, stay with Before or After.
