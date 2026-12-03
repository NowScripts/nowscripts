---
title: "GlideAjax API: Complete Client-to-Server Reference"
description: "Every documented GlideAjax method, async callback patterns, JSON payloads, error handling, security, and why getXMLWait() should stay out of production."
difficulty: "Intermediate"
order: 19
tags: ["ServiceNow Development", "GlideAjax", "Client Scripts", "Script Include", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideAjax API: Complete Client-to-Server Reference

`GlideAjax` is the supported bridge from a browser script to server-side code. It lets a Client Script call a **client-callable Script Include**, pass parameters, run `GlideRecord` queries on the instance, and receive a result without reloading the page.

Use it when the browser needs data the form did not load: a user's department after the Caller changes, a list of available configuration items, a validation that requires a database query, or a server-only calculation.

This lesson covers **all 6 documented GlideAjax members** in the Yokohama API reference and the patterns that keep client-server calls fast and safe.

---

## The Architecture

```text
Client Script
  var ga = new GlideAjax('CallerLookup');
  ga.addParam('sysparm_name', 'getDepartment');
  ga.addParam('sysparm_user_id', userId);
  ga.getXMLAnswer(callback);
        ↓  asynchronous request
Client-callable Script Include: CallerLookup
  extends AbstractAjaxProcessor
  getDepartment() reads sysparm_user_id
  queries sys_user
  returns a string
        ↓
callback(answer) runs in the browser
```

Three pieces must line up:

1. The Script Include name passed to `new GlideAjax(...)`.
2. The method name passed as `sysparm_name`.
3. The method's return value (a string).

If any one is wrong, the callback receives `null`, an empty string, or an error page.

---

## Key Properties and Methods

`GlideAjax` has **no public properties**. The complete documented surface is one constructor and five methods.

| Member | What it does | Practical notes |
|---|---|---|
| `new GlideAjax(class_name)` | Creates a request for a client-callable Script Include | `class_name` is the Script Include name, not the method name |
| `addParam(parm_name, parm_value)` | Adds a parameter to the request | Name must start with `sysparm_`; call once per parameter; the first call should be `sysparm_name` |
| `getXML(callback)` | Sends the request asynchronously and passes the raw XML response to the callback | Use when you need the full response document |
| `getXMLAnswer(callback, additionalParam, responseParam)` | Sends the request asynchronously and passes the answer element to the callback | The preferred method for most calls; supports extra callback arguments |
| `getXMLWait()` | Sends the request synchronously | Blocks the UI; not available in scoped apps; avoid |
| `getAnswer()` | Returns the result of a `getXMLWait()` call | Only meaningful after `getXMLWait()`; not for asynchronous calls |

### `addParam()` rules

- The name must begin with `sysparm_`.
- `sysparm_name` selects the server method. Set it first.
- Additional parameters are read on the server with `this.getParameter('sysparm_...')`.
- Values are strings. Serialize objects with `JSON.stringify()` before sending.

```javascript
var ga = new GlideAjax('CallerLookup');
ga.addParam('sysparm_name', 'getCallerContext');
ga.addParam('sysparm_user_id', g_form.getValue('caller_id'));
ga.addParam('sysparm_include_counts', 'true');
```

### `getXMLAnswer()` callback arguments

```javascript
ga.getXMLAnswer(function (answer, extra, response) {
    // answer: the string returned by the Script Include
    // extra: the additionalParam object, if provided
    // response: the responseParam value, if provided
}, { requestId: 'abc123' }, 'caller-lookup');
```

The optional arguments are useful for correlation IDs, debugging, and associating a response with the UI element that requested it.

### `getXML()` vs. `getXMLAnswer()`

| Method | Callback receives | When to use |
|---|---|---|
| `getXMLAnswer(callback)` | The answer string | Almost always |
| `getXML(callback)` | The full XML response | When you need status, headers, or multiple elements |

```javascript
// getXML: parse the answer element yourself.
ga.getXML(function (response) {
    var answer = response.responseXML.documentElement.getAttribute('answer');
    g_form.setValue('u_department', answer || '');
});
```

`getXMLAnswer()` is simpler and less error-prone. Prefer it.

---

## The Server Side: `AbstractAjaxProcessor`

```javascript
var CallerLookup = Class.create();
CallerLookup.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getCallerContext: function () {
        var userId = this.getParameter('sysparm_user_id');
        var includeCounts = this.getParameter('sysparm_include_counts') === 'true';

        var result = {
            ok: true,
            found: false,
            department: '',
            vip: false,
            openIncidents: 0
        };

        if (!userId) {
            result.ok = false;
            result.error = 'Missing user id';
            return JSON.stringify(result);
        }

        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            result.found = true;
            result.department = user.getDisplayValue('department');
            result.vip = user.getValue('vip') === '1';

            if (includeCounts) {
                var ga = new GlideAggregate('incident');
                ga.addQuery('caller_id', userId);
                ga.addActiveQuery();
                ga.addAggregate('COUNT');
                ga.query();
                result.openIncidents = ga.next()
                    ? parseInt(ga.getAggregate('COUNT'), 10)
                    : 0;
            }
        }

        return JSON.stringify(result);
    },

    type: 'CallerLookup'
});
```

Requirements on the Script Include form:

- **Client callable:** checked.
- **Accessible from:** whatever scope policy your application requires.
- The object must extend `AbstractAjaxProcessor`.
- Return a **string**. `JSON.stringify()` is the standard way to return structured data.

---

## Complete Client Example

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CallerLookup');
    ga.addParam('sysparm_name', 'getCallerContext');
    ga.addParam('sysparm_user_id', newValue);
    ga.addParam('sysparm_include_counts', 'true');

    ga.getXMLAnswer(function (answer) {
        if (!answer) {
            g_form.showFieldMsg('caller_id', 'No caller details returned.', 'warning');
            return;
        }

        var data;
        try {
            data = JSON.parse(answer);
        } catch (e) {
            console.error('CallerLookup returned invalid JSON');
            g_form.addErrorMessage('The caller lookup returned an invalid response.');
            return;
        }

        if (!data.ok) {
            g_form.addErrorMessage(data.error || 'Caller lookup failed.');
            return;
        }

        if (!data.found) {
            g_form.showFieldMsg('caller_id', 'User record not found.', 'warning');
            return;
        }

        g_form.setValue('u_contact_department', data.department);
        g_form.showFieldMsg(
            'caller_id',
            data.department + ' · ' + data.openIncidents + ' open incident(s)',
            'info'
        );

        if (data.vip) {
            g_form.addInfoMessage('VIP caller selected. Follow the executive support procedure.');
        }
    });
}
```

---

## Error Handling

A GlideAjax call can fail in several ways:

| Failure | What the client sees | Fix |
|---|---|---|
| Script Include missing | `null` / error response | Check the name and scope |
| Not client-callable | `null` / error response | Enable **Client callable** |
| Method name wrong | Empty answer | Match `sysparm_name` exactly |
| Server exception | Error page or empty answer | Wrap the server method in try/catch and log |
| Invalid JSON | `JSON.parse` throws | Return a stable envelope; validate on the client |
| Timeout / network | Callback may not fire | Provide a UI fallback; do not assume success |

```javascript
// Server: do not leak stack traces.
getSafeValue: function () {
    try {
        return JSON.stringify({ ok: true, value: this.compute() });
    } catch (ex) {
        gs.error('[CallerLookup] ' + ex.getMessage());
        return JSON.stringify({ ok: false, error: 'Lookup failed' });
    }
}
```

> **There is no built-in timeout callback** in the basic GlideAjax pattern. If the server is slow, the UI simply waits. Keep server methods fast and show a loading hint for expensive calls.

---

## `getXMLWait()`: Why to Avoid It

```javascript
// Synchronous: freezes the browser until the server responds.
var ga = new GlideAjax('CallerLookup');
ga.addParam('sysparm_name', 'getDepartment');
ga.addParam('sysparm_user_id', userId);
ga.getXMLWait();
var department = ga.getAnswer();
```

Problems:

- It blocks the browser's main thread.
- The user cannot interact with the page while waiting.
- It is **not available in scoped applications**.
- It is discouraged in Service Portal, Workspace, and mobile.
- A slow server call looks like a frozen application.

Use `getXMLAnswer()` and update the form in the callback.

---

## Security

Marking a Script Include **client callable** makes its methods reachable by any authenticated user who can discover the name. Treat every parameter as untrusted.

```javascript
// Server-side authorization inside the method.
getSensitiveData: function () {
    if (!gs.hasRole('itil_admin')) {
        return JSON.stringify({ ok: false, error: 'Not authorized' });
    }

    // ...
}
```

Additional rules:

1. **Do not trust `sysparm_user_id`.** Verify the caller may read that user's data.
2. **Do not accept a role or permission flag from the client.**
3. **Use `GlideRecordSecure`** when the response must honor record ACLs.
4. **Do not return secrets** such as API keys, tokens, or internal endpoints.
5. **Limit the payload** to the fields the UI actually uses.

```javascript
// Respect record-level access.
var secure = new GlideRecordSecure('incident');
secure.addQuery('assigned_to', gs.getUserID());
secure.setLimit(20);
secure.query();
```

---

## Performance

| Rule | Why |
|---|---|
| Return only needed fields | Smaller payload, less serialization |
| Use `GlideAggregate` for counts | Avoid loading records just to count |
| Avoid per-keystroke calls | Debounce or trigger on a meaningful change |
| Cache stable data | Do not query the same configuration on every call |
| Keep server methods short | The user is waiting on the callback |
| Batch related lookups | One call that returns several values beats three calls |
| Do not call `getXMLWait()` | It blocks the UI |

```javascript
// Gate the call: do not look up an empty or unchanged value.
if (isLoading || isTemplate || newValue === '' || newValue === oldValue) {
    return;
}
```

---

## Practical Patterns

### Pattern 1: Validate a value on the server

```javascript
// Client
var ga = new GlideAjax('ValidationAjax');
ga.addParam('sysparm_name', 'isAssetAvailable');
ga.addParam('sysparm_asset', g_form.getValue('u_asset'));
ga.getXMLAnswer(function (answer) {
    if (answer !== 'true') {
        g_form.showFieldMsg('u_asset', 'Asset is already assigned.', 'error');
    }
});
```

```javascript
// Server
isAssetAvailable: function () {
    var assetId = this.getParameter('sysparm_asset');
    var gr = new GlideRecord('alm_asset');
    if (!gr.get(assetId)) {
        return 'false';
    }
    return gr.getValue('assigned_to') ? 'false' : 'true';
}
```

### Pattern 2: Populate a choice list

```javascript
// Client
var ga = new GlideAjax('ChoiceAjax');
ga.addParam('sysparm_name', 'getGroupsForRegion');
ga.addParam('sysparm_region', newValue);
ga.getXMLAnswer(function (answer) {
    var groups = JSON.parse(answer || '[]');
    g_form.clearOptions('assignment_group');
    groups.forEach(function (g) {
        g_form.addOption('assignment_group', g.id, g.name);
    });
});
```

### Pattern 3: Correlation ID for debugging

```javascript
var requestId = new Date().getTime() + '-' + Math.random().toString(36).slice(2);
ga.getXMLAnswer(function (answer, extra) {
    console.log('Response for ' + extra.requestId);
}, { requestId: requestId });
```

Log the same ID on the server so client and server logs can be joined.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Callback never runs | Script Include missing, not client-callable, or server error | Check the include, the checkbox, and the server log |
| Answer is `null` | Method returned nothing | Return a string |
| Answer is an object string like `[object Object]` | Returned an object without serialization | `JSON.stringify()` |
| `sysparm_name` ignored | Parameter misspelled or not first | Use `sysparm_name` exactly |
| `this.getParameter()` returns null | Parameter name does not match | Use the same `sysparm_` name on both sides |
| UI freezes | `getXMLWait()` | Use `getXMLAnswer()` |
| Unauthorized data exposed | No server-side check | Check roles/ACLs inside the method |
| Duplicate calls | Script fires on load and change | Guard with `isLoading` and value checks |
| JSON parse error | Server returned an error page | Wrap the server method and validate the response |

---

## CAD Exam Essentials

1. `GlideAjax` lets a **client script call server-side code** in a client-callable Script Include.
2. The Script Include must extend `AbstractAjaxProcessor` and have **Client callable** checked.
3. `sysparm_name` identifies the server method.
4. The first `addParam()` should be `sysparm_name`.
5. `getXMLAnswer(callback)` returns the answer string asynchronously.
6. `getXML(callback)` returns the full XML response.
7. `getXMLWait()` is synchronous, blocks the UI, and is unavailable in scoped apps.
8. `getAnswer()` is used after `getXMLWait()`.
9. Server methods return **strings**; use JSON for structured data.
10. Parameters are untrusted; authorize inside the Script Include.
11. `GlideAjax` is the supported alternative to client-side `GlideRecord`.
12. Keep calls infrequent and payloads small.

---

## Practice

1. Build a client-callable Script Include that returns a user's department.
2. Call it from an `onChange` script on Caller and display the result.
3. Return JSON with three fields and parse it on the client.
4. Add a role check inside the server method and test with an unauthorized user.
5. Replace a `getXMLWait()` example with `getXMLAnswer()`.
6. Add a correlation ID and log it on both sides.
7. Explain why `getXMLAnswer()` is preferred over `getXML()` for a simple value.

---

## Recap

`GlideAjax` is a small API with a large role: it is the supported way for browser code to reach the server. Create the request, add `sysparm_` parameters, call `getXMLAnswer()`, and handle the response defensively. On the server, extend `AbstractAjaxProcessor`, return a string, authorize the caller, and keep the query small. Avoid `getXMLWait()` entirely in modern applications.
