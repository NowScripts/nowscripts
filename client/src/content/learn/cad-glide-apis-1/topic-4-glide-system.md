# Glide System (`gs`)

The **GlideSystem** API, available globally through the **`gs`** object, is the bedrock of server-side development in ServiceNow. It executes within server environments—including **Business Rules**, **Script Includes**, **Scheduled Script Executions**, and **Workflow/Flow Designer scripts**. It provides system-level services, user session context, logging facilities, system property management, and date-time utilities.

---

## Key Functional Domains

### 1. User & Authorization Context
The `gs` object allows developers to inspect the active execution context:
- `gs.getUserID()`: Returns the 32-character `sys_id` of the user triggering the transaction.
- `gs.getUserName()`: Returns the login name of the current user.
- `gs.getUser()`: Returns a `GlideUser` object representing the server-side user record, exposing methods like `isMemberOf(groupNameOrSysId)`.
- `gs.hasRole(roleName)`: Returns `true` if the executing user possesses the specified role.

```javascript
// Example: Restricting record closure to incident managers or group members
var currentUser = gs.getUser();
var isNetworkMember = currentUser.isMemberOf('Network Support');

if (!gs.hasRole('incident_manager') && !isNetworkMember) {
    gs.addErrorMessage('Only Incident Managers or assigned group members can close this record.');
    current.setAbortAction(true);
}
```

### 2. System Properties (`sys_properties`)
A cornerstone CAD architecture principle is externalizing configurations:
- `gs.getProperty('property_name', [defaultValue])`: Retrieves values dynamically.
- `gs.setProperty('property_name', value)`: Updates property values programmatically.

```javascript
// Retrieve approval threshold from sys_properties table
var maxAutoApprovalLimit = parseInt(gs.getProperty('com.snc.procurement.auto_approve_limit', '1000'), 10);
if (current.getValue('price') <= maxAutoApprovalLimit) {
    current.setValue('approval', 'approved');
    gs.addInfoMessage('Purchase auto-approved within policy limit.');
}
```

### 3. Diagnostic Logging & UI Messaging
- `gs.info(message, [args])`, `gs.warn(...)`, `gs.error(...)`: Standard logging methods across Scoped and Global applications.
- `gs.debug(message)`: Outputs diagnostic messages only when application property debug flags are enabled.
- `gs.addInfoMessage(message)`: Renders a blue status banner on the user's browser.
- `gs.addErrorMessage(message)`: Renders a red error banner on the user's browser.

### 4. Date & Time Helpers
- `gs.nowDateTime()`: Returns the current date and time in user format.
- `gs.daysAgo(n)`: Returns a date string representing *n* days in the past (ideal for query filters).
- `gs.beginningOfToday()`, `gs.endOfThisMonth()`: Platform boundary helpers.

### 5. Event Management
- `gs.eventQueue(eventName, recordGr, parm1, parm2)`: Pushes an event into the `sysevent` table for asynchronous handling by Notifications and Script Actions.

```javascript
// Triggering an onboarding event for notification processing
if (current.state.changesTo('7')) { // Closed / Resolved
    gs.eventQueue('incident.escalation.breached', current, current.getValue('assignment_group'), gs.getUserName());
}
```

---

## CAD Exam Essentials & Best Practices

1. **Avoid Hardcoding**: The CAD exam strictly tests configuration management. Never hardcode group names, sys_ids, email addresses, or thresholds in scripts. Always store them in a System Property and access them using `gs.getProperty()`.
2. **Scoped Application Logging**: While legacy code in the Global scope frequently uses `gs.log()` and `gs.print()`, neither is supported in Scoped Applications. Certified developers must exclusively use `gs.info()`, `gs.warn()`, `gs.error()`, or `gs.debug()`.
3. **Safe Null Checks with `gs.nil()`**: Rather than writing verbose JavaScript null checks (`val === null || val === undefined || val === ''`), use `gs.nil(val)`. It reliably evaluates empty strings, nulls, and undefined parameters.
4. **Interactive Context**: Use `gs.isInteractive()` to verify if a script is running on behalf of a human user in a browser session or via a background worker / REST integration.
