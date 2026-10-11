# Core Operational Scenarios — Part 1: Self-Service, Catalog Fulfillment, Incident Triage, and Major Incident Coordination

## Course Overview & Objectives

In modern enterprise IT environments running ServiceNow (Washington DC / Xanadu / 2026 Edition), ITSM operations must transcend passive record keeping to become an **active, automated digital orchestration engine**. High-performing organizations eliminate repetitive operational toil, streamline multi-team fulfillment, defuse support surges through self-service and proactive knowledge management, and coordinate mission-critical outage recovery with zero ambiguity.

This deep-dive operational guide breaks down four core enterprise scenarios end-to-end:
1. **Scenario 1: Password Reset Self-Service (Zero-Touch Active Directory / Entra ID Fulfillment)**
2. **Scenario 2: Standard Laptop Request & Hardware Lifecycle Fulfillment**
3. **Scenario 3: Regional VPN Gateway Outage Triage & Dynamic Knowledge Management**
4. **Scenario 4: Production Database Outage & Major Incident Management (MIM) Coordination**

Each scenario follows a standardized enterprise architectural framework:
$$\text{Business Problem} \longrightarrow \text{Process Framework} \longrightarrow \text{Platform Architecture \& Data Model} \longrightarrow \text{Hands-On Configuration} \longrightarrow \text{Automation Flow} \longrightarrow \text{Business Outcome \& KPIs}$$

---

## Scenario 1: Password Reset Self-Service (Zero-Touch Identity Fulfillment)

### 1.1 Problem Statement & Enterprise Impact
In an organization with 25,000 employees, the IT Service Desk receives approximately 4,200 password reset and account unlock requests monthly.
* **Cost:** Each Service Desk call costs between \$18 and \$25 in direct labor. Annual cost: over \$1,000,000.
* **Productivity:** Average end-user downtime during locked accounts: 42 minutes.
* **Security Risk:** Manual identity verification over the phone is vulnerable to social engineering and vishing attacks.
* **Target Objective:** Deploy a secure, self-service password reset (SSPR) system through Employee Center and Virtual Agent, achieving $\ge 85\%$ zero-touch automated resolution with cryptographic MFA verification.

---

### 1.2 Process Blueprint & Workflow Architecture

```mermaid
flowchart TD
    A["Locked / Expired User Navigates to Employee Center"] --> B{"User Authenticated / Session Active?"}
    B -- No --> C["Access Public SSPR Portal / Mobile App"]
    B -- Yes --> D["Access Virtual Agent / Self-Service Catalog"]
    C --> E["Identity Verification: SMS OTP / Authenticator App / Security Questions"]
    D --> E
    E -->|Failed Verification 3x| F["Lock SSPR Session & Create High-Security SecOps Incident"]
    E -->|Verification Passed| G["Trigger Subflow: IntegrationHub Active Directory / Entra ID Spoke"]
    G --> H["Execute 'Reset Password' & 'Unlock Account' via MID Server / Cloud API"]
    H --> I{"Execution Status?"}
    I -- Success --> J["Update Audit Log (pwd_history), Notify User via Alternate Email/SMS"]
    I -- Failure --> K["Fallback: Create P3 Incident assigned to Identity Operations Group"]
    J --> L["Resolved: 0 Touch Labor, Resolution Time < 45 Seconds"]
```

---

### 1.3 ServiceNow Technical Architecture & Data Model

| Component | Table / System ID | Purpose |
| :--- | :--- | :--- |
| **Password Reset Process** | `pwd_process` | Defines the workflow, verification steps, and credential stores. |
| **Verification Mechanism** | `pwd_verification` | Configures MFA methods: SMS, Google Authenticator, Email, Questions. |
| **Credential Store** | `pwd_cred_store` | Connection details to Microsoft Entra ID (Azure AD), On-Prem AD, or Okta. |
| **Password Reset Request** | `pwd_reset_request` | Transactional record tracking every self-service attempt and status. |
| **Password Reset Log** | `pwd_history` / `sys_audit` | Immutable audit trail for compliance (SOC 2, ISO 27001). |
| **Integration Spoke** | Microsoft Entra ID / Microsoft AD Spoke | Pre-built IntegrationHub actions for account unlocking and credential updates. |

#### Key User Roles
* `password_reset_admin`: Full administrative control over password reset processes, credential stores, and security verifications.
* `password_reset_service_desk`: Fulfillers authorized to initiate assisted password resets on behalf of callers.
* `snc_internal` / `public`: Self-service users accessing the portal.

---

### 1.4 Step-by-Step Platform Configuration Guide

#### Step 1: Configure the Credential Store
1. Navigate to **Password Reset > Credential Stores**.
2. Click **New** and select **Microsoft Active Directory** (or **Microsoft Entra ID**).
3. Specify:
   * **Name:** `Corp_Azure_AD_CredStore`
   * **Connection Profile:** Select the configured HTTP Connection & Credential alias pointing to Microsoft Graph API (`https://graph.microsoft.com/v1.0`).
   * **Read-only / Read-Write:** Ensure Read-Write is selected.

#### Step 2: Configure Verification Types
1. Navigate to **Password Reset > Verifications**.
2. Create or verify two distinct verification mechanisms:
   * **Authenticator App (Time-based One-Time Password - TOTP)**: Minimum token length 6 digits, expiration 30 seconds.
   * **SMS Verification**: Configured via Twilio or enterprise SMS gateway.

#### Step 3: Define the SSPR Process
1. Navigate to **Password Reset > Processes**.
2. Click **New**:
   * **Process Name:** `Enterprise Employee SSPR`
   * **User Identification:** `Sys User Email or User ID`
   * **Applies To:** `All Active Employees` (Condition: `active=true^employee_type=FullTime`)
   * **Credential Store:** `Corp_Azure_AD_CredStore`
   * **Verifications Required:** 2 (requires passing TOTP + SMS token)
   * **Self-Service Allowed:** Checked.
   * **Service Desk Reset Allowed:** Checked (for assisted desk scenarios).

#### Step 4: Virtual Agent Topic Integration
In **Virtual Agent Designer**, activate the out-of-the-box topic **"Reset Password"**:
* Input: User confirms identity via Virtual Agent OAuth / SAML or email.
* Action: Triggers `Reset Password Action Flow` directly inside the conversation.
* Temporary Password Strategy: Auto-generate cryptographically random 16-character string matching corporate complexity rules, set `pwd_must_change=true`, and deliver via ephemeral one-time link.

---

### 1.5 Orchestration Script: Post-Reset Security Audit

When a password reset completes, an automated script logs the event and verifies whether the user had any active compromised-credential flags in SecOps:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Business Rule on pwd_reset_request [after update]
    if (current.stage == 'completed' && current.status == 'success') {
        var userGr = new GlideRecord('sys_user');
        if (userGr.get(current.user)) {
            // Update security flags on sys_user
            userGr.setValue('failed_attempts', 0);
            userGr.setValue('locked_out', false);
            userGr.update();

            // Log security audit entry
            var auditGr = new GlideRecord('sys_audit');
            auditGr.initialize();
            auditGr.setValue('tablename', 'sys_user');
            auditGr.setValue('documentkey', userGr.getUniqueValue());
            auditGr.setValue('fieldname', 'user_password');
            auditGr.setValue('reason', 'Self-Service Automated Reset via SSPR Process: ' + current.process.getDisplayValue());
            auditGr.insert();
            
            gs.info('SSPR Success: User account unlocked and audited for ' + userGr.getValue('user_name'));
        }
    }
})(current, previous);
```

---

### 1.6 Operational Metrics, KPIs & Common Pitfalls

| Operational Metric | Baseline (Manual) | Target (Automated) |
| :--- | :--- | :--- |
| **Mean Time to Resolve (MTTR)** | 42 Minutes | **45 Seconds** |
| **Service Desk Contact Volume** | 4,200 tickets/mo | **$\le 550$ tickets/mo (87% deflection)** |
| **Cost per Transaction** | \$22.00 | **\$0.35 (Infrastructure runtime cost)** |
| **Compliance Audit Failures** | Occasional verbal resets | **0% (100% cryptographic MFA verification)** |

> [!WARNING]
> **Common Implementation Pitfalls:**
> 1. **Allowing Password Resets for Privileged Accounts:** Never enable SSPR for Domain Admins, ServiceNow `admin`, or root credentials. Exclude privileged roles in the `pwd_process` user filter.
> 2. **Unmonitored Verification Failures:** Multiple failed MFA attempts in SSPR should automatically raise a Security Incident (`sn_si_incident`) to detect targeted brute-force or credential stuffing attacks.

---

## Scenario 2: Standard Laptop Request & Hardware Lifecycle Fulfillment

### 2.1 Problem Statement & Enterprise Impact
During employee onboarding and standard hardware refreshes, end-users request standardized corporate laptops (e.g., Apple MacBook Pro 16" or Lenovo ThinkPad P1).
* **Historical Defect:** Requests were handled via email or generic catalog items with unstructured text fields, resulting in manual purchasing approvals, inventory stockouts, untracked serial numbers, and 14-day delivery delays.
* **Target Objective:** Design a fully orchestrated Service Catalog item (`sc_cat_item`) with multi-stage approval (Manager + Cost Center Director if hardware $\ge \$2,500$), automatic inventory reservation (`alm_hardware`), automated procurement purchase order generation when out of stock, and asset-to-user CI relationship mapping (`cmdb_ci_computer`).

---

### 2.2 Process Blueprint & Fulfillment Flowchart

```mermaid
flowchart TD
    A["User submits 'Standard Developer Laptop' Request"] --> B["Create Request (REQ) and Requested Item (RITM)"]
    B --> C{"Total Price >= $2,500?"}
    C -- Yes --> D["Sequential Approval: 1. Direct Manager, 2. Cost Center Owner"]
    C -- No --> E["Single Approval: Direct Manager"]
    D -->|Rejected| F["Set RITM='Closed Incomplete', Notify Requester"]
    E -->|Rejected| F
    D -->|Approved| G["Check Stockroom Inventory (alm_hardware)"]
    E -->|Approved| G
    G --> H{"Stock Available in Local Stockroom?"}
    H -- In Stock --> I["Create Catalog Task 1: Reserve & Image Device (SCTASK)"]
    H -- Out of Stock --> J["Create Procurement Task: Generate PO & Receive Hardware"]
    J --> I
    I --> K["Catalog Task 2: Deliver / Ship Device with Tracking Number"]
    K --> L["Automated Asset Update: alm_hardware assigned_to = User, State = In Use"]
    L --> M["Create/Update CMDB CI: cmdb_ci_computer, Link to Asset"]
    M --> N["Close RITM and REQ as Closed Complete"]
```

---

### 2.3 ServiceNow Technical Architecture & Data Hierarchy

```
sc_request (REQ - Request Parent)
  └── sc_req_item (RITM - Requested Item: Model, Specs, Price, Variables)
        ├── sysapproval_approver (Manager & Financial Approvals)
        └── sc_task (SCTASK 1: Asset Staging & OS Imaging)
        └── sc_task (SCTASK 2: Physical Deployment / Logistics Courier)
```

| Entity | Table Name | Purpose in this Scenario |
| :--- | :--- | :--- |
| **Catalog Item** | `sc_cat_item` | "Developer Workstation Laptop" definition. |
| **Item Variables** | `item_option_new` | Choice fields: RAM (32GB/64GB), Storage, Keyboard layout, Shipping address. |
| **Hardware Asset** | `alm_hardware` | Financial & physical tracking: Serial number, Asset tag, Cost, Purchase date, Stockroom. |
| **Computer CI** | `cmdb_ci_computer` | Operational tracking: Hostname, IP address, OS build, Installed software, CMDB relationship. |
| **Model Category** | `cmdb_model_category` | Enforces 1:1 bi-directional synchronization between `alm_hardware` and `cmdb_ci_computer`. |

---

### 2.4 Step-by-Step Configuration in Flow Designer

Instead of legacy legacy graphical workflow engine, modern implementations utilize **Flow Designer**:

#### Flow Configuration: `Laptop Fulfillment Orchestration`
* **Trigger:** Record Created on `sc_req_item` where `cat_item` is "Developer Workstation Laptop".
* **Action 1: Ask for Approvals**
  * Rule: Approve when Direct Manager approves.
  * Condition: If `Price >= 2500`, add rule: AND Cost Center Manager must approve.
* **Flow Logic: If Approval Status is Rejected**
  * Update `sc_req_item`: `state = 4 (Closed Incomplete)`, `stage = Request Cancelled`.
  * Send Notification: Email to Requester with rejection notes.
  * End Flow.
* **Flow Logic: If Approval Status is Approved**
  * **Action 2: Look Up Record in `alm_hardware`**
    * Query: `model = Trigger->RITM.variables.laptop_model` AND `install_state = 6 (In Stock)` AND `substatus = Available` AND `stockroom = Trigger->RITM.variables.requested_for.location.stockroom`.
  * **Decision Tree: Check Inventory Count**
    * *Branch A (Hardware In Stock):*
      * Update `alm_hardware`: Set `install_state = 6`, `substatus = Reserved`.
      * Create `sc_task`:
        * Short Description: `Image and Configure Laptop Asset: ` + Hardware.AssetTag
        * Assignment Group: `EUX Hardware Support`
        * Assigned To: Auto-assign via Round Robin.
    * *Branch B (Hardware Not In Stock):*
      * Create `sc_task`:
        * Short Description: `Procure Hardware - Out of Stock for RITM: ` + RITM.number
        * Assignment Group: `Procurement & Purchasing`
      * Wait for Catalog Task to complete before generating imaging task.
* **Action 3: Hardware Delivery & Asset Reassignment**
  * When Deployment `sc_task` state changes to `Closed Complete`:
    * Execute custom Flow Action or script to transition hardware record.

---

### 2.5 Hardware & CMDB Linkage Script

```javascript
// Flow Designer Custom Script Action: Finalize Hardware Assignment
(function execute(inputs, outputs) {
    var hardwareId = inputs.hardware_sys_id;
    var requestedFor = inputs.requested_for_sys_id;

    var assetGr = new GlideRecord('alm_hardware');
    if (assetGr.get(hardwareId)) {
        // Update Asset
        assetGr.setValue('install_state', 1); // In Use
        assetGr.setValue('substatus', '');
        assetGr.setValue('assigned_to', requestedFor);
        assetGr.setValue('assigned', new GlideDateTime().getValue());
        assetGr.update();

        // Ensure synchronization with Computer CI
        var ciGr = assetGr.ci.getRefRecord();
        if (ciGr && ciGr.isValidRecord()) {
            ciGr.setValue('assigned_to', requestedFor);
            ciGr.setValue('operational_status', 1); // Operational
            ciGr.update();
            
            outputs.success = true;
            outputs.ci_name = ciGr.getValue('name');
        } else {
            outputs.success = true;
            outputs.ci_name = 'No CI linked';
        }
    } else {
        outputs.success = false;
        outputs.error_message = 'Hardware asset record not found';
    }
})(inputs, outputs);
```

---

### 2.6 Real-World Enterprise Scenario & KPIs

| Operational Metric | Legacy Manual Process | Automated Flow Fulfillment |
| :--- | :--- | :--- |
| **Request Fulfillment Lead Time** | 14.5 Days | **2.2 Days (In-Stock) / 5 Days (Procured)** |
| **Asset Tag Capture Accuracy** | 68% (frequent missing tags) | **100% (Enforced by SCTASK UI Policy)** |
| **Approval Lag** | 96 Hours | **12 Hours (Automated escalation & reminders)** |
| **CMDB Accuracy for End-User Devices** | 71% | **99.4%** |

---

## Scenario 3: Regional VPN Gateway Outage Triage & Knowledge Deflection

### 3.1 Problem Statement & Operational Chaos
At 08:15 AM on a Monday, the primary Cisco AnyConnect VPN concentrator for the EMEA region (Frankfurt Data Center) suffers an active SSL certificate expiration.
* Within 15 minutes, **420 remote employees** attempt to connect and fail.
* The IT Service Desk phone queue exceeds maximum capacity; 280 duplicate incident tickets are logged via email, phone, and portal.
* Agents are overwhelmed, spending time answering repetitive calls instead of assisting Network Engineers with triage.
* **Target Objective:** Detect the spike automatically, link duplicate incidents as Child Incidents to a single Parent Incident, broadcast an Employee Center banner, and publish an urgent Knowledge article (`kb_knowledge`) to deflect inbound contacts.

---

### 3.2 Process Blueprint & Automated Triage Architecture

```mermaid
flowchart TD
    A["400+ Users Submit Incidents: 'Cannot connect to EMEA VPN'"] --> B["ServiceNow Event Management / Ingestion"]
    B --> C{"Alert / Pattern Match on CI: 'vpn-gw-emea-01'"}
    C -->|Spike Threshold Exceeded| D["Incident Auto-Clustering / Major Incident Candidate"]
    D --> E["Service Desk Lead Creates Master Parent Incident: INC0094101"]
    E --> F["Execute 'Link Duplicate Incidents' Script / UI Action"]
    F --> G["All duplicate incidents updated with parent_incident = INC0094101, state = On Hold (Awaiting Caller / Problem)"]
    E --> H["Flow Designer: Auto-Publish Urgent Knowledge Article (KBA0041209)"]
    H --> I["Deploy Global Banner on Employee Center Portal"]
    I --> J["Subsequent Users See Portal Banner & KBA: Contact Deflected"]
    E --> K["Engineers Resolve Master Incident INC0094101 with Resolution Code & Notes"]
    K --> L["Cascade Resolution: Auto-Resolve all 400+ Child Incidents and Notify Callers"]
```

---

### 3.3 ServiceNow Technical Architecture & Data Model

| Field / Attribute | Table | Value / Behavior |
| :--- | :--- | :--- |
| `parent_incident` | `incident` | Stores the `sys_id` of the master outage incident. |
| `incident_state` / `state` | `incident` | On child incidents, set to `3` (On Hold), `hold_reason` = `1` (Awaiting Problem) or `child of parent`. |
| `cmdb_ci` | `incident` | Linked to `cmdb_ci_vpn_network` or `cmdb_ci_ip_router`. |
| `article_type` / `topic` | `kb_knowledge` | Outage advisory published in `IT Announcements` Knowledge Base. |
| `sp_announcement` | `sp_announcement` | Broadcast banner displayed at the top of Employee Center (`esc`). |

---

### 3.4 Automated Child Incident Resolution Business Rule

In standard ServiceNow ITSM, when a parent incident is resolved, all related child incidents must inherit the resolution details and close synchronously without manual agent effort.

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Business Rule on incident: After Update
    // Condition: current.state.changesTo(IncidentState.RESOLVED) && current.child_incidents > 0

    var childGr = new GlideRecord('incident');
    childGr.addQuery('parent_incident', current.getUniqueValue());
    childGr.addQuery('state', '!=', IncidentState.RESOLVED);
    childGr.addQuery('state', '!=', IncidentState.CLOSED);
    childGr.query();

    var childCount = 0;
    while (childGr.next()) {
        childGr.setValue('state', IncidentState.RESOLVED);
        childGr.setValue('close_code', current.getValue('close_code'));
        childGr.setValue('close_notes', 
            'Automatically resolved via Parent Incident ' + current.getValue('number') + 
            ':\n' + current.getValue('close_notes')
        );
        childGr.setValue('resolved_by', current.getValue('resolved_by'));
        childGr.setValue('resolved_at', current.getValue('resolved_at'));
        
        // Suppress redundant script loops if configured
        childGr.setWorkflow(true); 
        childGr.update();
        childCount++;
    }

    gs.info('Resolved ' + childCount + ' child incidents linked to master incident ' + current.getValue('number'));
})(current, previous);
```

---

### 3.5 Automated Knowledge Publication & Portal Banner Configuration

#### Knowledge Article Generation:
1. Navigate to **Knowledge > Articles > Create New**.
2. **Knowledge Base:** `IT Public Announcements`
3. **Category:** `Network & Remote Access`
4. **Short Description:** `EMEA VPN Gateway Outage - Investigation in Progress`
5. **Article Body:**
   > "We are currently experiencing an unscheduled outage affecting Cisco AnyConnect VPN connectivity for the EMEA region. Network Operations is actively resolving the issue. Please do not submit additional tickets. Next update at 09:00 UTC."
6. **Workflow State:** Instant Publish (`published`).

#### Employee Center Announcement:
1. Navigate to **Service Portal > Announcements** (`sp_announcement`).
2. Click **New**:
   * **Title:** `EMEA VPN Outage Notice`
   * **Message:** `Remote access is currently degraded across EMEA. Engineers are addressing the root cause.`
   * **Type:** `Urgent (Red Banner)`
   * **Portals:** `Employee Center (/esc)`
   * **Active:** `true`
   * **Dismissible:** `false`
   * **Target:** Opens Knowledge Article `KBA0041209`.

---

### 3.6 Operational Results & Metrics

```
Total Reported Affected Users: 520
Tickets Submitted Before Banner: 120 (Handled as 1 Master + 119 Children)
Portal Visits to Announcement: 1,840
Deflected Support Calls / Tickets: ~1,320 contacts avoided
Agent Time Saved: 119 Child Tickets * 15 min avg handling = ~29.75 engineering hours saved
```

---

## Scenario 4: Production Database Outage & Major Incident Management (MIM) Coordination

### 4.1 Problem Statement & Mission-Critical Severity
At 02:14 UTC, the primary Oracle RAC database hosting the enterprise ERP and Customer Checkout systems experiences split-brain disk corruption.
* **Financial Impact:** Revenue loss estimated at \$125,000 per minute of downtime.
* **Operational Chaos:** P1 Outage. Multiple VPs, Director of Infrastructure, Database Architects, and Customer Support leads demand real-time technical updates.
* **Traditional Failure Modes:** Uncoordinated group chats, missing executives from conference lines, conflicting technical troubleshooting steps, and undocumented root cause actions.
* **Target Objective:** Initiate the **Major Incident Management (MIM)** lifecycle in ServiceNow, declare P1 status, activate the Major Incident Workbench, launch automated Incident Communication Tasks (ICT), spin up a Microsoft Teams / Zoom War Room bridge, manage on-call rosters, and produce a Post-Incident Review (PIR) report.

---

### 4.2 End-to-End Major Incident Workflow Blueprint

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Monitoring / Splunk
    participant Desk as IT Service Desk
    participant MIM as Major Incident Manager
    participant Platform as ServiceNow MIM Workbench
    participant Teams as MS Teams War Room
    participant Exec as Executive Stakeholders

    Mon->>Desk: High Priority Alert (ERP Database Down)
    Desk->>Platform: Create Incident INC0099500 (Priority 1 - Critical)
    Platform->>Platform: Trigger Major Incident Candidate Logic
    Platform->>MIM: Alert MIM On-Call via PagerDuty / On-Call Notification
    MIM->>Platform: Review & Click "Promote to Major Incident"
    Platform->>Teams: Automatically Provision "War Room - INC0099500" Bridge
    Platform->>Platform: Execute On-Call Rotation Escalation for "Oracle DBA Tier 3"
    Platform->>Exec: Dispatch Initial Technical Communication (ICT) via Email/SMS
    Note over Platform,Teams: Technical Teams restore DB from clean snapshot
    MIM->>Platform: Record Work Notes & Resolution Strategy
    Platform->>Exec: Dispatch 30-minute Cadence Update Notifications
    MIM->>Platform: Change Incident State to "Resolved"
    Platform->>Teams: Conclude Bridge, Archive Transcript to Incident Work Notes
    Platform->>Platform: Auto-generate Post-Incident Review (PIR) Record
```

---

### 4.3 ServiceNow Technical Architecture & Tables

| Component | Table Name | Description |
| :--- | :--- | :--- |
| **Incident** | `incident` | Core ticket (`priority=1`, `major_incident_state=accepted`). |
| **Major Incident Candidate** | `incident` | State machine field `major_incident_state`: `none`, `proposed`, `accepted`, `rejected`. |
| **Incident Communication Plan** | `incident_communication_plan` | Plan container defining cadences and target distribution lists for P1 updates. |
| **Incident Communication Task** | `incident_communication_task` | Actionable communication milestones (Initial, 30-min Update, Resolution, Executive Summary). |
| **On-Call Roster & Schedule** | `cmn_rota`, `cmn_schedule` | Shifts, rotations, and primary/secondary escalations for Tier 3 Database Support. |
| **Post-Incident Review** | `kb_knowledge` / `incident_post_incident_review` | Root cause analysis, timeline generation, and action item tracking. |

#### Key Enterprise Roles in MIM
* `major_incident_manager`: Authority to propose, accept, manage, and coordinate Major Incidents.
* `incident_manager`: Oversees incident operational quality and PIR workflows.
* `communication_manager`: Dispatches executive broadcast messages via ICT.
* `roster_admin`: Administers on-call rotations and escalation paths.

---

### 4.4 Step-by-Step MIM Workbench Configuration

#### Step 1: Major Incident Trigger Rule Definition
1. Navigate to **Major Incident Management > Administration > Major Incident Trigger Rules**.
2. Click **New**:
   * **Name:** `P1 Critical Service Outage Trigger`
   * **Condition:** `Priority = 1 - Critical` AND `Business Service.Criticality = 1 - Mission Critical`
   * **Action:** Automatically propose candidate (`major_incident_state = proposed`).

#### Step 2: Workbench Activation & Escalation Call
1. In the **Major Incident Workbench**:
   * Review incoming candidates under **Proposed Major Incidents**.
   * Click **Accept**.
   * State transitions to `major_incident_state = accepted`.
2. Click **Collaborate > Start Conference Call**:
   * System leverages ServiceNow Communications Hub (Twilio / MS Teams integration).
   * Automatically dials: Primary On-Call DBA, Lead Linux SysAdmin, Network Lead, Storage Admin, and Incident Commander.

#### Step 3: Dispatching Standardized Executive Incident Communication Tasks (ICT)
1. Within the **Communications** tab of the Workbench:
2. Open **ICT001001 - Initial Executive Notification**.
3. System compiles dynamic data tokens:
   * Service Affected: `${cmdb_ci.name}`
   * Outage Start Time: `${opened_at}`
   * Impact Summary: `${short_description}`
   * Lead Commander: `${assigned_to.name}`
4. Click **Compose & Send**. The message is broadcasted to the `Exec-Outage-Distribution` group and logged in the incident activity stream.

---

### 4.5 Automated Major Incident Escalation & Script Example

This script demonstrates how an automated script include or Flow Designer custom step invokes on-call escalation when a Major Incident is accepted:

```javascript
var MajorIncidentEscalationHelper = Class.create();
MajorIncidentEscalationHelper.prototype = {
    initialize: function() {},

    escalateToOnCallGroup: function(incidentGr, assignmentGroupName) {
        if (!incidentGr || !incidentGr.isValidRecord()) {
            gs.error('MIM Escalation: Invalid incident record supplied.');
            return false;
        }

        var groupGr = new GlideRecord('sys_user_group');
        if (!groupGr.get('name', assignmentGroupName)) {
            gs.error('MIM Escalation: Group ' + assignmentGroupName + ' not found.');
            return false;
        }

        // Query ServiceNow On-Call API
        var onCallApi = new OnCallRotation();
        var primaryTech = onCallApi.getPrimaryOnCallUser(groupGr.getUniqueValue(), new GlideDateTime());

        if (primaryTech) {
            incidentGr.setValue('assigned_to', primaryTech);
            incidentGr.work_notes = 'MIM Auto-Escalation: Assigned to primary on-call resource: ' + primaryTech;
            incidentGr.update();

            // Trigger High-Priority Push / SMS Alert
            gs.eventQueue('incident.mim.escalation_alert', incidentGr, primaryTech, assignmentGroupName);
            return true;
        } else {
            // Fallback: Notify entire group if no single primary is found
            incidentGr.work_notes = 'MIM Auto-Escalation Warning: No primary on-call resource found in roster for ' + assignmentGroupName;
            incidentGr.update();
            return false;
        }
    },

    type: 'MajorIncidentEscalationHelper'
};
```

---

### 4.6 Post-Incident Review (PIR) & Problem Generation

When the Database Outage is resolved:
1. **Resolution Criteria:**
   * `close_code`: `Hardware / Firmware Recovery`
   * `close_notes`: `Database split-brain resolved by remounting LUN 4 via SAN controller B. Consistent snapshot restored with 0 transaction loss.`
2. **PIR Automation:**
   * ServiceNow automatically generates a **Post-Incident Review** task assigned to the Problem Management team.
   * Work Notes timeline, chat transcripts from MS Teams, and metrics (Time to Detect, Time to Engage, Time to Restore) are automatically imported into the PIR document.
3. **Problem Record Creation:**
   * A related Problem record (`problem`) is spawned directly linked to `cmdb_ci_database` to prevent recurrence via firmware patching.

---

## Technical Comparison Matrix: Scenarios 1–4

| Feature / Dimension | Scenario 1: Password SSPR | Scenario 2: Laptop Catalog | Scenario 3: Regional VPN Outage | Scenario 4: Database P1 MIM |
| :--- | :--- | :--- | :--- | :--- |
| **Primary ServiceNow Table** | `pwd_reset_request` | `sc_req_item` / `alm_hardware` | `incident` (Parent-Child) | `incident` (Major Incident) |
| **Primary Automation Tool** | IntegrationHub AD Spoke | Flow Designer + Asset Sync | Business Rules & Portal Broadcast | MIM Workbench & On-Call API |
| **Key Stakeholders** | End User, Security Admin | Manager, Cost Center, Tech Depot | EMEA Remote Users, Network Ops | C-Suite, IT Executives, Database Leads |
| **Target MTTR / Fulfillment** | < 1 Minute | 2 to 4 Days | 30 to 45 Minutes | < 30 Minutes |
| **Audit Requirement** | MFA verification logging | Serial # & PO traceability | Deflection & Master ticket logs | Full Post-Incident Review & Timeline |

---

## Comprehensive Review & Interview Practice Questions

### Question 1: Architecture & Design
**Q:** *In a Major Incident scenario, what is the technical distinction between setting an Incident as a "Major Incident Candidate" versus directly changing its Priority to 1?*
**A:** In standard ServiceNow ITSM architecture, **Priority 1** describes the technical impact and urgency calculation (`impact = 1`, `urgency = 1`). However, not all P1 incidents are automatically declared Major Incidents. The **Major Incident Management (MIM)** lifecycle introduces governance via the `major_incident_state` field (`proposed`, `accepted`, `rejected`). Proposing an incident flags it as a candidate, allowing the dedicated Major Incident Manager to validate business impact, authorize high-overhead technical bridges, invoke executive communications plans, and activate the Major Incident Workbench without creating false alarms across the C-suite.

### Question 2: Data Model & Asset Integration
**Q:** *Why is it critical to distinguish between `alm_hardware` and `cmdb_ci_computer` during laptop request fulfillment, and how does ServiceNow ensure they remain synchronized?*
**A:** `alm_hardware` manages the **financial and physical lifecycle** of an asset (purchase orders, depreciation, depreciation method, stockroom storage, warranty, vendor contracts), whereas `cmdb_ci_computer` manages its **operational and configuration state** (hostname, active IP, installed software, relations to business services). ServiceNow enforces synchronization through **Model Categories** (`cmdb_model_category`). When an asset is created, the system automatically instantiates a paired CI linked via the `ci` reference field on `alm_hardware` and the `asset` reference field on `cmdb_ci`.

### Question 3: Scripting & Process Automation
**Q:** *When resolving hundreds of child incidents via a business rule on the parent incident, what design considerations prevent recursive loops and performance bottlenecks?*
**A:** 
1. Use `childGr.addQuery('state', '!=', IncidentState.RESOLVED)` to ensure records already resolved are not re-processed.
2. In high-volume scenarios (> 1,000 children), process children asynchronously via an event queue (`gs.eventQueue`) and script action or scheduled job rather than a synchronous `before` or `after` business rule to avoid locking the UI thread during parent resolution.
3. Ensure child business rules that cascade updates back up to the parent check `!current.parent_incident.nil()` and avoid triggering parent updates when the parent itself triggered the update.

---

## Hands-On Practice Lab Exercise

1. **Lab Goal:** Build an automated Parent-Child Incident correlation and deflection mechanism.
2. **Tasks:**
   * Create a Service Portal Announcement for system maintenance.
   * Configure a Business Rule that flags any incident with CI matching `Corporate VPN Gateway` and links it to active parent incident `INC0010001`.
   * Verify that resolving `INC0010001` cascades resolution notes, close code, and resolution time to all child records in real time.
