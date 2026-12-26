---
title: "Client vs. Server JavaScript"
description: "Learn where JavaScript runs on the ServiceNow AI Platform, which APIs are available in each environment, and how to choose the right scripting surface."
difficulty: "Beginner"
order: 1
tags: ["ServiceNow", "JavaScript", "Client Scripts", "Server Scripts"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Client vs. Server JavaScript

ServiceNow does not have one JavaScript environment. It has several. A script that runs when an incident form loads is executing in the user's browser. A script that runs when the same incident is inserted is executing on the platform server, close to the database. The two environments have different APIs, different security rules, and different performance costs.

Choosing the wrong environment is one of the most common reasons a ServiceNow script "works" in a background test but fails on a form, or works on a form but can be bypassed by a list edit or a REST call.

This lesson gives you the mental model. The rest of the track builds on it.

## Two execution environments

| | Client-side JavaScript | Server-side JavaScript |
| --- | --- | --- |
| Runs in | The user's browser | The ServiceNow application server / database tier |
| Typical surfaces | Client Scripts, UI Actions, UI Scripts, catalog client scripts | Business Rules, Script Includes, Scheduled Jobs, Scripted REST APIs, background scripts |
| Form access | `g_form` (GlideForm) | `current`, `previous`, `GlideRecord` |
| Data access | Values already on the form, or server data requested through GlideAjax | Glide server APIs, including `GlideRecord`, `GlideAggregate`, `GlideSystem` |
| Browser objects | `window`, `document`, and browser devtools are available | `window` and `document` are not available |
| Security role | User experience only; never a security boundary | Can enforce data rules; still must respect ACLs and scope |

The platform documentation is explicit that server scripts run on the server or database and use server-side Glide APIs, while client-side scripting runs in the browser when client-based events occur. It also states that common browser objects such as the DOM and `Window` are not available to server scripts. Those two facts explain most of the differences you will encounter.

> [!IMPORTANT]
> Client-side validation is for user experience. It does not protect data. A user can bypass a client script with a list edit, an import, a web service call, or browser tools. Protect data with ACLs, data policies, and server-side validation.

## What runs on the client

Client scripts run in the browser when a form loads, a field changes, or a form is submitted. They can hide fields, make fields mandatory, set values, add choice options, and show messages. The platform describes these as form-optimization tasks, not access-control tasks.

Typical client-side surfaces include:

- **Client Scripts** with `onLoad()`, `onChange()`, `onSubmit()`, and `onCellEdit()` handlers.
- **UI Actions** that run client-side code from a button or link.
- **UI Scripts** that package reusable client-side functions.
- **Catalog client scripts** for service catalog items and variable sets.

Client-side code can use the client Glide API, including `g_form`, `g_user`, `g_scratchpad`, and `GlideAjax`. It cannot use the full server-side Glide API. The client is also a hostile environment: the user controls the browser, the network, and the JavaScript console.

A client script should answer questions such as:

- Should this field be visible for the selected category?
- Should this field become mandatory when the state changes?
- Should the user see a warning before submitting?
- Should a value be copied from one field to another?

It should not be the only thing preventing a user from writing a restricted value.

## What runs on the server

Server scripts run on the platform server. They can query and modify records, call other script includes, queue events, run scheduled work, and expose REST endpoints. The server-side Glide APIs include `GlideRecord`, `GlideAggregate`, `GlideSystem` (`gs`), `GlideDateTime`, `GlideElement`, and many others.

Typical server-side surfaces include:

- **Business Rules**, which run before or after record operations, or when a record is displayed or queried.
- **Script Includes**, which store reusable server-side functions and classes.
- **Scheduled Jobs**, which run scripts on a schedule.
- **Scripted REST APIs**, which expose custom HTTP endpoints.
- **Background scripts**, which administrators use to run ad hoc server code from the Scripts - Background module.
- **Script actions**, which run in response to system events.

Server-side code has more power, so it also has more responsibility. It must be written for the correct application scope, it must not assume that the current user can read every record, and it must avoid expensive queries in loops.

## Choosing the right surface

Use the following decision table as a starting point.

| Requirement | Best starting point | Why |
| --- | --- | --- |
| Change a field's visibility, mandatory state, or options on a form | UI Policy, then Client Script | UI policies handle common form behavior without code; client scripts are for logic a UI policy cannot express |
| Validate a form before the user submits | Client Script `onSubmit()` plus a server-side rule | Client validation improves UX; the server rule protects the data |
| Enforce a value or relationship for every insert/update, including imports and APIs | Business Rule (before) or data policy | Business rules run for record operations regardless of the UI |
| Reuse server-side logic across business rules, REST APIs, and jobs | Script Include | Script includes load on request and avoid duplicated code |
| Query a table from the browser | GlideAjax calling a client-callable Script Include | The server performs the query and returns only the needed value |
| Run work later or on a schedule | Scheduled Job or asynchronous Business Rule / event | Keeps the user's transaction fast |
| Expose an API to another system | Scripted REST API | Provides a controlled HTTP contract with ACLs and documentation |
| Send data to an external system | Outbound REST with `RESTMessageV2` | Runs server-side and can use credential records |

A useful rule: **if the requirement is about what the user sees, start on the client; if it is about what the database accepts, start on the server.**

## A paired example

Suppose the business rule is: "When an incident is assigned to a group, the assignment group's manager must be notified."

The client can improve the experience by showing a message when the assignment group changes:

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) {
        return;
    }

    g_form.addInfoMessage('Assignment group changed. The group manager will be notified.');
}
```

But the client script cannot guarantee the notification, because the assignment could happen through an import, a flow, or a REST call. The server-side Business Rule is the reliable place for the actual work:

```javascript
(function executeRule(current, previous) {
    if (!current.assignment_group.changes()) {
        return;
    }

    gs.eventQueue(
        'incident.assignment_group.changed',
        current,
        current.assignment_group.toString(),
        current.assignment_group.manager.toString()
    );
})(current, previous);
```

The client script improves the form. The Business Rule enforces the process. Both are useful, and neither replaces the other.

## Scope and sandbox boundaries

Two more boundaries matter before you write production code.

**Application scope.** A scoped application protects its files and data from other applications. Code in a scoped app may not be able to see a table, script include, or API from another scope unless cross-scope access is granted. The platform documentation describes application scope as a way to prevent applications from interfering with each other. Scope problems often look like "the table does not exist" or "the script include is undefined," even though the record is present.

**Script sandbox.** Some server-side scripts run in a restricted sandbox that limits which APIs are available. The script sandbox evaluator blocks methods such as `GlideRecord.insert()`, `GlideRecord.update()`, `GlideRecord.deleteRecord()`, and several `gs` methods. If a script works in a background script but fails in a sandboxed context, check the restricted-method list before assuming a syntax error.

## Key takeaways

- Client-side JavaScript runs in the browser and uses `g_form` and other client APIs.
- Server-side JavaScript runs on the platform and uses Glide server APIs such as `GlideRecord` and `gs`.
- Client-side validation is not security. Use ACLs, data policies, and server-side rules to protect data.
- Business Rules run for record operations regardless of whether the change came from a form, a list, an import, or an API.
- Script Includes are the reusable server-side building block.
- Application scope and the script sandbox can change which APIs are available.

## Check your understanding

1. A developer writes an `onSubmit()` client script that blocks an incident from being saved when the short description is empty. A user imports incidents from a spreadsheet and the empty descriptions are accepted. Why?
2. You need to query the `incident` table from a form and display the caller's department. Should you use `g_form.getReference()` or GlideAjax? Explain the trade-off.
3. A background script calls `GlideRecord.insert()` and works. The same code fails when called from a sandboxed script. What should you check first?

## Official documentation

- [Scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_Script.html)
- [Server-side scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ServerScripting.html)
- [Client-side scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-side-scripting-overview.html)
- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [Script sandbox evaluator](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-sandbox.html)
- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
