# Scheduled Jobs in ServiceNow

## Overview & Scheduling Engine
Scheduled Jobs (configured as Scheduled Script Executions in `sysauto_script`) enable automated server-side processing at predetermined calendar intervals or on-demand triggers. When a job's scheduled run time arrives, the ServiceNow scheduler creates an execution record in the `sys_trigger` table and assigns it to an available background worker thread.

Scheduled jobs support multiple run frequencies:
- **Daily / Weekly / Monthly**: Runs at an exact specified time of day.
- **Periodically**: Runs at repeating fixed intervals (e.g., every 30 minutes, every 2 hours).
- **Once**: Executes at a specified future timestamp.
- **On Demand**: Fires only when triggered programmatically or clicked by an administrator via "Execute Now".

## Execution Context & Available APIs
Because Scheduled Script Executions run in background threads without an active browser session:
- **No Client-Side UI Objects**: Client objects such as `g_form`, `g_user`, `window`, and `document` do not exist. Referencing them causes immediate script failure with a `ReferenceError`.
- **Run As Security**: The script executes under the security context of the user defined in the **Run as** field. For scoped applications or records governed by ACLs, ensure the "Run as" account has appropriate application access and roles.
- **Available Server APIs**: Developers have unrestricted access to server-side APIs including `gs` (`GlideSystem`), `GlideRecord`, `GlideRecordSecure`, `GlideAggregate`, `GlideDateTime`, and Script Includes.

## CAD Best Practices
- **Restrict Queries with Encoded Strings**: Never perform unbounded table scans. Use `addActiveQuery()` or `addEncodedQuery()` using indexed fields to ensure the database can utilize appropriate query indexes.
- **Chunk Large Data Batches**: When updating thousands of records, process them in bounded batches (e.g., `setLimit(500)`) to prevent high memory consumption and worker thread timeouts.
- **Decouple Notifications via Events**: Never send outbound notifications or call synchronous external web services directly within a record loop. Instead, trigger events with `gs.eventQueue()` and let the ServiceNow Event Manager dispatch communications asynchronously.
- **Control Engine Overhead with `setWorkflow()`**: When performing bulk data cleanups where business rules and workflows are not required, call `gr.setWorkflow(false)` and `gr.autoSysFields(false)` to minimize engine overhead and maintain historical timestamps.
- **Implement Robust System Logging**: Always log the start, total record count, and completion timestamp using `gs.info()` or `gs.error()` to enable administrator auditing.

## Code Example: Inactive Task Scanner & Reminder

```javascript
// Scheduled Script Execution: Daily Inactive Incident Scanner
// Frequency: Daily at 02:00:00
// Run as: System Administrator

(function processInactiveIncidents() {
    var thresholdDays = 14;
    var cutoffDate = new GlideDateTime();
    cutoffDate.addDaysUTC(-thresholdDays);

    var count = 0;
    var incGr = new GlideRecord('incident');
    incGr.addActiveQuery();
    incGr.addQuery('state', '3'); // On Hold
    incGr.addQuery('sys_updated_on', '<=', cutoffDate);
    incGr.setLimit(250); // Bound the query batch size
    incGr.query();

    gs.info('[ScheduledJob:IncidentCleanup] Processing ' + incGr.getRowCount() + ' inactive records.');

    while (incGr.next()) {
        incGr.comments = 'Automated notice: Incident has been On Hold without updates for over 14 days.';
        incGr.update();

        // Trigger notification event asynchronously
        gs.eventQueue('incident.inactive.reminder', incGr, incGr.assigned_to.toString(), gs.getUserID());
        count++;
    }

    gs.info('[ScheduledJob:IncidentCleanup] Completed successfully. Records updated: ' + count);
})();
```
