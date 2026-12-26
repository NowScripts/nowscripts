---
title: "Application Scope and Cross-Scope Access"
description: "Understand how application scope isolates tables and scripts, when to use the global prefix, and how to debug scope-related failures."
difficulty: "Intermediate"
order: 2
tags: ["ServiceNow", "JavaScript", "Application Scope", "Architecture", "Security"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Application Scope and Cross-Scope Access

Application scope is one of the most important architectural boundaries in ServiceNow, and one of the least visible when you are writing a script. Code that works in a global background script can fail in a scoped application with an error that sounds like a missing table or an undefined class. The cause is often scope, not syntax.

This lesson explains what scope controls, how scoped code reaches global APIs, and how to diagnose the errors that follow.

## What application scope is

Every custom application has a scope: a namespace that identifies the application and its artifacts. The documentation describes the default behavior clearly: a custom application can access and change its own tables and business logic, but other applications cannot unless you give them explicit permission.

Scope provides two things:

- **Isolation.** One application cannot accidentally change another application's tables or scripts.
- **Naming safety.** Two applications can define a Script Include with the same name without colliding, because the scope qualifies it.

A scoped application is not a separate database. It is a boundary around ownership and access. The records still live in the same instance, and a user's ACLs still apply.

## Global versus scoped

| Aspect | Global | Scoped |
| --- | --- | --- |
| Namespace | Shared global namespace | Application-specific namespace |
| Access to its own artifacts | Yes | Yes |
| Access from other scopes | Yes, by default for global APIs | Only when explicitly allowed |
| Naming collisions | Possible | Avoided by the namespace |
| Wildcard ACLs | Can create | Restricted; wildcard table rules are global only |

Global code is convenient and dangerous: it can read and change data across the instance. The documentation recommends using scoped applications for new tables and considering moving old ones into scopes, because global apps can alter data you did not intend to alter.

A practical default:

- Put new application logic and new tables in a scoped application.
- Use global scope for platform-wide utilities that genuinely need to be available everywhere.
- Keep the cross-scope surface small and documented.

## How scoped code reaches global APIs

A scoped script cannot see the global namespace directly. It reaches global APIs through the `global.` prefix.

```javascript
// In a scoped application
var query = new global.GlideQuery('incident');
var processor = Object.extendsObject(global.AbstractAjaxProcessor, {});
```

This is not optional decoration. Without the prefix, the name may resolve to a scoped class with the same name or fail with "is not defined."

Common examples:

| API | Scoped reference |
| --- | --- |
| GlideQuery | `global.GlideQuery` |
| AbstractAjaxProcessor | `global.AbstractAjaxProcessor` |
| A global Script Include | `global.MyGlobalUtil` |
| A global constant or function | `global.MY_CONSTANT` |

Some platform APIs are available directly in scoped scripts with scoped variants, such as `GlideRecord`, `GlideSystem` (`gs`), and `GlideDateTime`. Others require the prefix because they are global-only.

## Script Include access

A Script Include has an **Accessible from** setting:

- **All application scopes** — other applications can call it.
- **This application scope only** — only the owning application can call it.

For cross-scope calls, the **API Name** is the internal name used by the caller. A global Script Include called from a scoped app is referenced as `global.ApiName`.

Two rules prevent most scope bugs:

1. If another application must call the include, set **Accessible from: All application scopes** and document the API.
2. If only the owning application needs it, keep it private. Do not widen access to make a single caller work.

A Script Include that is client callable has an additional access path. The client-callable flag makes it reachable from the browser; it does not replace the ACL that controls who may execute it.

## Table access

Tables have an **Accessible from** setting as well. A scoped application can access its own tables by default. A table in another scope is visible only if it is marked accessible to all scopes, or if the platform exposes it as a global table.

When a scoped script queries a table it cannot see, the failure may look like:

- "Table not found" or "Invalid table."
- An empty result set.
- A permission error that mentions the table rather than the scope.

Before rewriting the query, confirm the table's scope and access setting. A table that exists in the UI can still be inaccessible to your application.

## ACLs and scope

ACL behavior is scope-sensitive. The documentation states:

- You can create an ACL for an object that is in the same scope as the ACL.
- You can create an ACL for a field that is in the same scope as the ACL.
- If the table is in the same scope, you can use a script to evaluate conditions. If the table is in a different scope, you cannot.
- You cannot create or modify ACLs for objects in a different scope, including adding a role to an ACL in a different scope.
- You can create wildcard table rules (`*`) only in the global scope.
- You can create wildcard field rules (`*`) only for tables in the same scope as the ACL.

That means a scoped application owns the security rules for its own tables. It cannot quietly loosen the rules on a table it does not own. If an integration needs broader access, the fix belongs with the table owner, not in a cross-scope ACL edit.

## Platform behaviors that change in a scoped app

Scope changes more than visibility. Documented examples:

- `GlideDateTime.addDays()` is not available in scoped applications; use `addDaysLocalTime()` or `addDaysUTC()`.
- `GlideQuery` requires the `com.sn_glidequery` plugin and is referenced as `global.GlideQuery` in a scoped app.
- `GlideAjax` calls to a client-callable Script Include must respect the include's scope and ACL.
- A `RESTMessageV2` constructor can throw if the REST Message record is not visible because of scope.
- Event registry tables must be in the same scope as the event.

These are not random inconsistencies. They follow from the boundary: scoped code can only use what the platform or the owning application exposes.

## Diagnosing scope errors

When code works in **Scripts - Background** but fails in a scoped app, work through this list:

1. **Is the class or table defined in this scope?**
   Check the application picker and the record's **Application** field.
2. **Does the caller use the `global.` prefix where required?**
   A missing prefix is the most common cause of "is not defined."
3. **Is the Script Include accessible from all scopes?**
   If not, the caller cannot see it even if the name is correct.
4. **Is the table accessible from this scope?**
   A table can exist and still be closed to your application.
5. **Does the REST Message or event registry record belong to a visible scope?**
   Records that are out of scope may be invisible to the constructor or the event engine.
6. **Does the ACL allow a script condition across scopes?**
   Cross-scope table ACLs cannot use script conditions.

Log the current scope while debugging:

```javascript
gs.info('Current application scope: ' + gs.getCurrentApplicationName());
```

Do not leave that log in production unless it is useful for support.

## Designing across scopes

A clean cross-scope design has a small, intentional interface.

**Expose a Script Include, not a table.** If another application needs behavior, give it a method:

```javascript
// Global or shared scope
var IncidentQueryApi = Class.create();

IncidentQueryApi.prototype = {
    initialize: function () {},

    getOpenCount: function () {
        var ga = new GlideAggregate('incident');
        ga.addQuery('active', true);
        ga.addAggregate('COUNT');
        ga.query();

        return ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) : 0;
    },

    type: 'IncidentQueryApi'
};
```

A scoped caller uses `global.IncidentQueryApi`. The caller gets a count, not unrestricted access to the incident table.

**Return plain data.** Cross-scope calls should return strings, numbers, booleans, arrays, and plain objects. Avoid returning `GlideRecord` objects across a boundary; the caller may not be able to use them, and the object holds a database cursor longer than necessary.

**Validate at the boundary.** The shared API should validate its inputs even if the caller is another internal application. A scope boundary is still an interface.

**Document the contract.** Record which methods are public, what they return, and which scopes may call them. When the API changes, callers need to know.

## Scope and delegated development

Scope also enables delegated development: an application owner can grant another team the ability to work on that application without giving them global administrative access. That only works if the application is properly scoped and its artifacts are not mixed into global.

If you find yourself repeatedly widening scope to make a feature work, the design may be fighting the boundary. Consider whether the shared logic belongs in a dedicated application with a clear API, rather than in global.

## A review checklist

- [ ] Is new application logic in a scoped application?
- [ ] Are cross-scope calls limited to documented Script Includes or APIs?
- [ ] Does scoped code use `global.` for global APIs?
- [ ] Are Script Includes private unless another scope genuinely needs them?
- [ ] Are table access settings intentional?
- [ ] Are ACLs owned by the same scope as the object?
- [ ] Are cross-scope return values plain data?
- [ ] Is the scope of each REST Message and event registry record correct?
- [ ] Has the code been tested from the actual application scope, not only from a global background script?

## Key takeaways

- Application scope isolates an application's tables and logic and prevents naming collisions.
- Scoped code reaches global APIs through the `global.` prefix.
- Script Includes and tables have explicit cross-scope access settings.
- ACLs are scope-sensitive; cross-scope ACLs cannot use script conditions.
- `addDays()` is unavailable in scoped apps; use the local or UTC variant.
- `GlideQuery` is `global.GlideQuery` in a scoped app.
- REST Message and event registry records must be visible to the calling scope.
- Expose behavior through a small Script Include API instead of widening table access.
- Test from the real scope, not only from a global background script.

## Check your understanding

1. What does application scope isolate, and what does it not isolate?
2. Why does scoped code use `global.GlideQuery` instead of `GlideQuery`?
3. What does the **Accessible from** setting on a Script Include control?
4. Why can a scoped application not add a script condition to an ACL on another scope's table?
5. Why is returning a `GlideRecord` across a scope boundary a poor design?
6. How would you diagnose a "table not found" error that only happens in a scoped app?

## Official documentation

- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [ACLs in scoped applications](https://www.servicenow.com/docs/r/australia/platform-security/access-control/exploring-access-control-list.html)
- [Script includes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptIncludes.html)
- [GlideQuery API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/GlideQueryGlobalAPI.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
