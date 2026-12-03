---
title: "Script Includes: Reusable Server-Side Libraries"
description: "Build maintainable Script Includes with Class.create(), object inheritance, client-callable Ajax processors, scoped design, and security checks. Includes CAD exam notes."
difficulty: "Intermediate"
order: 18
tags: ["ServiceNow Development", "Script Include", "Class.create", "Reusability", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Script Includes: Reusable Server-Side Libraries

A **Script Include** is a reusable server-side JavaScript file. Instead of copying the same logic into five Business Rules, you put it in one Script Include and call it from Business Rules, UI Actions, Scheduled Jobs, Flow Designer script steps, Scripted REST APIs, and other Script Includes.

Script Includes are the difference between a collection of one-off scripts and an application that can be maintained. They are also the server endpoint behind every `GlideAjax` call.

---

## What a Script Include Is

| Property | What it means |
|---|---|
| **Name** | The identifier you use to instantiate or extend it |
| **Client callable** | Allows `GlideAjax` to call it from the browser |
| **Accessible from** | `All application scopes` or `This application scope only` |
| **Script** | The class definition or function body |
| **Description** | What it does and who owns it |

A Script Include can be:

- A **class** with methods, instantiated with `new`.
- A **static utility library** (methods called on the class itself, or a singleton).
- An **AbstractAjaxProcessor** subclass for client-server calls.

---

## The Class Pattern

The standard ServiceNow pattern uses `Class.create()`:

```javascript
var IncidentUtils = Class.create();

IncidentUtils.prototype = {
    initialize: function () {
        // Constructor: set defaults, read properties, prepare state.
    },

    isCritical: function (incidentGr) {
        return incidentGr.getValue('priority') === '1';
    },

    getOpenCount: function (callerId) {
        var ga = new GlideAggregate('incident');
        ga.addQuery('caller_id', callerId);
        ga.addActiveQuery();
        ga.addAggregate('COUNT');
        ga.query();
        return ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) : 0;
    },

    type: 'IncidentUtils'
};
```

Call it from a Business Rule:

```javascript
(function executeRule(current, previous /* null when async */) {
    var utils = new IncidentUtils();
    if (utils.isCritical(current)) {
        current.setValue('u_critical_review', 'true');
    }
})(current, previous);
```

### Why `type`?

The `type` property identifies the class in logs and debugging. Use the same name as the Script Include. It is a convention, not a security feature.

### The `initialize` method

```javascript
var ApprovalService = Class.create();

ApprovalService.prototype = {
    initialize: function (tableName) {
        this.tableName = tableName || 'sysapproval_approver';
    },

    getPendingForUser: function (userId) {
        var gr = new GlideRecord(this.tableName);
        gr.addQuery('approver', userId);
        gr.addQuery('state', 'requested');
        gr.query();
        return gr;
    },

    type: 'ApprovalService'
};
```

```javascript
var service = new ApprovalService();
var approvals = service.getPendingForUser(gs.getUserID());
```

---

## Static Utility Pattern

If a Script Include has no state, you can expose a singleton:

```javascript
var StringUtils = (function () {
    function trimAndCollapse(value) {
        return (value || '').trim().replace(/\s+/g, ' ');
    }

    function isBlank(value) {
        return !value || trimAndCollapse(value) === '';
    }

    return {
        trimAndCollapse: trimAndCollapse,
        isBlank: isBlank,
        type: 'StringUtils'
    };
})();
```

```javascript
var clean = StringUtils.trimAndCollapse(current.getValue('short_description'));
```

Use the class pattern when you need multiple instances or inheritance. Use a singleton for stateless helpers.

---

## Inheritance with `Object.extendsObject()`

```javascript
var BaseIntegration = Class.create();

BaseIntegration.prototype = {
    initialize: function (endpoint) {
        this.endpoint = endpoint;
    },

    send: function (payload) {
        // Shared transport logic.
        return this.post(this.endpoint, payload);
    },

    post: function (url, body) {
        // Implementation-specific.
        return '';
    },

    type: 'BaseIntegration'
};
```

```javascript
var VendorIntegration = Class.create();

VendorIntegration.prototype = Object.extendsObject(BaseIntegration, {
    initialize: function () {
        BaseIntegration.prototype.initialize.call(this, 'https://vendor.example/api');
    },

    post: function (url, body) {
        // Vendor-specific request.
        return 'ok';
    },

    type: 'VendorIntegration'
});
```

Inheritance keeps shared behavior in one place and lets each integration override only what differs.

---

## Client-Callable Script Includes

A **client-callable** Script Include extends `AbstractAjaxProcessor` and can be invoked by `GlideAjax` from the browser.

```javascript
var CallerLookup = Class.create();
CallerLookup.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getDepartment: function () {
        var userId = this.getParameter('sysparm_user_id');

        if (!userId) {
            return '';
        }

        var user = new GlideRecord('sys_user');
        if (!user.get(userId)) {
            return '';
        }

        return user.getDisplayValue('department');
    },

    type: 'CallerLookup'
});
```

Requirements:

1. Check **Client callable** on the Script Include.
2. Extend `AbstractAjaxProcessor`.
3. Read parameters with `this.getParameter('sysparm_...')`.
4. Return a string (serialize objects with `JSON.stringify()`).
5. Authorize the caller inside the method.

```javascript
// Client side
var ga = new GlideAjax('CallerLookup');
ga.addParam('sysparm_name', 'getDepartment');
ga.addParam('sysparm_user_id', g_form.getValue('caller_id'));
ga.getXMLAnswer(function (answer) {
    g_form.setValue('u_department', answer || '');
});
```

> **Security:** marking a Script Include client-callable exposes its methods to any authenticated user who can guess the name. Never rely on the client to pass a trusted role or `sys_id`. Validate authorization on the server.

---

## Scoped Applications

| Setting | Effect |
|---|---|
| **Accessible from: All application scopes** | Other scopes can call it; useful for shared libraries |
| **Accessible from: This application scope only** | Limits access to the owning scope; safer by default |

In a scoped app, use the scoped API variants (`GlideRecordSecure`, `gs.info`) and avoid cross-scope calls unless the dependency is deliberate.

---

## Practical Patterns

### Pattern 1: A validation service

```javascript
var IncidentValidation = Class.create();

IncidentValidation.prototype = {
    validateClosure: function (gr) {
        var errors = [];

        if (!gr.getValue('close_code')) {
            errors.push('Close code is required.');
        }
        if (!gr.getValue('close_notes')) {
            errors.push('Close notes are required.');
        }
        if (gr.getValue('state') !== '6' && gr.getValue('state') !== '7') {
            errors.push('Record is not in a closable state.');
        }

        return errors;
    },

    type: 'IncidentValidation'
};
```

```javascript
// Before Business Rule
var validator = new IncidentValidation();
var errors = validator.validateClosure(current);
if (errors.length > 0) {
    gs.addErrorMessage(errors.join(' '));
    current.setAbortAction(true);
}
```

### Pattern 2: A property-backed configuration service

```javascript
var AppConfig = Class.create();

AppConfig.prototype = {
    get: function (key, fallback) {
        return gs.getProperty('x_cad.' + key, fallback);
    },

    getInt: function (key, fallback) {
        return parseInt(this.get(key, String(fallback)), 10);
    },

    type: 'AppConfig'
};
```

### Pattern 3: A REST wrapper

```javascript
var ExternalApi = Class.create();

ExternalApi.prototype = {
    getIncident: function (number) {
        var request = new sn_ws.RESTMessageV2();
        request.setEndpoint('https://api.example.com/incidents/' + encodeURIComponent(number));
        request.setHttpMethod('GET');
        request.setRequestHeader('Accept', 'application/json');

        var response = request.execute();
        if (response.getStatusCode() !== 200) {
            throw new Error('API returned ' + response.getStatusCode());
        }
        return JSON.parse(response.getBody());
    },

    type: 'ExternalApi'
};
```

Wrap external calls in a Script Include so Business Rules stay thin and the integration is testable.

---

## Testing Script Includes

1. Use **System Definition > Scripts - Background**.
2. Instantiate the class and call methods with known inputs.
3. Log both the input and the output.
4. Test with a restricted user, not only admin.
5. Test failure paths: missing record, empty input, external error.

```javascript
var utils = new IncidentUtils();
gs.info('Critical? ' + utils.isCritical({
    getValue: function () { return '1'; }
}));
```

For real testing, use the ServiceNow Automated Test Framework (ATF) or a unit-testing pattern with a small harness.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `IncidentUtils is not defined` | Name mismatch or wrong scope | Match the Script Include name; check scope access |
| `new X()` returns an object without methods | `prototype` not assigned correctly | Use the standard `Class.create()` pattern |
| Client call fails | **Client callable** is unchecked | Enable it |
| Method not found | `sysparm_name` does not match the method | Use the exact method name |
| Unauthorized data returned | No server-side authorization | Check roles/ACLs inside the method |
| Global variable leaks between requests | Stored state on the class/global object | Keep methods stateless or use instance fields |
| Slow calls | Heavy queries in a client-callable method | Cache, aggregate, and return only what is needed |
| Scoped API errors | Used a global-only method | Use the scoped equivalent |

---

## CAD Exam Essentials

1. A Script Include is **server-side** and reusable across Business Rules, UI Actions, Scheduled Jobs, and other includes.
2. The standard class pattern is `Class.create()` plus a `prototype`.
3. `initialize` is the constructor.
4. `type` is a naming convention used in logs/debugging.
5. **Client callable** plus `AbstractAjaxProcessor` enables `GlideAjax`.
6. Client-callable methods read parameters with `this.getParameter('sysparm_...')`.
7. Return a **string**; serialize objects with `JSON.stringify()`.
8. Marking an include client-callable exposes its methods; authorize on the server.
9. Script Includes can be scoped to one application or shared across scopes.
10. `Object.extendsObject()` supports inheritance.
11. Keep Script Includes stateless when possible.
12. Complex Business Rule logic should live in a Script Include, not in the rule.

---

## Practice

1. Create an `IncidentUtils` Script Include with `isCritical()` and `getOpenCount()`.
2. Call it from a Before Business Rule.
3. Create a client-callable `CallerLookup` that returns a user's department.
4. Call it from an `onChange` script and handle an empty response.
5. Add a role check inside the client-callable method.
6. Convert a duplicated validation from two Business Rules into one Script Include.
7. Explain the difference between a class Script Include and a singleton utility.

---

## Recap

Script Includes are the reusable server layer of a ServiceNow application. Use the class pattern for stateful services, a singleton for stateless helpers, and `AbstractAjaxProcessor` when the browser needs to call in. Keep methods focused, authorize client-callable entry points, and test with realistic users. A good Script Include makes the rest of the application smaller.
