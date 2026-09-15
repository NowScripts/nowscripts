# Interview Questions on Flow Designer

Flow Designer is a primary evaluation area in the ServiceNow Certified Application Developer (CAD) exam and technical interviews. Below are critical architectural and implementation questions with senior-developer responses, code examples, and design considerations.

---

### Q1: How does Flow Designer differ from legacy Workflow, and when should you choose one over the other?
**Answer:**
Flow Designer is ServiceNow's modern process automation platform built on a modular Spoke architecture, human-readable natural language steps, and unified context tracing. Unlike legacy Workflows—which rely on proprietary graphical activities and an untyped `workflow.scratchpad`—Flow Designer uses strongly-typed **Data Pills**, structured **Subflows**, and pre-built integration actions.

ServiceNow strongly recommends Flow Designer for all new automations, Catalog item fulfillment, and IntegrationHub orchestration. Legacy Workflow Editor is maintained primarily for backward compatibility with complex Service Catalog execution plans or pre-existing orchestrations requiring state rollback activities not natively supported in earlier Flow versions.

---

### Q2: How do you execute a Flow or Subflow programmatically, and what is the difference between foreground and background execution?
**Answer:**
Developers execute flows and subflows via the scriptable API **`sn_fd.FlowAPI`**. Execution can be synchronous (`inForeground()`) or asynchronous (`inBackground()`). Synchronous execution halts the current thread until the subflow completes, returning outputs directly to the calling script. Asynchronous execution queues the execution into the scheduler engine, returning a context ID immediately without blocking user transactions.

```javascript
// Synchronous invocation returning subflow outputs
try {
    var inputs = {
        'incident_record': '46b60702a9fe1981010738676d080183', // sys_id
        'escalation_level': 'Tier 3'
    };

    // Foreground execution blocks until subflow terminates
    var outputs = sn_fd.FlowAPI.getRunner()
        .subflow('global.escalate_critical_incident')
        .inForeground()
        .withInputs(inputs)
        .run()
        .getOutputs();

    var assignedTech = outputs['assigned_engineer_name'];
    gs.info('Assigned engineer via subflow: ' + assignedTech);
} catch (ex) {
    gs.error('Flow execution error: ' + ex.getMessage());
}
```

---

### Q3: How do you handle exceptions inside a custom Action Script Step?
**Answer:**
Within an Action's **Script Step**, uncaught JavaScript exceptions immediately terminate the flow unless intercepted. Best practice dictates wrapping custom logic in a `try...catch` block, setting dedicated output error flags, and querying GlideRecord safely.

```javascript
(function execute(inputs, outputs) {
    outputs.is_success = false;
    outputs.error_message = '';

    try {
        var incGr = new GlideRecord('incident');
        if (incGr.get(inputs.incident_sys_id)) {
            incGr.setValue('work_notes', 'Updated via Custom Flow Action: ' + inputs.audit_note);
            incGr.update();
            outputs.is_success = true;
        } else {
            outputs.error_message = 'Target incident not found.';
        }
    } catch (e) {
        outputs.error_message = e.toString();
        gs.error('[Action Step] Error updating incident: ' + e.message);
    }
})(inputs, outputs);
```

---

### Q4: How do you prevent recursive loops when a Flow updates its own trigger record?
**Answer:**
If a Flow triggered on "Updated" contains an *Update Record* action targeting the same record, it risks triggering itself recursively until the maximum iteration threshold (`com.glide.hub.flow_engine.max_iterations`, default 1000) terminates the context.
To prevent this:
1. Include explicit condition filters in the Trigger (e.g., `State changes to Closed AND Work Notes does not contain [Auto-Closed]`).
2. Update records using specific system markers or run subflows that suppress workflow re-entry.
3. Designate discrete status fields (e.g., `Automation Status = Processed`) to ensure the trigger condition evaluates to false on subsequent passes.

---

### Best Practices & Interview Tips

- **Context Identification**: In production triage, use the `sys_flow_context` table to inspect flow executions, view duration metrics, and evaluate data pill values at each step.
- **Run As Strategy**: Always justify using *System User* (bypasses ACLs, ideal for system updates) versus *User who initiates session* (enforces table security and audit trails).
- **Subflow Modularity**: Break complex flows exceeding 20 steps into discrete subflows. This promotes unit testing, reusability across catalog items, and cleaner error handling.
