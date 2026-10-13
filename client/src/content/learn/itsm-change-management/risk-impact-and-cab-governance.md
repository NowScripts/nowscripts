# Risk, Impact, and CAB Governance

## 1. Overview & Governance Objectives

The central mandate of ServiceNow Change Governance is balancing business velocity with operational stability. To prevent catastrophic production outages, organizations must accurately quantify **Risk** (probability of failure and failure severity) and **Impact** (breadth of business services and users affected), while steering changes through an efficient **Change Advisory Board (CAB)** structure.

```
                           +--------------------------+
                           |   Change Request Input   |
                           +--------------------------+
                                        │
                    ┌───────────────────┴───────────────────┐
                    ▼                                       ▼
        +──────────────────────+                +──────────────────────+
        | Condition-Based Risk |                | Assessment-Based Risk|
        |      Calculator      |                |    (Questionnaire)   |
        +──────────────────────+                +──────────────────────+
                    └───────────────────┬───────────────────┘
                                        ▼
                           +--------------------------+
                           | Calculated Risk Score    |
                           | (1-Very High to 5-VeryLow|
                           +--------------------------+
                                        │
                                        ▼
                         +──────────────────────────────+
                         | Conflict Detection Engine    |
                         | Blackout & Maintenance Check |
                         +──────────────────────────────+
                                        │
                                        ▼
                   +──────────────────────────────────────────+
                   |           CAB Governance Routing         |
                   | Low/Moderate Risk: Automated / Peer Sign |
                   | High/Critical Risk: Formal CAB Workbench |
                   +──────────────────────────────────────────+
```

---

## 2. Risk Calculation Engine: Calculator vs. Risk Assessment

ServiceNow provides two complementary mechanisms to evaluate change risk: **Risk Conditions (Risk Calculator)** and **Risk Assessment (Survey Questionnaire)**.

### Comparison: Risk Conditions vs. Risk Assessment

| Feature | Risk Conditions (Calculator) | Risk Assessment (Questionnaire) |
| :--- | :--- | :--- |
| **Mechanism** | Automated server-side rules based on field values | Interactive user survey answered by the change owner |
| **Configuration Table** | `risk_conditions` | `survey_master` / `asmt_metric_category` |
| **Data Sources** | CMDB CI tier, environment, planned duration, affected services | Human judgment: complexity, team experience, fallback test status |
| **Trigger Point** | `Calculate Risk` UI Action or Business Rule on Insert/Update | `Fill Out Risk Assessment` UI Action |
| **Output** | Directly sets `change_request.risk` and `change_request.impact` | Aggregates score and maps to `change_request.risk` |

---

### Deep Dive: Risk Conditions (`risk_conditions`)
Risk conditions evaluate attributes on the change record and related CMDB items. 

```javascript
// Example Risk Condition Logic:
// Condition: CI is Production Tier 1 AND Planned Duration > 4 Hours AND No Redundancy
// Action: Set Risk = High (2), Impact = High (1)

// Table: risk_conditions
{
    "name": "High Risk - Tier 1 Production Modification",
    "table": "change_request",
    "condition": "cmdb_ci.used_for=Production^cmdb_ci.bus_criticality=1 - most critical^duration>04:00:00",
    "use_advanced_condition": false,
    "risk": 2, // High
    "impact": 1 // High
}
```

### Deep Dive: Risk Assessment Questionnaire
When qualitative attributes must be captured (e.g., "Has this release been tested in an identical staging environment?"), ServiceNow utilizes the Assessment Engine.

```mermaid
flowchart TD
    Q1[1. Has this procedure been executed in the last 90 days? <br/> Yes: 1 pt | No: 5 pts] --> Agg[Weighted Aggregate Score]
    Q2[2. Is the implementation team distributed across regions? <br/> No: 1 pt | Yes: 4 pts] --> Agg
    Q3[3. Can the change be rolled back in under 15 minutes? <br/> Yes: 1 pt | No: 5 pts] --> Agg
    
    Agg --> Eval{Total Weighted Score}
    Eval -->|Score 3 - 6| Low[Risk: Low / State: Auto-Approve]
    Eval -->|Score 7 - 11| Mod[Risk: Moderate / State: Peer Review]
    Eval -->|Score 12 - 15| High[Risk: High / State: CAB Review Required]
```

### Script Example: Custom Risk Evaluation Engine
Organizations often execute custom scripted risk calculations via a Script Include extending `ChangeRiskCalculator`:

```javascript
var CustomChangeRiskCalculator = Class.create();
CustomChangeRiskCalculator.prototype = {
    initialize: function(changeGr) {
        this.changeGr = changeGr;
    },

    evaluateRisk: function() {
        var baseScore = 0;
        
        // 1. Evaluate CI Criticality
        var ci = this.changeGr.cmdb_ci;
        if (ci && ci.bus_criticality == '1 - most critical') {
            baseScore += 40;
        } else if (ci && ci.bus_criticality == '2 - somewhat critical') {
            baseScore += 20;
        }

        // 2. Evaluate Duration Window
        var durationSecs = gs.dateDiff(this.changeGr.start_date, this.changeGr.end_date, true);
        if (durationSecs > 14400) { // > 4 hours
            baseScore += 25;
        }

        // 3. Evaluate Impacted Services Count
        var affectedServices = new GlideRecord('task_cmdb_ci_service');
        affectedServices.addQuery('task', this.changeGr.sys_id);
        affectedServices.query();
        var serviceCount = affectedServices.getRowCount();
        if (serviceCount > 5) {
            baseScore += 35;
        }

        // Return calculated risk level (1 = Very High, 2 = High, 3 = Moderate, 4 = Low)
        if (baseScore >= 75) return 1;
        if (baseScore >= 50) return 2;
        if (baseScore >= 25) return 3;
        return 4;
    },

    type: 'CustomChangeRiskCalculator'
};
```

---

## 3. Conflict Detection Engine

Conflict Detection prevents overlapping outages and unauthorized change timing. It evaluates planned start/end dates against:
1. **Blackout Schedules (`cmn_schedule`):** Corporate freezes (e.g., Black Friday, Fiscal Year End, Quarter-End Close).
2. **Maintenance Windows (`cmn_schedule`):** Allowed operational change windows for specific CIs or CI classes.
3. **CI Collisions:** Another Change Request scheduled on the exact same CI during overlapping hours.
4. **Child/Parent CI Dependency Collisions:** Changes scheduled on downstream or upstream CIs linked in CMDB relationships.

```mermaid
sequenceDiagram
    autonumber
    actor Engineer as Change Initiator
    participant CR as Change Request
    participant CD as Conflict Detection Engine (change_request_conflict)
    participant CMDB as CMDB & Schedules

    Engineer->>CR: Define Planned Start & Planned End Dates
    Engineer->>CR: Click "Check Conflicts"
    CR->>CD: Invoke Conflict Engine
    CD->>CMDB: Check Maintenance Windows for CI
    CD->>CMDB: Check Blackout Windows (Holiday Freeze)
    CD->>CMDB: Query Concurrent Changes on Affected CIs & Relationships
    alt Conflict Detected
        CD-->>CR: Populate Conflict Status: "Conflict"
        CD-->>CR: Insert Records in 'change_request_conflict' Table
        CR-->>Engineer: Display Warning Banner with Conflicting Change / Blackout Name
    else No Conflict
        CD-->>CR: Set Conflict Status: "No Conflict"
        CD-->>CR: Set Conflict Last Run Timestamp
    end
```

### Database Tables for Conflict Detection
* `conflict_rule`: Defines rules and scope for detecting collisions.
* `change_request_conflict`: M2M table storing all active conflicts detected for a given change request.
* `cmn_schedule`: Defines schedule definitions for Blackout Windows and Maintenance Windows.

---

## 4. CAB Governance & The Modern CAB Workbench

The **Change Advisory Board (CAB)** is a consultative group of stakeholders that evaluates high-risk changes from business, technical, and operational standpoints.

### The Problem: Traditional CAB Bottlenecks
Traditional manual CAB meetings suffer from:
* 4-hour review meetings reviewing 80+ tickets.
* Approvers skimming descriptions without understanding dependencies.
* Engineers waiting 10 days for approval of routine config updates.

### The Solution: ServiceNow CAB Workbench (`sn_change_cab`)
ServiceNow provides a dedicated application workspace designed for rapid, organized, interactive board meetings:

```
+----------------------------------------------------------------------------------------------------+
|  CAB WORKBENCH - Global Infrastructure Board Meeting (2026-10-15 14:00 UTC)                       |
+----------------------------------------------------------------------------------------------------+
| Agenda (12 Changes)           | Selected: CHG0030012 - Core Firewall Firmware Upgrade              |
|                               |                                                                    |
| [14:00] CHG0030010 (Approved) | State: Authorize | Risk: High | Impact: High                       |
| [14:10] CHG0030012 (Active)   | Planned Window: Sun 01:00 - 04:00 UTC                              |
| [14:20] CHG0030015 (Pending)  | CI: fw-core-cluster-nyc [Hardware / Network]                       |
| [14:30] CHG0030018 (Pending)  | Downstream Services Impacted: E-Commerce, Corporate VPN, SAP ERP   |
|                               +--------------------------------------------------------------------+
| Meeting Attendees (8):        | Conflict Check: CLEAN (Within Sunday Maintenance Window)           |
| - Sarah Chen (CAB Chair)      | Implementation Plan: 14 steps documented                           |
| - David Miller (NetOps Lead)  | Backout Plan: Validated rollback config stored in repo             |
| - Elena Rostova (SecOps)      +--------------------------------------------------------------------+
|                               | ACTIONS: [ APPROVE ]   [ REJECT ]   [ PENDING MORE INFO ]          |
+----------------------------------------------------------------------------------------------------+
```

### Key Elements of the CAB Workbench
1. **CAB Definition (`cab_definition`):** Reusable template defining meeting schedules, chairperson, default board members, and query filters (e.g., `Risk in (1, 2) ^ State = Authorize`).
2. **CAB Meeting (`cab_meeting`):** The concrete meeting instance generated by the schedule.
3. **CAB Agenda Items (`cab_agenda_item`):** Automatically sequenced tickets based on priority and planned time per agenda item (e.g., 5-10 minutes per ticket).
4. **In-Meeting Actions:** CAB Chair can approve, reject, or postpone tickets directly from the UI, immediately recording digital sign-offs in `sysapproval_approver`.

---

## 5. Emergency CAB (eCAB) Governance

When an active P1 incident disrupts business operations, convening a full 15-person CAB is impossible. Organizations utilize the **Emergency CAB (eCAB)**.

### eCAB Operating Rules
* **Composition:** Minimum quorum of 2 individuals: Duty Change Manager + Service Owner (or Enterprise Architect).
* **Speed:** SLA to convene and render approval is under 15 minutes.
* **Notification Channels:** PagerDuty/Twilio integration, ServiceNow Mobile push approvals, or incident war room verbal approvals recorded via system admin override.
* **Retroactive CAB Accountability:** All emergency approvals granted by eCAB are automatically placed as Item #1 on the next regular CAB agenda for formal post-implementation scrutiny.

---

## 6. Avoiding Bottlenecks: Modern Change Velocity Architecture

To scale modern enterprise operations without sacrificing reliability, implement a **Decentralized Governance Tier**:

```mermaid
flowchart TD
    CR[Inbound Change Request] --> Eval{Risk & Scope Evaluation}
    Eval -->|Low Risk & Pre-approved Template| T1[Tier 1: Standard Change\nZero Approvals / Instant Auto-Schedule]
    Eval -->|Low Risk & Peer Tested| T2[Tier 2: Decentralized Team Approval\nProduct Owner / Tech Lead Sign-off Only]
    Eval -->|Moderate Risk & Single Domain| T3[Tier 3: Domain Manager Approval\nService Owner Sign-off]
    Eval -->|High/Critical Risk OR Cross-Service Impact| T4[Tier 4: Enterprise CAB Workbench\nMulti-stakeholder Formal Review]
```

### Optimization Checklist
1. **Automate Standard Approvals:** If a change has been executed > 10 times with a 100% success rate and zero incidents, convert it to a Standard Change.
2. **Condition-Based Routing:** Route to CAB **only** when `risk = 1 (Very High)` or `risk = 2 (High)` or `conflict_status = 'Conflict'`.
3. **Automate CI/CD Changes:** For automated CI/CD pipelines, integrate automated quality gates (unit tests > 80%, zero SonarQube critical bugs, clean security scan) to automatically approve changes without human intervention.

---

## 7. Summary & Best Practices

> [!TIP]
> **Summary & Key Takeaways:**
> * `risk_conditions` evaluates automated field conditions; `asmt_metric_category` handles user questionnaires.
> * Always configure Conflict Detection before authorizing changes to avoid overlapping maintenance windows or blackout violations.
> * Keep regular CAB focused exclusively on Tier-4 high-risk, cross-enterprise changes. Use Standard Changes and delegated peer approvals for everything else.
> * Use the CAB Workbench (`sn_change_cab`) to run structured, time-boxed agenda meetings with live voting.
