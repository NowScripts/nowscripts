# Glide Session (`GlideSession`)

The **GlideSession** API, accessed server-side via **`gs.getSession()`**, encapsulates the state, preferences, and security context of an active user's connection to the ServiceNow instance. Understanding session management is critical for Certified Application Developers (CAD), particularly when architecting server-to-client communication, enforcing audit restrictions, and personalizing application behavior across user transactions.

---

## Core Capabilities and API Methods

While `gs.getUser()` inspects persistent user profile records in `sys_user`, `gs.getSession()` inspects the dynamic, runtime state of the active connection.

### 1. Client Data Exchange (`putClientData`)
One of the most powerful features of `GlideSession` is passing server-evaluated data directly to the client browser without executing extra REST queries or GlideAjax calls.
- `session.putClientData(paramName, paramValue)`: Stores a string key-value pair in the user's session cache.
- Client scripts retrieve this value using `g_user.getClientData(paramName)`.

```javascript
// Display Business Rule on 'incident' (Server-side)
(function executeRule(current, previous /*null when async*/) {
    var session = gs.getSession();
    var vipStatus = current.caller_id.vip ? 'true' : 'false';
    
    // Store VIP status in session cache for immediate client consumption
    session.putClientData('is_vip_caller', vipStatus);
})(current, previous);
```

```javascript
// Client Script (onLoad)
function onLoad() {
    var isVip = g_user.getClientData('is_vip_caller');
    if (isVip === 'true') {
        g_form.addInfoMessage('Priority Alert: This incident was submitted by a VIP caller.');
        g_form.setLabelOf('short_description', 'Executive Summary');
    }
}
```

### 2. Impersonation Security Detection
To satisfy security audits and regulatory compliance (e.g., SOX, HIPAA), sensitive actions such as finance approvals or master data deletion should not be permitted while an administrator is impersonating another user.
- `session.isImpersonating()`: Returns `true` if the current session is running under user impersonation.

```javascript
// Before Business Rule on 'sysapproval_approver'
(function executeRule(current, previous) {
    var session = gs.getSession();
    
    if (session.isImpersonating()) {
        gs.addErrorMessage('Security Policy: Approvals cannot be authorized while impersonating another user.');
        current.setAbortAction(true);
    }
})(current, previous);
```

### 3. Session Diagnostics and Context
- `session.isLoggedIn()`: Confirms if the session represents an authenticated user or a public guest.
- `session.isInteractive()`: Distinguishes between browser users (`true`) and background workers/web services (`false`).
- `session.getTimeZoneName()`: Returns the configured time zone for the session.
- `session.getRoles()`: Returns a comma-separated string of all roles assigned to the active session.

---

## CAD Exam Essentials & Best Practices

1. **`putClientData` vs. `g_scratchpad`**:
   - Both mechanisms transmit data from server to client.
   - **`g_scratchpad`** is **request-scoped**: It only lives for that specific form load transaction.
   - **`putClientData`** is **session-scoped**: Once stored, the value persists across multiple page views, forms, and navigations until updated or the user logs out.
2. **Session Memory Hygiene**:
   - Do not store massive JSON structures or table query results in session memory. Storing large payloads inflates the application server's heap memory across thousands of concurrent users, causing cluster degradation.
3. **Interactive vs. Non-Interactive Contexts**:
   - In scheduled script executions, inbound REST/SOAP integrations, and Flow Designer background triggers, `session.isInteractive()` returns `false`. Never design integrations that rely on `putClientData` or UI banner messages in non-interactive sessions.
