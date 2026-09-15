# Flow Designer

**Flow Designer** is ServiceNow's modern, low-code platform for process automation. Designed to supersede the legacy Workflow Editor, Flow Designer enables developers and process owners to build end-to-end multi-application workflows using natural language constructs while providing robust extension points for developer-grade scripting and integration.

---

## Core Architecture and Components

Flow Designer processes execute through an event-driven architecture composed of discrete building blocks:

1. **Triggers**: Define when a flow executes. Triggers fall into three primary categories:
   - **Record-based**: Triggers on `Created`, `Updated`, or `Created or Updated` with specific table query conditions.
   - **Schedule-based**: Triggers on defined platform intervals (daily, weekly, repeat intervals).
   - **Application-based**: Triggers from Service Catalog item submissions, Inbound REST calls, or SLA breaches.
2. **Actions**: Discrete, reusable operations within a flow. ServiceNow provides out-of-the-box spokes (e.g., ITSM Spoke, Slack Spoke) with standard actions such as *Create Record*, *Update Record*, *Ask for Approval*, and *Send Email*.
3. **Data Pills & Data Panel**: Outputs from triggers and previous actions are captured as draggable "pills". These carry field values, record references, or JSON payloads down the flow pipeline.
4. **Flow Logic**: Controls execution branching using conditional logic (`If`, `Else If`, `Else`), collection iteration (`For Each`), loops (`Do the following until`), and parallel branches.
5. **Subflows**: Reusable automated sequences that define explicit inputs and outputs, allowing modular delegation from parent flows or scripts.

---

## Programmatic Flow Invocation via `FlowAPI`

Developers often need to trigger flows or subflows dynamically from server-side scripts (such as Scripted REST APIs, Script Includes, or Business Rules). The platform provides the **`sn_fd.FlowAPI`** scriptable API to execute flows synchronously or asynchronously.

```javascript
// Example: Invoking a Subflow programmatically using FlowAPI Runner
(function executeAutomation() {
    try {
        var subflowInputs = {};
        subflowInputs['target_incident'] = '9d385017c611228701d22104cc95c371'; // sys_id of incident
        subflowInputs['escalation_reason'] = 'SLA Warning Threshold Exceeded';
        subflowInputs['notify_manager'] = true;

        // Execute subflow asynchronously using the modern Runner pattern
        var runner = sn_fd.FlowAPI.getRunner()
            .subflow('global.incident_sla_escalation')
            .inBackground()
            .withInputs(subflowInputs);

        var contextId = runner.run();
        gs.info('Escalation subflow started successfully. Context ID: ' + contextId.getContextId());

    } catch (ex) {
        var message = ex.getMessage();
        gs.error('Failed to trigger escalation subflow: ' + message);
    }
})();
```

In custom Action development, developers use the **Script Step** to execute server-side JavaScript. The Script step receives values through the `inputs` object and passes computed data back to the flow pipeline via `outputs`:

```javascript
// Inside a Custom Action Script Step
(function execute(inputs, outputs) {
    var incGr = new GlideRecord('incident');
    if (incGr.get(inputs.incident_sys_id)) {
        outputs.short_description = incGr.getValue('short_description');
        outputs.caller_email = incGr.caller_id.email.toString();
        outputs.is_vip = Boolean(incGr.caller_id.vip);
    } else {
        outputs.is_vip = false;
    }
})(inputs, outputs);
```

---

## Best Practices & CAD Exam Essentials

- **Flows vs. Business Rules**: Use Business Rules when high-frequency, millisecond-critical data transformations are needed before database commit. Use Flow Designer for multi-step orchestrations, cross-table tasks, catalog fulfillment, and approvals.
- **Error Handling**: Always configure the **Error Handler** block in production flows. The error handler captures step faults, provides the error pill (`Error > Message`), and prevents unhandled silent termination.
- **Run With Roles**: Configure whether a flow executes under the **Initiator / Triggering User** (inheriting their ACL permissions) or the **System User** (bypassing ACL constraints for automated backend processes).
- **Avoid Infinite Loops**: When an action in a flow updates a record on the trigger table, ensure the trigger condition explicitly filters out records modified by that flow action, or run the flow only on creation.
- **Flow Contexts**: Active and completed flows record runtime data in `sys_flow_context`. Use Flow Execution Details for granular performance profiling and variable inspection.
