# Approval-Controlled Automation

## Overview
The ultimate goal of IT Operations Management (ITOM) is often described as "lights-out," zero-touch autonomous operations. However, in enterprise environments governed by regulatory frameworks (SOX, PCI-DSS, HIPAA, ISO 27001), full autonomy cannot be granted indiscriminately to every operational action. Rebooting a clustered database node during business hours, expanding a shared storage volume, or modifying a core network firewall rule introduces significant operational risk.

**Approval-Controlled Automation** (also known as *Human-in-the-Loop Automation*) establishes a governed balance between automated execution velocity and enterprise risk management. By integrating Flow Designer with **ITIL Change Management (`change_request`)**, pre-authorized **Standard Change Templates**, and interactive multi-channel approval gates (Mobile Push, Microsoft Teams, Slack), enterprises can execute invasive automations safely with full auditability and zero unapproved changes.

---

## Enterprise Analogy: The Dual-Key Nuclear Launch & Tower Clearance

```
+---------------------------------------------------------------------------------------------------------+
|                                    THE TOWER CLEARANCE ANALOGY                                          |
|                                                                                                         |
|  [ Autopilot Flight Computer ]  ===>  [ Air Traffic Control Tower ]  ===>  [ Autopilot Executes ]      |
|  Identifies bad weather ahead         Transmits dynamic clearance          Adjusts control surfaces,    |
|  Calculates optimal detour            Captain clicks "Accept" on yolk      executes banked turn         |
|                                                                                                         |
|  [ ServiceNow ITOM Alert ]      ===>  [ Teams / Mobile Approval Gate ]==>  [ IntegrationHub Action ]   |
|  Memory leak on Cluster Node          On-Call Engineer receives push       Reboots node safely,         |
|  Recommends node failover             Clicks "Approve Failover" in Teams   logs closed Standard Change  |
+---------------------------------------------------------------------------------------------------------+
```

Consider commercial aviation operating under automated fly-by-wire:
- If turbulent weather appears on radar, the aircraft's flight management computer calculates the exact fuel burn, optimal heading, and alternate flight corridor.
- However, the autopilot **does not abruptly bank the aircraft 40 degrees** on its own initiative without human oversight. Doing so could collide with adjacent airspace traffic.
- The computer presents the proposed flight plan to the captain and requests **Air Traffic Control clearance**. Once the clearance is received and the captain presses "Authorize," the autopilot executes the banked turn with mathematical precision.

In enterprise ITOM, ServiceNow acts as the flight computer. It calculates the remediation path, prepares the configuration payload, generates an auditable Standard Change, and requests a one-click digital signature via Microsoft Teams or Mobile Push. Once authorized, the platform executes the remote script in seconds.

---

## Risk Classification Framework: When to Require Approvals

Not every automation requires a human gate. Applying approvals to routine, low-risk actions creates operator fatigue and inflates MTTR. Organizations must establish a formal risk classification matrix:

```mermaid
flowchart TD
    A["Infrastructure Anomaly Detected"] --> B{"Risk Classification Evaluation"}
    
    B -->|Tier 1: Low Risk Non-Invasive| C["Zero-Touch Autonomous Execution"]
    C --> C1["Log Truncation / /tmp Purge"]
    C --> C2["Read-Only Diagnostic Capture"]
    C --> C3["Auto-Resolves Alert Without Human Delay"]

    B -->|Tier 2: Medium Risk Standard Change| D["Pre-Approved Standard Change Flow"]
    D --> D1["Auto-Generates change_request"]
    D --> D2["Bypasses CAB via Standard Template"]
    D --> D3["Executes Restart in Maintenance Window"]

    B -->|Tier 3: High Risk Invasive Action| E["Human-in-the-Loop Approval Gate"]
    E --> E1["Dispatches Mobile Push & Teams Action Card"]
    E --> E2{"Operator Clicks Approve within 15 Min?"}
    E2 -->|Approved| E3["Execute Script & Close Change"]
    E2 -->|Rejected / Timed Out| E4["Cancel Remediation & Escalate to Incident"]

    style C fill:#f6ffed,stroke:#52c41a,stroke-width:1px
    style D fill:#e6f7ff,stroke:#1890ff,stroke-width:1px
    style E fill:#fff1f0,stroke:#f5222d,stroke-width:1px
```

### Risk Stratification Criteria
1. **Tier 1: Autonomous (Zero-Touch):** Actions that cannot degrade business availability or destroy persistent data (e.g., clearing temporary folders, collecting diagnostic stack traces, generating tickets).
2. **Tier 2: Pre-Approved Standard Change:** Moderately invasive actions that follow proven, documented procedures with known outcomes (e.g., restarting an individual web server behind an active load balancer). Handled via automated Standard Change creation.
3. **Tier 3: Governed Approval Required:** High-risk actions that could impact database integrity, drop active user sessions, or affect single-point-of-failure infrastructure (e.g., database node failover, hypervisor host evacuation, firewall rule modification).

---

## Standard Change Integration: Maintaining ITIL Compliance

Enterprise change governance strictly dictates that **no production infrastructure configuration may change without an authorized Change Request record**. Unapproved changes trigger severe audit findings.

To maintain compliance without re-introducing manual bureaucracy, Flow Designer integrates with **Standard Change Catalog Templates** (`std_change_record_producer`):

```mermaid
sequenceDiagram
    autonumber
    participant Alert as Event Management (em_alert)
    participant Flow as Flow Designer Remediation Flow
    participant CHG as Change Management (change_request)
    participant Appr as Systems Engineering Lead
    participant MID as MID Server Remote Execution

    Alert->>Flow: Anomaly Triggers Remediation Flow
    Flow->>CHG: Create Standard Change from Template (type=standard)
    CHG-->>Flow: Return Change Sys_ID (CHG0030101)
    Flow->>CHG: Advance State to 'Implement'
    Flow->>Alert: Link CHG0030101 to Alert Work Notes
    alt Invasive Tier 3 Action
        Flow->>Appr: Send Mobile Agent Push / Teams Actionable Card
        Appr->>Flow: Approver Clicks 'Approve' (sysapproval_approver)
    end
    Flow->>MID: Execute Authorized Script (Reboot / Patch / Config)
    MID-->>Flow: Script Success (Exit Code 0)
    Flow->>CHG: Update State to 'Closed Successful' with Execution Logs
    Flow->>Alert: Update Alert State to 'Closed'
```

---

## Multi-Channel Approval Delivery: Mobile Agent, Teams, and Slack

Forcing engineers to log into a browser session, open a dashboard, and navigate to an approval list during an active incident destroys operational momentum. Modern ITOM architectures deliver approval gates directly into collaboration platforms:

### 1. ServiceNow Mobile Agent Push Notifications
- Flow Designer triggers an **Ask For Approval** step.
- The platform dispatches an encrypted Apple APNs / Google FCM push notification to the assigned infrastructure lead's mobile device.
- The engineer taps the notification, reviews the target CI, impacted service, and proposed remediation script, and taps **Approve** using biometric authentication (FaceID/Fingerprint).

### 2. Microsoft Teams & Slack Actionable Cards
- IntegrationHub leverages the **Microsoft Teams Spoke** or **Slack Spoke** to post an interactive Adaptive Card into the dedicated incident channel.
- The card displays:
  - **Originating Alert:** Disk Utilization 98% on `db-cluster-02`
  - **Proposed Action:** Automated storage expansion (+50 GB on `/data`)
  - **Pre-Approved Change:** `CHG0098412`
  - **Action Buttons:** `[ Approve & Execute ]` | `[ Reject Action ]`
- Clicking **Approve** directly updates `sysapproval_approver`, immediately resuming the waiting Flow Designer context.

---

## Architectural Data Model & Platform Tables

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `change_request` | Change Request | Central record tracking infrastructure change lifecycle. | `type` (`standard`, `normal`, `emergency`), `state`, `cmdb_ci`, `std_change_producer_version` |
| `std_change_record_producer` | Standard Change Template | Template defining pre-approved parameters, risks, and implementation plans. | `name`, `category`, `template`, `active` |
| `sysapproval_approver` | Approval Record | Tracks individual approval requests and digital signatures. | `approver`, `state` (`requested`, `approved`, `rejected`), `sysapproval`, `comments` |
| `em_alert` | Alert | Originating operational event requiring remediation. | `severity`, `cmdb_ci`, `remediation_rule`, `state` |
| `sys_hub_flow` | Flow Definition | Flow managing the approval wait-state and execution logic. | `name`, `status`, `trigger_type` |
| `sys_user_has_role` | User Roles | Verifies approvers possess appropriate operational authority. | `user`, `role` (`itil`, `change_manager`, `approver_user`) |

---

## Practical Configuration Walkthrough: Configuring an Approval-Gated Remediation Flow

### Step 1: Define the "Ask For Approval" Flow Step
1. Navigate to **Flow Designer** and open your remediation flow.
2. After CI lookup, add Action: **Create Record** (`change_request`).
   - `Type` = `Standard`
   - `Standard Change Template` = `Pre-approved Web Cluster Node Restart`
   - `Configuration Item` = `Trigger -> Alert -> Configuration Item`
   - `State` = `Implement`
3. Add Flow Logic: **Ask For Approval**.
   - **Record:** `Step 2 -> Change Request Record`.
   - **Rules:** `Approve when: Anyone approves from Group: Linux Infrastructure Leads`.
   - **Due Date:** Add dynamic calculation (`Current Time + 15 Minutes`).

### Step 2: Handle Approval Outcomes
1. Add Flow Logic: **If** `Ask For Approval -> Approval State == Approved`:
   - Add Action: **Execute SSH Command via MID Server** (perform server reboot).
   - Add Action: **Update Record** (`change_request`). Set `State = Closed`, `Close Code = Successful`.
   - Add Action: **Update Record** (`em_alert`). Set `State = Closed`.
2. Add Flow Logic: **Else If** `Ask For Approval -> Approval State == Rejected` OR `Approval State == Cancelled`:
   - Add Action: **Update Record** (`change_request`). Set `State = Closed`, `Close Code = Rejected / Not Implemented`.
   - Add Action: **Create Task** (`incident`). P1 Incident assigned to Tier 3 on-call: "Automated remediation rejected or timed out by engineering lead".

---

## Enterprise Troubleshooting Scenario: Flow Stranded in "Waiting for Approval" State

### Symptom
An automated database node failover flow triggers when a master node becomes unresponsive. The flow creates a Standard Change and pauses at the approval step. However, the approval sits in `Requested` indefinitely. Forty minutes elapse, the outage deepens, and the flow never advances or executes the fallback escalation.

### Diagnosis
1. Open the execution context in `sys_flow_context`. Observe the flow is stuck on step 4: **Ask For Approval** with state `Waiting`.
2. Query `sysapproval_approver` filtered by the Change Request `sys_id`.
3. The approval was assigned to the group `Database On-Call Administrators`.
4. Inspect the group membership (`sys_user_grmember`). The group contains only one engineer, who recently departed the organization and had their user account marked `active=false`.
5. Because no active users belonged to the group, the approval notification was never delivered, and no human could approve the task. Furthermore, the flow step lacked an **escalation timeout**.

### Resolution
1. **Implement Approval Escalation Timeouts:**
   - In Flow Designer, always configure approval rules with a strict duration cap:
     ```
     Approve when: Any user from group approves
     OR Reject when: 15 minutes have elapsed without response
     ```
2. **Add a Parallel Timer Branch:**
   - In Flow Designer, utilize a **Wait for a Duration of Time** (10 minutes) step in parallel with the approval step. If the timer fires first, auto-escalate the approval to the Global Operations Center (GOC) Manager and page the duty director.
3. **Audit Operational Approval Groups:**
   - Enforce platform governance scripts that scan all assignment groups referenced in automated flows, ensuring every group contains at least two verified active members with valid email and mobile notification configurations.

---

## Best Practices and Antipatterns

### Best Practices
- **Pre-Approve Low-Risk Runbooks via Standard Changes:** Work with your Change Advisory Board (CAB) to certify repetitive operational scripts as Standard Changes, eliminating bureaucratic delays while preserving compliance logs.
- **Always Configure Auto-Timeout Rules:** Never allow an automated flow to wait indefinitely for human approval. Enforce strict 10-to-15 minute timeouts that trigger automatic incident escalation.
- **Provide Rich Diagnostic Context in Notifications:** Ensure Mobile Push and Teams cards contain actionable telemetry (affected CI, current CPU/disk percentage, proposed script command) so approvers can make informed decisions in seconds.
- **Audit Digital Signatures:** Ensure the approval engine records the exact authenticated user identity (`sysapproval_approver.approver`) and timestamp for SOX and ISO compliance audits.

### Antipatterns
- **Bypassing Change Management for Invasive Actions:** Executing server reboots, firewall modifications, or volume deletions directly from alerts without creating an auditable `change_request` record.
- **Routing Routine Cleanups to CAB:** Requiring manual human approvals for zero-risk actions like truncating rotated logs, causing alert fatigue and defeating the purpose of automation.
- **Single-User Approval Bottlenecks:** Assigning approvals to individual user accounts rather than dynamic, round-robin operational groups.
