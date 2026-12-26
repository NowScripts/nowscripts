---
title: "Client-Side Performance and Security"
description: "Apply the platform's client-script guidance to reduce server calls, avoid global scripts, and keep validation from becoming a false security control."
difficulty: "Intermediate"
order: 4
tags: ["ServiceNow", "JavaScript", "Client Scripts", "Performance", "Security"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Client-Side Performance and Security

Client scripts run on every form load and every relevant field change. A script that takes 200 milliseconds may feel invisible in a demo, but it runs for every user, on every record, all day. Multiply that by a few unnecessary server calls and the form becomes slow enough that users stop using it.

The platform's client-script guidance is unusually specific. This lesson turns that guidance into a review checklist.

## Performance rule 1: do not fetch what the form already has

`g_form.getValue()` reads a value that is already in the browser. It costs essentially nothing. A GlideAjax call or `getReference()` call goes to the server.

```javascript
// Fast: the value is already on the form
var callerId = g_form.getValue('caller_id');

// Slow: retrieves the entire referenced record
g_form.getReference('caller_id', function (caller) {
    console.log(caller.name);
});
```

If you need one field from a referenced record and it is not already on the form, an asynchronous GlideAjax call that returns only that field is usually better than `getReference()`, which retrieves the whole record. The documentation notes that `getReference()` and client-side `GlideRecord` are no longer recommended because of their performance impact.

## Performance rule 2: guard onChange with isLoading

`onChange()` runs during form load as well as when the user changes the field. If the script is not needed during load, return early.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    // real work
}
```

The documentation calls `isLoading` the simplest way to prevent unnecessary code from taking up browser time. Use it at the beginning of any `onChange()` that is not required during form load.

## Performance rule 3: check client-side conditions before calling the server

Do as much filtering as possible in the browser before you make a server request. If the assignment group is already set, do not look it up. If the new value is empty, do not query for it.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue || newValue === oldValue) {
        return;
    }

    if (g_form.getValue('assignment_group') !== '') {
        return;
    }

    var ga = new GlideAjax('IncidentFormHelper');
    ga.addParam('sysparm_name', 'getSupportGroup');
    ga.addParam('sysparm_ci', newValue);
    ga.getXMLAnswer(setAssignmentGroup);
}

function setAssignmentGroup(answer) {
    var data = JSON.parse(answer || '{}');

    if (data.sys_id) {
        g_form.setValue('assignment_group', data.sys_id, data.name);
    }
}
```

This script checks four things before it touches the server: loading state, empty value, unchanged value, and an existing assignment group. That is four chances to avoid a round trip.

## Performance rule 4: avoid global client scripts

A global client script has **Table** set to **Global**. It loads on every page in the system, including home pages and Service Catalog pages where it is rarely needed. The documentation recommends moving client scripts to a base table such as Task or Configuration Item so child tables inherit them, instead of loading them everywhere.

If you need shared client-side logic, consider a UI Script or a function on a base table. Do not use a global client script as a convenience.

## Performance rule 5: wrap code in functions

Client scripts that are not enclosed in a function leak variables into the global client scope. Another script can then overwrite the same variable name, producing bugs that are hard to reproduce.

```javascript
// Bad: state is global to all client scripts
var state = '6';

function onSubmit() {
    if (g_form.getValue('state') === state) {
        return false;
    }
}
```

```javascript
// Good: state is local
function onSubmit() {
    var state = '6';

    if (g_form.getValue('state') === state) {
        return false;
    }
}
```

## Performance rule 6: avoid DOM manipulation

The platform recommends avoiding direct DOM manipulation. DOM IDs and page structure can change when the UI is updated, which breaks the script. Use the GlideForm API instead of reaching into the page with `document.querySelector()` or similar methods.

If you must manipulate the DOM, treat it as a maintenance risk and document why the GlideForm API was insufficient.

## Performance rule 7: control execution order

Client scripts have an **Order** field. Lower numbers run first. If two scripts modify the same field, set the order deliberately instead of relying on creation order.

UI policies apply after client scripts. Do not write a client script that assumes it has the final say over a field that a UI policy also controls.

## Security rule 1: client scripts are not access control

The platform documentation is direct: client scripts are intended to optimize the user experience and are not meant to protect unwanted access to data. Sensitive fields should be hidden or read-only through ACLs or data policies.

This means:

- `g_form.setVisible('salary', false)` does not hide the value from a determined user.
- `g_form.setReadOnly('field', true)` does not prevent an API update.
- An `onSubmit()` check does not run for imports or REST calls.
- A client-side role check is a hint, not an authorization decision.

## Security rule 2: validate on the server too

Client validation is a courtesy. Server validation is the control. If a field must contain a value, enforce it in a Business Rule, data policy, or ACL as well as in the client script.

```javascript
// Client: fast feedback
function onSubmit() {
    if (!g_form.getValue('short_description')) {
        g_form.showFieldMsg('short_description', 'Short description is required.', 'error');
        return false;
    }
}
```

```javascript
// Server: the actual rule
(function executeRule(current, previous) {
    if (!current.short_description) {
        current.setAbortAction(true);
        gs.addErrorMessage('Short description is required.');
    }
})(current, previous);
```

The server rule runs for the form, a list edit, an import, a flow, and a REST call.

## Security rule 3: do not leak data through GlideAjax

A client-callable Script Include can return anything the server can read. Return the minimum. Do not return full records, internal notes, or fields the user is not allowed to see.

```javascript
// Better: return only the two values the form needs
return JSON.stringify({
    sys_id: groupSysId,
    name: groupName
});
```

Also validate `sysparm_` parameters. A client can send any value, including a different sys_id, an encoded query fragment, or a very long string. Check the type, length, and allowed values before using the parameter in a query.

## A review checklist

Before you publish a client script, ask:

- [ ] Does it run only when needed? (`isLoading`, `newValue`, `oldValue` checks)
- [ ] Does it avoid unnecessary server calls?
- [ ] Does it use `g_form` instead of DOM manipulation?
- [ ] Is the code wrapped in a function?
- [ ] Is the script attached to the narrowest table possible?
- [ ] Is simple field state handled by a UI policy instead?
- [ ] Is the same rule enforced on the server?
- [ ] Does any GlideAjax call return only the data the client needs?
- [ ] Does the Script Include have an ACL?
- [ ] Has it been tested in the target UI and as a non-admin user?

## Key takeaways

- Prefer values already on the form; avoid `getReference()` and client-side `GlideRecord`.
- Guard `onChange()` with `isLoading` and other client-side checks.
- Avoid global client scripts; attach scripts to the narrowest table.
- Wrap code in functions to avoid global collisions.
- Avoid DOM manipulation; use the GlideForm API.
- Client scripts are not security. Enforce the rule on the server.
- Return the minimum data from GlideAjax and validate every parameter.

## Check your understanding

1. Why is `g_form.getValue()` cheaper than `g_form.getReference()`?
2. What is the security problem with relying on `g_form.setReadOnly()`?
3. How can a global client script slow down users who never open the target form?

## Official documentation

- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [GlideForm API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideFormAPI.html)
- [GlideAjax API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideAjaxAPI.html)
- [Access Control Lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
