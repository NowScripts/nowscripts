---
title: "GlideUser (g_user) API: Complete Properties and Role Checks"
description: "Use g_user to read the current user's identity and roles without a database query. Covers all 11 documented properties and methods, admin vs. exact role checks, and safe client-side patterns."
difficulty: "Beginner"
order: 3
tags: ["ServiceNow Development", "GlideUser", "g_user", "Client Scripts", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideUser (`g_user`): Complete Properties and Role Checks

`g_user` is the client-side object that describes the **currently logged-in user**. ServiceNow injects it into the browser session with the page, so reading a name, `sys_id`, or role does not require `GlideAjax`, a REST call, or a `sys_user` query.

Use `g_user` for user experience: greeting the user, defaulting the caller/requested-for field, hiding a control the user should not need, or showing a guidance message. Do **not** use it as a security boundary. A determined user can modify client-side JavaScript or call an API directly. Real protection belongs in ACLs, Data Policies, and server-side checks.

This lesson covers **all 11 documented GlideUser members** in the Yokohama API reference: four properties and seven methods.

---

## Where `g_user` Is Available

| Context | Available? | Notes |
|---|---|---|
| Client Scripts (`onLoad`, `onChange`, `onSubmit`) | Yes | The most common use |
| Scripted UI Policies | Yes | Role-based form behavior |
| UI Action client scripts | Yes | Role-aware buttons and validation |
| Service Portal widgets | Yes | Available in the portal client runtime |
| Business Rules / Script Includes | No | Use `gs.getUser()` or `gs.hasRole()` on the server |
| Scheduled Jobs / REST | No | There is no browser session |

> **Server-side counterpart:** `gs.getUser()` returns a server-side `GlideUser` object. `gs.getUserID()`, `gs.getUserName()`, and `gs.hasRole()` are shortcuts for the same information.

---

## Key Properties and Methods

### Properties

`g_user` exposes four plain properties. They are already in memory; reading them is effectively free.

| Property | Type | What it contains | Example |
|---|---|---|---|
| `g_user.userID` | String | The `sys_id` of the current user's `sys_user` record | `'6816f79cc0a8016401c5a33be04be441'` |
| `g_user.userName` | String | The login/user name, not the display name | `'beth.anglin'` |
| `g_user.firstName` | String | The user's first name | `'Beth'` |
| `g_user.lastName` | String | The user's last name | `'Anglin'` |

```javascript
function onLoad() {
    // Pre-populate the requested-for field on a new record.
    if (g_form.isNewRecord()) {
        var fullName = g_user.firstName + ' ' + g_user.lastName;
        g_form.setValue('requested_for', g_user.userID, fullName);
    }

    console.log('Logged in as ' + g_user.userName + ' (' + g_user.userID + ')');
}
```

### Methods

| Method | Returns | What it does | Important detail |
|---|---|---|---|
| `getFullName()` | String | Returns the first and last name together | Equivalent to `firstName + ' ' + lastName`; no middle name guarantee |
| `getClientData(key)` | String or `null` | Reads a client-data value | Values come from `g_user.setClientData()` or server-side `GlideSession.putClientData()` |
| `setClientData(key, value)` | Void | Stores a client-data key/value pair | Client-side session convenience; do not treat it as secure storage |
| `hasRole(role, includeDefaults)` | Boolean | True if the user has the role **or is an admin** | `includeDefaults` adds `snc_internal`/`snc_external`; default `false` |
| `hasRoleExactly(role, includeDefaults)` | Boolean | True only if the user has the exact role | Does **not** return true just because the user is an admin; does not count inherited group roles |
| `hasRoleFromList(roles, includeDefaults)` | Boolean | True if the user has at least one role in a comma-separated list, or is an admin | `roles` is a string such as `'itil,change_manager'` |
| `hasRoles(includeDefaults)` | Boolean | True if the user has at least one role | Useful for distinguishing fulfillers from pure end users |

#### What `includeDefaults` actually means

`includeDefaults` is **not** an "include admin" switch. It controls whether ServiceNow's built-in default roles are considered:

- `snc_internal` — an internal (employee) user
- `snc_external` — an external (customer/partner) user

The default is `false`. Pass `true` only when you specifically need to detect those default roles.

```javascript
// Is this an internal employee?
var isInternal = g_user.hasRole('snc_internal', true);

// Is this an external user?
var isExternal = g_user.hasRole('snc_external', true);
```

#### `hasRole` vs. `hasRoleExactly`

| Check | Admin user | Role assigned directly | Role inherited through a group | `snc_internal` with defaults |
|---|---|---|---|---|
| `hasRole('itil')` | True | True | True | Only with `includeDefaults = true` |
| `hasRoleExactly('itil')` | False (unless explicitly assigned) | True | False | Only with `includeDefaults = true` |
| `hasRoleFromList('itil,change_manager')` | True | True if either role matches | True if either role is inherited | Only with defaults |
| `hasRoles()` | True | True | True | Only with defaults |

The practical rule:

- Use `hasRole()` for "can this user do the job?" checks, because admins should usually pass.
- Use `hasRoleExactly()` when you need to know whether the role is explicitly assigned, such as auditing role ownership or building an approval matrix.
- Never use either method as the only protection for a sensitive operation.

```javascript
function onLoad() {
    var isChangeManager = g_user.hasRole('change_manager');

    if (g_form.getValue('type') === 'emergency' && !isChangeManager) {
        g_form.setReadOnly('state', true);
        g_form.showFieldMsg(
            'state',
            'Only Change Managers can advance an Emergency change.',
            'error'
        );
    }
}
```

---

## Client Data: Passing Values Between Server and Client

`g_user.getClientData()` reads two kinds of values:

1. Values written on the client with `g_user.setClientData(key, value)`.
2. Values written on the server with `gs.getSession().putClientData(key, value)`.

Client data is **session-scoped**. It survives navigation within the session and is cleared when the session ends. It is not a database and should not hold large payloads.

```javascript
// Server side: Display Business Rule on incident.
(function executeRule(current, previous) {
    gs.getSession().putClientData(
        'caller_vip',
        current.caller_id.vip ? 'true' : 'false'
    );
})(current, previous);
```

```javascript
// Client side: onLoad Client Script.
function onLoad() {
    if (g_user.getClientData('caller_vip') === 'true') {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
        g_form.setLabelOf('short_description', 'Executive summary');
    }
}
```

```javascript
// Client side: store a value for later in the same session.
g_user.setClientData('wizard_step', '2');
var step = g_user.getClientData('wizard_step'); // '2'
```

> **Security warning:** client data is visible to the browser. Never store secrets, API keys, or authorization decisions there. Use it for display hints, not access control.

---

## Practical Patterns

### Pattern 1: Default the caller to the current user

```javascript
function onLoad() {
    if (g_form.isNewRecord() && g_form.getValue('caller_id') === '') {
        g_form.setValue('caller_id', g_user.userID, g_user.getFullName());
    }
}
```

### Pattern 2: Show a role-specific message, not a role-specific security rule

```javascript
function onLoad() {
    if (g_user.hasRole('problem_manager')) {
        g_form.addInfoMessage('You can promote this incident to a Problem.');
    }
}
```

### Pattern 3: Distinguish end users from fulfillers

```javascript
function onLoad() {
    if (!g_user.hasRoles()) {
        // Pure end user: hide internal-only fields.
        g_form.setDisplay('assignment_group', false);
        g_form.setDisplay('work_notes', false);
    }
}
```

### Pattern 4: Audit explicit role assignment

```javascript
function onLoad() {
    // For an audit screen, check the exact role rather than admin bypass.
    var explicitlyAssigned = g_user.hasRoleExactly('snc_internal', true);
    g_form.setValue('u_internal_user_verified', explicitlyAssigned ? 'true' : 'false');
}
```

---

## Common Pitfalls and Fixes

| Mistake | Why it fails | Correct approach |
|---|---|---|
| Treating `g_user.hasRole()` as security | The browser can be manipulated; APIs bypass the UI | Enforce with ACLs and server-side checks |
| Passing `false` to `hasRole()` to "exclude admin" | The second parameter controls default `snc_*` roles, not admin | Use `hasRoleExactly()` when admin must not pass |
| Querying `sys_user` to get the current user's name | Unnecessary server call | Read `g_user.firstName`, `lastName`, `userID` |
| Using `g_user.userName` as a display name | It is the login ID | Use `getFullName()` or `firstName + ' ' + lastName` |
| Storing tokens in `setClientData()` | Client data is visible in the browser | Keep secrets server-side |
| Expecting `g_user` in a Business Rule | It is a client-side global | Use `gs.getUser()` / `gs.hasRole()` |
| Assuming `hasRoleExactly()` includes group roles | It checks explicit assignment | Use `hasRole()` for inherited access checks |

---

## CAD Exam Essentials

1. `g_user` is **client-side** and contains the current user's identity and roles.
2. `g_user.userID` is the `sys_id`; `g_user.userName` is the login name; `getFullName()` returns the display name.
3. `hasRole()` returns true for admins and inherited roles.
4. `hasRoleExactly()` does not grant an automatic admin pass and does not count group inheritance.
5. `hasRoleFromList()` checks a comma-separated list and returns true if any role matches.
6. `includeDefaults` refers to `snc_internal`/`snc_external`, and defaults to `false`.
7. `getClientData()` reads values from `setClientData()` or `GlideSession.putClientData()`.
8. Role checks in the browser are UX controls, not security controls.
9. Use `g_user` instead of a `sys_user` query for the current user's basic identity.
10. On the server, use `gs.getUser()`, `gs.getUserID()`, `gs.getUserName()`, and `gs.hasRole()`.

---

## Practice

1. Write an `onLoad` script that defaults `caller_id` to the current user on new incidents.
2. Write a script that shows an info message only to users with the `problem_manager` role.
3. Explain why `g_user.hasRole('itil')` can return true for an admin who was never assigned `itil`.
4. Write a role check that must not pass for an admin, and explain which method you chose.
5. Pass a VIP flag from a Display Business Rule to an `onLoad` script using `putClientData()` and `getClientData()`.

---

## Recap

`g_user` is a small, fast API: four properties and seven methods. Its value is convenience, not security. Read identity directly, use `hasRole()` for broad access checks, use `hasRoleExactly()` for explicit assignment checks, and remember that `includeDefaults` is about the platform's `snc_*` roles. When the decision must survive a REST call or a crafted request, move it to the server.
