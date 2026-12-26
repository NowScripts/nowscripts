---
title: "GlideAjax and Client-Callable Script Includes"
description: "Call server-side code from a client script safely with GlideAjax, AbstractAjaxProcessor, and asynchronous callbacks."
difficulty: "Intermediate"
order: 3
tags: ["ServiceNow", "JavaScript", "GlideAjax", "Script Includes", "Client Scripts"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# GlideAjax and Client-Callable Script Includes

A client script cannot query the database directly in a safe, scalable way. When the browser needs server data, the platform's answer is **GlideAjax**: a client-side call to a server-side Script Include that has been marked client callable.

The pattern is simple once you see the pieces:

1. The client creates a `GlideAjax` object with the name of a Script Include.
2. The client adds `sysparm_` parameters, including `sysparm_name` for the method to run.
3. The client calls `getXML()` or `getXMLAnswer()` asynchronously.
4. The server-side Script Include reads the parameters, does the work, and returns an answer.
5. The client callback uses the answer.

The hard part is not the syntax. It is security and performance: the parameters come from the browser, the call is asynchronous, and the Script Include may expose data the user should not see.

## The server side: a client-callable Script Include

A client-callable Script Include extends `AbstractAjaxProcessor`. In a scoped application, reference it as `global.AbstractAjaxProcessor`. The Script Include must be marked **Client callable** (the field is also labeled **Glide AJAX enabled** in some versions) and must have an ACL that controls who can call it.

```javascript
var IncidentFormHelper = Class.create();

IncidentFormHelper.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {
    getSupportGroup: function () {
        var result = {
            sys_id: '',
            name: ''
        };

        var ciId = this.getParameter('sysparm_ci');

        if (!ciId) {
            return JSON.stringify(result);
        }

        var ci = new GlideRecord('cmdb_ci');

        if (ci.get(ciId) && ci.getValue('support_group')) {
            result.sys_id = ci.getValue('support_group');
            result.name = ci.getDisplayValue('support_group');
        }

        return JSON.stringify(result);
    },

    type: 'IncidentFormHelper'
});
```

Key details:

- The Script Include **Name** must match the class name and the `type` value. The platform documentation states that if you are defining a class, the name must match the class, prototype, and type.
- `this.getParameter('sysparm_ci')` reads a parameter sent by the client. Treat it as untrusted input.
- The method returns a string. If you need to return several values, return JSON and parse it on the client.
- The Script Include must be active and client callable.
- Client-callable Script Includes require an ACL. Do not rely on the client-callable flag alone as authorization.

## The client side: call the Script Include

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) {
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
            console.error('Unable to parse GlideAjax answer', answer);
            return;
        }

        if (data.sys_id) {
            g_form.setValue('assignment_group', data.sys_id, data.name);
        }
    });
}
```

`getXMLAnswer()` calls the server asynchronously and passes the answer value to the callback. The code after `getXMLAnswer()` runs immediately, before the callback. That is why you cannot do this:

```javascript
var ga = new GlideAjax('IncidentFormHelper');
ga.addParam('sysparm_name', 'getSupportGroup');
ga.addParam('sysparm_ci', newValue);
ga.getXMLAnswer(function (answer) {
    // answer is available here
});

// Wrong: the callback has not run yet
g_form.setValue('assignment_group', answer);
```

## getXML() versus getXMLAnswer()

Both methods are asynchronous. The difference is the shape of the response passed to the callback.

- `getXML(callback)` passes the full XML response. Read the answer with `response.responseXML.documentElement.getAttribute('answer')`.
- `getXMLAnswer(callback)` passes the answer value directly.

```javascript
// Full XML response
ga.getXML(function (response) {
    var answer = response.responseXML.documentElement.getAttribute('answer');
    console.log(answer);
});

// Answer value only
ga.getXMLAnswer(function (answer) {
    console.log(answer);
});
```

The platform documentation recommends `getXML()` over `getXMLWait()` because `getXML()` is asynchronous. `getXMLWait()` is synchronous, can make the application seem unresponsive, and is not available to scoped applications. Do not use it in new code.

## A minimal security review

GlideAjax is a bridge from the browser to the server, and the browser is controlled by the user. Before you ship a client-callable Script Include, answer these questions:

1. **Who is allowed to call it?** Configure an ACL on the Script Include. The client-callable flag makes the include reachable; the ACL decides by whom.
2. **What can the caller ask for?** Do not accept an arbitrary table name, field name, or encoded query from the client.
3. **Does the response leak data?** Return only the fields the client needs. A support group name is usually fine; a full user record is not.
4. **Is the input validated?** Check for empty values, invalid sys_ids, and unexpected types before querying.
5. **Does the query honor the user's access?** `GlideRecord` does not automatically enforce ACLs. If the response depends on record-level access, use `GlideRecordSecure` or explicit checks.

A safer version of the helper validates the CI sys_id and returns only two fields:

```javascript
getSupportGroup: function () {
    var result = { sys_id: '', name: '' };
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
}
```

`GlideRecordSecure` is a class inherited from `GlideRecord` that performs the same functions while enforcing ACLs. Use it when the response must reflect what the current user is allowed to read.

## When to use GlideAjax

Use GlideAjax when the client needs server data that is not already on the form, and the data must be fresh at the moment of the request.

Good uses:

- Look up a support group from a configuration item.
- Check whether a user has a role before showing a warning.
- Retrieve a calculated value that depends on records the client cannot see.
- Validate a value against a server-side rule.

Poor uses:

- Reading a field that is already on the form. Use `g_form.getValue()`.
- Loading a large list of records into the browser. Do the work on the server.
- Replacing a Business Rule that must run for imports and APIs.
- Hiding sensitive data. Use ACLs, not a client-side check.

## g_scratchpad: the other way to get server data

If the client needs data that is known when the form loads, a display Business Rule can put it on `g_scratchpad`. The platform sends the scratchpad to the client once with the form, which avoids a separate GlideAjax round trip.

```javascript
// Display Business Rule
g_scratchpad.hasAttachments = current.hasAttachments();
g_scratchpad.managerName = current.caller_id.manager.getDisplayValue();
```

```javascript
// Client script
function onLoad() {
    if (g_scratchpad.hasAttachments) {
        g_form.addInfoMessage('This record has attachments.');
    }
}
```

Use `g_scratchpad` for data that is known at form load. Use GlideAjax for data that must be fetched dynamically after a user action.

## Key takeaways

- GlideAjax calls a client-callable Script Include from the browser.
- The Script Include extends `AbstractAjaxProcessor` and reads parameters with `getParameter()`.
- `sysparm_name` identifies the method to run.
- `getXML()` and `getXMLAnswer()` are asynchronous; code after the call runs before the callback.
- `getXMLWait()` is synchronous, degrades the user experience, and is unavailable to scoped applications.
- Client-callable Script Includes need an ACL and input validation.
- `GlideRecordSecure` enforces ACLs; `GlideRecord` does not.
- Use `g_scratchpad` for data known at form load and GlideAjax for dynamic lookups.

## Check your understanding

1. Why does `getXMLAnswer()` require a callback instead of returning a value directly?
2. What must be configured on a Script Include before a client script can call it with GlideAjax?
3. Why is returning an entire `GlideRecord` from a client-callable Script Include a bad idea?

## Official documentation

- [GlideAjax API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideAjaxAPI.html)
- [Script includes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptIncludes.html)
- [AJAX](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_AJAX.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [Glide Server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
