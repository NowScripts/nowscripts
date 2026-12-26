---
title: "Business Rules: Before, After, Async, and Display"
description: "Write Business Rules that run at the right time, use current and previous correctly, and avoid recursion and async pitfalls."
difficulty: "Intermediate"
order: 1
tags: ["ServiceNow", "JavaScript", "Business Rules", "Server Scripts", "Automation"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Business Rules: Before, After, Async, and Display

A Business Rule is a server-side script that runs when a record is displayed, inserted, updated, or deleted, or when a table is queried. It is one of the oldest and most widely used automation mechanisms on the platform, and it is still everywhere in existing applications.

The platform documentation now recommends Workflow Studio for new process automation, because flows are easier to extend, reuse, understand, and upgrade. That does not make Business Rules irrelevant. You will maintain them, debug them, and sometimes need a small server-side rule that a flow cannot express cleanly. This lesson teaches the execution model so your rules run at the right time and do not surprise the next developer.

## The four timing options

| Timing | When it runs | Best used for |
| --- | --- | --- |
| **Before** | After the user submits, before the database operation | Setting values on the current record, validating input, aborting the save |
| **After** | After the database operation | Updating related records, triggering events, working with `previous` |
| **Async** | After the database operation, in a separate scheduled job | Long-running work, external calls, bulk updates that the user does not need to wait for |
| **Display** | Before the form is presented, after data is read | Populating `g_scratchpad` for client scripts, adjusting values for display only |

The record operation filters — **Insert**, **Update**, **Query**, and **Delete** — decide which operations trigger the rule. A rule with no operation selected will not run for the operation you expect. The **Condition** field further narrows when the rule runs; the documentation recommends always using a condition because it makes the rule easier to control and debug.

## Before rules

A before rule runs synchronously, before the database operation. It is the right place to:

- Set or change fields on `current`.
- Validate data and abort the save.
- Normalize values before they are stored.

```javascript
(function executeRule(current, previous) {
    if (!current.short_description) {
        current.setAbortAction(true);
        gs.addErrorMessage('Short description is required.');
        return;
    }

    current.setValue('short_description', current.getValue('short_description').trim());
})(current, previous);
```

Changes made in a before rule are saved automatically when all before rules complete. You do not need to call `current.update()`. In fact, you should not.

`setAbortAction(true)` prevents the database action, but it does not stop the script or subsequent Business Rules from running. If you need to stop your own logic, use `return` after setting the abort flag.

## After rules

An after rule runs synchronously after the database operation. It is the right place to:

- Update related records.
- Queue events or notifications.
- Compare `current` with `previous`.

```javascript
(function executeRule(current, previous) {
    if (!current.assignment_group.changes()) {
        return;
    }

    var child = new GlideRecord('task');
    child.addQuery('parent', current.getValue('sys_id'));
    child.query();

    while (child.next()) {
        child.setValue('assignment_group', current.getValue('assignment_group'));
        child.update();
    }
})(current, previous);
```

An after rule is still part of the user's transaction. A slow query or a large loop delays the save. If the work can happen later, use an async rule, an event, or a scheduled job.

## Async rules

An async rule runs after the database operation in a separate scheduled job. Use it when the work may take a while and the user does not need the result immediately.

Two documented constraints matter:

1. **Async rules do not have access to `previous`.** The `changes()`, `changesTo()`, and `changesFrom()` GlideElement methods do not work in an async rule script, although the condition builder and advanced condition field can still use them.
2. **Async rule ordering is not guaranteed.** Multiple updates to the same record in quick succession can cause an async rule to execute out of order or incorrectly. If multiple async rules update the same record, one update can overwrite another. Use an after rule or a system event when sequence matters.

```javascript
(function executeRule(current, previous) {
    // previous is not available here
    var gr = new GlideRecord('incident');
    gr.addQuery('parent_incident', current.getValue('sys_id'));
    gr.query();

    while (gr.next()) {
        // long-running work
    }
})(current, previous);
```

The `previous` parameter may still appear in the function signature, but it is not populated for async rules. Do not build logic that depends on it.

## Display rules

A display rule runs before the form is presented, after the record is read from the database. Its primary purpose is to populate `g_scratchpad`, which is sent to the client and read by client scripts.

```javascript
// Display Business Rule
g_scratchpad.hasAttachments = current.hasAttachments();
g_scratchpad.callerManager = current.caller_id.manager.getDisplayValue();
```

```javascript
// Client script
function onLoad() {
    if (g_scratchpad.hasAttachments) {
        g_form.addInfoMessage('This record has attachments.');
    }
}
```

Changes made to `current` in a display rule are temporary. They are not written to the database. The form values appear as if they came from the database, so a display rule can silently change what the user sees. Document that behavior if you use it.

Display rules are more efficient than a GlideAjax call when the data is known at form load. Use them for data that can be determined before the form is rendered, and use GlideAjax for data that must be fetched after a user action.

## current, previous, and scope

`current` is the record being processed. `previous` is the state of the record before the updates in the current execution context. The documentation notes that `previous` is available on update and delete operations only, and is not available on async operations. If multiple updates happen within one execution context, `previous` continues to hold the state before the first update.

```javascript
(function executeRule(current, previous) {
    if (current.state.changes()) {
        gs.info(
            'State changed from ' +
            previous.getValue('state') + ' to ' +
            current.getValue('state')
        );
    }
})(current, previous);
```

`current`, `previous`, and `g_scratchpad` are global across all Business Rules that run for a transaction. User-defined variables are also globally scoped by default. A variable declared in an order 100 rule can be visible to an order 200 rule, which can produce surprising behavior.

The documentation recommends wrapping every Business Rule script in a function to protect variables from collisions:

```javascript
(function executeRule(current, previous) {
    var localValue = current.getValue('priority');
    // ...
})(current, previous);
```

That pattern is used throughout this course for a reason. It keeps the rule's internals out of the shared transaction scope.

## Execution order

Business Rules have an **Order** field. Lower numbers run first. The documented execution order for a database operation is:

1. Before Business Rules with order less than 1000.
2. Before engines, such as approval, assignment, escalation, data policy, and workflow engines.
3. Before Business Rules with order greater than or equal to 1000.
4. The database operation.
5. After Business Rules with order less than 1000.
6. After engines.
7. Email notifications.
8. After Business Rules for active records with order greater than or equal to 1000.

This matters when a rule depends on a value that another engine sets. A before rule with order 100 runs before assignment rules; a before rule with order 1100 runs after them. Choose the order deliberately, and document why.

## Avoid current.update()

The documentation is unusually direct: **do not use `current.update()` in a Business Rule.** It triggers an additional database operation, which can cause duplicate notifications, recursive loops, and performance problems. The platform detects recursive Business Rules and stops them, but the update still causes unnecessary work.

```javascript
// Avoid
current.setValue('priority', 1);
current.update();
```

In a before rule, set the value and let the platform save it. In an after rule, update related records, not the current one.

## Business Rules and ACLs

Business Rules do not automatically honor ACLs. The documentation notes that they run with the permissions of the script context, not the current user's record-level access. If a rule must respect the user's access, use `GlideRecordSecure` or explicit checks, and be clear about which context the rule is meant to run in.

This is also why a Business Rule is a better security boundary than a client script: it runs for imports, APIs, and list edits, not only for form submissions. But it is not automatically a security boundary for the current user's data access.

## A review checklist

Before you save a Business Rule, ask:

- [ ] Is the timing correct: before, after, async, or display?
- [ ] Are the record operations selected correctly?
- [ ] Is there a condition, and does it match the requirement?
- [ ] Does the script need `previous`? If so, is it async? (It should not be.)
- [ ] Is the code wrapped in a function?
- [ ] Is the order deliberate?
- [ ] Does the rule call `current.update()`? (It should not.)
- [ ] Is the query bounded?
- [ ] Is long-running work moved to async or a scheduled job?
- [ ] Has it been tested with an insert, an update, a list edit, and an API call where relevant?

## Key takeaways

- Before rules set values and validate before the database operation.
- After rules work with `previous` and related records after the operation.
- Async rules run later, lack `previous`, and do not guarantee order.
- Display rules populate `g_scratchpad` and make temporary display changes.
- Wrap rule code in a function to avoid global variable collisions.
- Respect the documented execution order, especially around engines.
- Never use `current.update()` in a Business Rule.
- Business Rules do not automatically honor ACLs.
- Prefer Workflow Studio for new automation, but understand Business Rules for existing applications.

## Check your understanding

1. Why can an async Business Rule not use `changes()`?
2. What does `setAbortAction(true)` do, and what does it not do?
3. Why is `current.update()` dangerous in a Business Rule?
4. When would you use a display rule instead of GlideAjax?
5. Why does the order field matter when engines are involved?

## Official documentation

- [Classic Business rules](https://www.servicenow.com/docs/r/australia/api-reference/business-rules-classic/c_BusinessRules.html)
- [Business rules and script includes](https://www.servicenow.com/docs/r/australia/application-development/business-rules-and-script-includes.html)
- [Execution order of scripts and engines](https://www.servicenow.com/docs/r/australia/api-reference/scripts/r_ExecutionOrderScriptsAndEngines.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
