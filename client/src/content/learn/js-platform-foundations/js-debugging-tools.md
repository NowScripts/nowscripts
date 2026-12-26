---
title: "Testing and Debugging Scripts"
description: "Use background scripts, the Script Debugger, logs, and browser tools to find and fix ServiceNow JavaScript problems."
difficulty: "Beginner"
order: 4
tags: ["ServiceNow", "JavaScript", "Debugging", "Script Debugger", "Logging"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Testing and Debugging Scripts

Debugging ServiceNow JavaScript is mostly about narrowing down **where** the script ran and **which context** it ran in. A script that fails in a client script may be perfectly valid on the server. A script that works in a background script may fail in a sandbox. A query that returns records for an administrator may return nothing for a user because of ACLs.

This lesson gives you a repeatable debugging workflow for both sides of the platform.

## Start with the execution context

Before changing code, answer these questions:

| Question | Why it matters |
| --- | --- |
| Is this client-side or server-side code? | Determines which APIs and debugging tools are available |
| Which record or event triggered it? | A Business Rule may not run on the operation you think it does |
| Which application scope is active? | A scoped script may not see another scope's tables or Script Includes |
| Which user is running the script? | ACLs, roles, and display values can change the result |
| Is the script running in a sandbox? | Some methods are blocked even though they work elsewhere |

Most "it does nothing" reports are context problems, not syntax problems. Confirm the trigger before you add a single log statement.

## Run server code with Scripts - Background

Administrators can run arbitrary server-side JavaScript from **System Definition > Scripts - Background**. The module provides a text box, an application scope selector, a **Run script** button, and a **Record for rollback?** check box. The rollback option is selected by default and creates a rollback context for the execution.

A safe debugging session looks like this:

1. Open **System Definition > Scripts - Background**.
2. Select the application scope you want to test.
3. Keep **Record for rollback?** selected while you are experimenting.
4. Run a small script that logs one value.
5. Expand the test only after the small script works.

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.setLimit(3);
gr.query();

gs.info('Query returned: ' + gr.getRowCount());

while (gr.next()) {
    gs.info(gr.getValue('number') + ' | ' + gr.getDisplayValue('priority'));
}
```

If the query returns zero rows, do not immediately change the query. Check whether the table has active records, whether the current user can read them, and whether the application scope can access the table. A scope or ACL problem can look exactly like an empty table.

> [!TIP]
> When you use the rollback option, the platform creates a rollback context and gives you a link to the **Script execution and recovery** area after the run. Use it to inspect what happened, and remove the rollback option only when you intentionally want the changes to persist.

## Use the Script Debugger for server-side flow

The Script Debugger lets users with the `script_debugger` role walk through server-side JavaScript. It is useful when a script runs but takes the wrong branch, or when a value is not what you expected at a specific line.

A practical debugger workflow:

1. Reproduce the problem with a known record and a known user.
2. Set a breakpoint at the start of the script or at the line where you suspect the value changes.
3. Trigger the operation that runs the script.
4. Inspect `current`, `previous`, and local variables at the breakpoint.
5. Step through the branch and compare the actual values with your assumptions.

The debugger is especially useful for Business Rules because you can see `current` and `previous` directly. It is less useful for asynchronous work, where the original transaction has already completed.

## Log with purpose

The `gs` object provides server-side logging methods. `gs.info()` writes an informational message, while `gs.logWarning()` and `gs.logError()` write warnings and errors to the system log. Keep log messages specific enough to identify the record and the branch.

```javascript
function processIncident(gr) {
    if (!gr || !gr.isValidRecord()) {
        gs.logWarning('processIncident called without a valid record');
        return;
    }

    gs.info('Processing ' + gr.getValue('number') + ' in state ' + gr.getValue('state'));

    if (gr.getValue('assignment_group') === '') {
        gs.logWarning('Incident ' + gr.getValue('number') + ' has no assignment group');
    }
}
```

Good log messages include:

- The record identifier, such as `number` or `sys_id`.
- The branch or method being executed.
- The unexpected value, not just "error."
- A correlation ID when the script processes a batch.

Do not log secrets, passwords, tokens, or full payloads containing personal data. Logs are readable by administrators and may be exported.

## Debug client scripts

Client-side debugging uses the browser's developer tools and the platform's session debugging features.

1. Open the form in the target UI.
2. Open the browser developer tools and switch to the Console.
3. Use `console.log()` to inspect values at each branch.
4. Use the Sources/Debugger panel to set a breakpoint in the client script if the browser exposes it.
5. Reproduce the event: load the form, change the field, or submit.
6. Check the Network panel when a GlideAjax call is involved.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    console.log('onChange fired', {
        field: control.name,
        oldValue: oldValue,
        newValue: newValue,
        isLoading: isLoading
    });

    if (isLoading || !newValue) {
        return;
    }

    g_form.addInfoMessage('New value: ' + newValue);
}
```

If the client script does not run at all, check the **Type**, **Table**, **UI Type**, and **Active** fields. A script configured for the wrong table or UI type will not fire, no matter how correct the JavaScript is.

## Debug GlideAjax calls

A GlideAjax failure usually falls into one of four categories:

| Symptom | Likely cause | What to check |
| --- | --- | --- |
| Callback never runs | Server error or blocked request | Browser Network panel, server log, Script Include active flag |
| `answer` is empty | Method returned nothing or an empty string | The return value of the Script Include method |
| `answer` is `null` | Method returned `null` or threw before returning | Script Include logs and debugger |
| Access denied | Script Include ACL or client-callable setting | The Script Include's ACL and **Client callable** flag |

Log the server-side method entry and exit, and log the client-side response before parsing it.

```javascript
function getSupportGroup(response) {
    console.log('GlideAjax response', response);

    var answer = response.responseXML.documentElement.getAttribute('answer');
    console.log('answer', answer);
}
```

## Debug scope problems

Application scope problems often surface as missing tables, undefined Script Includes, or "not allowed" errors. The platform documentation recommends the application debugging options when a script's scope may be affecting the result.

Check the following:

- Is the script running in the scope you expect?
- Does the Script Include allow access from the calling scope?
- Does the table allow access from the calling scope?
- Is the script using a scoped API where a global API is required, or the reverse?

In a scoped application, `new GlideQuery(...)` must be written as `new global.GlideQuery(...)`. A missing `global.` prefix is a scope error, not a query error.

## A repeatable debugging checklist

When a script fails, work through this list in order:

1. **Confirm the trigger.** Did the event actually fire?
2. **Confirm the context.** Client or server? Which scope? Which user?
3. **Confirm the data.** Does the record exist, and does the field contain the value you expect?
4. **Reduce the script.** Comment out everything except one log line or one query.
5. **Check the log or console.** Read the actual error message and stack trace.
6. **Test the smallest fix.** Change one thing at a time.
7. **Test as the target user.** Administrator results can hide ACL problems.
8. **Remove debug code.** Do not leave verbose logging or test records in production.

## Key takeaways

- Confirm the execution context before changing code.
- Use **Scripts - Background** for isolated server-side tests and keep rollback enabled while experimenting.
- Use the **Script Debugger** to inspect `current`, `previous`, and local variables.
- Use `gs.info()`, `gs.logWarning()`, and `gs.logError()` with specific, non-sensitive messages.
- Use browser developer tools and the Network panel for client scripts and GlideAjax.
- Test with the target user and the target scope, not only as an administrator.

## Check your understanding

1. A Business Rule does not fire when a record is updated from a list. What should you check before editing the script?
2. A GlideAjax callback runs, but the answer is empty. What are the first two places to look?
3. Why is a background script with rollback enabled a safer place to experiment than a production form?

## Official documentation

- [Scripts - Background module](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptsBackground.html)
- [Debugging scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-debug-overview.html)
- [Launch the script debugger](https://www.servicenow.com/docs/r/australia/api-reference/scripts/launch-script-debugger.html)
- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
