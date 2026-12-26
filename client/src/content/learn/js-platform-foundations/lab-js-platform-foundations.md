---
title: "Lab: Platform Scripting Diagnostic"
description: "Build a server-side diagnostic, add a client-side form check, and practice reading errors in both environments."
type: "project"
difficulty: "Beginner"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "Debugging", "Background Scripts"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Platform Scripting Diagnostic

**Module:** Client vs. Server JavaScript, Language Foundations, Objects and JSON, Debugging  
**Time:** 45–60 minutes  
**Level:** Beginner  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access and at least a few demo incidents. No custom table is required.

In this lab you will build the same diagnostic in two environments. The server-side version queries incidents and returns JSON. The client-side version inspects the current form and writes to the browser console. You will then break the server script on purpose and practice reading the error.

The goal is not to build a polished feature. The goal is to prove that you can tell **where** a script is running and **which tools** can see its output.

---

## Part A — Server-side diagnostic

### Step 1: Open the background script runner

1. Navigate to **All > System Definition > Scripts - Background**.
2. Leave the application scope at **Global** for this exercise.
3. Keep **Record for rollback?** selected. This lab does not intentionally change records, but rollback is a good habit while testing.

### Step 2: Run a minimal query first

Run this small script before the full diagnostic:

```javascript
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.setLimit(3);
gr.query();

gs.info('Active incident sample: ' + gr.getRowCount());

while (gr.next()) {
    gs.info(gr.getValue('number') + ' | ' + gr.getDisplayValue('priority'));
}
```

**Expected result:** Three log lines or fewer showing incident numbers and priority labels. If you see zero rows, stop and investigate before continuing. Check that the Incident table has active demo records and that you are running as an administrator.

### Step 3: Build the diagnostic function

Replace the script with the following. It uses ES5-compatible syntax so it works in either JavaScript mode.

```javascript
(function platformDiagnostic() {
    function toSummary(gr) {
        return {
            number: gr.getValue('number'),
            priority: gr.getDisplayValue('priority'),
            state: gr.getDisplayValue('state'),
            assignedTo: gr.getDisplayValue('assigned_to')
        };
    }

    try {
        var rows = [];
        var gr = new GlideRecord('incident');

        gr.addActiveQuery();
        gr.orderByDesc('sys_created_on');
        gr.setLimit(5);
        gr.query();

        while (gr.next()) {
            rows.push(toSummary(gr));
        }

        gs.info('Diagnostic row count: ' + rows.length);
        gs.info('Diagnostic JSON: ' + JSON.stringify(rows));
    } catch (e) {
        gs.logError('Platform diagnostic failed: ' + e.message);
    }
})();
```

### Step 4: Verify the output

You should see two log lines:

- `Diagnostic row count: N`
- `Diagnostic JSON: [...]`

The JSON should be an array of objects with `number`, `priority`, `state`, and `assignedTo` properties. If the array is empty, confirm that active incidents exist. If a property is missing, confirm the field name is correct for your instance.

### Step 5: Explain the shape

In a short note, answer these questions:

1. Why does the script use `getValue('number')` but `getDisplayValue('priority')`?
2. Why is the result pushed into a plain object instead of returning the `GlideRecord` directly?
3. Why is the whole script wrapped in a function?

---

## Part B — Client-side diagnostic

### Step 6: Create the client script

1. Navigate to **All > System Definition > Client Scripts**.
2. Click **New**.
3. Set **Name** to `Diagnostic - Incident Form`.
4. Set **Table** to `Incident [incident]`.
5. Set **UI Type** to **All** (or **Desktop** if you are testing in the Core UI).
6. Set **Type** to `onLoad`.
7. Paste the script below.
8. Click **Submit**.

```javascript
function onLoad() {
    try {
        var number = g_form.getValue('number');
        var priority = g_form.getDisplayValue('priority');
        var state = g_form.getDisplayValue('state');

        console.log('Incident form diagnostic', {
            number: number,
            priority: priority,
            state: state
        });

        g_form.addInfoMessage('Diagnostic: ' + number + ' | ' + priority + ' | ' + state);
    } catch (e) {
        console.error('Client diagnostic failed', e);
        g_form.addErrorMessage('The form diagnostic failed. Check the browser console.');
    }
}
```

### Step 7: Test the client script

1. Open any incident record.
2. Open the browser developer tools and switch to the **Console**.
3. Reload the form.
4. Confirm that the console shows the object and that the form shows the info message.

If the script does not run:

- Confirm the client script is **Active**.
- Confirm the **Table** is `Incident`.
- Confirm the **UI Type** matches the UI you are using.
- Confirm the **Type** is `onLoad`.

### Step 8: Compare the two environments

Complete the table in your notes:

| Question | Server diagnostic | Client diagnostic |
| --- | --- | --- |
| Which object provides the record values? | | |
| Where does the output appear? | | |
| Can it use `gs.info()`? | | |
| Can it use `g_form`? | | |
| Does it run when the form loads? | | |

---

## Part C — Break it on purpose

### Step 9: Trigger a caught error

Run this in **Scripts - Background**:

```javascript
try {
    missingFunction();
} catch (e) {
    gs.logError('Caught a deliberate error: ' + e.message);
}
```

Open the system log and find the message. Notice that the script did not crash the whole runner because the error was caught.

### Step 10: Trigger an uncaught error

Run this version:

```javascript
missingFunction();
```

The runner should report an error. Compare the two experiences:

- A caught error lets you decide what happens next.
- An uncaught error stops the current execution and surfaces a stack trace.

### Step 11: Fix a realistic bug

The following script is supposed to log the caller's name for each active incident, but it fails when an incident has no caller. Run it, read the error, and fix it.

```javascript
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.setLimit(5);
gr.query();

while (gr.next()) {
    gs.info(gr.caller_id.name.toString());
}
```

A correct fix checks whether the caller is populated before reading the name:

```javascript
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.setLimit(5);
gr.query();

while (gr.next()) {
    if (gr.getValue('caller_id')) {
        gs.info(gr.getDisplayValue('caller_id'));
    } else {
        gs.info(gr.getValue('number') + ' has no caller');
    }
}
```

Explain why the second version is safer. Your answer should mention empty reference fields, not just "it works now."

---

## Part D — Test as another user (optional)

If you have a non-admin test user:

1. Impersonate the user.
2. Run the server diagnostic again.
3. Compare the number of rows and the visible fields with the administrator result.

If the results differ, you have found an ACL or role effect. Do not "fix" it by granting admin. Record what changed and why.

---

## Deliverables

Submit or keep the following:

1. The final server diagnostic script.
2. The final client script.
3. A screenshot or text copy of the server log output.
4. A screenshot or text copy of the browser console output.
5. Your answers to the explanation questions.
6. The fixed caller-name script and a one-paragraph explanation.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Server diagnostic runs | 20 | Queries incidents, builds plain objects, logs valid JSON |
| Client diagnostic runs | 20 | Uses `g_form` correctly and writes to the console and form |
| Error handling | 15 | Uses `try...catch` for recoverable failures and logs a useful message |
| Environment explanation | 20 | Correctly distinguishes client/server APIs and output locations |
| Bug fix | 15 | Guards the empty reference field and explains why |
| Cleanup | 10 | Removes or deactivates test scripts and leaves no unintended records |
| **Total** | **100** | |

---

## Stretch goals

- Add a `task` query to the server diagnostic and merge the results into one JSON array.
- Add an `onChange` client script that logs the old and new value of the **Priority** field.
- Run the server diagnostic in a scoped application and explain any scope errors you encounter.

---

## Official documentation

- [Scripts - Background module](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptsBackground.html)
- [Debugging scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-debug-overview.html)
- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [GlideForm API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideFormAPI.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
