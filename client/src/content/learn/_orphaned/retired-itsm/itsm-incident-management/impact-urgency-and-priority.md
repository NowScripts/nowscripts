# Impact, Urgency, and Priority

## 1. Executive Summary & Core Conceptual Definitions

In IT Service Management (ITSM), incoming incidents vary drastically in technical severity and business consequence. A broken mouse on a warehouse kiosk cannot compete for technician attention with a database lockup halting manufacturing assembly lines. To allocate engineering resources objectively and transparently, ServiceNow relies on a tri-part prioritization model: **Impact**, **Urgency**, and **Priority**.

```mermaid
flowchart TD
    A["Impact\n(Scope of Business Harm / Affected Users)"] --> C["Priority Calculation Engine\n(Data Lookup Rules)"]
    B["Urgency\n(Time Sensitivity / Speed Required)"] --> C
    C --> D["Calculated Priority\n(P1 Critical to P5 Planning)"]
    D --> E["Service Level Agreement (SLA) Targets"]
    D --> F["Resolver Queue Ordering & Notifications"]
```

### The Triad Defined

| Attribute | Technical Field | Description | Questions Used to Determine Value |
| :--- | :--- | :--- | :--- |
| **Impact** | `incident.impact` | The measure of the **business criticality and scope of degradation**. Dictated by how many users, business units, or critical revenue streams are interrupted. | • How many users are affected?<br>• Is a core business process completely halted?<br>• Is financial or compliance damage accruing? |
| **Urgency** | `incident.urgency` | The measure of the **time sensitivity** of the incident. How quickly does the business require restoration before severe consequences occur? | • Does an acceptable workaround exist?<br>• Can this wait until morning, or is it blocking a time-critical deadline?<br>• Is there an imminent SLA penalty? |
| **Priority** | `incident.priority` | The resulting **operational sequence** in which the incident must be addressed relative to all other active work across the enterprise. | • Which ticket does an L1/L2 engineer pick up first?<br>• Which SLA contract clock governs response and resolution? |

---

## 2. The Standard 3x3 ITIL Priority Matrix

Out of the box (OOTB), ServiceNow uses a 3x3 numeric grid for Impact and Urgency where **1 is High**, **2 is Medium**, and **3 is Low**. These two inputs calculate a Priority ranging from **1 - Critical** down to **5 - Planning**.

```mermaid
flowchart LR
    subgraph Matrix ["Priority Calculation Matrix"]
        direction TB
        M11["Impact 1 (High) + Urgency 1 (High) = P1 Critical"]
        M12["Impact 1 (High) + Urgency 2 (Med) = P2 High"]
        M13["Impact 1 (High) + Urgency 3 (Low) = P3 Moderate"]
        M21["Impact 2 (Med) + Urgency 1 (High) = P2 High"]
        M22["Impact 2 (Med) + Urgency 2 (Med) = P3 Moderate"]
        M23["Impact 2 (Med) + Urgency 3 (Low) = P4 Low"]
        M31["Impact 3 (Low) + Urgency 1 (High) = P3 Moderate"]
        M32["Impact 3 (Low) + Urgency 2 (Med) = P4 Low"]
        M33["Impact 3 (Low) + Urgency 3 (Low) = P5 Planning"]
    end
```

### Tabular Mapping Table

| Impact Value | Urgency Value | Resulting Priority | Operational Nomenclature | Standard SLA Target |
| :---: | :---: | :---: | :--- | :--- |
| **1 - High** | **1 - High** | **1 - Critical** | **P1 - Major Outage** | 15 min Response / 2-4 hr Resolution |
| **1 - High** | **2 - Medium** | **2 - High** | **P2 - Significant Disruption** | 30 min Response / 8 hr Resolution |
| **1 - High** | **3 - Low** | **3 - Moderate** | **P3 - Medium Degradation** | 2 hr Response / 24-48 hr Resolution |
| **2 - Medium** | **1 - High** | **2 - High** | **P2 - Significant Disruption** | 30 min Response / 8 hr Resolution |
| **2 - Medium** | **2 - Medium** | **3 - Moderate** | **P3 - Medium Degradation** | 2 hr Response / 24-48 hr Resolution |
| **2 - Medium** | **3 - Low** | **4 - Low** | **P4 - Minor Issue** | 4 hr Response / 5 Business Days |
| **3 - Low** | **1 - High** | **3 - Moderate** | **P3 - Medium Degradation** | 2 hr Response / 24-48 hr Resolution |
| **3 - Low** | **2 - Medium** | **4 - Low** | **P4 - Minor Issue** | 4 hr Response / 5 Business Days |
| **3 - Low** | **3 - Low** | **5 - Planning** | **P5 - Cosmetic / Inquiry** | Best Effort / 10 Business Days |

---

## 3. ServiceNow Technical Architecture: Data Lookup Definitions

Unlike legacy implementations that relied on complex Client Scripts and Server Business Rules to set Priority, modern ServiceNow uses the high-performance **Data Lookup and Record Matching** engine.

### Data Lookup Configuration Schema

* **Data Lookup Table**: `dl_u_priority` (Priority Data Lookups)
* **Definition Record**: Stored in `dl_definition`
* **Matcher Table**: Extends `dl_matcher`

```mermaid
sequenceDiagram
    autonumber
    actor Agent as Service Desk Agent
    participant Form as Incident Form (Client)
    participant DLE as Data Lookup Engine
    participant DB as dl_u_priority Table

    Agent->>Form: Selects Impact = 1 (High)
    Agent->>Form: Selects Urgency = 1 (High)
    Form->>DLE: Evaluates Match Conditions
    DLE->>DB: Query dl_u_priority WHERE impact=1 AND urgency=1
    DB-->>DLE: Returns priority = 1
    DLE->>Form: Updates Priority to "1 - Critical" (Read-Only)
```

### Why Data Lookup Rules are Superior to Scripts
1. **Zero Scripting Overhead**: Maintenance requires no JavaScript code modifications; administrators adjust records directly in the `dl_u_priority` table.
2. **Dual-Channel Execution**: Works both **Client-Side** (instantaneously updating the browser UI via AJAX before saving) and **Server-Side** (triggering on Web Service REST calls, Inbound Emails, or Background Flow executions).
3. **Auditability**: Rule changes can be tracked in standard Update Sets without touching table business rules.

---

## 4. Priority Field Read-Only Enforcement & Override Handling

By default, the `priority` field on the Incident form is configured as **Read-Only** via UI Policy or Data Policy. This is an essential architectural control:

> [!WARNING]
> Allowing users or service desk technicians to directly modify the `priority` dropdown bypasses the ITIL governance matrix. Users will routinely select "P1 Critical" for personal convenience, causing alert fatigue and SLA breaches.

### The Override Architectural Pattern

There are legitimate edge cases where business leadership or Incident Commanders must override calculated priority (e.g., regulatory compliance deadlines, executive demo failure, or contractual penalties).

ServiceNow provides standard design patterns to implement priority overrides safely:

#### Pattern A: Controlled Override Checkbox & Role Gate
1. Create a boolean field `u_priority_override` (Default: `false`).
2. Create a reference or string field `u_override_reason` (Mandatory when override is true).
3. Implement a **UI Policy**:
   * Condition: `u_priority_override == true`
   * Actions: Set `priority` field read-only = `false`, set `u_override_reason` mandatory = `true`.
4. Implement an **Access Control List (ACL)**:
   * Restrict edit access on `u_priority_override` strictly to users possessing the `incident_manager` or `major_incident_manager` role.

#### Pattern B: Business Rule Override Handler
When an override is applied, an `onBefore` Business Rule ensures governance and logs audit history:

```javascript
(function executeRule(current, previous /*null when async*/) {
    if (current.u_priority_override == true && current.priority.changes()) {
        if (!gs.hasRole('incident_manager')) {
            gs.addErrorMessage('Only Incident Managers are authorized to override calculated priority.');
            current.setAbortAction(true);
            return;
        }

        // Enforce justification
        if (gs.nil(current.u_override_reason)) {
            gs.addErrorMessage('A valid business justification is required to override incident priority.');
            current.setAbortAction(true);
            return;
        }

        // Post immutable audit trace to Work Notes
        current.work_notes = gs.getMessage(
            'PRIORITY OVERRIDE APPLIED by {0}. Original Priority: {1}, New Priority: {2}. Justification: {3}',
            [gs.getUserDisplayName(), previous.priority.getDisplayValue(), current.priority.getDisplayValue(), current.u_override_reason]
        );
    }
})(current, previous);
```

---

## 5. VIP Priority Handling

In enterprise organizations, high-profile executives (C-suite, Board members, VP-level directors) are flagged in the User table (`sys_user.vip == true`).

```mermaid
flowchart TD
    A["Caller Selected (caller_id)"] --> B{"Is sys_user.vip == true?"}
    B -- No --> C["Standard Matrix Evaluated\nImpact x Urgency"]
    B -- Yes --> D["VIP Visual Indicator Highlighted\n(Field Decoration / Banner)"]
    D --> E{"Business Policy for VIPs"}
    E -->|"Rule: Auto-Boost Urgency"| F["Set Urgency = 1 (High)\nData Lookup recalculates Priority"]
    E -->|"Rule: Visual Only (Best Practice)"| G["Keep Matrix Intact\nRoute to VIP Priority Desk"]
```

### Recommended VIP Implementations

#### Approach 1: Visual Highlighting (Best Practice)
ServiceNow OOTB displays a visual marker next to the caller field:
* Form design adds the **VIP icon** (badge) next to `caller_id`.
* Client Script triggers styling changes:

```javascript
// OOTB Client Script: Highlight VIP Caller
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }
    
    g_form.getReference('caller_id', function(caller) {
        if (caller.vip == 'true') {
            g_form.flash('caller_id', '#ff0000', 3);
            g_form.showFieldMsg('caller_id', 'Caller is an Executive VIP. Follow VIP handling SOP.', 'info');
        }
    });
}
```

#### Approach 2: Automated Urgency Elevation
If enterprise policy mandates that any VIP ticket must have immediate escalation:
* **Mechanism**: On-change Client Script or `before` Business Rule that detects `caller.vip == true` and sets `current.urgency = 1` (or elevates urgency by one tier).
* **Consequence**: An incident with Medium Impact (2) and High Urgency (1) automatically becomes a **P2 - High** instead of P3.

> [!CAUTION]
> Avoid automatically setting **Impact = 1 (High)** for VIP incidents. Impact measures enterprise scope (e.g., number of users down). An executive whose laptop cannot connect to a hotel printer does not represent an enterprise-wide outage. Elevating **Urgency** reflects the time sensitivity of their role without corrupting the definition of **Impact**.

---

## 6. End-to-End Enterprise Scenario: The Quarter-End Financial Reporting Incident

### Scenario Details
* **Time**: December 31, 21:00 EST (Final hours of corporate fiscal year).
* **Affected Service**: `Global Financial Ledger (SAP ERP)`.
* **Caller**: Chief Financial Officer (CFO), flagged with `vip = true`.
* **Incident Symptom**: CFO unable to generate consolidation reports needed for SEC filing.

### Step-by-Step Triage Execution

1. **Intake**: Service Desk Agent receives a call from the CFO and populates `caller_id = CFO Name`.
   * The form immediately displays the VIP badge and banner warning.
2. **Assessing Impact**:
   * Agent asks: *"Is the entire SAP financial cluster down for all users, or only reporting queries?"*
   * Answer: The database is running, but report generation timeouts affect all 40 corporate controllers.
   * **Selection**: `Impact` = **2 - Medium** (Significant business unit affected, but core transaction processing active).
3. **Assessing Urgency**:
   * Agent asks: *"What is the filing deadline?"*
   * Answer: 3 hours until statutory SEC close. Every minute is critical.
   * **Selection**: `Urgency` = **1 - High** (Extreme time sensitivity).
4. **Data Lookup Calculation**:
   * Data Lookup rule fires: `Impact: 2 (Medium)` + `Urgency: 1 (High)` = **Priority: 2 (High)**.
5. **Major Incident Evaluation**:
   * The Major Incident Manager reviews the ticket. Because the CFO is directly blocked on an SEC deadline, the Incident Manager executes an **Override** via the UI Policy override form:
   * Sets `u_priority_override` = `true`.
   * Sets `priority` = **1 - Critical**.
   * Logs reason: *"Statutory SEC filing deadline within 180 minutes. Invoking P1 bridge."*
6. **Downstream Automation Triggered**:
   * Response SLA: 15-minute countdown starts.
   * Major Incident Management bridge automatically summons the ERP DBA, Lead Infrastructure Architect, and Duty Director.

---

## 7. Best Practices & Anti-Patterns

### Best Practices
* **Keep Priority Read-Only**: Strictly enforce Data Lookup matrix evaluation. Never make `priority` directly editable for standard users.
* **Educate the Organization on Impact vs. Urgency**: Clearly document what constitutes Impact 1 vs 2 vs 3 in internal SOPs. Provide explicit employee thresholds (e.g., Impact 1: >500 users or critical business service down; Impact 2: 50-500 users; Impact 3: <50 users).
* **Audit Priority Changes**: Use Metrics and Audit History (`sys_audit`) to detect and report on incidents where Priority changed from P3 to P1 or vice versa.

### Anti-Patterns to Avoid
* ❌ **"VIP Equals P1" Fallacy**: Automatically elevating all VIP calls to P1 Critical triggers Major Incident teams for trivial issues like forgotten passwords or keyboard replacements.
* ❌ **Script-Based Priority Calculation**: Using custom `onLoad` and `onChange` client scripts instead of ServiceNow's native Data Lookup table (`dl_u_priority`) creates maintenance debt and breaks non-UI API imports.
* ❌ **Neglecting CI Impact**: Overlooking the affected Configuration Item (`cmdb_ci`). In modern implementations, critical CIs (e.g., Tier 1 Core Banking) should automatically set default Impact to 1.

---

## 8. Common Interview Questions and Answers

### Q1: How does ServiceNow calculate the Priority of an Incident out-of-the-box?
**Answer**: Out-of-the-box, Priority is calculated using the **Data Lookup and Record Matching** engine. The `dl_u_priority` table maps pairs of `impact` (1-High, 2-Medium, 3-Low) and `urgency` (1-High, 2-Medium, 3-Low) values directly to a resulting `priority` (1-Critical, 2-High, 3-Moderate, 4-Low, 5-Planning). When either field changes on the form or through an API import, the matching rule executes and updates the `priority` field without custom scripting.

### Q2: How can an administrator make the Priority field editable for a specific role only?
**Answer**: By default, Priority is made read-only by a UI Policy or Data Policy. To allow an authorized role (such as `incident_manager`) to edit it:
1. Update the UI Policy to include an exception condition or role check, or disable the policy for that role.
2. Ensure the Data Policy (if present) mirrors this condition.
3. Add a field-level write ACL on `incident.priority` requiring the `incident_manager` role.
4. Implement an `onBefore` Business Rule requiring an override justification field to be populated whenever Priority is changed manually.

### Q3: What is the difference between Data Lookup Rules and Client Scripts for setting Priority?
**Answer**: Data Lookup Rules operate both on the client side (in browser sessions) and on the server side (for background operations, REST APIs, inbound emails, and Flow Designer). They require zero JavaScript code and execute natively with optimal performance. Client Scripts, by contrast, only execute in the browser interface and fail to protect data integrity during automated or programmatic record creation.
