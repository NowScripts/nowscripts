# Project 7: Service Operations Workspace & Executive Health Dashboards

## Overview & Executive Summary

Enterprise IT leadership and Site Reliability Engineering (SRE) teams cannot operate effectively when forced to query raw database tables or navigate disparate ticket lists. During high-severity outages or operational reviews, stakeholders require an aggregated, single-pane-of-glass interface that answers three vital questions within seconds:
1. **What is the real-time operational health of our revenue-generating business services?**
2. **Where are our critical infrastructure bottlenecks, and are open alerts trending up or down?**
3. **What is our Mean Time to Resolve (MTTR) trend across ITOM-driven incidents?**

ServiceNow **Service Operations Workspace (SOW)** combines ITOM health metrics with ITSM service desk workflows into a unified, Next Experience UI. Paired with interactive dashboards, metric reports, and automated executive email distribution, it transforms raw operational data into actionable executive intelligence.

In this project, you will configure an executive-grade operational health command center. You will configure Service Operations Workspace widgets, construct interactive reports for alert severity distributions and MTTR metrics, deploy interactive filters, and schedule an automated daily briefing delivered to enterprise leadership.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| Building an Operational Health Dashboard is like designing the cockpit heads-up display (HUD) for   |
| an airliner:                                                                                       |
| - The pilots do not inspect every individual fuel line or sensor wire while cruising at 35,000 ft. |
| - They rely on an integrated HUD: primary attitude indicator (Service Availability: 99.98%),        |
|   engine caution annunciators grouped by severity (Active Alert Donut: 2 Critical, 5 Warning),     |
|   fuel burn trendlines (MTTR & Outage Trends), and automated automated flight recorder logs sent   |
|   to airline headquarters (Scheduled Executive Reports).                                          |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

Operational dashboards and reporting pipelines leverage these underlying schema tables:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `sys_report` | Reports | Data visualization definitions (Pie, Donut, Multi-pivot, Time-series trendlines). |
| `sys_report_summary_definition` | Report Aggregations | Metric groupings applied across operational datasets. |
| `sys_ux_page_registry` | UX Page Registries | Next Experience Workspace application definitions, including Service Operations Workspace. |
| `sys_ux_screen` | UX Screens | Configured workspace canvas layouts, widgets, and landing pages managed via UI Builder. |
| `sysauto_report` | Scheduled Reports | Automation engine scheduling PDF/Excel dashboard generation and outbound email dispatch. |
| `sys_email` | Outbound Emails | Queue capturing rendered executive summary emails and attachments. |
| `em_alert` | Alerts | Primary operational data source for active alerts, duration, and severity metrics. |
| `incident` | Incidents | ITSM data source for Mean Time to Resolve (`calendar_duration` / `business_duration`). |
| `cmdb_ci_service_discovered` | Discovered Services | Source of truth for service availability and impact propagation calculations. |

---

## Operational Health Reporting Architecture Flow

```mermaid
flowchart TD
    subgraph DataSources["Data Ingestion & Operational State"]
        A1["em_alert Table<br/>(Open Alerts, Severities, CIs)"] 
        A2["incident Table<br/>(MTTR, State, Assignment Groups)"]
        A3["cmdb_ci_service_discovered<br/>(Service Health % & Outages)"]
    end

    subgraph Analytics["Analytics & Aggregation Engine"]
        A1 --> R1["Donut Chart: Open Alerts by Severity"]
        A2 --> R2["Line Chart: 30-Day MTTR Trend (Hours)"]
        A3 --> R3["Scorecard: Business Service Availability %"]
        
        IF["Interactive Filter<br/>(Filter by Business Service or Assignment Group)"] -. Filters .-> R1
        IF -. Filters .-> R2
        IF -. Filters .-> R3
    end

    subgraph Presentation["Visualization & Delivery Channels"]
        R1 --> SOW["Service Operations Workspace (SOW)<br/>Real-Time Operator Console"]
        R2 --> SOW
        R3 --> SOW
        
        R1 --> SCHED["Scheduled Report Engine (sysauto_report)"]
        R2 --> SCHED
        R3 --> SCHED
        SCHED --> EMAIL["Daily 07:00 AM Executive Email<br/>(PDF Dashboard to CIO & IT Directors)"]
    end
```

---

## Executive Operational KPIs & Target Metrics

| KPI Metric Name | Formula / Query Criteria | Target SLA | Business Impact |
| :--- | :--- | :--- | :--- |
| **Service Availability** | $\frac{\text{Uptime Minutes}}{\text{Total Minutes}} \times 100$ per Application Service | $\ge 99.95\%$ | Prevents customer disruption in core digital channels. |
| **Active Critical Alerts** | Count of `em_alert` where `state != Closed` AND `severity = 1` | `0` (Zero tolerance) | Indicates active service impairment. |
| **Mean Time to Resolve (MTTR)**| Average of `incident.calendar_duration` where `caused_by_alert != null` | $< 30 \text{ minutes}$ | Measures efficiency of ITOM auto-dispatch workflows. |
| **Alert Deduplication Ratio** | $\frac{\text{Total Processed Events}}{\text{Total Spawned Alerts}}$ | $\ge 10:1$ | Demonstrates effectiveness of noise-reduction rules. |

---

## Step-by-Step Implementation Walkthrough

### Step 1: Configure Service Operations Workspace (SOW) Landing Page

1. Ensure the **Service Operations Workspace** plugin (`sn_sow`) is active.
2. In the Next Experience header, click **Workspaces > Service Operations Workspace**.
3. In the upper-right corner of the workspace, click the **Settings / Customize Page** icon (requires `workspace_admin` role).
4. Configure the primary landing page components:
   - **Service Health Overview Widget:** Add the pre-configured *Service Health Card* bound to table `cmdb_ci_service_discovered`. Ensure filter displays `Business Criticality = 1 - Most Critical`.
   - **Active Alert Matrix Widget:** Add a *Donut Visualization* component:
     - Table: `em_alert`
     - Condition: `State IN (Open, Reopen, Work in Progress)`
     - Group by: `Severity`
   - **High-Priority Incidents Widget:** Add a *Data Table* component displaying active incidents where `Priority = 1 - Critical` and `Assignment Group is one of my groups`.
5. Click **Save and Publish**.

```
+----------------------------------------------------------------------------------------------------+
| SERVICE OPERATIONS WORKSPACE - OPERATIONS COMMAND CENTER                                           |
+----------------------------------------------------------------------------------------------------+
| [ SERVICE AVAILABILITY: 99.98% ]  |  [ ACTIVE CRITICAL ALERTS: 0 ]  |  [ MTTR (30D): 24.2 MINS ]    |
+-----------------------------------+---------------------------------+------------------------------+
| ACTIVE ALERTS BY SEVERITY         | ACTIVE TIER-1 SERVICES          | P1 DISPATCH INCIDENTS        |
|   (Donut Chart)                   |   * Retail Checkout [100% OK]   |   * INC0010482 (Resolved)    |
|   - Critical (1): 0               |   * Core Banking API [100% OK]  |   * INC0010478 (Closed)      |
|   - Major (2):    2               |   * Customer Portal [100% OK]   |                              |
|   - Minor (3):    8               |                                 |                              |
|   - Warning (4):  14              |                                 |                              |
+----------------------------------------------------------------------------------------------------+
```

---

### Step 2: Build Metric Reports & Visualizations

Navigate to **Reports > Create New** (`sys_report`):

#### 1. Report: Open Alerts by Severity & Node
- **Report name:** `ITOM - Active Alerts by Severity`
- **Source type:** `Table`
- **Table:** `Alert [em_alert]`
- **Type:** `Donut`
- **Configure Tab:**
  - **Group by:** `Severity`
  - **Aggregate:** `Count`
- **Filter Tab:**
  - `State IN Open, Reopen, Work in Progress`
- Click **Save**.

#### 2. Report: Mean Time to Resolve (MTTR) 30-Day Trendline
- **Report name:** `ITOM - Incident MTTR Trend (Last 30 Days)`
- **Source type:** `Table`
- **Table:** `Incident [incident]`
- **Type:** `Line`
- **Configure Tab:**
  - **Trend by:** `Resolved` (per week or day)
  - **Aggregate:** `Average`
  - **Aggregation Field:** `Business duration` (or `Calendar duration`)
- **Filter Tab:**
  - `State = Resolved OR State = Closed`
  - `AND Created on Last 30 days`
  - `AND Short description STARTSWITH CRITICAL`
- Click **Save**.

#### 3. Report: Tier-1 Service Operational Availability Scorecard
- **Report name:** `ITOM - Tier-1 Service Operational Health Scorecard`
- **Source type:** `Table`
- **Table:** `Discovered Application Service [cmdb_ci_service_discovered]`
- **Type:** `Single Score`
- **Configure Tab:**
  - **Aggregate:** `Average`
  - **Aggregation Field:** `Operational status`
- **Filter Tab:**
  - `Business Criticality is 1 - Most Critical`
- Click **Save**.

---

### Step 3: Configure Interactive Filters

Interactive Filters enable dashboard consumers (e.g., Application Owners) to dynamically isolate metrics for their specific service without altering underlying report queries.

1. Navigate to **Reports > Interactive Filters**.
2. Click **New**.
3. **Filter Header:**
   - **Filter Type:** `Reference`
   - **Name:** `Filter by Business Service`
   - **Reference Table:** `Discovered Application Service [cmdb_ci_service_discovered]`
   - **Display Field:** `Name`
4. In the **Interactive Filter References** related list, click **New**:
   - **Reference Table:** `Alert [em_alert]`
   - **Reference Field:** `Impacted Services`
5. Click **Submit**.
6. When added to the dashboard, selecting `Retail Checkout Payment Gateway` instantly filters the Alert Donut and Incident tables to only show records affecting that application.

---

### Step 4: Configure Scheduled Executive Summary Distribution

Enterprise executives require automated briefings in their inboxes before morning operational standups.

1. Navigate to **Reports > Scheduled Reports** (`sysauto_report`).
2. Click **New**:
   - **Name:** `Executive Daily ITOM Operational Briefing`
   - **Report:** Select `ITOM - Active Alerts by Severity`
   - **Users:** Add `CIO`, `IT Operations Director`, `Lead SRE`
   - **Email subject:** `[EXECUTIVE BRIEFING] Daily ITOM Service Health & MTTR Summary`
   - **Type:** `PDF` (or `Embedded PNG`)
   - **Run:** `Daily`
   - **Time:** `07:00:00`
   - **Include with:** Check all three created reports.
3. In the email body, enter:
   ```text
   Executive Leadership Team,

   Attached is the 24-hour ITOM Operational Health Briefing for core digital services.

   Summary Highlights:
   - Core Business Service Availability: 99.98%
   - Mean Time to Resolve (MTTR): 24.2 minutes (-12% vs prior week)
   - Active Critical Alerts: 0
   - Automated Incident Dispatch Accuracy: 100%

   For real-time interactive triage, visit the Service Operations Workspace:
   https://your-instance.service-now.com/now/sow/home

   IT Operations Management Autonomous Governance
   ```
4. Click **Execute Now** to test email generation.
5. Navigate to **System Logs > Emails** (`sys_email`) and verify the email record was constructed with attached report PDFs.

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Service Operations Workspace Shows 0% Availability or Blank Data
- **Symptoms:** The Service Health widget shows zero application services, or all services display as gray with no health percentage.
- **Diagnosis:** The CSDM relationship link between the Application Service and its underlying infrastructure is broken, or the scheduled job `Event Management - Calculate Impact and Health` is disabled.
- **Resolution:**
  1. Navigate to **System Scheduler > Scheduled Jobs**.
  2. Verify that `Event Management - Calculate Impact and Health` is active and running every 60 seconds.
  3. In **Service Mapping**, ensure the service is marked **Operational** and **Approved**.
  4. Verify that CI relationships exist in `cmdb_rel_ci` linking the service to the discovered servers.

### Scenario 2: Scheduled Report Email Fails with "Export Limit Exceeded"
- **Symptoms:** The scheduled report fails to send, or the email arrives with a corrupt attachment and system log `Export limit of 50000 rows reached`.
- **Diagnosis:** An unfiltered query against `em_alert` or `incident` attempted to export millions of historical rows into a single PDF.
- **Resolution:**
  1. Open the report definition in `sys_report`.
  2. Add an explicit time boundary filter: `Created on Last 24 hours` or `State IN Open, Work in Progress`.
  3. Never schedule unbounded queries on operational tables.

---

## Best Practices vs. Common Antipatterns

| Dimension | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Data Aggregation** | Base operational dashboards strictly on processed tables (`em_alert`, `incident`). | Querying raw `em_event` records on dashboards, causing table locks and crashing instance performance. |
| **Workspace Adoption** | Build modern operational views inside Next Experience **Service Operations Workspace (SOW)**. | Continuing to build legacy UI16 homepages that lack responsive widgets and CSDM awareness. |
| **Filter Granularity** | Provide interactive filters so application teams can isolate their domain without cloning reports. | Creating 50 duplicate reports for 50 different teams with hardcoded filters. |
| **Executive Reports** | Deliver concise, aggregated PDF/PNG summaries highlighting SLA trends and availability percentages. | Emailing executives raw 10,000-row CSV spreadsheets of unfiltered alert dumps. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Configured SOW Landing Page:** Screenshot of Service Operations Workspace displaying Service Health, Alert Donut, and P1 Incident widgets.
- [ ] **Operational Reports Suite:** Published `sys_report` definitions for Active Alerts by Severity, MTTR Trendline, and Service Availability.
- [ ] **Interactive Filter Verification:** Functional filter bound to `cmdb_ci_service_discovered` dynamically recalculating dashboard charts.
- [ ] **Scheduled Report Job:** Active `sysauto_report` record with configured daily 07:00 AM dispatch and verified delivery in `sys_email`.
