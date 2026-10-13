# Standard, Normal, and Emergency Change Deep Dive

## 1. Overview & Change Types Comparison

ServiceNow classifies changes into three foundational models (with modern extensions for DevOps and Latent/Expedited workflows). Selecting the appropriate change path determines the level of governance, velocity, lead time, and approval authority required.

```mermaid
graph TD
    classDef std fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef nrm fill:#cce5ff,stroke:#004085,stroke-width:2px;
    classDef emg fill:#f8d7da,stroke:#721c24,stroke-width:2px;

    Start[Change Needed] --> CheckType{Change Classification}
    CheckType -->|Documented, Pre-tested, Low Risk| Std[Standard Change]:::std
    CheckType -->|Planned, Variable Risk, CAB Governed| Nrm[Normal Change]:::nrm
    CheckType -->|Unplanned Outage / P1 Remediation| Emg[Emergency Change]:::emg

    Std --> StdFlow[New -> Scheduled -> Implement -> Review -> Closed]
    Nrm --> NrmFlow[New -> Assess -> Authorize -> Scheduled -> Implement -> Review -> Closed]
    Emg --> EmgFlow[New -> Authorize -> Scheduled -> Implement -> Review -> Closed]
```

### Comparative Architecture Matrix

| Dimension | Standard Change | Normal Change | Emergency Change |
| :--- | :--- | :--- | :--- |
| **Business Purpose** | High-velocity repetitive maintenance | Safe deployment of new features or system updates | Immediate restoration of service or critical security patching |
| **Approval Gate** | Pre-approved via Catalog Template | Multi-stage (Technical Review + CAB Approval) | Emergency CAB (eCAB) / Delegated Manager |
| **Lead Time Requirement**| 0 hours (Instant scheduling) | 3 - 5 business days | 0 - 2 hours (Immediate response) |
| **Conflict Detection** | Checked against maintenance window | Mandatory check; blocks authorization if unresolved | Advised, but can be bypassed with manager sign-off |
| **Change Tasks** | Pre-defined in template definition | Custom planned change tasks | Minimum tasks (Implementation + Rapid Verification) |
| **Primary Tables** | `std_change_record_producer`, `std_change_proposal` | `change_request` (Type = `normal`) | `change_request` (Type = `emergency`) |

---

## 2. Standard Changes: Pre-Authorized Governance Engine

Standard Changes represent low-risk, frequent, documented, and repeatable service modifications (e.g., routine patch management, standard firewall port additions, SSL certificate renewals, expanding VM storage).

### The Standard Change Template Proposal Lifecycle
To prevent engineers from bypassing governance, a Standard Change **cannot** be created arbitrarily. It must first be formally proposed, risk-assessed, and approved by the Change Advisory Board.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as System Administrator / Engineer
    participant Prop as Standard Change Proposal (std_change_proposal)
    actor CAB as Change Advisory Board
    participant Cat as Service Catalog (std_change_record_producer)
    actor Fulfiller as Tier-2 Support Engineer

    Admin->>Prop: Submit New Proposal (Category, CI Class, Template Values, Change Tasks)
    Admin->>Prop: Click "Request Approval" (State: In Review)
    CAB->>Prop: Review Historical Success Rate & Testing Procedures
    CAB->>Prop: Approve Proposal (State: Closed)
    Prop->>Cat: System generates Standard Change Record Producer
    Note over Cat,Fulfiller: Available in Service Catalog Standard Change Category
    Fulfiller->>Cat: Order Standard Change
    Cat-->>Fulfiller: Change Created (State: Scheduled, Approvals: Not Yet Required / Pre-Approved)
```

### Underlying Database Tables for Standard Changes
* `std_change_proposal`: Workflow table where teams draft and seek CAB approval for a standard change template.
* `std_change_producer_version`: Tracks template versioning (e.g., v1.0, v2.0). Every change to a standard template requires a new proposal version.
* `std_change_record_producer`: The catalog item (`sc_cat_item_producer`) presented in the Service Catalog.
* `std_change_properties`: System properties governing standard change behaviors (e.g., fields allowed to be modified during execution).

### Hands-on Configuration: Creating a Standard Change Template
1. Navigate to **Change > Standard Change > Standard Change Proposals**.
2. Click **New**. Choose **Existing Change** to convert a successful historical change or create from scratch.
3. Define the template attributes:
   * **Template Name:** `Renew External TLS/SSL Certificate`
   * **Category:** `Network & Security Services`
   * **Short Description:** `Rotate and bind expiring TLS certificate to reverse proxy`
   * **Change Request Values:** `Risk: Low`, `Impact: Low`, `Implementation Plan: Bind cert via CLI`, `Backout Plan: Restore backup pem files`.
4. Add Pre-defined **Change Tasks**:
   * Task 1: `Pre-check certificate expiry and chain`
   * Task 2: `Import certificate into keystore`
   * Task 3: `Reload web server daemon`
   * Task 4: `Post-deployment SSL handshake test`
5. Click **Request Approval**. CAB conducts technical review and approves.
6. The item is published to `Standard Change Catalog > Network & Security Services`.

---

## 3. Normal Changes: Multi-Stage Risk & CAB Governance

Normal changes apply to all planned modifications that are not pre-approved and not an active emergency. They require rigorous technical peer review, automated risk calculation, conflict analysis, and CAB authorization.

### State Transitions & Approval Hierarchy

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Assess: Click "Request Approval"
    Assess --> Authorize: Technical / Peer Approvers Approve
    Assess --> New: Technical Lead Rejects
    Authorize --> Scheduled: CAB / Change Manager Approves
    Authorize --> New: CAB Rejects
    Scheduled --> Implement: Scheduled Window Starts & Engineer clicks "Implement"
    Implement --> Review: Change Tasks Completed & Engineer clicks "Review"
    Review --> Closed: PIR Submitted & Close Code Assigned
```

### Stage 1: The Assess State (Technical Verification)
* **Objective:** Peer engineers and system owners review technical completeness, architecture fit, test results from staging, and rollback scripts.
* **ServiceNow Engine:** Creates an approval record (`sysapproval_approver`) for the assignment group manager or designated technical reviewers.
* **Exit Condition:** All technical approvers approve → State advances to `Authorize` (-3).

### Stage 2: The Authorize State (CAB & Business Authorization)
* **Objective:** CAB evaluates business disruption, enterprise conflict, change density, and organizational readiness.
* **ServiceNow Engine:** Evaluates approval rules based on `change_request.risk`:
  * **Low Risk:** Automatically approved or single-tier CAB manager approval.
  * **Moderate Risk:** Technical Owner + Affected Service Owner approval.
  * **High / Critical Risk:** Change Advisory Board (CAB) voting session approval.
* **Exit Condition:** CAB approves → State advances to `Scheduled` (-2).

---

## 4. Emergency Changes: Expedited Recovery & Post-Incident Review

Emergency Changes are reserved strictly for resolving **Priority 1 / Priority 2 active outages**, remediating severe zero-day security vulnerabilities, or preventing imminent business disruption.

### Key Characteristics of Emergency Flows
1. **Bypasses the `Assess` state entirely:** Directly transitions from `New` (-5) to `Authorize` (-3).
2. **eCAB (Emergency CAB):** Requires approval from a minimal quorum (e.g., Duty Change Manager and Enterprise Architect) via mobile push notification, SMS, or direct verbal agreement.
3. **Retroactive Logging:** In catastrophic outages where immediate restoration is required before ticket creation, ServiceNow allows retroactive Emergency Change documentation linked to the Major Incident record (`incident`).

```mermaid
flowchart LR
    A[P1 Outage Declared] --> B[Log Emergency Change]
    B --> C[Link to Incident parent]
    C --> D[eCAB Fast Approval]
    D --> E[Implement Patch / Failover]
    E --> F[Service Restored]
    F --> G[Mandatory PIR Session]
```

### Post-Implementation Review (PIR) for Emergency Changes
Because emergency changes circumvent standard pre-deployment testing and CAB review, they mandate a rigorous Post-Implementation Review:
* Was the emergency change root cause preventable?
* Did the implementation cause secondary incidents?
* Does this fix require a permanent Normal Change to standardize the configuration?

---

## 5. DevOps & Automated Change Models

In high-velocity CI/CD environments (GitHub Actions, GitLab CI, Azure DevOps, Jenkins), manual CAB review for daily releases is impractical. ServiceNow provides **DevOps Change Velocity** and custom Change Models.

```mermaid
sequenceDiagram
    participant Pipeline as CI/CD Pipeline
    participant REST as ServiceNow DevOps REST API
    participant Engine as DevOps Change Policy Engine
    participant CR as change_request

    Pipeline->>REST: Send Commit Data, Unit Tests, SonarQube Quality Gate
    REST->>Engine: Evaluate Change Policy
    alt Quality Gate Passed & Code Coverage > 80% & Zero Vulnerabilities
        Engine->>CR: Auto-Create Standard/Automated Change
        Engine->>CR: Auto-Approve & Transition to Implement
        Engine->>Pipeline: Return 'Proceed to Deploy' (HTTP 200)
    else Quality Gate Failed / Regression Detected
        Engine->>CR: Escalate to Normal Change
        Engine->>Pipeline: Hold Pipeline (Wait for Manual CAB)
    end
```

### Custom Change Models (`change_model`)
Administrators can define custom change models to accommodate cloud-native workflows:
1. Navigate to **Change > Change Models**.
2. Define custom state sequences (e.g., skip `Assess`, introduce `Canary Testing`, `Staged Rollout`).
3. Set transition conditions based on payload attributes, environments (`Production` vs `Staging`), or CI class.

---

## 6. Real-World Enterprise Implementation Script

Here is an example ServiceNow Server-Side Business Rule enforcing governance policies across Change Types:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Business Rule: Enforce Lead Time & Emergency Justification
    // Table: change_request | When: Before Insert/Update
    
    // 1. Enforce Emergency Justification and Incident Linkage
    if (current.type == 'emergency') {
        if (!current.parent || current.parent.sys_class_name != 'incident') {
            gs.addErrorMessage('Emergency changes must be linked to an active parent Incident.');
            current.setAbortAction(true);
            return;
        }
        if (current.justification.nil() || current.justification.toString().trim().length < 20) {
            gs.addErrorMessage('Emergency changes require detailed business justification (minimum 20 characters).');
            current.setAbortAction(true);
            return;
        }
    }

    // 2. Enforce Normal Change Lead Time (Minimum 3 business days)
    if (current.type == 'normal' && current.state.changesTo(-4)) { // Moving to Assess
        var leadTimeHours = gs.dateDiff(gs.nowDateTime(), current.start_date.getDisplayValue(), true) / 3600;
        var minLeadTimeHours = 72; // 3 days
        
        if (leadTimeHours < minLeadTimeHours) {
            gs.addErrorMessage('Normal changes require at least 72 hours of lead time before Planned Start.');
            current.setAbortAction(true);
            return;
        }
    }
})(current, previous);
```

---

## 7. Common Pitfalls & Enterprise Antipatterns

> [!WARNING]
> * **Converting Emergency Changes into "Late" Changes:** Teams that forget to submit a Normal Change before the cutoff often falsely classify work as "Emergency." Track emergency ratios; any organization with > 10% emergency changes suffers from governance failure.
> * **Standard Changes Without Parameter Restrictions:** If a Standard Change template allows engineers to change the CI to an arbitrary core production database, it is no longer a standard change. Use `std_change_properties` to lock down editable fields.
> * **Ignoring Blackout Windows for Emergency Changes:** While emergencies bypass standard review, conflicting maintenance work occurring simultaneously on connected infrastructure can turn a minor fix into a full data center outage.

---

## 8. Summary & Certification Review Checklist

* **Standard Change:** State progression starts directly at `Scheduled` (`-2`), bypassing `Assess` and `Authorize`. Managed through `std_change_proposal` and published via `std_change_record_producer`.
* **Normal Change:** Follows full two-tier approval: Technical Peer Review in `Assess` (`-4`) and CAB / Management Review in `Authorize` (`-3`).
* **Emergency Change:** Initiated at `New` (`-5`), skips `Assess`, enters `Authorize` (`-3`) for eCAB approval. Requires linked P1/P2 Incident and mandatory post-implementation review (PIR).
