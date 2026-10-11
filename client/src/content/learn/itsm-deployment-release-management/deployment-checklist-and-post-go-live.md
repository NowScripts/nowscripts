# Deployment Checklist, Rollback Plans, and Post-Go-Live Hypercare

## Executive Overview & Objectives

Deploying ServiceNow changes into a Production environment is a high-visibility operation carrying direct operational and business risk. Flawless execution requires structured pre-deployment verification, a deterministic step-by-step Runbook, comprehensive rollback procedures, post-deployment sanity validation (Smoke Testing), and a structured Hypercare support model.

This lesson outlines the end-to-end framework required to plan, execute, verify, and stabilize enterprise ServiceNow ITSM releases.

---

## 1. End-to-End Release Execution Timeline

```mermaid
flowchart TD
    subgraph T_MINUS_7["T-7 to T-1 Days (Preparation)"]
        A1["CAB Approval Obtained"] --> A2["Staging / UAT Dry Run Completed"]
        A2 --> A3["Deployment Runbook Finalized"]
        A3 --> A4["Pre-Deployment Backups & Snapshot"]
    end

    subgraph T_ZERO["T-0 (Deployment Window Execution)"]
        B1["Initiate Deployment Bridge / War Room"] --> B2["Execute Pre-Deployment System Checks"]
        B2 --> B3["Apply Updates: Batches / App Repo / Data Loads"]
        B3 --> B4["Execute Post-Install Manual Steps & Cache Flush"]
    end

    subgraph VALIDATION["Validation & Handover"]
        C1["Run Smoke Test Matrix (ATF & Manual)"] --> C2{"Smoke Tests Passed?"}
        C2 -->|Yes| C3["Deployment Success Broadcast"]
        C2 -->|No / Critical P1| C4["Trigger Rollback Plan"]
    end

    subgraph POST_GO_LIVE["T+1 to T+14 Days (Hypercare)"]
        D1["Daily Hypercare Standup"] --> D2["Rapid Triage & Defect Burn-Down"]
        D2 --> D3["Formal Handover to BAU Operations"]
    end

    T_MINUS_7 --> T_ZERO
    T_ZERO --> VALIDATION
    C3 --> POST_GO_LIVE
```

---

## 2. Pre-Deployment Checklist

Before the production maintenance window opens, the deployment lead and release manager must sign off on every item in the pre-deployment checklist.

| Phase / Category | Verification Item | Responsible Role | Pass / Fail Criteria |
| :--- | :--- | :--- | :--- |
| **Governance** | **CAB Authorization** | Change Manager | Change Request (`CHG`) in state *Scheduled* or *Implement*. |
| **Environment** | **Staging Dry Run** | Release Manager | Identical batch committed cleanly in UAT/Staging with zero unhandled collisions. |
| **Artifacts** | **Scope & Update Set Locks** | Lead Developer | All involved Update Sets marked `Complete`; no pending developer work active in sets. |
| **Backups** | **XML Snapshot of Target Records** | System Admin | Pre-change XML export of existing business rules, script includes, or properties being altered. |
| **Dependencies** | **MID Server / Integrations** | Integration Lead | Target third-party production endpoints, firewalls, and credentials verified and online. |
| **Communication** | **Outage / Maintenance Notice** | Incident / Comms Lead | Maintenance banner active on Service Portal notifying users of potential maintenance behavior. |

---

## 3. The Deployment Runbook Architecture

A deployment runbook is an immutable, numbered, step-by-step document executed chronologically during the deployment window.

### Sample Production Runbook Matrix

| Step # | Est. Duration | Action Item | Target Instance | Executed By | Validation Check |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **01** | 5 mins | Open deployment conference bridge / MS Teams War Room. | N/A | Release Manager | All required stakeholders present (Admins, QA, CAB). |
| **02** | 5 mins | Lock down admin logins; verify no ad-hoc background jobs running. | PROD | Sys Admin | Active transactions inspected via `syslog_transaction`. |
| **03** | 10 mins | Import & commit prerequisite Data XMLs (e.g., seed choices, groups). | PROD | Sys Admin | Record count matches source DEV instance. |
| **04** | 20 mins | Retrieve, preview, and commit Primary Batch Update Set. | PROD | Release Manager | Preview shows 0 unaddressed collisions; Commit reaches 100%. |
| **05** | 10 mins | Install Scoped Application update from ServiceNow App Repository. | PROD | Sys Admin | App version matches release tag (e.g., `v2.4.0`). |
| **06** | 5 mins | Run manual configuration steps (e.g., toggle system property values). | PROD | Sys Admin | System properties verified in `sys_properties.list`. |
| **07** | 5 mins | Flush system cache (`cache.do`) if global scripts or UI macros were modified. | PROD | Sys Admin | System responds with Cache Flushed timestamp. |
| **08** | 30 mins | Handover to QA / Validation team for Smoke Testing. | PROD | QA Lead | All test cases in Smoke Test Matrix executed. |
| **09** | 5 mins | Close Change Request (`CHG`) with state *Review* or *Closed*. | PROD | Change Manager | Release notes attached to change record. |

---

## 4. Rollback and Contingency Plans

When an unexpected critical defect, data corruption, or fatal error occurs during deployment, the team must execute a predetermined rollback strategy rather than attempting unauthorized real-time debugging in Production.

```mermaid
flowchart TD
    ISSUE["Critical Defect / System Degradation Identified"] --> EVAL{"Can Defect be resolved\nwithin remaining\nMaintenance Window?"}
    EVAL -->|Yes (Minor / Known typo)| HOTFIX["Fast-Track Hotfix\n(Deploy isolated patch update set)"]
    EVAL -->|No (Architectural / High Risk)| GO_NO_GO["Deployment Lead Declares NO-GO"]
    GO_NO_GO --> RB_DECISION{"Artifact Type?"}
    RB_DECISION -->|Update Set / Batch| BACKOUT["Trigger 'Back Out' Action on sys_update_set"]
    RB_DECISION -->|Scoped Application| ROLLBACK_APP["Roll back to previous version\nin Application Repository"]
    RB_DECISION -->|Manual Config / Data Load| RESTORE_XML["Import Pre-Deployment XML Backup Snapshots"]
    BACKOUT --> FLUSH["Flush Cache (cache.do) & Re-test"]
    ROLLBACK_APP --> FLUSH
    RESTORE_XML --> FLUSH
    FLUSH --> VERIFY_STABLE["Verify System Restored to Pre-Deployment State"]
```

### Rollback Mechanisms in ServiceNow

#### 1. Update Set Back Out
- Navigate to **Retrieved Update Sets > Committed Update Sets**.
- Open the committed update set or parent batch and click the **Back Out** UI Action.
- **How it works**: ServiceNow reads the version records stored in `sys_update_version` before the commit and restores them back to their prior state, while deleting any newly created files.
- **Limitations**:
  - Data inserted into newly created tables will be dropped if the table is deleted by the back out.
  - Complex multi-level batch structures must be backed out in reverse order if individual children were committed independently.

#### 2. Scoped Application Rollback
- In **Plugins / My Company Applications**, select the scoped app and choose **Rollback to version X.X.X**.
- Automatically reverts scripts and schema changes to the prior release version without manual XML restoration.

#### 3. XML Snapshot Restoration
- For critical individual records (e.g., `sys_properties`, integration script includes), developers should export an XML backup prior to the deployment.
- If a script fails, navigate to the list view, right-click header -> **Import XML**, and re-upload the pre-deployment file.

---

## 5. Post-Deployment Verification: Smoke Testing Matrix

Smoke testing validates that core platform functionality and modified features operate normally without regression.

```mermaid
sequenceDiagram
    autonumber
    actor Tester as Smoke Test Lead
    participant Portal as Service Portal / ESC
    participant Engine as ServiceNow Platform
    participant Integr as External Systems (Jira / ERP)

    Tester->>Portal: 1. Submit Test Incident (Caller: End User)
    Portal->>Engine: Generate INC record & trigger Assignment Rules
    Engine-->>Tester: Verify Incident created with correct Category & Assigned Group

    Tester->>Portal: 2. Submit Catalog Item (Order Hardware/Software)
    Portal->>Engine: Generate REQ -> RITM -> Catalog Task
    Engine-->>Tester: Verify Workflow fires, approvals generated & notifications sent

    Tester->>Engine: 3. Change Request State Transition
    Engine-->>Tester: Verify Business Rules & UI Policies enforce mandatory fields

    Tester->>Engine: 4. Check REST Message Outbound Integration
    Engine->>Integr: Send test payload
    Integr-->>Engine: 200 OK Response
    Engine-->>Tester: Outbound transaction logged successfully
```

### Recommended Smoke Test Suite

| Test Case ID | Module | Action Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **ST-ITSM-01** | **Incident** | Create a Priority 3 incident via Service Portal. | Incident created, notification fired to caller, assigned to primary service desk group. |
| **ST-ITSM-02** | **Incident** | Escalate incident to Priority 1. | P1 major incident trigger alerts; incident alert dashboard updates. |
| **ST-ITSM-03** | **Request** | Submit standard catalog request with manager approval. | `REQ` and `RITM` generated; approval record created for line manager. |
| **ST-ITSM-04** | **Change** | Move Normal Change through CAB approval state model. | State model validates required fields; CAB approval requests sent. |
| **ST-ITSM-05** | **Integrations** | Trigger scheduled integration import or outbound REST call. | ECC Queue status is `processed`; no timeout or SSL handshake errors. |
| **ST-ITSM-06** | **Performance** | Check `syslog` for severe exceptions (`level=error`). | No critical JavaScript runtime errors or circular business rule loops. |

---

## 6. Post-Go-Live Hypercare Support Model

Hypercare is the dedicated, high-readiness stabilization period immediately following a release (typically 5 to 14 business days).

```mermaid
flowchart LR
    subgraph HYPERCARE_ORG["Hypercare Organization"]
        TRIAGE["Hypercare Triage Queue\n(Dedicated Assignment Group)"]
        WARROOM["Active Virtual War Room\n(Developers + Admins + BAs)"]
        STANDUP["Daily 30-min Burn-down\nStakeholder Standup"]
    end

    INCIDENT["New User Reported Incident\n(Tagged: Release-2026.04)"] --> TRIAGE
    TRIAGE -->|Is Release Related Defect?| DEFECT["P1 / P2 Hotfix Path\n(Rapid dev -> UAT -> Prod)"]
    TRIAGE -->|No (Standard BAU)| BAU["Standard IT Service Desk Queue"]
    DEFECT --> WARROOM
    WARROOM --> STANDUP
```

### Hypercare Operational Framework

1. **Dedicated Assignment Group**:
   - Create a temporary assignment group (e.g., `Hypercare - ITSM Release 2026.04`) or tag incidents with a specific release tag/category.
2. **Accelerated SLA Targets**:
   - P1 / Critical Release Defects: 15-minute response, 2-hour resolution target.
   - P2 / High Defects: 30-minute response, 6-hour resolution target.
3. **Daily Defect Burn-Down Meetings**:
   - 30-minute morning standup with Product Owners, Developers, and Service Desk leads reviewing newly opened defects, trending issues, and root-cause categories.
4. **Exit Criteria (Transition to BAU)**:
   - Zero open P1/P2 release-related defects.
   - Incident volume stabilized to baseline +/- 5% over 3 consecutive business days.
   - Formal sign-off by Business Process Owners and Handover to the permanent IT Support organization.

---

## 7. Enterprise Best Practices & Common Pitfalls

### Best Practices
- **Never Test in Production with Fake Names**: Use structured test accounts (e.g., `test.user.release@company.com`) and clearly identifiable short descriptions (`[VALIDATION TEST - IGNORE]`) so that operational staff do not attempt real-world resolution.
- **Clean Up Smoke Test Data**: Cancel, close, or soft-delete smoke test records immediately following validation to prevent skewed operational metrics and false SLA breaches.
- **Maintain Clear Decision Triggers**: Agree on the exact criteria that trigger a Go/No-Go rollback decision *before* the maintenance window opens (e.g., "If core incident creation fails and cannot be fixed within 45 minutes, rollback is triggered automatically").

### Common Pitfalls
- **Overlooking `cache.do`**: Failing to clear the instance cache after deploying global scripts or portal widgets, resulting in some cluster nodes serving stale JavaScript to users.
- **Unverified Integrations**: Assuming integrations work because code committed cleanly, without verifying firewall access or credentials against production third-party endpoints.
- **Exiting Hypercare Prematurely**: Transitioning to BAU while unresolved high-volume catalog request issues remain, overwhelming the frontline IT Service Desk.

---

## 8. Real-World Interview Scenarios

### Question 1: What exact steps do you take if a committed update set in Production causes a P1 system outage and the "Back Out" action fails or is unavailable?
**Answer**:
1. **Declare Incident & Mobilize**: Open a Major Incident (P1) bridge with core admins, the technical lead, and release management.
2. **Isolate Root Cause**: Inspect the transaction logs (`syslog_transaction`) and application errors (`syslog`) to pinpoint the specific record or script throwing the fatal exception (e.g., a broken global Display Business Rule).
3. **Emergency Remediation Options**:
   - **Deactivate Offending Record**: If a Business Rule or Script Include is crashing transactions, open the record and immediately set `Active = false`. This takes effect in real time without requiring a full code back out.
   - **Restore Pre-Deployment XML**: If deactivation is not viable, import the pre-deployment XML backup snapshot of the affected records directly into Production.
   - **Emergency Hotfix Update Set**: If code adjustment is required, apply an emergency hotfix update set containing the isolated fix.
4. **Post-Incident Review (PIR)**: Document why the Back Out action was unavailable, perform root-cause analysis (RCA), and determine why the defect was not caught during the UAT dry run.

### Question 2: Why should you run `cache.do` after certain production deployments, and what caution must be exercised when running it?
**Answer**:
- **Why**: ServiceNow instances run on multiple server nodes. While cache flushes happen automatically during record updates, certain global modifications (such as dictionary changes, System UI macros, Script Includes, and Client Scripts) may remain cached in JVM memory across some nodes, resulting in inconsistent behavior for end users. Navigating to `cache.do` forces a full cluster-wide cache invalidation and rebuild.
- **Caution**: Executing `cache.do` during peak business hours temporarily degrades system performance as server nodes rebuild memory caches for all active transactions and threads. It should only be executed during scheduled maintenance windows or off-peak hours.
