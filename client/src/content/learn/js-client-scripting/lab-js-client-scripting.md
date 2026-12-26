---
title: "Lab: Incident Form Assistant"
description: "Build an onLoad, onChange, and onSubmit client script, back it with a client-callable Script Include, and test the result as a non-admin user."
type: "project"
difficulty: "Intermediate"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "Client Scripts", "GlideAjax", "GlideForm"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Incident Form Assistant

**Module:** Client Script Types, GlideForm, GlideAjax, Client-Side Performance and Security  
**Time:** 60–75 minutes  
**Level:** Intermediate  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access, the demo Incident table, and at least one Configuration Item with a support group. No custom table is required.

In this lab you will build a small but realistic form assistant for the Incident table. It will:

1. Show a message when a priority 1 incident loads.
2. Make the Configuration item field mandatory when the category is `network`.
3. Look up the support group for the selected configuration item through GlideAjax.
4. Validate the short description on submit.
5. Return only the data the form needs.

The point is not to build the most features. The point is to practice the lifecycle, the asynchronous boundary, and the security rule that client-side code is never the last line of defense.

---

## Part A — Create the client-callable Script Include

### Step 1: Open Script Includes

1. Navigate to **All > System Definition > Script Includes**.
2. Click **New**.
3. Set **Name** to `IncidentFormHelper`.
4. Set **Accessible from** to **All application scopes** for this lab.
5. Select **Client callable** (some versions label it **Glide AJAX enabled**).
6. Paste the script below.
7. Click **Submit**.

```javascript
var IncidentFormHelper = Class.create();

IncidentFormHelper.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {
    getSupportGroup: function () {
        var result = {
            sys_id: '',
            name: ''
        };

        var ciId = this.getParameter('sysparm_ci');

        if (!ciId || ciId.length !== 32) {
            return JSON.stringify(result);
        }

        var ci = new GlideRecordSecure('cmdb_ci');

        if (ci.get(ciId) && ci.getValue('support_group')) {
            result.sys_id = ci.getValue('support_group');
            result.name = ci.getDisplayValue('support_group');
        }

        return JSON.stringify(result);
    },

    type: 'IncidentFormHelper'
});
```

### Step 2: Check the pieces

Before you continue, confirm:

- The **Name** matches the class name, prototype name, and `type` value.
- The Script Include is **Active**.
- **Client callable** is selected.
- The method reads `sysparm_ci` with `this.getParameter()`.
- The method returns a JSON string, not a raw object.
- `GlideRecordSecure` is used so record ACLs are honored for the requesting user.

> [!IMPORTANT]
> The client-callable flag makes the Script Include reachable from the browser. It does not decide who may call it. In a production application, open the **Access Controls** related link and configure an ACL for the Script Include. For this lab, test with users who have a legitimate reason to use the form.

### Step 3: Test the server method directly

Before wiring the client, test the server method with a known CI sys_id. Run this in **System Definition > Scripts - Background**, replacing the sys_id with one from your instance:

```javascript
var helper = new IncidentFormHelper();
var ci = new GlideRecord('cmdb_ci');
ci.addQuery('support_group', 'ISNOTEMPTY');
ci.setLimit(1);
ci.query();

if (ci.next()) {
    gs.info('Test CI: ' + ci.getValue('sys_id') + ' / ' + ci.getDisplayValue('name'));
    gs.info('Support group: ' + ci.getDisplayValue('support_group'));
} else {
    gs.info('No CI with a support group was found.');
}
```

If no CI has a support group, set one on a demo CI before continuing. The client script cannot demonstrate a lookup that has no data.

---

## Part B — Add the client scripts

### Step 4: Create the onLoad script

1. Navigate to **All > System Definition > Client Scripts**.
2. Click **New**.
3. Set **Name** to `Incident Assistant - onLoad`.
4. Set **Table** to `Incident [incident]`.
5. Set **UI Type** to **All**.
6. Set **Type** to `onLoad`.
7. Paste the script below.
8. Click **Submit**.

```javascript
function onLoad() {
    var priority = g_form.getValue('priority');

    if (priority === '1') {
        g_form.addInfoMessage('Priority 1 incident. Follow the major incident process.');
    }
}
```

Open a priority 1 incident and confirm that the message appears. If it does not, check the **Active** flag, the table, and the UI type before editing the code.

### Step 5: Create the onChange script

Create another Client Script with these settings:

- **Name:** `Incident Assistant - Category`
- **Table:** `Incident [incident]`
- **UI Type:** `All`
- **Type:** `onChange`
- **Field name:** `category`

Paste this script:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate) {
        return;
    }

    if (newValue === 'network') {
        g_form.setMandatory('cmdb_ci', true);
        g_form.showFieldMsg(
            'category',
            'Select the affected network configuration item.',
            'info'
        );
    } else {
        g_form.setMandatory('cmdb_ci', false);
        g_form.clearMessages();
    }
}
```

### Step 6: Create the configuration item lookup

Create a third Client Script:

- **Name:** `Incident Assistant - CI Support Group`
- **Table:** `Incident [incident]`
- **UI Type:** `All`
- **Type:** `onChange`
- **Field name:** `cmdb_ci`

Paste this script:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || !newValue) {
        return;
    }

    if (g_form.getValue('assignment_group')) {
        return;
    }

    var ga = new GlideAjax('IncidentFormHelper');
    ga.addParam('sysparm_name', 'getSupportGroup');
    ga.addParam('sysparm_ci', newValue);

    ga.getXMLAnswer(function (answer) {
        var data = {};

        try {
            data = JSON.parse(answer || '{}');
        } catch (e) {
            console.error('Unable to parse the GlideAjax answer.', answer);
            return;
        }

        if (data.sys_id) {
            g_form.setValue('assignment_group', data.sys_id, data.name);
            g_form.showFieldMsg(
                'assignment_group',
                'Assignment group set from the configuration item.',
                'info'
            );
        }
    });
}
```

This script makes three client-side checks before calling the server: loading state, empty value, and an existing assignment group. It then uses `getXMLAnswer()` so the callback receives the answer value directly.

### Step 7: Create the onSubmit validation

Create a fourth Client Script:

- **Name:** `Incident Assistant - Submit`
- **Table:** `Incident [incident]`
- **UI Type:** `All`
- **Type:** `onSubmit`

Paste this script:

```javascript
function onSubmit() {
    var shortDescription = g_form.getValue('short_description');

    if (!shortDescription || shortDescription.trim().length < 10) {
        g_form.showFieldMsg(
            'short_description',
            'Enter at least 10 characters so the assignment group has enough context.',
            'error'
        );
        return false;
    }
}
```

Returning `false` cancels the submission. Returning nothing or `true` allows it.

---

## Part C — Test the behavior

### Step 8: Test the happy path

1. Open a new incident.
2. Set **Category** to `network`.
3. Confirm that **Configuration item** becomes mandatory.
4. Select a configuration item that has a support group.
5. Confirm that **Assignment group** is populated and the field message appears.
6. Enter a short description of at least 10 characters.
7. Submit the form.

### Step 9: Test the guards

Test each of these and record what happens:

| Test | Expected result |
| --- | --- |
| Clear the category after setting it to network | CI is no longer mandatory |
| Select a CI while an assignment group is already set | No GlideAjax call is made |
| Select a CI with no support group | Assignment group remains unchanged |
| Submit with a short description shorter than 10 characters | Submission is cancelled and a field error appears |
| Reload the form | `onChange` does not overwrite values during load |

### Step 10: Inspect the network request

1. Open the browser developer tools.
2. Switch to the **Network** panel.
3. Change the configuration item.
4. Find the request to the GlideAjax processor.
5. Confirm that the response contains only the expected answer.
6. Switch to the **Console** and confirm that no error was logged.

If the request never appears, the client script did not reach the GlideAjax call. Check the field name, the `isLoading` guard, and whether an assignment group was already set.

### Step 11: Test as a non-admin user

If you have a non-admin test user:

1. Impersonate the user.
2. Open an incident and repeat the lookup.
3. Compare the result with the administrator result.

If the user cannot read the configuration item, `GlideRecordSecure` should return no support group. That is the correct behavior. Do not fix it by switching to `GlideRecord` or by granting admin.

---

## Part D — Review the design

### Step 12: Answer the review questions

Write short answers in your notes:

1. Why does the `onChange` script return early when `isLoading` is true?
2. Why is `getXMLAnswer()` used instead of `getXMLWait()`?
3. Why is `GlideRecordSecure` a better choice than `GlideRecord` for this lookup?
4. Why is the client script not enough to enforce the short-description rule?
5. Why does the Script Include return only `sys_id` and `name` instead of the full CI record?
6. What would happen if the Script Include were not marked client callable?

### Step 13: Add the server-side rule

The client validation is a convenience. Add a before Business Rule on the Incident table that aborts an insert or update when the short description is shorter than 10 characters:

```javascript
(function executeRule(current, previous) {
    var description = current.getValue('short_description') || '';

    if (description.trim().length < 10) {
        current.setAbortAction(true);
        gs.addErrorMessage('Short description must be at least 10 characters.');
    }
})(current, previous);
```

Test the rule with a list edit or a background script, not only through the form. The rule should fire even when the client script does not.

---

## Deliverables

Keep or submit:

1. The final Script Include.
2. The four client scripts.
3. A screenshot or text copy of the GlideAjax response.
4. A completed test table from Step 9.
5. Your answers to the review questions.
6. The before Business Rule and a note describing how you tested it outside the form.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Script Include | 20 | Client callable, correct naming, validates input, returns minimal JSON |
| onLoad and onChange | 20 | Correct types, guards loading, changes field state only when appropriate |
| GlideAjax | 20 | Asynchronous callback, parses safely, sets a reference with sys_id and display value |
| onSubmit and server rule | 20 | Client feedback plus a server-side control that covers non-form changes |
| Testing and cleanup | 20 | Tests guards and a non-admin user, removes or deactivates lab scripts |
| **Total** | **100** | |

---

## Stretch goals

- Add a UI Policy for the category/CI mandatory behavior and compare the maintenance cost with the client script.
- Add a second GlideAjax method that returns the CI's assigned support group only if the user can read the CI.
- Add an `onCellEdit()` script that applies a similar validation to list edits.
- Add a Script Include ACL and test the call with a user who should be denied.

---

## Official documentation

- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [GlideForm API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideFormAPI.html)
- [GlideAjax API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideAjaxAPI.html)
- [Script includes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptIncludes.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Access Control Lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
