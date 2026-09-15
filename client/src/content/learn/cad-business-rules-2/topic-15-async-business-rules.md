# Async Business Rules

In the ServiceNow event and transaction pipeline, **Async (Asynchronous) Business Rules** execute server-side JavaScript logic in the background after the primary database operation commits. Unlike synchronous business rules (`before` and `after`), which hold the client's HTTP session open while processing, async business rules immediately release control back to the end user's browser, maximizing UI responsiveness and platform throughput.

---

## Execution Architecture and the Scheduler Queue

When a database event (insert, update, or delete) matches an async business rule's conditions:
1. ServiceNow does not run the rule script immediately.
2. The platform serializes the state of the record and inserts a scheduled job entry into the **`sys_trigger`** (Scheduled Jobs) table.
3. The user's transaction concludes, and the form or list view refreshes without delay.
4. An available platform background worker thread (from the cluster node's scheduler pool) dequeues the job and executes the script asynchronously.

Because execution occurs on a decoupled worker thread, objects tied to the HTTP request cycle—such as `gs.addInfoMessage()` and `gs.addErrorMessage()`—do not render in the user's browser session.

```javascript
// Example: Asynchronously recalculating and syncing asset financial data on CI update
(function executeRule(current, previous /*null when async*/) {

    var assetGr = new GlideRecord('alm_asset');
    if (assetGr.get(current.getValue('asset'))) {
        var maintenanceCost = parseFloat(current.getValue('u_maintenance_cost')) || 0;
        var operationalCost = parseFloat(current.getValue('u_operational_cost')) || 0;
        var totalCost = maintenanceCost + operationalCost;

        assetGr.setValue('cost', totalCost);
        assetGr.setValue('work_notes', 'Automated async rollup from CI: ' + current.getValue('name'));
        
        // Prevent recursive trigger loops on target table
        assetGr.setWorkflow(false);
        assetGr.update();
    }

})(current, previous);
```

---

## Core Characteristics: `current` and `previous`

- **The `current` Object**: In async rules, `current` represents the record state at the time the background worker processes it. If you modify attributes on `current` within an async business rule, you **must explicitly call `current.update()`**; the system will not commit modifications automatically.
- **The `previous` Object**: Contains the field values prior to the database transaction that scheduled the rule. However, relying heavily on `previous` in high-velocity tables can lead to race conditions if multiple async jobs queue sequentially.

---

## Best Practices & CAD Exam Essentials

- **Offload Heavy Workloads**: Use async business rules for resource-intensive operations such as third-party REST/SOAP outbound integrations, large cascade updates to child records, complex metric calculations, or document generation.
- **Always Prevent Infinite Loops**: Calling `current.update()` inside an async rule re-evaluates business rules on that table. Always wrap `current.update()` with specific condition guards, or call `current.setWorkflow(false)` to suppress downstream business rule re-execution.
- **No UI Notifications**: Never attempt to communicate with the end user via `gs.addInfoMessage()`. If user feedback is required, generate platform notifications (`sysevent`), notifications to workspace inboxes, or write to record work notes.
- **Mind Scheduler Latency**: Async business rules are near real-time but depend on scheduler queue depth. Never use async rules when immediate data consistency is required by the very next step in a synchronous client workflow.
- **Order of Execution**: Remember the platform sequence: **Before BR -> Database Commit -> After BR -> Async BR queued in `sys_trigger` -> Display BR (on next form load)**.
