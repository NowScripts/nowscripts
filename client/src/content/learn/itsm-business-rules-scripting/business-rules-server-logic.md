# Server-Side Automation: Business Rules & Server Logic

Business Rules (BRs) are the core server-side logic engines of the ServiceNow platform. Executing whenever records are queried, inserted, updated, or deleted, Business Rules enforce business integrity, automate complex cross-table processes, calculate service metrics, and safeguard enterprise workflows regardless of whether data modifications originate from the Service Operations Workspace, Classic UI, Service Portal, Mobile App, REST/SOAP APIs, or Import Sets.

---

## 1. Architectural Foundation & Execution Lifecycle

Unlike client-side scripts that run strictly within the user's browser, Business Rules execute within the Java/Rhino/Node runtime of the ServiceNow application tier. They provide **authoritative enforcement** of business policy because they evaluate directly against database operations.

```
+---------------------------------------------------------------------------------------+
|                                    Client Tier                                        |
|  [ Service Operations Workspace ]  [ Classic UI Form ]  [ REST API / Integration Hub ] |
+---------------------------------------------------------------------------------------+
                                          | Database Request (Query / Write)
                                          v
+---------------------------------------------------------------------------------------+
|                                ServiceNow Application Node                            |
|                                                                                       |
|  1. Display Business Rules   (Runs on form load, populates g_scratchpad)              |
|                                                                                       |
|  --- Database Commit Request Received ---                                             |
|                                                                                       |
|  2. Before Business Rules    (Order 1 - 999: Pre-engine field transforms)            |
|  3. Engines / Calculations   (Order 1000: Data Policies, Engines, SLA triggers)       |
|  4. Before Business Rules    (Order 1001+: Post-engine final validations)             |
|                                                                                       |
|  +---------------------------------------------------------------------------------+  |
|  |                       DATABASE COMMIT (Transaction Written)                     |  |
|  +---------------------------------------------------------------------------------+  |
|                                                                                       |
|  5. After Business Rules     (Synchronous execution, updates related records)        |
|  6. Async Business Rules     (Queues background worker task in sys_trigger table)     |
+---------------------------------------------------------------------------------------+
```

---

## 2. Business Rule Execution Types: Deep Dive

ServiceNow provides four primary execution timings for Business Rules. Choosing the correct type is critical for instance performance, data integrity, and user experience.

| Execution Type | When Triggered | Database Commit Status | Ideal Use Cases | Forbidden Operations |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | When a record form is loaded for a user, before HTML renders. | N/A (Read-only view transaction) | Passing server data, system properties, or user entitlements to the client via `g_scratchpad`. | Never modify database records or call `current.update()`. |
| **Before** | After form submission/API call, but *before* record is written to the database. | Record **not yet committed** to DB. | Field defaults, auto-calculations, data formatting, and data validation with `current.setAbortAction(true)`. | **Never call `current.update()`!** Changes to `current` are written automatically. |
| **After** | Immediately following a successful database write, within the same synchronous thread. | Record is **already committed** to DB. | Updating related child records, triggering notifications, updating CI relationships. | Avoid expensive API calls or large table updates that lock the user session. |
| **Async** | Queued into the scheduler table (`sys_trigger`) and processed in the background by a worker thread. | Record is **already committed**; user session is freed. | Heavy calculations, outbound REST/SOAP integrations, mass cascade updates, metric aggregations. | Modifying `current` expecting immediate UI update. |

---

## 3. The Execution Order and Engine Interaction

The `order` field (integer, typically 100 to 1000+) determines the sequential execution hierarchy:

- **Order < 1000:** Executes prior to standard platform engines (such as SLA engine, Data Policies, and Approval engines). Use for basic field formatting and value adjustments.
- **Order = 1000:** The default order. Engines and standard system processors evaluate at this tier.
- **Order > 1000:** Executes after core platform engines. Use when your logic depends on calculations generated by engines (e.g., verifying calculated SLA percentages or approval state shifts).

> [!WARNING]
> If multiple Business Rules run at the same order on the same table, their execution sequence is non-deterministic. Always space custom Business Rules in increments of 50 or 100 (e.g., 200, 300, 400).

---

## 4. Fundamental Objects: `current`, `previous`, and `g_scratchpad`

### `current` vs `previous`

- **`current`**: A `GlideRecord` representing the record currently being evaluated or committed. In `before` rules, altering fields on `current` persists directly into the target record without calling `.update()`.
- **`previous`**: A read-only snapshot representing the record's values *as they existed in the database before the current transaction*.
  - Available in `before` and `after` rules.
  - **Not available** in `async` rules or `display` rules.
  - `previous.field.changes()` and `previous.field` allow delta comparisons.

### Display Business Rules & `g_scratchpad`

Display rules serve as a high-performance bridge between server-side data and client-side forms. Instead of making multiple client-side synchronous GlideRecord or GlideAjax calls when a form loads, a Display Business Rule queries the server and attaches data to the JSON-like `g_scratchpad` object.

#### Display BR Script:
```javascript
(function executeRule(current, previous /*null when async*/) {
    // Populate scratchpad with user details and application properties
    g_scratchpad.callerIsVIP = current.caller_id.vip.toString();
    g_scratchpad.callerDepartment = current.caller_id.department.getDisplayValue();
    g_scratchpad.maxAttachmentSizeMB = gs.getProperty('com.snc.itsm.max_attach_size', '25');
    
    // Check if user has active escalations open
    var escGr = new GlideRecord('sn_customerservice_escalation');
    escGr.addQuery('source_record', current.getUniqueValue());
    escGr.addQuery('state', 'IN', '1,2'); // Open or In Progress
    escGr.query();
    g_scratchpad.hasActiveEscalation = escGr.hasNext();
})(current, previous);
```

#### Corresponding Client Script (`onLoad`):
```javascript
function onLoad() {
    // Instant client access without HTTP latency
    if (g_scratchpad.callerIsVIP === 'true') {
        g_form.addDecoration('caller_id', 'icon-star', 'VIP User', 'color-gold');
        g_form.showFieldMsg('caller_id', 'Priority Support: Caller is marked as VIP.', 'info');
    }
    
    if (g_scratchpad.hasActiveEscalation) {
        g_form.addBannerMsg('CRITICAL: This record has an active escalation registered.');
    }
}
```

---

## 5. Server-Side Enforcement vs Client-Side Controls

Client-side controls (Client Scripts and UI Policies) run in the user's web browser. They enhance user experience, provide interactive feedback, and hide unnecessary form sections. However:

- REST/SOAP APIs bypass client-side logic entirely.
- Service Portal widgets or custom mobile apps may bypass standard client scripts.
- Data imports and transform maps bypass all client scripts and UI Policies.
- Browser Developer Tools allow users to manipulate or bypass client validations.

**Guiding Rule:** *Use UI Policies for user guidance, but always enforce data integrity, mandatory fields, security constraints, and critical state transitions via Server-Side Business Rules and Data Policies.*

---

## 6. Enterprise Implementation Scenarios

### Scenario A: Strict State Validation & Cancellation Prevention (Before Insert/Update)

**Requirement:** Prevent technicians from closing an Incident with State = Closed (`7`) or Resolved (`6`) unless a valid Resolution Code (`close_code`) and Resolution Notes (`close_notes`) are provided. If the Incident is linked to an active Major Incident, block closure and alert the user.

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Ensure state is transitioning to Resolved or Closed
    if (current.state.changesTo(6) || current.state.changesTo(7)) {
        
        // 1. Mandatory data validation
        if (gs.nil(current.close_code) || gs.nil(current.close_notes)) {
            gs.addErrorMessage(gs.getMessage('Resolution Code and Detailed Resolution Notes are required before closing or resolving this Incident.'));
            current.setAbortAction(true);
            return;
        }

        // 2. Check for open active Major Incident association
        if (current.major_incident_state == 'accepted') {
            var miGr = new GlideRecord('incident');
            miGr.addQuery('sys_id', current.getUniqueValue());
            miGr.addQuery('state', 'NOT IN', '6,7,8');
            miGr.query();
            
            if (current.parent_incident.nil() && current.major_incident_state == 'accepted') {
                gs.addErrorMessage(gs.getMessage('Major Incident must complete post-incident review workflow before manual closure.'));
                current.setAbortAction(true);
                return;
            }
        }
    }
})(current, previous);
```

### Scenario B: Synchronous Related Record Updates (After Update)

**Requirement:** When a Problem record is marked as "Closed / Resolved", automatically close all linked Incidents and update their work notes, using proper recursion controls.

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Run only when problem state changes to Closed Resolved (state = 107)
    if (current.state.changesTo(107)) {
        var incGr = new GlideRecord('incident');
        incGr.addQuery('problem_id', current.getUniqueValue());
        incGr.addQuery('state', 'NOT IN', '6,7,8'); // Not Resolved, Closed, or Canceled
        incGr.query();

        while (incGr.next()) {
            incGr.state = 6; // Resolved
            incGr.close_code = 'Solved (Permanently)';
            incGr.close_notes = 'Automatically resolved via Problem ticket: ' + current.number + ' - Solution: ' + current.description;
            
            // Critical: Avoid invoking unnecessary secondary cascade storms if configured
            // incGr.setWorkflow(false); // Use with extreme caution: bypasses all engines/notifications on incident!
            incGr.update();
        }
        
        gs.addInfoMessage(gs.getMessage('{0} linked active Incident(s) have been resolved.', incGr.getRowCount()));
    }
})(current, previous);
```

### Scenario C: High-Volume Asynchronous Processing (Async Insert/Update)

**Requirement:** When an Incident is categorized as `Security`, log the telemetry data to an external SIEM endpoint and create compliance audit entries without degrading the IT technician's form submission speed.

```javascript
(function executeRule(current, previous /*null when async*/) {
    try {
        var sm = new sn_ws.RESTMessageV2('Enterprise SIEM Integration', 'PostSecurityTelemetry');
        sm.setStringParameterNoEscape('incident_number', current.getValue('number'));
        sm.setStringParameterNoEscape('short_description', current.getValue('short_description'));
        sm.setStringParameterNoEscape('severity', current.getValue('severity'));
        sm.setStringParameterNoEscape('caller', current.caller_id.getDisplayValue());
        sm.setStringParameterNoEscape('sys_created_on', current.getValue('sys_created_on'));
        
        var response = sm.execute();
        var httpStatus = response.getStatusCode();
        
        if (httpStatus !== 200 && httpStatus !== 201) {
            gs.error('SIEM logging failed for incident ' + current.number + '. HTTP Status: ' + httpStatus);
        }
    } catch (ex) {
        gs.error('Exception caught while executing Async SIEM logging: ' + ex.getMessage());
    }
})(current, previous);
```

---

## 7. The Cardinal Sins: Anti-Patterns and Common Mistakes

### 1. Calling `current.update()` in `Before` or `After` Business Rules
- **In Before Rules:** `current` is automatically committed at the end of the pipeline. Calling `current.update()` creates an unnecessary database write and can trigger infinite recursive loops.
- **In After Rules:** The database commit has already occurred. Calling `current.update()` starts an entire new execution cycle (Display -> Before -> Commit -> After), degrading performance and creating recursion risks.

### 2. Missing `setAbortAction(true)` Return
- Calling `current.setAbortAction(true)` flags the transaction for abort, but JavaScript **continues execution** of the rest of the script block unless explicitly stopped with a `return;` statement.

### 3. Misusing `setWorkflow(false)`
- `record.setWorkflow(false)` suppresses all Business Rules, SLA engines, Audit history, and Notifications on the modified record.
- While useful for back-filling legacy data, using it in production transactional logic hides changes from audit trails and breaks SLA tracking.

### 4. Excessive Synchronous Queries in Display Rules
- Display rules run while the user is actively waiting for their browser form to load. Heavy multi-table database queries in a Display rule directly cause slow form rendering.

---

## 8. Enterprise Best Practice Checklist

1. [ ] **Always define Conditions in the "When to run" tab:** Filtering out records via condition builder before the Rhino JavaScript engine initializes delivers up to 10x performance gains compared to wrapping everything inside `if()` statements in the script.
2. [ ] **Keep scripts wrapped in IIFE:** Use `(function executeRule(current, previous) { ... })(current, previous);` to prevent global variable namespace pollution.
3. [ ] **Validate permissions and active records:** Ensure target records exist before applying mutations.
4. [ ] **Use Async for integrations and large updates:** Any external HTTP/REST call must reside in an `async` Business Rule or a Flow Designer Action.
5. [ ] **Never run full table scans:** Always supply indexed filter queries (`addQuery`) before executing `.query()`.

---

## 9. Technical Interview Questions & Scenario Solutions

### Q1: What is the exact difference between `current.setAbortAction(true)` and throwing an error or using `return`?
**Answer:** 
- `current.setAbortAction(true)` tells the ServiceNow database layer to cancel the impending database insert, update, or delete operation without committing transactions. The user receives any messages added via `gs.addErrorMessage()`.
- However, `setAbortAction(true)` does not immediately halt JavaScript code execution; the remaining lines of the script will still run unless followed by `return;`.
- Throwing an unhandled JavaScript error halts script execution but will trigger an uncaught script exception in node logs and may present an ugly runtime error screen to the user.

### Q2: Why is `previous` unavailable in Async Business Rules?
**Answer:**
`previous` represents the in-memory state of the record before the current database commit. Because Async rules are queued into the `sys_trigger` table and run minutes or seconds later in an independent worker thread, the original in-memory `previous` buffer no longer exists in that worker's thread context.

### Q3: How do you prevent recursive loops when an `after` Business Rule updates another record that might trigger an update back to the source?
**Answer:**
1. **Accurate "When to Run" Conditions:** Ensure both Business Rules have restrictive conditions (e.g., checking `current.field.changes()`) so they only fire when specific fields change.
2. **Flagging / Scratchpad context:** Using a state or flag condition that halts circular execution.
3. **Script Include / Mutex check:** Check if the update is already in-flight before triggering downstream updates.
