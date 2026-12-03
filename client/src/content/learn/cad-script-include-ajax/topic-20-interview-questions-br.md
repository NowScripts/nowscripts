---
title: "Business Rules Interview Questions: 20 Answers That Show Depth"
description: "Prepare for CAD and developer interviews with clear answers on Before, After, Async, and Display rules, recursion, abort behavior, execution order, and debugging."
difficulty: "Intermediate"
order: 20
tags: ["ServiceNow Development", "Business Rules", "Interview Questions", "CAD Exam", "Career"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Business Rules Interview Questions: 20 Answers That Show Depth

Business Rules are a favorite interview topic because they reveal whether a developer understands the record lifecycle. Anyone can memorize "Before runs before the save." Strong candidates can explain **why** a rule belongs in one phase, what happens when it fails, and how to keep it from firing twice.

This lesson gives 20 questions with model answers, code where it helps, and a note on what the interviewer is listening for.

---

## Quick Reference

| Question | Short answer |
|---|---|
| Before vs. After | Before changes the same write; After handles side effects |
| Async vs. After | Async runs in the background; After runs synchronously |
| Display | Form load only; fills `g_scratchpad` |
| `previous` | Available in After only; null in Before and Async |
| Abort | `current.setAbortAction(true)` |
| Recursion | Never `current.update()` in Before; guard After updates |
| Order | Ascending Order field; keep rules independent |
| Debug | Filter conditions, logs, `gs.info`, transaction logs |

---

## Q1. What are the four Business Rule types, and when do you use each?

**Answer:**

| Type | Runs | Use it for |
|---|---|---|
| **Before** | Before the database write | Defaults, calculations, validation, aborting |
| **After** | After the write, synchronously | Related records, events, notifications, integrations |
| **Async** | In the background, after the transaction | Slow integrations, heavy work, non-blocking side effects |
| **Display** | When a form loads | Populating `g_scratchpad` for Client Scripts |

The choice is driven by **when the work must happen** and **whether the user must wait**.

**What the interviewer listens for:** You connect the type to a concrete use case, not just the definition.

---

## Q2. Why should you never call `current.update()` in a Before Business Rule?

**Answer:** A Before rule is already running inside the update transaction. Calling `current.update()` starts a second update on the same record, which re-enters the same Before rule, which calls `update()` again. The result is recursion, duplicate writes, and eventually a stack or transaction failure.

The correct approach is to change `current` and let the original save persist it:

```javascript
// Correct: no update() in a Before rule.
current.setValue('state', '7');
current.setValue('close_notes', 'Closed by policy.');
```

**What the interviewer listens for:** You understand that the write is already in progress, not just that `update()` is "bad."

---

## Q3. When is `previous` available, and why is it null in Before and Async rules?

**Answer:** `previous` contains the record's values before the current update. It is available in **After** rules because the write has happened and the platform still holds the prior state in the same transaction. It is **null in Before** rules because the write has not happened yet. It is also **null in Async** rules: the transaction has ended, the in-memory previous record is gone, and the queued job only carries `current`. For the same reason, `changes()`, `changesTo()`, and `changesFrom()` do not work in Async rules.

In a Before rule, use `changes()` or `changesTo()`:

```javascript
if (current.state.changesTo('6')) {
    // State is being changed to Resolved.
}
```

If you need a full old/new comparison, use an After rule or query the stored record.

**What the interviewer listens for:** You know the workaround (`changesTo`) rather than claiming `previous` is always available.

---

## Q4. What is the difference between `current.setAbortAction(true)` and `return false`?

**Answer:**

- `current.setAbortAction(true)` cancels the database operation. Use it in Before Business Rules.
- `return false` ends the current function. In a Client Script `onSubmit`, it blocks the form submission. In a Business Rule, it does **not** reliably cancel the write.

```javascript
// Correct Business Rule abort.
if (!current.getValue('close_notes')) {
    gs.addErrorMessage('Close notes are required.');
    current.setAbortAction(true);
}
```

**What the interviewer listens for:** You do not mix client-side and server-side abort semantics.

---

## Q5. How do you prevent infinite recursion in Business Rules?

**Answer:** The most common cause is an After rule that updates its own record. Defenses:

1. **Do not update `current` in After.** Update a related record or queue an event instead.
2. **Guard with a flag** that the rule checks before running.
3. **Filter on a specific change** so the rule only fires when the target field changes.
4. **Use `setWorkflow(false)`** on related updates when cascading logic is not wanted.
5. **Move the work to Async** to break the synchronous chain.

```javascript
if (current.getValue('u_processed') === 'true') {
    return;
}
current.setValue('u_processed', 'true');
current.update();
```

**What the interviewer listens for:** You name the root cause (updating the same record) before listing defenses.

---

## Q6. How do filter conditions differ from checks inside the script?

**Answer:** Filter conditions are evaluated by the database **before** the script runs. They are faster, easier to read, and prevent unnecessary script execution. Script checks are for runtime values that the filter cannot express, such as the current user's roles, a related record's state, or complex logic.

```text
Filter: [State] [changes to] [Resolved]
Script: if (!gs.hasRole('incident_manager')) { ... }
```

Put as much as possible in the filter. A rule that runs on every update and immediately returns is still consuming a rule execution.

**What the interviewer listens for:** Performance awareness and a preference for declarative conditions.

---

## Q7. How does the Order field work?

**Answer:** When multiple Business Rules match, they run in ascending **Order** (lowest number first). Order applies within the same type and operation. Use gaps such as 10, 20, 30 so you can insert a rule later without renumbering.

Order is a coordination mechanism, not a substitute for good design. If two rules must run in a precise sequence, consider combining them into one rule or moving the shared logic into a Script Include.

**What the interviewer listens for:** You know order is ascending and that order-dependent rules are fragile.

---

## Q8. Business Rule vs. Client Script vs. UI Policy: how do you choose?

**Answer:**

| Requirement | Best tool |
|---|---|
| Enforce a rule for UI, API, and imports | **Business Rule** / Data Policy |
| Simple mandatory/read-only/visible behavior | **UI Policy** |
| Cross-field validation with a custom message | **Client Script** (`onSubmit`) plus a server check |
| React to a field change in the browser | **Client Script** (`onChange`) |
| Slow external integration | **Async Business Rule** or Flow |
| Recurring batch work | **Scheduled Job** |

Client Scripts improve the experience but are bypassable. Business Rules enforce the rule on the server. UI Policies are the fastest way to express simple form behavior.

**What the interviewer listens for:** You separate UX from enforcement.

---

## Q9. How do you debug a Business Rule that is not firing?

**Answer:** Check in this order:

1. **Active** — is the rule enabled?
2. **Table** — is it the correct table, including inheritance?
3. **When** — Before/After/Async/Display?
4. **Operations** — Insert, Update, Delete, Query selected correctly?
5. **Filter conditions** — do they match the record?
6. **Order** — is another rule aborting or changing the data first?
7. **Run-as/ACLs** — does the user have access?
8. **Logs** — add `gs.info()` with a stable prefix and check Application Logs.
9. **Transaction** — check for errors or rollbacks in the transaction log.

**What the interviewer listens for:** A systematic checklist rather than "I add a log line."

---

## Q10. How do you call a Script Include from a Business Rule?

**Answer:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var service = new IncidentService();
    service.applyPriority(current);
})(current, previous);
```

The Script Include must be in an accessible scope. Keep the Business Rule thin: it should trigger the service, not contain the whole implementation. That makes the logic testable and reusable.

**What the interviewer listens for:** Separation of concerns and reuse.

---

## Q11. Why should Business Rules be short?

**Answer:** Before and After rules run **synchronously** in the user's transaction. The user waits for them. A slow query, a loop over thousands of records, or an external API call makes the form feel broken and can hit transaction timeouts.

Guidelines:

- Filter narrowly.
- Avoid N+1 queries.
- Move external calls to Async.
- Move bulk work to a Scheduled Job.
- Log duration if the rule does meaningful work.

**What the interviewer listens for:** Awareness of the user's latency budget and transaction limits.

---

## Q12. How do you update related records from a Business Rule?

**Answer:** Use an **After** rule, because the parent record already exists and has a `sys_id`.

```javascript
(function executeRule(current, previous /* null when async */) {
    var task = new GlideRecord('incident_task');
    task.addQuery('parent', current.getUniqueValue());
    task.addQuery('active', true);
    task.query();

    while (task.next()) {
        task.setValue('assignment_group', current.getValue('assignment_group'));
        task.setWorkflow(false);
        task.update();
    }
})(current, previous);
```

Decide deliberately whether the child updates should trigger their own rules. `setWorkflow(false)` suppresses them; leaving it on may be correct if the child needs its own automation.

**What the interviewer listens for:** After vs. Before reasoning and cascade awareness.

---

## Q13. What is a Display Business Rule, and what is `g_scratchpad`?

**Answer:** A Display rule runs on the server when a form loads. It cannot write to the database. It fills `g_scratchpad`, which is serialized into the form response and read by Client Scripts.

```javascript
// Display rule
g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
```

```javascript
// onLoad
if (g_scratchpad.caller_is_vip === 'true') {
    g_form.addInfoMessage('VIP caller.');
}
```

It avoids a `GlideAjax` round trip for data needed immediately on load.

**What the interviewer listens for:** You know it is form-only, read-only, and request-scoped.

---

## Q14. How do you run a Business Rule only on insert?

**Answer:** Select **Insert** and clear **Update** in the When to run section. In the script, you can also guard with `previous`:

```javascript
if (previous) {
    return; // Not an insert.
}
```

Use the checkbox as the primary control and the guard as a defensive measure. Do not rely on the script guard alone; the rule still runs unnecessarily.

**What the interviewer listens for:** You use the platform controls, not just JavaScript.

---

## Q15. What happens if a Business Rule throws an error?

**Answer:** The transaction can fail and roll back, and the user sees an error. In a Before rule, the write does not complete. In an After rule, the record may already have been written, but the transaction can still be rolled back depending on the failure.

For non-critical side effects, wrap the work in `try/catch` and log the failure:

```javascript
try {
    notifyDownstream(current);
} catch (ex) {
    gs.error('[After] Notification failed: ' + ex.getMessage());
}
```

If the work must not affect the save at all, move it to Async.

**What the interviewer listens for:** You understand transaction boundaries and failure isolation.

---

## Q16. When would you use a Query Business Rule, and why are they risky?

**Answer:** A Query Business Rule runs when records are queried. It can add conditions to restrict what a user sees, often for row-level security that is hard to express with ACLs.

Risks:

- It runs on **every query** on the table, including lists, reports, and integrations.
- A complex condition can slow down or break unrelated queries.
- It can produce confusing "missing record" behavior.
- It is easy to create recursive or contradictory filters.

Prefer ACLs for security. Use Query rules only when you understand the query impact and have tested broadly.

**What the interviewer listens for:** Caution and an understanding of query-time cost.

---

## Q17. How do you test a Business Rule safely?

**Answer:**

1. Work in a sub-production instance or PDI.
2. Create the rule **inactive**.
3. Use a narrow filter and a test record.
4. Activate, trigger the operation, and inspect the record and logs.
5. Test as a non-admin user.
6. Test insert, update, and delete paths separately.
7. Test the failure path (invalid data, missing reference).
8. Deactivate or remove test-only logging before production.

**What the interviewer listens for:** A repeatable test process, not just "I try it."

---

## Q18. What is the difference between `current` and `previous` in an After Update rule?

**Answer:** `current` is the record as saved, including the new values. `previous` is the record before the update. Compare them to detect changes:

```javascript
if (previous && current.state.changesTo('6')) {
    gs.info('Resolved: ' + current.getValue('number'));
}
```

On insert, `previous` is null. Always guard before reading it.

**What the interviewer listens for:** Correct null handling and change detection.

---

## Q19. How do you avoid duplicate notifications from a Business Rule?

**Answer:**

1. Filter on the exact change: `current.priority.changesTo('1')`.
2. Guard on `previous` to avoid insert/update confusion.
3. Use `gs.eventQueue()` instead of sending directly from the rule.
4. Add a "notified" flag if the event can legitimately fire more than once.
5. Make the notification idempotent where possible.

```javascript
if (previous && current.priority.changesTo('1')) {
    gs.eventQueue('incident.p1', current, current.getValue('assignment_group'));
}
```

**What the interviewer listens for:** Event-driven thinking and idempotency.

---

## Q20. What would you change about a Business Rule that updates 10,000 related records?

**Answer:** Move the bulk work out of the synchronous rule.

- Use an **Async** rule to decouple it from the user's save.
- Or enqueue a **Scheduled Job** that processes a bounded batch.
- Use `GlideAggregate` for counts instead of loading records.
- Process in slices with `setLimit()` and a status marker.
- Log progress and failures.
- Make the job idempotent so a retry does not duplicate work.

A synchronous After rule that loops over 10,000 rows will make the user wait and may hit transaction limits.

**What the interviewer listens for:** Scalability, batching, and operational thinking.

---

## Rapid-Fire Round

| Question | Answer |
|---|---|
| Which rule type can abort a save? | Before |
| Which rule type fills `g_scratchpad`? | Display |
| Which rule type has no user session? | Async |
| Is `previous` available in Before? | No |
| Is `previous` available in Async? | No |
| Does `current.setValue()` save in Before? | Yes, with the same write |
| Does `current.setValue()` save in After? | No, you must call `update()` |
| What does `setWorkflow(false)` do? | Suppresses business rules/workflows for that write |
| What does `gs.eventQueue()` do? | Queues an event for the event manager |
| Where do you see script logs? | Application Logs (`syslog`) |
| What is the recursion trap? | `current.update()` in Before |
| What runs first, Before or After? | Before |
| What is the safest place for an external API call? | Async rule or Flow |

---

## Interview Strategy

1. **Lead with the lifecycle.** Draw the Before → write → After → Async sequence before answering details.
2. **Name the trade-off.** Every choice (Before vs. After, After vs. Async) has a cost; say what it is.
3. **Mention failure behavior.** Interviewers notice candidates who think about rollback, retries, and logging.
4. **Use a real example.** "I moved a 5,000-record sync to Async because users were waiting 40 seconds" is stronger than a definition.
5. **Say what you would not do.** Explaining why not to use a Query rule or a synchronous API call shows judgment.

---

## Practice

1. Answer Q2 and Q5 out loud without notes.
2. Write the code for Q12 from memory.
3. Explain Q15 to a non-developer in three sentences.
4. Take a Business Rule you have written and classify each line as Before, After, or Async work.
5. Build a one-page cheat sheet with the four types, `previous`, abort, and recursion.

---

## Recap

Strong Business Rule answers are about timing, transaction boundaries, and side effects. Know the four types, why Before must not call `update()`, when `previous` exists, how to abort, how to prevent recursion, and how to move heavy work off the user's path. Those six ideas answer most interview questions.
