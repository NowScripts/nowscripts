# Implementation, Test, and Backout Plans

## 1. Overview & Engineering Rigor

In enterprise IT operations, a Change Request is not merely an administrative ticket—it is an **operational execution contract**. When a change moves to `Implement` (-1), any ambiguity, missing fallback command, or unverified test step can trigger an uncontained outage.

A production-ready Change Request requires three interdependent engineering plans:
1. **Implementation Plan:** The step-by-step technical script executed during the change window.
2. **Test Plan (Post-Implementation Validation):** Rigorous functional and synthetic checks proving system health.
3. **Backout Plan (Rollback Procedure):** Deterministic instructions to restore the service to its exact pre-change baseline if unexpected degradation occurs before the Point of No Return.

```
+----------------------------------------------------------------------------------------------------+
|                         THE CHANGE EXECUTION WINDOW LIFECYCLE                                      |
+----------------------------------------------------------------------------------------------------+
  [ Planned Start ]                                                            [ Planned End ]
         |                                                                            |
         ▼                                                                            ▼
  +--------------+     +-------------------+     +------------------+     +------------------+
  |  Pre-Checks  | ──> | Execution Steps   | ──> | Validation Tests | ──> |  PIR & Closure   |
  | (Change Task)|     | (Change Tasks)    |     | (Sanity/Smoke)   |     |  (Review State)  |
  +--------------+     +-------------------+     +------------------+     +------------------+
                                 │
                   UNEXPECTED FAILURE DETECTED
                                 │
                                 ▼
                    +──────────────────────────+
                    | Point of No Return (PoNR)|
                    | Before Threshold Reached?|
                    +──────────────────────────+
                         │                │
                      [ YES ]           [ NO ]
                         │                │
                         ▼                ▼
              +──────────────────+   +──────────────────────────────────+
              | Execute Backout  |   | Fix-Forward / Declare Major Inc. |
              | Plan & Rollback  |   | Engage Incident Commander        |
              +──────────────────+   +──────────────────────────────────+
```

---

## 2. Change Tasks (`change_task`) Architecture & Sequencing

Rather than executing a monolithic change request as a single block of work, ServiceNow splits work across child tasks (`change_task` table, extending `task`).

### Standard Change Task Types
ServiceNow provides four primary types in `change_task.change_task_type`:

| Task Type | Purpose | Primary Assigned Group |
| :--- | :--- | :--- |
| **Planning** | Pre-requisite validation, staging tests, artifact staging, backup verification | Architecture / Dev Leads |
| **Implementation** | The primary configuration change, script execution, or hardware swap | SysAdmins / DBAs / DevOps |
| **Testing** | Post-implementation smoke tests, synthetic user transaction validation | QA / UAT / App Owners |
| **Review** | Post-implementation review (PIR), metric analysis, documentation updates | Change Coordinator / Manager |

```mermaid
flowchart LR
    subgraph Execution Pipeline
        T1["Task 1: Pre-Change Backup\n(Planning)"] --> T2["Task 2: Schema Migration\n(Implementation)"]
        T2 --> T3["Task 3: Application Code Deploy\n(Implementation)"]
        T3 --> T4["Task 4: API & E2E Validation\n(Testing)"]
        T4 --> T5["Task 5: Post-Implementation Review\n(Review)"]
    end
```

### Enforcing Task Sequencing via Flow Designer
Best practice dictates that implementation tasks must block until pre-checks complete, and testing tasks only activate once implementation tasks close complete:

```javascript
// Flow Designer / Business Rule Logic: Sequenced Task Activation
// Table: change_task | When: After Update | Condition: state changes to 'Closed Complete' (3)

(function executeRule(current, previous /*null when async*/) {
    var parentChg = current.change_request;
    
    // Check if any other Implementation tasks remain open for this change
    var remainingTasks = new GlideRecord('change_task');
    remainingTasks.addQuery('change_request', parentChg);
    remainingTasks.addQuery('change_task_type', current.change_task_type);
    remainingTasks.addQuery('state', '!=', 3); // Not Closed Complete
    remainingTasks.query();
    
    if (!remainingTasks.hasNext()) {
        // Activate next phase tasks (e.g., from Implementation -> Testing)
        var nextPhaseTasks = new GlideRecord('change_task');
        nextPhaseTasks.addQuery('change_request', parentChg);
        nextPhaseTasks.addQuery('change_task_type', 'Testing');
        nextPhaseTasks.addQuery('state', -5); // Pending / Draft
        nextPhaseTasks.query();
        
        while (nextPhaseTasks.next()) {
            nextPhaseTasks.state = 1; // Open
            nextPhaseTasks.update();
            gs.info('Activated testing task: ' + nextPhaseTasks.number);
        }
    }
})(current, previous);
```

---

## 3. Implementation Plan Design Standards

An enterprise implementation plan must be explicit enough that any qualified engineer on call can execute it without contacting the original author.

### Core Structure of a Robust Implementation Plan
* **Prerequisites & Dependencies:** Network ports opened, credentials verified, backup verified.
* **Exact Command Sequences:** Literal CLI commands, SQL queries, or API endpoints.
* **Execution Time Estimates:** Time per step to prevent maintenance window breach.
* **Success Criteria per Step:** Explicit observable outputs confirming step success.

### Enterprise Example: Production Database Indexing & Column Alteration

```markdown
### 1. Prerequisites (T-30 mins before window)
- Verify full LVM / EBS snapshot completed at 01:00 UTC.
- Verify read-replica sync lag is < 50ms:
  `SHOW REPLICA STATUS\G;`

### 2. Execution Steps (Window: 02:00 - 03:00 UTC)
- [02:00] Step 1: Drain active connections from target pool via proxy:
  `consul kv put maintenance/db-pool-01 "draining"`
- [02:05] Step 2: Set query timeout threshold:
  `SET SESSION statement_timeout = '15min';`
- [02:10] Step 3: Run online schema migration script:
  `ALTER TABLE customer_transactions ADD COLUMN settlement_id VARCHAR(64) NULL;`
  `CREATE INDEX CONCURRENTLY idx_cust_settle ON customer_transactions (settlement_id);`
- [02:40] Step 4: Verify index build status:
  `SELECT phase, blocks_total, blocks_done FROM pg_stat_progress_create_index;`
- [02:45] Step 5: Re-enable traffic pool in load balancer:
  `consul kv delete maintenance/db-pool-01`
```

---

## 4. Test Plan & Post-Change Validation

Changes frequently report successful script exit codes while silently breaking application logic. A comprehensive Test Plan consists of **three distinct tiers**:

```mermaid
flowchart TD
    subgraph Validation Architecture
        Tier1[Tier 1: Infrastructure Smoke Tests\nPort bindings, Service daemons, Memory usage]
        Tier2[Tier 2: Functional Sanity Tests\nREST API health check, DB read/write verification]
        Tier3[Tier 3: Synthetic User Transactions\nSimulated end-to-end user checkout and payment flow]
    end
    
    Tier1 --> Tier2 --> Tier3
```

### Validation Checklist Template
1. **Health Check Probes:**
   * `curl -f -k https://api.internal.bank.com/healthz` (Expect HTTP 200 `{"status": "healthy"}`)
2. **Synthetic Transaction:**
   * Trigger test payment transaction `ID: TEST-TX-99901` and verify journal entry in audit log.
3. **Telemetry & Log Monitoring:**
   * Inspect Datadog/Splunk for 5xx error spikes over a 15-minute soak window.
   * Verify CPU and connection pool metrics remain under 65% capacity.

---

## 5. Backout Plan: The Point of No Return (PoNR)

The Backout Plan must be deterministic, tested, and bound by a strict time threshold.

### Defining the Point of No Return (PoNR)
The **Point of No Return** is the exact calendar time or architectural milestone beyond which rolling back is either impossible (e.g., irreversible database corruption) or would take longer than the remaining maintenance window, causing a breach into business operating hours.

```
Maintenance Window: 01:00 to 05:00 UTC (4 hours total)
Rollback Execution Duration: 45 minutes
Safety Buffer: 15 minutes
------------------------------------------------------
CALCULATED PoNR = 05:00 - (45 mins + 15 mins) = 04:00 UTC!
```

> [!CAUTION]
> If the deployment is not verified and fully functional by **04:00 UTC**, execution must immediately abort and the Backout Plan must be initiated. Continuing to troubleshoot after PoNR guarantees a production outage during business hours.

### Backout Plan Document Structure
* **Trigger Criteria:** Conditions that mandate rollback (e.g., error rate > 2% for 5 minutes, migration script runtime exceeding 45 minutes).
* **Rollback Command Sequence:** Exact commands to restore prior software artifacts or database state.
* **Data Preservation:** Instructions for preserving any data generated between deployment and rollback.
* **Backout Validation:** Tests to verify the system has returned to the healthy pre-change baseline.

---

## 6. Post-Implementation Review (PIR) & Close Codes

Upon completion of execution, the Change Request enters the **Review (0)** state. The Change Owner or Coordinator evaluates the outcome and assigns a standard Close Code:

```mermaid
flowchart TD
    ReviewState[Change in Review State] --> CloseCode{Select Close Code}
    CloseCode -->|Fully Implemented, No Errors, Met SLA| S[Successful]
    CloseCode -->|Implemented, Minor Anomalies, Workaround Applied| SI[Successful with Issues]
    CloseCode -->|Aborted, Rolled Back, or Outage Caused| U[Unsuccessful]
    
    S --> CloseTask[Record PIR Notes & Close Ticket]
    SI --> TechDebt[Create Remediation Problem / Defect Ticket]
    U --> RCA[Initiate Formal Incident / Problem RCA]
```

### Close Codes & Their Meanings

| Close Code | Operational Meaning | Governance Follow-up |
| :--- | :--- | :--- |
| `successful` | Change completed as planned within window; all tests passed. | Record closed; metrics logged in Change Success Score. |
| `successful_issues` | Goal achieved, but encountered delays, minor bugs, or manual intervention. | Creates follow-up Incident or Problem to address root cause of issues. |
| `unsuccessful` | Change failed, was rolled back, or breached the maintenance window causing an outage. | Mandatory formal PIR meeting; root cause analysis; report to CAB. |

### The PIR Report Structure for Failed Changes
For any change marked `unsuccessful` or `successful_issues`, ServiceNow generates a PIR record capturing:
1. **Root Cause of Failure:** Configuration syntax error, missing dependency, unexpected data volume, environmental discrepancy.
2. **Why Staging Missed It:** Gap in staging environment parity or test test case omission.
3. **Rollback Performance:** Did the Backout Plan work within the estimated duration?
4. **Corrective Actions:** Preventive measures required before re-attempting the change.

---

## 7. Configuration Validation: Mandatory Plan Enforcement

To guarantee no engineer submits a change with blank or trivial plans (e.g., typing "N/A" or "None"), administrators configure UI Policies and Client Scripts:

```javascript
// Client Script: Enforce Rigorous Plans on Normal Changes
// Table: change_request | Type: onSubmit

function onSubmit() {
    var changeType = g_form.getValue('type');
    var state = g_form.getValue('state');

    // Only enforce when requesting approval (transitioning from New to Assess)
    if (changeType == 'normal' && state == '-5') {
        var implPlan = g_form.getValue('implementation_plan');
        var testPlan = g_form.getValue('test_plan');
        var backoutPlan = g_form.getValue('backout_plan');

        if (!implPlan || implPlan.trim().length < 30) {
            g_form.addErrorMessage('Implementation Plan must be comprehensive (at least 30 characters).');
            return false;
        }
        if (!testPlan || testPlan.trim().length < 30) {
            g_form.addErrorMessage('Test Plan must describe specific verification steps.');
            return false;
        }
        if (!backoutPlan || backoutPlan.trim().length < 30) {
            g_form.addErrorMessage('Backout Plan must provide explicit rollback instructions.');
            return false;
        }
    }
    return true;
}
```

---

## 8. Summary Checklist & Exam Tips

> [!TIP]
> **Summary & Best Practices:**
> * Always configure four standard `change_task` types: `Planning`, `Implementation`, `Testing`, and `Review`.
> * The **Point of No Return (PoNR)** must always equal `Planned End Time - (Estimated Rollback Duration + Buffer)`.
> * Never close a failed change as `Canceled`. A change that started execution and was rolled back must be marked with State = `Review` and Close Code = `unsuccessful` to protect analytics integrity.
> * Changes closed as `unsuccessful` or `successful_issues` feed into the ServiceNow **Change Success Score**, impacting automated approval thresholds for future changes.
