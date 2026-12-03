---
title: "GlideSession API: Complete Session, Client Data, and Impersonation Guide"
description: "Use GlideSession to inspect the active session, pass client data to g_user, detect impersonation, and diagnose time zones and languages. Covers all Global and Scoped methods."
difficulty: "Intermediate"
order: 5
tags: ["ServiceNow Development", "GlideSession", "Session", "putClientData", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideSession API: Complete Session, Client Data, and Impersonation Guide

`GlideSession` describes the **runtime state of the current connection**: who is logged in, the session language and time zone, the roles captured at login, whether the session is interactive, and the key/value data the server has pushed to the browser. You access it with `gs.getSession()`.

Do not confuse the three user-related APIs:

| API | Answers | Lifetime |
|---|---|---|
| `gs.getUser()` / `g_user` | Who is this user? What roles do they have? | Persistent user record |
| `GlideSession` / `gs.getSession()` | What is happening in this connection right now? | One session |
| `g_scratchpad` | What data did the server attach to this form load? | One form request |

This lesson covers all **8 Global GlideSession methods** plus the **6 Scoped-only additions** in the Yokohama API reference: 14 members total.

---

## Where GlideSession Runs

`GlideSession` is a **server-side** API. It is available in Business Rules, Script Includes, Scheduled Jobs, UI Actions, and Scripted REST APIs. Client scripts cannot call it directly; they read server-pushed values through `g_user.getClientData()`.

| Context | `gs.getSession()` available? | Notes |
|---|---|---|
| Business Rule | Yes | The most common place to call `putClientData()` |
| Script Include | Yes | Reusable session utilities |
| Scheduled Job | Yes, but non-interactive | `isInteractive()` is false |
| Scripted REST API | Yes, but non-interactive | Do not assume a browser session |
| Client Script | No | Use `g_user.getClientData()` |

---

## Key Properties and Methods

`GlideSession` has **no public properties**. Everything is a method. Scope notes: "Global" means documented on the Global GlideSession page; "Scoped" means documented on the Scoped page. Most scoped methods are also usable in Global scripts, but verify in your release.

| Method | Scope | What it does | Practical notes |
|---|---|---|---|
| `putClientData(paramName, paramValue)` | Global + Scoped | Stores a string value in the session for the client | The primary server-to-client data bridge; retrieved with `g_user.getClientData()` |
| `getClientData(paramName)` | Global + Scoped | Reads a value previously stored with `putClientData()` | Returns a string or `null`; values are session-scoped |
| `clearClientData(paramName)` | Global | Removes one client-data key | Use to avoid stale values across forms |
| `getLanguage()` | Global + Scoped | Returns the session language code | For example, `en`; useful for translated messages |
| `getRoles()` | Global | Returns a comma-separated list of roles captured at login | Does not reflect role changes made during the session until re-login |
| `getTimeZoneName()` | Global + Scoped | Returns the session time zone name | For example, `America/New_York` |
| `isInteractive()` | Global + Scoped | True for a browser/user session | False for scheduled jobs, REST, and background workers |
| `isLoggedIn()` | Global + Scoped | True when the session is authenticated | False for public/guest access |
| `getClientIP()` | Scoped | Returns the client IP address | Useful for audit and diagnostics; consider proxies |
| `getCurrentApplicationId()` | Scoped | Returns the application selected in the application picker | Scope-aware diagnostics |
| `getCurrentDomainID()` | Scoped | Returns the current domain `sys_id` | Domain-separated instances |
| `getSessionToken()` | Scoped | Returns the session token | Sensitive; never log or expose it |
| `getUrlOnStack()` | Scoped | Returns the previous URL on the navigation stack | `null` when the stack is empty |
| `isImpersonating()` | Scoped | True when an admin is impersonating another user | Important for sensitive approvals and audits |

```javascript
var session = gs.getSession();

gs.info('Language: ' + session.getLanguage());
gs.info('Time zone: ' + session.getTimeZoneName());
gs.info('Interactive: ' + session.isInteractive());
gs.info('Logged in: ' + session.isLoggedIn());
gs.info('Roles at login: ' + session.getRoles());
```

---

## Client Data: The Server-to-Client Bridge

`putClientData()` is the standard way to pass a small server-calculated value to a Client Script without an extra `GlideAjax` call. The value is stored in the session and read with `g_user.getClientData()`.

### Server side: Display Business Rule

```javascript
(function executeRule(current, previous) {
    var session = gs.getSession();

    // Keep values small: strings, flags, short IDs.
    session.putClientData('caller_is_vip', current.caller_id.vip ? 'true' : 'false');
    session.putClientData('caller_tier', current.caller_id.u_support_tier || 'standard');
})(current, previous);
```

### Client side: onLoad Client Script

```javascript
function onLoad() {
    if (g_user.getClientData('caller_is_vip') === 'true') {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
        g_form.setLabelOf('short_description', 'Executive summary');
    }

    var tier = g_user.getClientData('caller_tier');
    if (tier === 'platinum') {
        g_form.setValue('priority', '1');
    }
}
```

### Clearing a value

```javascript
// Server side: remove a stale flag before setting a new one.
var session = gs.getSession();
session.clearClientData('caller_is_vip');
session.putClientData('caller_is_vip', 'false');
```

### Lifecycle and scope

| Property | Behavior |
|---|---|
| **Scope** | Session-wide, not form-specific |
| **Lifetime** | Until overwritten, cleared, or the session ends |
| **Data type** | Strings (convert booleans/numbers deliberately) |
| **Visibility** | Readable by the browser; never store secrets |
| **Size** | Keep small; do not store JSON blobs or query results |

> **`putClientData()` vs. `g_scratchpad`:** `g_scratchpad` is request-scoped and is rebuilt on every form load. `putClientData()` persists across forms and navigations in the same session. Use `g_scratchpad` for form-specific data and `putClientData()` for session-level flags.

---

## Impersonation Detection

Impersonation is a powerful administrative feature, but it creates audit and approval risk. A sensitive action performed while impersonating can look like the target user did it. Check the impersonation state before approvals, financial actions, or destructive operations.

```javascript
// Portable check: works in Global scripts and does not depend on the scoped-only method.
function isImpersonating() {
    return !!gs.getImpersonatingUserName();
}

// Before Business Rule on sysapproval_approver.
(function executeRule(current, previous) {
    if (isImpersonating()) {
        gs.addErrorMessage('Approvals cannot be recorded while impersonating another user.');
        current.setAbortAction(true);
    }
})(current, previous);
```

> **Availability note:** `isImpersonating()` is documented on the Scoped GlideSession page. In a Global script, use `gs.getImpersonatingUserName()` as shown above; it returns the impersonating user's name, or `null` when no impersonation is active.

---

## Session Diagnostics and Context

### Distinguish interactive from background work

```javascript
if (gs.getSession().isInteractive()) {
    gs.addInfoMessage('Your request has been queued.');
} else {
    gs.info('Background request queued.');
}
```

Never call `addInfoMessage()` or `putClientData()` in a scheduled job or inbound REST call and expect a user to see it. There is no browser session.

### Read the navigation stack

```javascript
var previousUrl = gs.getSession().getUrlOnStack();
if (previousUrl) {
    gs.info('User came from: ' + previousUrl);
}
```

### Domain-aware logic

```javascript
var domainId = gs.getSession().getCurrentDomainID();
gs.info('Current domain: ' + domainId);
```

### Role snapshot vs. live roles

```javascript
// Captured at login; may be stale after a role change.
var rolesAtLogin = gs.getSession().getRoles();

// Prefer a direct role check for authorization.
if (gs.hasRole('change_manager')) {
    // ...
}
```

---

## Practical Patterns

### Pattern 1: Pass a server-calculated flag to the form

```javascript
// Display Business Rule
gs.getSession().putClientData('has_open_problems', String(hasOpenProblems(current.caller_id)));
```

```javascript
// onLoad
if (g_user.getClientData('has_open_problems') === 'true') {
    g_form.addInfoMessage('This caller has open problem records.');
}
```

### Pattern 2: Clear session data when the context changes

```javascript
// Before updating the caller, remove data that belonged to the old caller.
var session = gs.getSession();
session.clearClientData('caller_is_vip');
session.clearClientData('caller_tier');
```

### Pattern 3: Audit impersonated actions

```javascript
(function executeRule(current, previous) {
    if (gs.getImpersonatingUserName()) {
        gs.warn(
            'Impersonated update to {0} by {1} (impersonating {2})',
            current.getValue('number'),
            gs.getImpersonatingUserName(),
            gs.getUserName()
        );
    }
})(current, previous);
```

### Pattern 4: Localize a session message

```javascript
var session = gs.getSession();
if (session.getLanguage() === 'fr') {
    gs.addInfoMessage('Votre demande a été enregistrée.');
} else {
    gs.addInfoMessage('Your request has been recorded.');
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Client Script reads `null` from `getClientData()` | Server value was never set, was cleared, or the key is misspelled | Check the exact key and set it in a Display Business Rule |
| Client data leaks between records | Session-scoped values persist after navigation | Clear or overwrite keys when the context changes |
| A background job "shows" a message that nobody sees | `isInteractive()` is false | Use email, notifications, or a record update instead |
| Role changes do not appear in `getRoles()` | The role list is captured at login | Re-login or use a live `hasRole()` check |
| Impersonated approvals pass unnoticed | No impersonation check | Gate sensitive actions with `isImpersonating()` |
| Session token appears in logs | `getSessionToken()` was logged | Never log tokens; treat them as credentials |
| Large payload stored in client data | Tried to pass a full record or JSON blob | Pass a small key or ID and fetch details with `GlideAjax` |
| `isInteractive()` used as a security check | It describes the session type, not authorization | Use ACLs and role checks |

---

## CAD Exam Essentials

1. `GlideSession` is obtained with `gs.getSession()` and is **server-side**.
2. `putClientData(key, value)` on the server is read with `g_user.getClientData(key)` on the client.
3. Client data is **session-scoped** and string-based; clear it when the context changes.
4. `g_scratchpad` is request-scoped; `putClientData()` is session-scoped.
5. `isInteractive()` is false in scheduled jobs, REST, and background workers.
6. `getRoles()` returns a comma-separated snapshot from login and can be stale.
7. `isImpersonating()` is the scoped method for detecting admin impersonation.
8. `getTimeZoneName()` and `getLanguage()` describe the session, not the user record.
9. `getSessionToken()` and `getClientIP()` are scoped methods; treat the token as sensitive.
10. `GlideSession` is not a security boundary; use ACLs and server-side checks.

---

## Practice

1. Write a Display Business Rule that passes a caller's VIP status to an `onLoad` Client Script.
2. Clear the VIP flag when the caller changes, then set it for the new caller.
3. Write a Before Business Rule that blocks approvals while impersonating.
4. Explain the difference between `g_scratchpad` and `putClientData()`.
5. Write a diagnostic log line with the session language, time zone, and interactive flag.

---

## Recap

`GlideSession` is a small API with a narrow but important job: describe the current connection and carry small server-calculated values to the browser. `putClientData()`/`getClientData()` is the bridge, `isInteractive()` prevents wasted UI work in background jobs, and `isImpersonating()` protects sensitive actions. Keep the data small, clear it when the context changes, and never confuse a session flag with a security control.
