---
title: "Data Transferring: Moving Server Data to the Browser Safely"
description: "Choose between g_scratchpad, GlideAjax, client data, and getReference. Complete patterns, payload design, security checks, and performance rules for client-server data."
difficulty: "Intermediate"
order: 17
tags: ["ServiceNow Development", "GlideAjax", "g_scratchpad", "Client Scripts", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Data Transferring: Moving Server Data to the Browser Safely

Client scripts cannot query the database directly. When the browser needs server data, you must choose a transport: preload it with the form, request it on demand, or use a legacy reference call. Each has a different cost, lifetime, and security model.

This lesson is about that decision. It covers the four practical mechanisms, when each is correct, and how to build payloads that are small, safe, and easy to maintain.

---

## The Four Mechanisms

| Mechanism | Direction | When data is fetched | Lifetime | Best for |
|---|---|---|---|---|
| **`g_scratchpad`** | Server → client | Form load | One form load | Data needed immediately on load |
| **`GlideAjax`** | Client ↔ server | On demand | One call | Dynamic lookups after a user action |
| **`putClientData()` / `getClientData()`** | Server → client | Form load or server event | Session | Small session-level flags |
| **`g_form.getReference()`** | Client → server | On demand | One call | Legacy single-reference lookups |

A fifth option, **REST API**, is appropriate for external clients and modern integrations, but not for a Client Script that already runs inside a ServiceNow session.

---

## Pattern 1: `g_scratchpad` for Form-Load Data

A Display Business Rule runs on the server before the form renders and places values in `g_scratchpad`. The `onLoad` Client Script reads them without a network round trip.

```javascript
// Display Business Rule on incident
(function executeRule(current, previous /* null when async */) {
    g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
    g_scratchpad.caller_department = current.caller_id.department.getDisplayValue();
})(current, previous);
```

```javascript
// onLoad Client Script
function onLoad() {
    if (g_scratchpad.caller_is_vip === 'true') {
        g_form.addInfoMessage(
            'VIP caller from ' + g_scratchpad.caller_department +
            '. Follow the executive support procedure.'
        );
    }
}
```

**Use it when:**

- The data is known at form load.
- The data is needed immediately, before the user interacts.
- The payload is small.

**Avoid it when:**

- The data depends on a field the user has not changed yet.
- The payload is large or contains sensitive values the user should not see.
- You need fresh data after the form has loaded.

> `g_scratchpad` is visible in the browser. Never place secrets, API keys, or authorization decisions there. A user can read and modify it.

---

## Pattern 2: `GlideAjax` for On-Demand Data

`GlideAjax` calls a **client-callable Script Include** that extends `AbstractAjaxProcessor`. It sends named parameters, runs server logic, and returns a string to a callback.

### Server: client-callable Script Include

```javascript
var CallerDataAjax = Class.create();
CallerDataAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getCallerContext: function () {
        var userId = this.getParameter('sysparm_user_id');
        var result = {
            found: false,
            department: '',
            vip: false,
            openIncidents: 0
        };

        if (!userId) {
            return JSON.stringify(result);
        }

        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            result.found = true;
            result.department = user.getDisplayValue('department');
            result.vip = user.getValue('vip') === '1';

            var ga = new GlideAggregate('incident');
            ga.addQuery('caller_id', userId);
            ga.addActiveQuery();
            ga.addAggregate('COUNT');
            ga.query();
            result.openIncidents = ga.next()
                ? parseInt(ga.getAggregate('COUNT'), 10)
                : 0;
        }

        return JSON.stringify(result);
    },

    type: 'CallerDataAjax'
});
```

Mark the Script Include **Client callable**.

### Client: `onChange` script

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CallerDataAjax');
    ga.addParam('sysparm_name', 'getCallerContext');
    ga.addParam('sysparm_user_id', newValue);
    ga.getXMLAnswer(function (answer) {
        if (!answer) {
            return;
        }

        var data;
        try {
            data = JSON.parse(answer);
        } catch (e) {
            console.error('Invalid caller payload');
            return;
        }

        if (!data.found) {
            g_form.showFieldMsg('caller_id', 'Caller details not found.', 'warning');
            return;
        }

        g_form.showFieldMsg(
            'caller_id',
            data.department + ' · ' + data.openIncidents + ' open incident(s)',
            'info'
        );

        if (data.vip) {
            g_form.addInfoMessage('VIP caller selected.');
        }
    });
}
```

**Use it when:**

- The data depends on a field change.
- The payload is specific and small.
- You need fresh data after load.
- The lookup is too expensive to preload for every form.

---

## Pattern 3: Session Client Data

`GlideSession.putClientData()` stores a small string in the session; `g_user.getClientData()` reads it on the client.

```javascript
// Server: Display Business Rule or other server script
gs.getSession().putClientData('cad_caller_tier', current.caller_id.u_support_tier.toString());
```

```javascript
// Client: onLoad or onChange
var tier = g_user.getClientData('cad_caller_tier');
if (tier === 'platinum') {
    g_form.setValue('priority', '2');
}
```

**Use it when:**

- The value is a small flag or short string.
- The value should survive navigation within the session.
- The value is set by the server and read by the client.

**Avoid it when:**

- You need structured data (serialize JSON, but keep it small).
- The value must be fresh for each form (clear or overwrite it).
- The data is sensitive.

> **`g_scratchpad` vs. client data:** `g_scratchpad` is rebuilt for each form and is ideal for form-specific data. Client data is session-scoped and persists across forms until overwritten or cleared.

---

## Pattern 4: `g_form.getReference()` (Legacy)

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    g_form.getReference('caller_id', function (caller) {
        // WARNING: caller is the entire referenced record.
        g_form.setValue('u_caller_email', caller.email.toString());
        g_form.setValue('u_caller_department', caller.department.getDisplayValue());
    });
}
```

**Use it when:**

- You need several fields from one referenced record.
- The record is small and the call is infrequent.
- You are maintaining legacy code and cannot migrate yet.

**Avoid it when:**

- You need only one or two fields. `GlideAjax` returns exactly what you ask for.
- The referenced table is large or has heavy ACLs.
- You are building new scoped functionality.

`getReference()` fetches the **entire record**, including fields the client may not need. That is both a performance and a data-exposure concern.

---

## Choosing the Right Mechanism

```text
Is the data needed immediately when the form opens?
├── Yes → Is it small and non-sensitive?
│         ├── Yes → g_scratchpad (Display Business Rule)
│         └── No  → Reconsider the design; do not preload large data
└── No  → Does it depend on a user action or field change?
          ├── Yes → GlideAjax (client-callable Script Include)
          └── No  → Is it a small session flag?
                    ├── Yes → putClientData / getClientData
                    └── No  → GlideAjax or a server-side action
```

| Requirement | Best choice |
|---|---|
| VIP flag at form load | `g_scratchpad` |
| Department lookup after Caller changes | `GlideAjax` |
| Approval hint for the session | `putClientData()` |
| Full referenced record for legacy code | `getReference()` |
| Large report on a dashboard | Scripted REST API or a Flow, not a Client Script |
| Secret or authorization decision | Server-side only; never send it to the browser |

---

## Payload Design

### Return only what the client needs

```javascript
// Good: a compact, intentional payload.
return JSON.stringify({
    department: user.getDisplayValue('department'),
    vip: user.getValue('vip') === '1'
});
```

```javascript
// Bad: serializing a whole GlideRecord.
return JSON.stringify(user); // Unpredictable and oversized.
```

### Use a stable envelope

```javascript
{
    "ok": true,
    "data": { "department": "IT", "vip": true },
    "error": ""
}
```

A consistent envelope makes error handling predictable on the client.

### Handle errors on both sides

```javascript
// Server: never leak a stack trace to the browser.
try {
    // work
} catch (ex) {
    gs.error('[CallerDataAjax] ' + ex.getMessage());
    return JSON.stringify({ ok: false, error: 'Lookup failed' });
}
```

```javascript
// Client: tolerate empty or malformed responses.
ga.getXMLAnswer(function (answer) {
    if (!answer) {
        g_form.addErrorMessage('The lookup returned no data.');
        return;
    }
    try {
        var payload = JSON.parse(answer);
        if (!payload.ok) {
            g_form.addErrorMessage(payload.error || 'Lookup failed.');
        }
    } catch (e) {
        g_form.addErrorMessage('The lookup returned an invalid response.');
    }
});
```

---

## Security Rules

1. **Never trust the client.** A client-callable Script Include can be invoked directly by a user who knows its name.
2. **Authorize inside the Script Include.** Check `gs.hasRole()`, record ACLs (`canRead()`), or domain access before returning data.
3. **Do not expose secrets.** No API keys, tokens, or internal URLs in `g_scratchpad` or AJAX responses.
4. **Validate parameters.** Treat `sysparm_*` values as untrusted input.
5. **Use `GlideRecordSecure`** when the response must respect the caller's record-level access.

```javascript
// Server-side authorization inside a client-callable include.
if (!gs.hasRole('itil')) {
    return JSON.stringify({ ok: false, error: 'Not authorized' });
}
```

---

## Performance Rules

| Rule | Why |
|---|---|
| Preload only what the first render needs | `g_scratchpad` travels with every form load |
| Debounce or gate expensive AJAX calls | A call on every change can flood the server |
| Return small JSON payloads | Less network and parsing time |
| Use `GlideAggregate` for counts | Avoid loading records just to count |
| Cache stable configuration in properties | Do not query the same settings repeatedly |
| Avoid `getReference()` in loops | Each call fetches a full record |

```javascript
// Avoid firing a lookup for an empty or unchanged value.
if (isLoading || isTemplate || newValue === '' || newValue === oldValue) {
    return;
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `g_scratchpad` is undefined | Display rule inactive or not run | Check the rule and reload the form |
| AJAX callback never fires | `sysparm_name` missing or method name wrong | Match the method exactly |
| Response is `null` | Script Include not client-callable | Enable **Client callable** |
| `JSON.parse` throws | Server returned HTML/error text | Use a stable envelope and try/catch |
| Data leaks to unauthorized users | No server-side authorization | Check roles/ACLs inside the include |
| Form is slow on load | Too much data in `g_scratchpad` | Preload less; fetch on demand |
| Stale client data | Session value not cleared | Clear or overwrite the key |
| `getReference()` returns unexpected fields | It loads the whole record | Use `GlideAjax` with a targeted payload |

---

## CAD Exam Essentials

1. `g_scratchpad` is populated by a **Display Business Rule** and read by Client Scripts.
2. `g_scratchpad` is **form-load scoped** and rebuilt each time.
3. `GlideAjax` calls a **client-callable Script Include** extending `AbstractAjaxProcessor`.
4. `sysparm_name` selects the server method; `getXMLAnswer()` returns the string result.
5. `GlideAjax` is asynchronous; `getXMLWait()` is synchronous and should be avoided.
6. `g_form.getReference()` fetches the **entire referenced record** and is legacy.
7. `putClientData()`/`getClientData()` pass small session-scoped values.
8. Client-side data is visible and modifiable; never use it for secrets or security.
9. Authorize every client-callable server method.
10. Prefer preloading for load-time data and `GlideAjax` for on-demand data.
11. Return compact JSON, not entire records.
12. Client Scripts cannot use `GlideRecord`.

---

## Practice

1. Pass a caller's VIP flag to an `onLoad` script using `g_scratchpad`.
2. Build a client-callable Script Include that returns a user's department and VIP status.
3. Call it from an `onChange` script with `getXMLAnswer()` and display the result.
4. Convert a `getReference()` lookup to a targeted `GlideAjax` payload.
5. Add server-side role authorization to the Script Include and test with an unauthorized user.
6. Explain the lifetime difference between `g_scratchpad` and `putClientData()`.

---

## Recap

Data transfer is a design decision, not a single API. Use `g_scratchpad` for small values needed at form load, `GlideAjax` for dynamic on-demand lookups, client data for tiny session flags, and `getReference()` only for legacy cases that truly need a whole record. Keep payloads small, authorize on the server, and never send a secret to the browser.
