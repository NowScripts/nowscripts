# Major Incident Overview & Lifecycle

## Executive Summary & Definition

In enterprise IT Service Management (ITSM), an **Incident** is defined by ITIL 4 as an unplanned interruption to an IT service or reduction in the quality of an IT service. While standard Priority 3 (Moderate), Priority 4 (Low), and even some Priority 2 (High) incidents are resolved through standard tier-1 to tier-3 service desk routing, a **Major Incident (MI)** represents a critical event of extreme urgency and severe business impact that demands an immediate, dedicated emergency response.

A **Major Incident** is characterized by:
- Immediate catastrophic disruption to revenue-generating or mission-critical business services (e.g., core online banking transaction engine down, customer checkout pipeline failing on Black Friday, hospital Electronic Health Records system inaccessible).
- Widespread organizational exposure, significant reputational hazard, severe financial loss, regulatory/compliance penalties, or direct threats to life and physical safety.
- Requirement for cross-functional technical collaboration across disparate engineering towers (DBA, Network, Infrastructure, Application, Cloud Ops, SecOps, third-party SaaS vendors) operating on a synchronous war room bridge.
- Executive visibility and mandatory proactive communications to C-level stakeholders, business partners, customer support agents, and end users.

```
+----------------------------------------------------------------------------------------------------+
|                                    INCIDENT SEVERITY SPECTRUM                                      |
+----------------------------------------------------------------------------------------------------+
|  P5 / P4 (Low / Planning)  | Single user laptop glitch, report export slow. Standard SLA: 3-5 days. |
|  P3 (Moderate)             | Department printer queue locked. Workaround available. SLA: 24 hrs.   |
|  P2 (High)                 | Branch office VPN degraded; secondary uplink active. SLA: 4 hrs.      |
|  P1 / MAJOR INCIDENT (MI)  | GLOBAL CORE PLATFORM DOWN. Enterprise Emergency! SLA: 15m ack, 1-2h res|
+----------------------------------------------------------------------------------------------------+
```

---

## Business Impact & Qualification Criteria

Not every Priority 1 (P1) incident automatically qualifies as an approved Major Incident, although all Major Incidents typically originate with P1 (Critical) or severe P2 (High) classification. Organizations define strict **Major Incident Qualification Criteria** to prevent "alert fatigue" and prevent the unnecessary convening of costly 50-person emergency technical bridges.

### 1. Matrix Criteria: Impact vs. Urgency

In the ServiceNow platform, Priority is determined by the matrix of **Impact** (breadth of effect) and **Urgency** (speed of required resolution):

| Priority Value | Impact | Urgency | Description | Automatic MI Candidate? |
| :--- | :--- | :--- | :--- | :--- |
| **P1 - Critical** | 1 - High | 1 - High | Critical core service down globally; total outage | **Yes (Proposed automatically)** |
| **P2 - High** | 1 - High | 2 - Medium | Redundant cluster failure; core service at risk | **Candidate (Manual evaluation)** |
| **P2 - High** | 2 - Medium | 1 - High | Critical executive group or single trading desk down | **Candidate (Manual evaluation)** |
| **P3 - Moderate** | 2 - Medium | 2 - Medium | Localized department service degradation | **No** |
| **P4 - Low** | 3 - Low | 2 - Medium | Minor feature malfunction, low urgency | **No** |
| **P5 - Planning** | 3 - Low | 3 - Low | Cosmetic UI bug or query | **No** |

### 2. Enterprise Threshold Triggers

Major Incident Management teams deploy objective business thresholds to substantiate declaration:

1. **Financial Velocity:** Financial loss exceeding \$50,000 per hour of downtime.
2. **Customer / User Breadth:** Greater than 25% of the total external customer base or more than 1,000 internal enterprise staff completely blocked from work.
3. **Core Business Functions:** Total outage of "Tier 0" or "Mission Critical" Business Services registered in the Configuration Management Database (CMDB) / Common Service Data Model (CSDM).
4. **Regulatory & Compliance Breach:** Outages that trigger mandatory statutory reporting under SEC, GDPR, HIPAA, FINRA, DORA (Digital Operational Resilience Act), or PCI-DSS guidelines within 2 to 4 hours.
5. **Brand / Public Relations Exposure:** Outage picked up by national media, trending on social networks, or affecting public stock market operations.

> [!IMPORTANT]
> **P1 vs. Major Incident Distinction:**
> A regular P1 incident might be a single VIP executive's broken laptop during board meetings; while high priority, it does not require a 40-person bridge, legal counsel, and mass communications. A **Major Incident** is an enterprise-level operational emergency requiring specialized governance, the ServiceNow Major Incident Management (MIM) plugin, and the Major Incident Workbench.

---

## The Major Incident Response Lifecycle

The end-to-end ServiceNow Major Incident lifecycle consists of six distinct, sequential phases:

```mermaid
flowchart LR
    Detect["1. DETECT\nAIOps / User / Alert"] --> Declare["2. DECLARE\nAssess & Propose"]
    Declare --> Coordinate["3. COORDINATE\nWar Room & Bridge"]
    Coordinate --> Communicate["4. COMMUNICATE\nStakeholders & Users"]
    Communicate --> Restore["5. RESTORE\nWorkaround & Fix"]
    Restore --> Review["6. REVIEW\nPIR & Problem Handoff"]
```

### Phase 1: Detect (Identification & Monitoring)
- **Sources of Detection:**
  - **AIOps & Event Management:** Automated anomaly detection, aggregated Prometheus/Datadog alerts, synthetic transaction monitor failure, or APM (Dynatrace/AppDynamics) threshold breaches generating an Incident via ServiceNow Event Management (`em_alert` -> `incident`).
  - **Service Desk Call Surges:** First-line Service Desk agents notice an influx of calls from multiple locations reporting the same application failure.
  - **Major Incident Detection Rules:** Configured in ServiceNow to automatically propose an incident as an MI Candidate when criteria match (e.g., Category = Banking, Impact = 1, Urgency = 1).

### Phase 2: Declare (Assessment & Verification)
- **Candidate Proposal:** When an incident matches MI criteria, ServiceNow flags `major_incident_state = 'proposed'`.
- **Review by Major Incident Manager (MIM):** The Incident Commander/MIM examines:
  - CMDB CI relationships (upstream business services, downstream dependencies).
  - Current alert telemetry and active Change records (did a recent change cause this?).
  - Scope and validity of reports.
- **Action:** 
  - **Promote to Major Incident (`major_incident_state = 'accepted'`):** Workflow triggers emergency groups, notifications, and initializes the Major Incident Workbench.
  - **Reject (`major_incident_state = 'rejected'`):** Incident remains a standard incident and follows standard routing; reason is logged in work notes.

### Phase 3: Coordinate (Command & Technical Mobilization)
- **Emergency Collaboration:**
  - On-Call scheduling (`cmn_rota`) automatically identifies and pages the secondary and primary engineers across relevant support groups.
  - Creation of a **Dedicated Conference Bridge** (ServiceNow integration with Microsoft Teams, Zoom, or Cisco Webex) directly from the Workbench.
  - Dedicated text-based War Room channel created for command notes, logs, and evidence collection.
- **Incident Commander Command:**
  - Establishes single point of operational authority.
  - Organizes technical resolvers into focused investigation tracks (Network, Database, OS/Cloud, Application Code).
  - Enforces strict communication discipline on the audio bridge.

### Phase 4: Communicate (Stakeholder & Customer Awareness)
- **Parallel Track:** While engineers troubleshoot, dedicated Communication Leads handle outbound messaging.
- **Cadence & Channels:**
  - Initial notification dispatched within **15 minutes** of MI declaration.
  - Regular progress broadcasts dispatched every **30 to 45 minutes** regardless of whether new technical progress has been achieved.
  - Communication channels: Statuspage.io, ServiceNow Employee Center banner alerts, SMS/Email broadcasts, executive briefing dashboards.

### Phase 5: Restore (Mitigation & Service Verification)
- **Focus on Restoration Over Root Cause:**
  - The prime goal of MIM is the fastest possible return to service (**Mean Time to Restore - MTTR**), not diagnosing root cause on the bridge.
  - Workarounds, traffic rerouting via global load balancers (DNS failover), rolling back a recent failed Change release, or restarting cluster nodes are prioritized.
- **Verification:**
  - Automated synthetic health checks verified.
  - Business stakeholders and pilot users run sanity tests on critical transactions.
  - Once verified, the Major Incident state transitions to **Resolved**.
  - Restoration broadcast sent: *"Service Restored - Monitoring Stability"*.

### Phase 6: Review (Post-Incident Review & Continuous Improvement)
- Post-Incident Review (PIR) scheduled within 24 to 72 business hours.
- Automated creation of a **Problem record** (`problem`) for deep Root Cause Analysis (RCA).
- Chronological timeline audit, action item assignment, and preventative measures documented.

---

## Technical Architecture in ServiceNow

ServiceNow manages the Major Incident process using the dedicated **Incident Management - Major Incident Management** plugin (`com.snc.incident.mim`), introduced in Kingston and enhanced in Washington DC / Xanadu / 2026 releases.

### Key Database Tables

| Table Display Name | System Name | Description | Key Fields |
| :--- | :--- | :--- | :--- |
| **Incident** | `incident` | Core ITSM table extended from `task`. Houses both standard and Major Incidents. | `major_incident_state`, `promoted_by`, `promoted_on`, `business_impact`, `work_notes` |
| **Incident Alert** | `incident_alert` | Represents the communication and mobilization wrapper around an incident. | `source_incident`, `state`, `severity`, `short_description` |
| **Major Incident Trigger Rules** | `major_incident_trigger_rules` | Rules governing automatic candidate proposition. | `name`, `condition`, `action`, `active` |
| **Communication Plan** | `comm_plan_definition` | Templates defining frequency, audience, and channels for outbound broadcasts. | `name`, `trigger_type`, `communication_channel` |
| **Communication Task** | `comm_task` | Individual actionable broadcast tasks spawned from a plan. | `recipient_list`, `message`, `state`, `sent_time` |

### Field: `major_incident_state`
This choice field on the `incident` table tracks the MI state lifecycle:

| Integer Value | Label | Meaning |
| :--- | :--- | :--- |
| `0` | `None` | Standard incident; not considered for Major Incident. |
| `1` | `Proposed` | Candidate flagged by trigger rule or proposed manually by an agent. |
| `2` | `Accepted` | Confirmed and declared as an active Major Incident by MIM. |
| `3` | `Rejected` | Proposed candidate reviewed and determined not to meet MI criteria. |
| `4` | `Cancelled` | Declared MI was cancelled due to false alarm or duplication. |

### Major Incident Trigger Rules Configuration

Navigating to **Major Incident > Administration > Trigger Rules**, administrators configure conditions that automatically evaluate incoming or updated incidents.

```javascript
// Example Trigger Rule Condition (Business Rule logic behind the scenes)
(function executeRule(current, previous /*null when async*/) {
    // Check if incident meets critical banking outage criteria
    if (current.priority == 1 && current.business_service.criticality == '1 - Most Critical') {
        current.major_incident_state = 'proposed';
        current.work_notes = "Auto-proposed as Major Incident Candidate by Trigger Rule: P1 Mission Critical Service.";
    }
})(current, previous);
```

---

## The Major Incident Workbench

The **Major Incident Workbench** provides a single-pane-of-glass workspace optimized specifically for Incident Commanders, technical leads, and communication managers.

```
+------------------------------------------------------------------------------------------------------+
| SERVICENOW MAJOR INCIDENT WORKBENCH                                                [INC0019284] [P1] |
+------------------------------------------------------------------------------------------------------+
| [SUMMARY STRIP]                                                                                      |
| Service: Global E-Commerce Portal | Impacted Users: ~120,000 | Outage Duration: 00:42:18             |
| Manager: Sarah Chen (Incident Commander) | Bridge Status: Active (14 participants)                   |
+------------------------------------------------------------------------------------------------------+
| [TABS VIEW]                                                                                          |
| 1. INCIDENT DETAILS       | 2. COMMUNICATIONS           | 3. COLLABORATE        | 4. AUDIT & TIMELINE |
| - Impacted CIs            | - Draft Initial Alert       | - Launch MS Teams     | - Candidate Proposed|
| - Upstream / Downstream   | - Sent: Exec Update #1      | - Bridge Phone Dial   | - Promoted to MI    |
| - Recent Changes (Last 24h| - Scheduled: Update #2 (20m)| - Group Chat Stream   | - CI Offline Alert  |
| - Child / Linked Incidents| - Recipient Groups          | - Paged On-Call DBA   | - Workaround Applied|
+------------------------------------------------------------------------------------------------------+
| [ACTIONS STRIP]: [Propose MI] [Accept MI] [Reject] [Promote Child Incidents] [Compose Communication]|
+------------------------------------------------------------------------------------------------------+
```

### Key Capabilities of the Workbench:
1. **Summary Bar:** Displays business service health, impact duration timer, number of impacted users, and active conference bridges.
2. **Communications Tab:** Pre-configured email and SMS templates that pull dynamic tokens (`${service}`, `${impact}`, `${eta}`) with one-click approval and dispatch.
3. **Collaboration Tab:** One-click generation of Microsoft Teams/Zoom meetings and Twilio conference bridges with automated bridge PIN dial-in.
4. **Child Incidents Panel:** Allows linking hundreds of incoming user complaints to the parent Major Incident. When the Major Incident is resolved, ServiceNow automatically updates and resolves all child incidents in bulk with identical resolution codes and notes.

---

## Real-World Outage Case Study: Core Banking Gateway Failure

### Scenario Details
- **Company:** Global Financial Services Bank "AeroBank".
- **Affected System:** Core Retail Payment Processing API Gateway (`CI-PAYGATE-PROD`).
- **Time:** Friday, 14:02 UTC (Peak European retail spending window).

### Step-by-Step Incident Progression

```mermaid
sequenceDiagram
    autonumber
    participant APM as Dynatrace / APM
    participant SNOW as ServiceNow (Event & Incident)
    participant MIM as Incident Commander
    participant Bridge as Technical Bridge (Teams)
    participant Exec as Stakeholders & Customers

    APM->>SNOW: Alert: 504 Gateway Timeout > 90%
    SNOW->>SNOW: Trigger Rule: Propose MI Candidate
    SNOW->>MIM: High-priority SMS / PagerDuty Alert
    MIM->>SNOW: Reviews Workbench -> Clicks "Accept Major Incident"
    SNOW->>Exec: Auto-Dispatches "Initial Outage Notification" (T+11m)
    SNOW->>Bridge: Launches MS Teams War Room & Pages On-Call Rota
    Bridge->>Bridge: Network & App Eng discover bad TLS cert update deployed 13:45
    Bridge->>Bridge: Executed Emergency Change (Rollback Cert & Reload NGINX)
    Bridge->>SNOW: Service restored, 200 OK verified across synthetic endpoints
    MIM->>SNOW: Marks Incident Resolved (T+48m)
    SNOW->>Exec: Dispatches "Service Restored Notification"
    SNOW->>SNOW: Spawns Child Incident bulk resolution & PIR Task
```

### Timeline Breakdown
- **14:02 UTC (T+0m):** Dynatrace detects 504 HTTP errors skyrocketing on the API Gateway. Event Management correlates 14 individual host alerts into a single P1 Incident (`INC0058201`).
- **14:04 UTC (T+2m):** Major Incident Trigger Rule matches `Business Service = Retail Banking API` and `Priority = 1`. Incident state set to `major_incident_state = Proposed`.
- **14:07 UTC (T+5m):** On-call Incident Commander Sarah logs into ServiceNow Mobile / Workbench, verifies customer credit card transactions are failing globally, and clicks **Accept**.
- **14:11 UTC (T+9m):** Workbench automatically launches an emergency Microsoft Teams meeting. On-Call rota rings Network Engineers, Kubernetes Platform team, and Security team.
- **14:15 UTC (T+13m):** Communication Lead dispatches initial corporate broadcast using Workbench template: *"Investigating degradation affecting Retail Payment Gateway"*.
- **14:24 UTC (T+22m):** Workbench highlights an emergency change record (`CHG0030112`) implemented at 13:45 UTC involving an SSL/TLS certificate rotation on edge reverse proxies.
- **14:32 UTC (T+30m):** Bridge confirms the newly imported certificate chain omitted an intermediate Certificate Authority certificate, causing client SSL handshake failures.
- **14:38 UTC (T+36m):** Rollback initiated under Major Incident emergency authority. Previous working certificate re-bound to proxy fleet.
- **14:44 UTC (T+42m):** Synthetic transactions report 100% success rate. Payment processing normalizes.
- **14:50 UTC (T+48m):** Incident Commander marks `INC0058201` as **Resolved**. 420 child incidents automatically updated and resolved.
- **Next Day 10:00 UTC:** Formal Post-Incident Review (PIR) convened.

---

## Best Practices & Anti-Patterns

### Best Practices
- **Strictly Decouple Troubleshooting from Communication:** Never ask the lead troubleshooting engineer to write executive emails. Assign a distinct Communication Lead to summarize technical status for leadership.
- **Standardize Trigger Rules:** Rely on data-driven triggers (service criticality, user count, automated alerts) rather than subjective human feelings to initiate MI candidates.
- **Keep Outage Bridges Small and Disciplined:** Only active problem solvers belong on the speaking bridge. Observers and executives should follow text-based channels or listen-only streams.
- **Utilize Child Incident Automation:** Enforce linking repetitive tickets to the master MI to maintain clean metrics and avoid manual closure of hundreds of tickets.

### Anti-Patterns to Avoid
- **"All-Hands Chaos":** Inviting 120 people to an open audio bridge without moderation, resulting in multiple engineers talking over each other and slowing down diagnosis.
- **Radio Silence:** Failing to send stakeholder updates because "we don't have new news yet." Regular cadence (every 30-45 minutes) builds trust even if the update simply confirms ongoing diagnostics.
- **RCA Hunting during Active Outage:** Forcing engineers to figure out *why* a memory leak occurred instead of simply restarting the service or rolling back to restore service immediately. Save root cause discovery for Problem Management.

---

## Common Implementation Mistakes in ServiceNow

1. **Not Activating Communication Plans Properly:** Configuring Trigger Rules to accept Major Incidents without configuring corresponding Communication Plans (`comm_plan_definition`), resulting in the Communications tab remaining blank.
2. **Missing `cmn_rota` On-Call Rotas:** When the Incident Commander clicks "Collaborate" or escalates groups, no engineers are alerted because groups have no active On-Call schedule configured.
3. **Overriding State Transitions with Custom Scripts:** Writing custom Business Rules that force `incident.state = 6 (Resolved)` without accounting for the Major Incident workflow, leaving `major_incident_state` stuck in `Accepted`.
4. **Neglecting CSDM 4.0 Foundations:** If Business Services and Technical Services are not modeled properly in the CMDB, trigger rules cannot determine service criticality, forcing manual discovery during crises.

---

## Technical Interview Questions & Real-World Answers

### Q1: What is the technical mechanism in ServiceNow for promoting a standard incident to a Major Incident?
**Answer:** An incident is promoted through the `major_incident_state` field on the `incident` table. An agent with the `incident_manager` or `major_incident_manager` role can click the UI Action "Propose Major Incident" (setting `major_incident_state = 'proposed'`). Alternatively, automated **Trigger Rules** (`major_incident_trigger_rules`) evaluate incident parameters upon insert or update and set the state to `proposed`. The Incident Commander / MIM reviews the candidate in the Major Incident Workbench and clicks "Accept Major Incident", which sets `major_incident_state = 'accepted'` and triggers associated notification workflows, collaboration bridges, and communication plans.

### Q2: How does ServiceNow handle hundreds of duplicate user calls logged during an active Major Incident?
**Answer:** ServiceNow utilizes the **Parent/Child Incident** relationship. Incoming incidents from users are linked to the active Major Incident via the `parent_incident` field. Administrators can configure System Properties (`glide.incident.cascade_close` or MIM child synchronization) so that when the Major Incident is resolved, resolution notes, resolution code, and the resolved state are automatically cascaded to all child incidents. Work notes and state changes can also sync bi-directionally, preventing service desk agents from manually handling duplicate tickets.

### Q3: What is the difference between Mean Time to Detect (MTTD), Mean Time to Acknowledge (MTTA), and Mean Time to Restore (MTTR) in Major Incident Management?
**Answer:**
- **MTTD (Mean Time to Detect):** Elapsed time between when the service actually failed in production and when the IT monitoring system or service desk first identified the failure.
- **MTTA (Mean Time to Acknowledge):** Elapsed time between incident detection/creation and when the Major Incident Manager officially accepts the incident and begins coordinated triage.
- **MTTR (Mean Time to Restore):** Elapsed time from the start of the service outage until the business service is restored and verified operational. In modern ITSM, MTTR measures restoration of service (often via workaround or rollback), distinct from final permanent defect repair.
