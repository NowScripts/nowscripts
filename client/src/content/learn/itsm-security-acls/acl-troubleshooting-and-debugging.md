# ACL Troubleshooting, Debugging, and Security Auditing

In an enterprise ServiceNow implementation, security issues rarely announce themselves cleanly. Typically, a service desk fulfiller reports: *"I can see the Incident list, but the Resolution Notes field is grayed out,"* or an external vendor reports: *"I am getting 403 Forbidden on the Incident Table API."*

Diagnosing access problems requires understanding ServiceNow's built-in session debugging utilities, tracing rule evaluation mechanics, and maintaining an auditable security configuration.

---

## 1. The ServiceNow Debug Security Toolset

ServiceNow provides dedicated session-level debuggers that output real-time evaluation trees directly into the browser DOM or developer console.

```mermaid
flowchart TD
    Admin["Administrator Session"] --> EnableDebug["System Diagnostics > Session Debug\nEnable 'Debug Security Rules'"]
    EnableDebug --> Impersonate["Impersonate Affected User\n(e.g., Tier 1 Agent)"]
    Impersonate --> Reproduce["Navigate to target record / list\n(e.g., incident.do?sys_id=...)"]
    Reproduce --> InspectLog["Inspect Inline Security Debug Trace\n(Bottom of Form / List)"]
    InspectLog --> Analyze["Identify Failing Gate:\n- Role Check Failed\n- Condition Mismatch\n- Script returned answer=false"]
    Analyze --> DisableDebug["Disable Debug Session\n(System Diagnostics > Session Debug > Disable All)"]

    classDef admin fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef action fill:#f5f5f5,stroke:#424242,stroke-width:2px;
    classDef inspect fill:#fff3e0,stroke:#f57c00,stroke-width:2px;

    class Admin admin;
    class EnableDebug,Impersonate,Reproduce,DisableDebug action;
    class InspectLog,Analyze inspect;
```

### Key Session Debugging Modules

| Module Name | Path | What It Outputs |
|:---|:---|:---|
| **Debug Security Rules** | `System Diagnostics > Session Debug > Debug Security Rules` | Summary evaluation tree of all ACL rules evaluated during the transaction. Displays pass/fail icons. |
| **Debug Security (Details)** | `System Diagnostics > Session Debug > Debug Security (Details)` | Highly detailed log including the exact Boolean evaluation of role sets, script execution times, and condition string comparisons. |
| **Debug Business Rules** | `System Diagnostics > Session Debug > Debug Business Rules` | Useful when before-query business rules filter records before ACLs are even evaluated. |

---

## 2. Deciphering the ACL Debug Output

When `Debug Security Rules` is enabled, ServiceNow appends an evaluation log at the bottom of the page. Each evaluated ACL displays visual indicators:

```
[✓] = Check Passed (Evaluated to true)
[✗] = Check Failed (Evaluated to false)
[ ] = Skipped (Short-circuited because earlier condition failed)
```

### Real-World Debug Trace Walkthrough

Suppose user `karen.tech` tries to edit `incident.close_notes` on record `INC0010940`.

```text
TIME: 14:02:11.844 (0.012s) -- EVALUATING: record/incident/read
  [✓] MATCH: incident.None (read)
      [✓] Role: itil [PASSED]
      [✓] Condition: None [PASSED]
      [✓] Script: answer = true; [PASSED]
  -> RESULT: ALLOW RECORD ACCESS

TIME: 14:02:11.856 (0.008s) -- EVALUATING: record/incident.close_notes/write
  [✗] MATCH: incident.close_notes (write)
      [✗] Role: incident_manager [FAILED - User lacks role]
      [ ] Condition: (Skipped)
      [ ] Script: (Skipped)
  [✗] MATCH: incident.* (write)
      [✓] Role: itil [PASSED]
      [✗] Condition: state NOT IN 6,7 [FAILED - Incident is currently Resolved (state=6)]
      [ ] Script: (Skipped)
  [✗] MATCH: task.close_notes (write)
      [✗] Role: itil_admin [FAILED - User lacks role]
  -> RESULT: DENY WRITE ACCESS (Field rendered as Read-Only)
```

### Visual Evaluation Breakdown

```mermaid
flowchart TD
    subgraph Rule1 ["1. incident.close_notes (write)"]
        R1_Role["Role: incident_manager ✗"]
        R1_Cond["Condition: (Skipped)"]
        R1_Script["Script: (Skipped)"]
        R1_Out["Outcome: FAIL ✗"]
        R1_Role --> R1_Out
    end

    subgraph Rule2 ["2. incident.* (write)"]
        R2_Role["Role: itil ✓"]
        R2_Cond["Condition: state NOT IN [6,7] ✗"]
        R2_Script["Script: (Skipped)"]
        R2_Out["Outcome: FAIL ✗"]
        R2_Role --> R2_Cond --> R2_Out
    end

    subgraph Rule3 ["3. task.close_notes (write)"]
        R3_Role["Role: itil_admin ✗"]
        R3_Out["Outcome: FAIL ✗"]
        R3_Role --> R3_Out
    end

    subgraph Decision ["Consolidated Verdict"]
        Verdict["All matching Write ACLs Failed -> FIELD LOCKED AS READ-ONLY"]
    end

    Rule1 --> Decision
    Rule2 --> Decision
    Rule3 --> Decision

    classDef pass fill:#dcfce7,stroke:#15803d,stroke-width:1px;
    classDef fail fill:#fee2e2,stroke:#b91c1c,stroke-width:1px;
    classDef decision fill:#ffedd5,stroke:#c2410c,stroke-width:2px;

    class R1_Role,R1_Out,R2_Cond,R2_Out,R3_Role,R3_Out fail;
    class R2_Role pass;
    class Verdict decision;
```

---

## 3. Systematic Diagnostic Runbook for Access Issues

Follow this structured protocol whenever investigating reported access anomalies:

```
                  ┌─────────────────────────────────────┐
                  │ 1. Is it a Row/Query Issue or Field │
                  │ Issue? (Record hidden vs. Field lock│
                  └──────────────────┬──────────────────┘
                                     │
             ┌───────────────────────┴───────────────────────┐
             ▼                                               ▼
   [Record Hidden from List]                     [Field Read-Only / Hidden]
             │                                               │
   1. Check 'Before Query' BRs                     1. Check UI Policy / Client Script
      (e.g., incident query business rule)            (Right-click field > Watch field)
   2. Check Table-Level ACL:                       2. Check Explicit Field ACL:
      table.None (Read)                               table.field_name (read/write)
   3. Check Parent Table ACL:                      3. Check Wildcard Field ACL:
      task.None (Read)                                table.* (read/write)
   4. Check Domain Separation / Data Filters       4. Check Parent Field ACL:
                                                      parent_table.field_name
```

### Step 1: Rule Out "Before Query" Business Rules
Before assuming an ACL issue when records are missing from a list view:
- Filter the list using an administrator account.
- Check if a `before query` Business Rule (such as the out-of-the-box `incident query` rule) is automatically injecting `current.addQuery(...)` constraints into the user's session.
- If a before-query BR excludes records, ServiceNow does not display the *"Number of rows removed by security constraints"* notice. If an ACL excludes records, that notice **is** displayed.

### Step 2: Use Contextual Security List Debugger
Add `sysparm_debug=true` to list and form URLs (in non-production instances) to reveal inline bug icons next to each column and cell, pinpointing exactly which security rule applied.

---

## 4. Evaluating Negative Test Cases and Testing Rigor

A common failure in ServiceNow implementations is only testing **positive cases** (*"Can the ITIL fulfiller edit the ticket?"*) while neglecting **negative cases** (*"Can a self-service end user edit the ticket via REST API?"*).

### Best Practices for Security Test Cases

| Test Case Type | Scenario | Expected Result | Testing Method |
|:---|:---|:---|:---|
| **Positive Test** | Service Desk agent opens Incident assigned to their group. | Can read all fields, write work notes, transition state. | Impersonate agent, verify form controls. |
| **Negative Test 1** | Service Desk agent attempts to delete Closed Incident. | Delete button hidden; direct DELETE API returns 403. | Automated Test Framework (ATF) / REST test. |
| **Negative Test 2** | End User attempts to update `priority` via REST API. | Write ACL blocks update; field ignored or error returned. | Postman / Scripted REST test as ESS user. |
| **Boundary Test** | External contractor views incident assigned to internal security group. | Incident hidden from list; direct URL gives "Record not found". | Impersonate contractor, direct URL navigation. |

---

## 5. Automated Security Verification with ATF (Automated Test Framework)

To prevent security regressions during platform upgrades or patch deployments, write Automated Test Framework (ATF) tests for critical security boundaries.

### Typical Security ATF Test Steps:
1. **Create User** with specific test roles (e.g., `test_tier1_fulfiller` with `itil`).
2. **Impersonate** that user.
3. **Open an Existing Record** (`incident`).
4. **Field State Validation:** Assert that `close_notes` is Read-Only.
5. **Field State Validation:** Assert that `work_notes` is Editable.
6. **Record Validation:** Assert that the **Delete** button is not visible.

---

## 6. Keeping Security Auditable & Maintainable

### 1. Avoid ACL Sprawl
- Resist creating custom ACLs for minor ad-hoc requests.
- Before creating a new ACL, evaluate if existing role containment or groups can accommodate the requirement.
- Document every custom ACL with a linked User Story or Defect tracking number in the `Description` field.

### 2. Audit Trail Logging (`sys_audit`)
- Ensure critical security fields (such as `sys_user.active`, `sys_user_has_role`, `sys_group_has_role`) have auditing enabled.
- Review `sys_audit` and transaction history (`syslog_transaction`) regularly to trace role grants:
  ```javascript
  // Querying who assigned a role to a user
  var auditGR = new GlideRecord('sys_audit');
  auditGR.addQuery('tablename', 'sys_user_has_role');
  auditGR.addQuery('fieldname', 'role');
  auditGR.addQuery('documentkey', '<sys_user_has_role_sys_id>');
  auditGR.orderByDesc('record_checkpoint');
  auditGR.query();
  while (auditGR.next()) {
      gs.print('Role modified by: ' + auditGR.user + ' at ' + auditGR.sys_created_on);
  }
  ```

---

## 7. Real-World Interview Questions & Answers

### Q1: What is the difference in behavior between records hidden by an ACL versus records filtered by a Before Query Business Rule?
**Answer:**
- When an **ACL** denies read access to records in a list view, ServiceNow executes the query, counts the total rows, strips unauthorized records, and displays the banner message: *"Number of rows removed by security constraints: X"*. This causes pagination gaps (e.g., a page of 20 showing only 3 records).
- When a **Before Query Business Rule** runs, it appends SQL `WHERE` clauses directly to the database query before execution. The unauthorized records are never returned by the database engine, resulting in seamless pagination with no security constraint warning.

### Q2: How do you trace why a specific field is read-only for a user when the ACL Debugger indicates that the Write ACL evaluated to TRUE?
**Answer:**
If the ACL Debugger indicates the Write ACL evaluated to `true`, the restriction is being enforced on the client side or via a data policy:
1. **UI Policy:** A UI Policy Action may have `Read-only = True`.
2. **Client Script:** An `onLoad` or `onChange` client script executed `g_form.setReadOnly('field_name', true)`.
3. **Data Policy:** A Data Policy may be enforcing read-only constraints.
4. **Field Dictionary Setting:** The dictionary entry itself may have `read_only = true` set globally.
Use the Field Watcher tool on the form to identify which script or policy modified the field state.

### Q3: When debugging an ACL script, why is using `gs.log()` or `gs.info()` directly in the script risky in production?
**Answer:**
Because ACL scripts evaluate on every single row returned in list views and queries. If 50 users query a list of 100 records, a single `gs.info()` call inside an ACL script will write 5,000 log entries to `syslog` in seconds, overwhelming the database logging subsystem and degrading instance performance. Debugging should be done in sub-production using Session Debug tools rather than persistent logging statements.
