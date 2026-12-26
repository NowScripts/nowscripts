---
title: "Script Includes and Reusable Server Logic"
description: "Package server-side functions and classes in Script Includes, control scope and client access, and test reusable logic outside a Business Rule."
difficulty: "Intermediate"
order: 2
tags: ["ServiceNow", "JavaScript", "Script Includes", "Reuse", "Application Scope"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Script Includes and Reusable Server Logic

A Script Include stores server-side JavaScript that other scripts can call. It is the platform's main unit of server-side reuse. Instead of copying the same query or calculation into three Business Rules, you put it in a Script Include and call it from each rule, a Scripted REST API, a Scheduled Job, or a background script.

The platform documentation recommends Script Includes over global Business Rules because Script Includes are only loaded on request. They are also easier to test: you can instantiate one in a background script and call its methods directly.

## What a Script Include contains

A Script Include defines either:

- A **class** with methods, created with `Class.create()` and a prototype.
- A **function** (a classless, on-demand Script Include).

A class-based Script Include looks like this:

```javascript
var IncidentUtils = Class.create();

IncidentUtils.prototype = {
    initialize: function () {},

    getOpenCount: function () {
        var ga = new GlideAggregate('incident');
        ga.addQuery('active', true);
        ga.addAggregate('COUNT');
        ga.query();

        if (ga.next()) {
            return parseInt(ga.getAggregate('COUNT'), 10);
        }

        return 0;
    },

    type: 'IncidentUtils'
};
```

Call it from a Business Rule or background script:

```javascript
var utils = new IncidentUtils();
gs.info('Open incidents: ' + utils.getOpenCount());
```

The **Name** field must match the class name, the prototype name, and the `type` value. The documentation is explicit about this. A mismatch produces a Script Include that looks correct but cannot be instantiated.

A classless Script Include is a function whose name matches the **Name** field:

```javascript
function getOpenIncidentCount() {
    var ga = new GlideAggregate('incident');
    ga.addQuery('active', true);
    ga.addAggregate('COUNT');
    ga.query();

    if (ga.next()) {
        return parseInt(ga.getAggregate('COUNT'), 10);
    }

    return 0;
}
```

Use a class when you need state or several related methods. Use a function for a single reusable operation.

## Inheritance and AbstractAjaxProcessor

Script Includes can extend platform classes with `Object.extendsObject()`. The most common example is a client-callable Script Include that extends `AbstractAjaxProcessor`:

```javascript
var IncidentFormHelper = Class.create();

IncidentFormHelper.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {
    getSupportGroup: function () {
        var ciId = this.getParameter('sysparm_ci');

        if (!ciId) {
            return '';
        }

        var ci = new GlideRecordSecure('cmdb_ci');

        if (ci.get(ciId)) {
            return ci.getValue('support_group');
        }

        return '';
    },

    type: 'IncidentFormHelper'
});
```

In a scoped application, reference the platform base class as `global.AbstractAjaxProcessor`. The `global.` prefix is how scoped code reaches a global API.

Inheritance is useful, but do not extend a platform class just to look advanced. Use it when the base class provides behavior you actually need, such as the GlideAjax parameter and response handling.

## The Script Include form

The form fields control more than the script body:

| Field | What it does |
| --- | --- |
| **Name** | The class or function name; must match the script |
| **API Name** | Internal name used for out-of-scope access |
| **Client callable** (Glide AJAX enabled) | Makes the include reachable from client scripts, filters, and reference qualifiers |
| **Mobile callable** | Makes the include available to client scripts on mobile devices |
| **Sandbox enabled** | Makes the include available to sandboxed scripts; enable only when necessary |
| **Accessible from** | **All application scopes** or **This application scope only** |
| **Active** | Enables or disables the include |
| **Application** | The application that contains the include |

The documentation warns that Script Includes should only be made available to the script sandbox if necessary. Sandbox access expands the surface area of the include, and sandboxed scripts run with restrictions. Do not enable it by default.

## Client callable Script Includes

A client-callable Script Include is invoked from `GlideAjax`. It must:

- Extend `AbstractAjaxProcessor` (or provide the expected processor interface).
- Be marked **Client callable**.
- Have an ACL that controls who can call it.
- Validate every `sysparm_` parameter it receives.

The client-callable flag makes the include reachable. It is not authorization. The documentation states that Glide AJAX enabled Script Includes require that users satisfy an ACL associated with the Script Include.

```javascript
// Client
var ga = new GlideAjax('IncidentFormHelper');
ga.addParam('sysparm_name', 'getSupportGroup');
ga.addParam('sysparm_ci', ciSysId);
ga.getXMLAnswer(function (answer) {
    // use answer
});
```

```javascript
// Server: client-callable Script Include
getSupportGroup: function () {
    var ciId = this.getParameter('sysparm_ci');

    if (!ciId || ciId.length !== 32) {
        return '';
    }

    var ci = new GlideRecordSecure('cmdb_ci');

    if (ci.get(ciId)) {
        return ci.getValue('support_group');
    }

    return '';
}
```

For a full treatment of the client side, see the GlideAjax lesson in the client-scripting module.

## Scope and access

Application scope controls which applications can see the Script Include.

- **All application scopes** — any application can call it.
- **This application scope only** — only the current application can call it.

The **API Name** field is the internal name used when the include is called from an out-of-scope application. In a scoped application, global APIs are referenced with the `global.` prefix. For example, a scoped Scripted REST resource calls a global Script Include as `global.SampleDataUtil.getSampleJSON()` in the platform's own examples.

Scope problems often look like missing code:

- "IncidentUtils is not defined" may mean the include is not accessible from the current scope, not that the name is wrong.
- "The table does not exist" may mean the table is in another scope and not accessible.
- A client-callable include may work for an admin and fail for a user who does not satisfy its ACL.

When a Script Include behaves differently in a scoped app, check **Accessible from** and the caller's scope before rewriting the class.

## Loading behavior

Script Includes are loaded on request. That is why the documentation recommends them over global Business Rules: a global Business Rule loads for every transaction, while a Script Include loads when a script actually calls it.

The trade-off is that the first call in a request has a small loading cost. For most applications, the reuse and testability are worth it. If a function is called extremely often in a tight loop, consider whether the work can be batched instead of optimizing the include itself.

## Calling a Script Include from different surfaces

A well-named Script Include can be called from many places:

```javascript
// Business Rule
var utils = new IncidentUtils();
current.setValue('priority', utils.calculatePriority(current));
```

```javascript
// Scripted REST API resource
(function process(request, response) {
    var utils = new IncidentUtils();
    return { count: utils.getOpenCount() };
})(request, response);
```

```javascript
// Scheduled Job
var utils = new IncidentUtils();
gs.info('Open incidents: ' + utils.getOpenCount());
```

The documentation recommends putting shared logic in a Script Include rather than calling a Business Rule from a UI Action or a UI Action from a Scripted REST API. The Script Include becomes the single implementation, and each surface becomes a thin caller.

## Testing a Script Include

You can test a Script Include without triggering a Business Rule:

1. Open **System Definition > Scripts - Background**.
2. Instantiate the class or call the function.
3. Log the result.
4. Test edge cases: no records, missing input, a user without access, and a large result set.

```javascript
var utils = new IncidentUtils();
gs.info('Open incidents: ' + utils.getOpenCount());
```

If the Script Include calls `gs.addInfoMessage()`, remember that the message is a session message. It may not appear in a background script the way it appears on a form. Use `gs.info()` for test output.

## A practical example: a priority calculator

The following Script Include centralizes a rule that several surfaces need:

```javascript
var PriorityCalculator = Class.create();

PriorityCalculator.prototype = {
    initialize: function () {},

    calculate: function (impact, urgency) {
        var impactValue = parseInt(impact, 10);
        var urgencyValue = parseInt(urgency, 10);

        if (isNaN(impactValue) || isNaN(urgencyValue)) {
            return 3;
        }

        if (impactValue === 1 && urgencyValue === 1) {
            return 1;
        }

        if (impactValue <= 2 && urgencyValue <= 2) {
            return 2;
        }

        if (impactValue === 1 || urgencyValue === 1) {
            return 2;
        }

        return 3;
    },

    type: 'PriorityCalculator'
};
```

A Business Rule can call it:

```javascript
(function executeRule(current, previous) {
    var calculator = new PriorityCalculator();
    current.setValue(
        'priority',
        calculator.calculate(current.getValue('impact'), current.getValue('urgency'))
    );
})(current, previous);
```

A Scripted REST API can call the same method. A Scheduled Job can call it for a batch. The rule lives in one place, and every caller gets the same behavior.

## Key takeaways

- Script Includes store reusable server-side functions and classes.
- The Name field must match the class, prototype, and type (or the function name for a classless include).
- Script Includes load on request; prefer them over global Business Rules for shared logic.
- Use `Class.create()` and `Object.extendsObject()` for class-based includes.
- Client callable requires an ACL and input validation.
- Control access with **Accessible from** and the **API Name**.
- Enable sandbox access only when necessary.
- Test the include directly in **Scripts - Background** before calling it from a rule or API.
- Put shared logic in the include, not in a chain of scripts calling each other.

## Check your understanding

1. Why must the Script Include Name match the class, prototype, and type?
2. What does the client-callable flag do, and what does it not do?
3. Why are Script Includes preferred over global Business Rules?
4. How does application scope affect whether a Script Include can be called?
5. Why should sandbox access be enabled only when necessary?

## Official documentation

- [Script includes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptIncludes.html)
- [Business rules and script includes](https://www.servicenow.com/docs/r/australia/application-development/business-rules-and-script-includes.html)
- [GlideAjax API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideAjaxAPI.html)
- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
- [Script sandbox evaluator](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-sandbox.html)
