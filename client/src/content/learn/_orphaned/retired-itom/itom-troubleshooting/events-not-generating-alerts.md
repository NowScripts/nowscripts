# Events Not Generating Alerts: Event Rules, Processing Engines, and CI Binding Triage

ServiceNow Event Management is an enterprise telemetry processing engine designed to ingest millions of raw operational signals—syslog, SNMP traps, Prometheus metrics, Dynatrace webhooks, Splunk alerts—and distill them into actionable, deduplicated ITOM alerts (`em_alert`).

When raw event records (`em_event`) land in ServiceNow but fail to generate or update alerts, the operational bridge between monitoring and incident response collapses. The NOC remains blind to emerging outages, and automated remediation workflows never trigger. This guide provides an architectural triage methodology for diagnosing why events fail to transform into alerts.

---

## 1. The Event-to-Alert Processing Pipeline

To locate where an event is dropped, you must trace the 5 sequential stages of the Event Management execution engine:

```mermaid
flowchart TD
    Ingest["1. Ingestion\nREST API, Webhook, SNMP Trap, Push Connector\nInserts record into em_event (State = 'Ready')"] --> JobCheck{"2. Processing Engine\nScheduled Job 'Process Events'\nActive and Running?"}
    
    JobCheck -- No --> StalledReady["FAIL: Event remains stuck in 'Ready'\nECC Queue or Job Scheduler blocked"]
    JobCheck -- Yes --> RuleEval{"3. Event Rules\n(em_rule)\nDo Event Conditions Match?"}
    
    RuleEval -- No Match --> OOBAlert["Default Processing:\nGenerates alert with raw text\n(No transform / default binding)"]
    RuleEval -- Match Found --> ThresholdCheck{"4. Threshold Rule?\n(em_threshold)\nCount / Time Met?"}
    
    ThresholdCheck -- Pending --> HoldEvent["Event held in 'Ready'\nWaiting for threshold accumulator"]
    ThresholdCheck -- Met / None --> CIBinding{"5. CI Binding Engine\nDoes Node/IP/FQDN match\nvalid record in cmdb_ci?"}
    
    CIBinding -- Bound --> BoundAlert["Alert Created & Bound to CI\n(em_alert.cmdb_ci Populated)"]
    CIBinding -- Unbound --> UnboundAlert["Alert Created Unbound\n(cmdb_ci is NULL or generic node)\nFlagged for Binding Rule Review"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    classDef step fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class BoundAlert,UnboundAlert ok;
    class StalledReady,HoldEvent fail;
    class Ingest,JobCheck,RuleEval,OOBAlert,ThresholdCheck,CIBinding step;
```

### Critical Architecture Tables

| Table Name | System Table | Critical Fields | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Events** | `em_event` | `state`, `source`, `node`, `type`, `resource`, `severity`, `error_message`, `alert` | Raw incoming monitoring records. States: `Ready`, `Processed`, `Error`, `Ignored`. |
| **Alerts** | `em_alert` | `state`, `severity`, `cmdb_ci`, `initial_event_time`, `message_key`, `description` | The actionable operational record displayed in Operator Workspace. |
| **Event Rules** | `em_rule` | `source`, `order`, `active`, `event_rule_designer`, `ci_type`, `threshold` | Rules defining event extraction, severity mapping, and CI binding logic. |
| **Event Mapping Rules** | `em_mapping_rule` | `rule_type`, `input_field`, `output_field`, `mapping` | Field transformation maps (e.g. converting monitoring severities to Now severities). |
| **Event Thresholds** | `em_threshold` | `count`, `time_interval`, `state` | Holds events until an occurrence threshold is satisfied. |
| **System Triggers** | `sys_trigger` | `name`, `next_action`, `state` | The background scheduler running `Event Management - Process Events`. |

---

## 2. Diagnosing Common Failure States

### State 1: Events Stuck in "Ready"
When an event's `state` field remains permanently set to `Ready`, the event processing job is not picking up records from `em_event`.

**Diagnostic Protocol:**
1. Navigate to **System Scheduler > Scheduled Jobs > Scheduled Jobs** (`sys_trigger.list`).
2. Search for `name = Event Management - Process Events`.
3. Check the `state` and `next_action` fields:
   - If the job is `Error` or `Ready` but `next_action` is in the past, the background scheduler thread pool is starved or stuck.
   - Restart the scheduled job by opening the record and clicking **Execute Now**.
4. Check the system property `evt_mgmt.process_events_batch_size` (default: 500). If thousands of events arrive per minute, the processor may be experiencing severe processing lag.

---

### State 2: Events Transition to "Error"
When an event transitions to `state = Error`, the engine crashed during processing.

**Inspecting the Error Details:**
1. Open the failed event record in `em_event`.
2. Inspect the **Error Message** field (`error_message`):
   ```text
   Error: NullPointerException: Cannot invoke method get() on null object in script include 'EventRuleProcessor'.
   ```
3. **Common Triggers:**
   - **Corrupted Additional Information JSON:** The `additional_info` field contains malformed JSON that cannot be parsed by `JSON.parse()`.
   - **Invalid Severity:** The incoming severity was mapped to an illegal integer value (valid ServiceNow severities are strictly `0` = Clear, `1` = Critical, `2` = Major, `3` = Minor, `4` = Warning, `5` = Info).
   - **Regex Parse Exception:** An Event Rule contains an invalid regular expression pattern (e.g. unescaped brackets or dangling quantifiers) in its transform section.

---

### State 3: Event Rule Condition Mismatches
When an event generates an alert with raw, unformatted text or fails to enrich fields, the intended **Event Rule** (`em_rule`) failed to match.

**The Case-Sensitivity Pitfall:**
Event Rule condition fields (such as `Source`, `Node`, and `Type`) are evaluated with strict regex or case-sensitive string equality unless explicitly configured otherwise.
- If your monitoring tool sends `Source = "Datadog"`, but your Event Rule condition is configured as `Source = "datadog"`, the condition evaluates to `false`.
- The event bypasses your custom rule and either falls back to a default catch-all rule or generates an unformatted raw alert.

**Using the Event Rule Designer Debugger:**
1. Navigate to **Event Management > Rules > Event Rules** (`em_rule.list`).
2. Open the rule in question.
3. Click the UI Action **Test Event Rule** (or use the **Event Rule Designer**).
4. Select a recent raw event record from `em_event`.
5. The debugger executes the condition filter against the payload in real-time, highlighting exactly which condition clause (e.g., `Node matches regex` or `Severity equals Critical`) evaluated to `false`.

```mermaid
flowchart LR
    SelectRule["Open Event Rule\n(em_rule)"] --> LaunchDebug["Launch 'Test Event Rule'\nDebugger Tool"]
    LaunchDebug --> InjectEvent["Select Raw Event\nfrom em_event"]
    InjectEvent --> EvalConditions["Step-by-Step Condition Evaluation"]
    
    EvalConditions --> CheckSource{"Source matches\n'SolarWinds'?"}
    CheckSource -- Match --> CheckNode{"Node matches\nregex '.*\\.corp'?"}
    CheckSource -- Fail --> Highlight1["Flag: Source Case Mismatch\n(Received 'solarwinds')"]
    
    CheckNode -- Match --> Success["Event Rule Matches!\nTransform & CI Binding Previewed"]
    CheckNode -- Fail --> Highlight2["Flag: Regex Syntax Error\nNode was IP, not FQDN"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    classDef proc fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class Success ok;
    class Highlight1,Highlight2 fail;
    class SelectRule,LaunchDebug,InjectEvent,EvalConditions,CheckSource,CheckNode proc;
```

---

### State 4: Threshold Rule Withholding
Event rules can define an **Event Threshold** (`em_threshold`) to suppress transient flaps (e.g., "Do not generate an alert unless CPU utilization exceeds 90% at least 3 times within 10 minutes").

**The Diagnostic Symptom:**
- The first 2 raw events arrive in `em_event`, match the Event Rule, but no record appears in `em_alert`.
- The event records remain in `state = Ready` or move to `state = Processed` with no `alert` reference.
- **Verification:** Check the **Event Thresholds** related tab in the Event Rule. If an active threshold is defined, the engine buffers incoming events in the threshold table (`em_threshold_state`) until the exact count and time window criteria are satisfied.

---

### State 5: CI Binding Engine Failures (Unbound Alerts)
The alert is generated, but the **Configuration Item** field (`em_alert.cmdb_ci`) is empty. The alert is "unbound", meaning it cannot show up on Service Maps, cannot compute business service health impact, and cannot determine alert routing.

**How the CI Binding Engine Operates:**
1. Inspects the `node` field of `em_event`.
2. Tests if the node string matches:
   - An exact **FQDN** (`cmdb_ci.fqdn`)
   - An exact **IP Address** (`cmdb_ci.ip_address` or `cmdb_ci_network_adapter.ip_address`)
   - An exact **MAC Address**
   - An exact **CI Name** (`cmdb_ci.name`)
3. If no match is found, tests **CI Field Matching Rules** or **Event Mapping Rules**.
4. If all rules fail, the alert is created with `cmdb_ci = NULL`.

```javascript
// Test CI Binding manually using Background Scripts
(function testCIBinding() {
    var eventGr = new GlideRecord('em_event');
    if (eventGr.get('YOUR_EVENT_SYS_ID')) {
        var bindingEngine = new sn_em_arm.EventBindingEngine();
        var boundCiSysId = bindingEngine.resolveCI(eventGr);
        gs.info('Resolved CI Sys ID: ' + boundCiSysId);
        if (!boundCiSysId) {
            gs.warn('CI Binding Engine was unable to bind node: ' + eventGr.getValue('node'));
        }
    }
})();
```

---

## 3. Real-World Troubleshooting Scenario

### Incident Context
An enterprise cloud operations team connected a Dynatrace production tenant to ServiceNow Event Management via REST webhook. The monitoring dashboard confirmed 35,000 raw infrastructure events arriving per hour, but the ServiceNow Operator Workspace displayed 0 corresponding alerts. System administrators began escalating that critical disk-full alerts were invisible.

### Diagnostic Protocol
1. **Inspecting `em_event`:**
   - Navigated to `em_event.list`.
   - Found 42,000 records in state `Ready` with `source = Dynatrace`. None had progressed to `Processed`.
2. **Checking System Scheduler:**
   - Navigated to `sys_trigger.list`. Located `Event Management - Process Events`.
   - The job state was `Ready`, but `next_action` was 4 hours behind current system time.
   - A custom long-running script include invoked by another scheduled job on the same worker thread queue had hung, deadlocking the scheduler thread.
3. **Restoring the Engine & Discovering Secondary Rule Failure:**
   - Manually triggered `Event Management - Process Events`.
   - The 42,000 events began processing rapidly. However, once processed, 98% of the resulting alerts appeared with severity `Unknown` and no bound CMDB CI.
4. **Event Rule & Mapping Triage:**
   - Inspected raw event payload in `em_event.additional_info`. Dynatrace sent severity strings: `"CRITICAL"`, `"AVAILABILITY_DEGRADATION"`, and `"RESOURCE_CONTENTION"`.
   - The ServiceNow Event Rule had an out-of-the-box severity mapping that only anticipated numeric inputs (`1, 2, 3`) or standard strings (`Critical, Major, Minor`).
   - Because `"AVAILABILITY_DEGRADATION"` had no mapping rule, the engine defaulted severity to `Unknown`.
   - Furthermore, the `node` field arrived as an Amazon Resource Name (`arn:aws:ec2:us-east-1:123456789012:instance/i-0abcdef1234567890`), which did not match the simple server hostnames (`srv-web-01`) stored in the CMDB.
5. **Remediation:**
   - Created an **Event Mapping Rule** (`em_mapping_rule`) converting Dynatrace severity strings to standard ServiceNow values:
     - `AVAILABILITY_DEGRADATION` -> `1 (Critical)`
     - `RESOURCE_CONTENTION` -> `2 (Major)`
   - Updated the Event Rule transform section: added a regex extraction on `node` to extract the AWS EC2 instance ID (`i-[a-f0-9]+`) and mapped it to query `cmdb_ci_vm_instance.object_id`.
   - Re-processed incoming events: alerts populated immediately with `Critical` and `Major` severities, bound directly to their respective AWS EC2 instances, and automatically updated the Service Map.

---

## 4. Best Practices & Antipatterns

| Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Scheduler Health** | Monitor `sys_trigger` for `Event Management - Process Events` using a platform health check or email alert. | Allowing the event processing scheduler to stall silently without monitoring alerts. |
| **Source Matching** | Use lowercase transformations or flexible regex conditions (`(?i)^dynatrace$`) in Event Rule Source filters. | Relying on rigid, case-sensitive string matching for external integration sources. |
| **Node Sanitization** | Extract clean FQDNs, IPs, or instance IDs in Event Rule transforms before invoking the CI binding engine. | Pumping raw, messy monitoring node strings (e.g. `cluster1/rack2/nodeA/proc4`) directly into CI binding. |
| **Payload Formatting** | Enforce valid JSON structure in `em_event.additional_info` at the ingestion gateway or script API. | Ingesting raw, non-JSON text into `additional_info`, triggering unhandled JSON parse exceptions. |
| **Event Rule Order** | Order specific, surgical Event Rules with low order numbers (`100`, `200`); place generic catch-all rules at `900+`. | Assigning all Event Rules order `100`, creating non-deterministic rule execution order. |
