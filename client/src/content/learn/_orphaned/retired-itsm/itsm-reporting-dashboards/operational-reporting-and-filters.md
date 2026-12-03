# Operational Reporting and Interactive Filters

## Overview & Executive Summary

In enterprise IT Service Management (ITSM), raw operational data stored across task tables (`task`, `incident`, `change_request`, `problem`, `sc_req_item`) has little inherent value until it is transformed into actionable intelligence. **ServiceNow Operational Reporting** provides the real-time reporting engine that empowers IT leaders, service desk managers, process owners, and operational engineers to interrogate live transactional data, monitor day-to-day team workloads, identify SLA breaches before they occur, and optimize service delivery workflows.

Operational reporting represents the **"Right Now"** layer of ServiceNow analytics. Unlike long-term trend analysis or predictive modeling, operational reports execute live database queries against production tables to answer critical operational questions at a single point in time.

```
+-----------------------------------------------------------------------------------+
|                        ServiceNow Analytics Hierarchy                             |
+-----------------------------------------------------------------------------------+
|  Level 3: Strategic & Predictive Analytics (Predictive AIOps, Process Mining)     |
|  Level 2: Trend & Performance Analytics (Snapshots, Historical Baselines, Targets)|
|  Level 1: Operational Reporting & Live Filters (Real-time queries, Tactical work) | <--- THIS LESSON
+-----------------------------------------------------------------------------------+
```

---

## 1. Guiding Philosophy: "Business Questions First"

A frequent anti-pattern in ITSM platform rollouts is the creation of "metric graveyards"—hundreds of uncurated, redundant reports that show data merely because the data exists. High-maturity organizations enforce the **Business Questions First** framework before creating any operational report or dashboard widget.

```mermaid
flowchart TD
    A["Business Pain Point or Question"] --> B{"Can a Decision Be Made?"}
    B -- No --> C["Discard: Vanity Metric"]
    B -- Yes --> D["Define Required Data Attributes & Source Table"]
    D --> E["Select Visualization Type (Bar, Donut, Single Score, etc.)"]
    E --> F["Apply Role-Based Access & Performance Filters"]
    F --> G["Publish to Operational Dashboard with Interactive Filter"]
    G --> H["Fulfiller Action & Continuous Improvement"]
```

### The 4-Question Framework for Every Report

Before navigating to **Reports > Create New**, the report designer must define:

1. **What specific business question does this report answer?**
   * *Poor:* "Show me all incident tickets."
   * *Proper:* "Which assignment groups have unassigned P1/P2 incidents that have been active for more than 30 minutes?"
2. **Who is the operational audience, and what role do they hold?**
   * Service Desk Shift Lead (`itil_admin`), Incident Commander (`major_incident_manager`), or Platform Owner (`admin`).
3. **What concrete decision or action will be taken based on the visualization?**
   * If the number exceeds 0, immediately trigger an alert, reassign queue workload, or dispatch an on-call engineer.
4. **What is the execution cost on database performance?**
   * Does the query leverage indexed columns (`sys_created_on`, `assignment_group`, `state`, `priority`) or does it run costly `LIKE '%string%'` table scans against unindexed text fields?

---

## 2. Platform Architecture, Tables, and Roles

### Key Database Tables

| Table Name | Label | Description & Architectural Purpose |
| :--- | :--- | :--- |
| `sys_report` | Report | Master metadata table storing report definitions, titles, query conditions, visualization type, and styling. |
| `sys_report_users_perms` | Report Users Permissions | Stores user-level sharing permissions for individual reports. |
| `sys_report_groups_perms` | Report Groups Permissions | Stores group-level sharing permissions (e.g., Service Desk, Tier 2 Network). |
| `sys_ui_hp_publisher` | Interactive Filter | Base table for homepage/dashboard interactive filters. |
| `sys_ui_hp_reference_filter` | Reference Filter | Stores interactive filters targeting reference fields (e.g., Assignment Group, Company). |
| `sys_ui_hp_date_filter` | Date Filter | Stores dynamic interactive date selectors (e.g., Today, This Week, Last 30 Days). |
| `sys_report_source` | Report Data Source | Predefined, governed filters and table queries created by administrators to prevent end users from querying raw tables inefficiently. |

### Roles and Governance Matrix

```mermaid
classDiagram
    class admin {
        +Full System Access
        +Modify System Properties
        +Create Database Views
    }
    class report_admin {
        +Manage All Reports
        +Publish Reports Globally
        +Create Data Sources
        +Configure Interactive Filters
    }
    class report_group {
        +Share Reports to Groups
        +Create Shared Dashboards
    }
    class report_user {
        +Create Personal Reports
        +View Shared Reports
        +Export to PDF / Excel
    }
    class itil {
        +Default Fulfiller
        +Inherits report_user
        +Queries task tables
    }

    admin <|-- report_admin
    report_admin <|-- report_group
    report_group <|-- report_user
    itil <|-- report_user
```

> [!IMPORTANT]
> Never grant `report_admin` to standard fulfillers. Users with `report_admin` can modify or delete reports owned by other teams, alter globally published data sources, and override schedule intervals. Restrict fulfillers to `report_user` or `report_group`.

---

## 3. Core Operational Report Types & Deep Dive

The ServiceNow Report Designer categorizes visualizations into five distinct groups: **Data**, **Bars**, **Pies & Donuts**, **Time Series**, and **Multidimensional**.

```
+----------------------------------------------------------------------------------------+
|                               Core Report Types at a Glance                            |
+----------------------------------------------------------------------------------------+
|  Type          | Best Operational Use Case            | Anti-Pattern                   |
+----------------+--------------------------------------+--------------------------------+
|  Single Score  | Real-time operational alarms & KPIs  | Historical trajectory analysis |
|  Donut / Pie   | Proportional distribution (<= 7 cuts)| High-cardinality attributes    |
|  Bar / Column  | Group ranking & backlog comparison   | Showing timeline evolution     |
|  Time Series   | Inflow vs. outflow volume tracking   | Point-in-time queue audits     |
|  List Report   | Actionable worklists with drill-down | Executive presentations        |
+----------------------------------------------------------------------------------------+
```

### 3.1 Single Score Reports

A Single Score report presents a single aggregate numerical metric (count, sum, average) with optional conditional color-coding.

* **Primary Use Case:** Real-time operational indicators on shift-lead dashboards.
* **Example Metrics:**
  * "Open P1 Major Incidents" (Target: 0)
  * "Unassigned Incidents in Service Desk Queue > 1 Hour"
  * "Emergency Changes Scheduled for Next 24 Hours"
* **Configuration Best Practices:**
  * Configure color rules (e.g., Value `0` = Green `#28a745`, Value `1-2` = Amber `#ffc107`, Value `>2` = Red `#dc3545`).
  * Enable automatic drill-down to the live list filtered by the exact criteria.

### 3.2 Donut & Pie Reports

Donut charts display proportions of a categorical whole with an open center suitable for total counts.

* **Primary Use Case:** Ticket volume split by Category, Contact Type (Channel), or Priority.
* **Golden Rules:**
  * **Cardinality Rule:** Never use a Donut or Pie chart for fields with more than 6–7 distinct active values (e.g., `cmdb_ci` or `caller_id`). High cardinality turns pie charts into unreadable "rainbow wheels."
  * Use the **"Other" slice threshold** to consolidate long-tail categories.

### 3.3 Bar & Column Reports (Horizontal Bar, Vertical Column, Stacked Bar)

Bar charts represent discrete categorical comparisons along one or two dimensions.

* **Horizontal Bar:** Ideal when category labels are long (e.g., Assignment Group names like "Global Infrastructure - Linux Systems Engineering").
* **Stacked Bar:** Compares total volume across groups while simultaneously displaying secondary breakdown (e.g., Incidents by Assignment Group stacked by State or Priority).
* **Pareto Chart:** Combines bar volume with a cumulative percentage line to identify the "vital few" root causes (80/20 rule).

### 3.4 Time Series Reports (Line, Area, Column, Spline)

Time Series reports aggregate timestamped records across dynamic time buckets (Per Day, Week, Month, Quarter).

* **Aggregations:** Trend by `sys_created_on`, `resolved_at`, or `closed_at`.
* **Operational Value:** Measuring operational velocity—e.g., daily incident inflow vs. daily resolved throughput.

```mermaid
flowchart LR
    subgraph TimeSeries["Time Series Aggregation Flow"]
        R["Raw Records: Incident Table"] --> T["Bucket by sys_created_on (Daily)"]
        T --> G["Group by Priority (P1, P2, P3, P4)"]
        G --> V["Line Chart: Daily Creation Velocity"]
    end
```

---

## 4. Interactive Filters: Dynamic Dashboard Orchestration

Without Interactive Filters, service desk managers require dozens of static reports: one for "Hardware Team", one for "Network Team", one for "Database Team". **Interactive Filters** solve this by publishing dynamic filter parameters to multiple reports sitting on a single dashboard canvas simultaneously.

### Architecture of Interactive Filtering

```mermaid
sequenceDiagram
    autonumber
    actor User as Service Desk Lead
    participant IF as Interactive Filter (Assignment Group)
    participant PubSub as Dashboard Event Bus (sys_ui_hp_publisher)
    participant W1 as Widget 1 (Open Incidents List)
    participant W2 as Widget 2 (Incidents by Priority Donut)
    participant W3 as Widget 3 (SLA Breach Single Score)

    User->>IF: Selects "Database Operations"
    IF->>PubSub: Broadcasts filter: assignment_group = "sys_id_db_ops"
    PubSub->>W1: Re-query with filter appended
    PubSub->>W2: Re-query with filter appended
    PubSub->>W3: Re-query with filter appended
    W1-->>User: Renders Database Operations live worklist
    W2-->>User: Renders Database Operations priority donut
    W3-->>User: Renders Database Operations SLA score
```

### Types of Interactive Filters

1. **Reference Filters:**
   * Target reference fields such as `assignment_group`, `assigned_to`, `cmdb_ci`, `company`, or `location`.
   * Enable UI controls like Multiple Choice, Single Select Dropdown, or Autocomplete Search.
2. **Date Filters:**
   * Provide preconfigured temporal slices: *Today, Yesterday, This Week, Last Month, This Quarter, Year to Date*.
3. **Choice Filters:**
   * Filter reports based on choice lists like `incident.state`, `priority`, or `contact_type`.
4. **Cascading Filters:**
   * Hierarchical multi-tier filtering—e.g., selecting **Company** filters the **Department** dropdown, which in turn filters the **Assignment Group** dropdown.
5. **Group / Group Member Filters:**
   * Dynamically filters records where `assigned_to` belongs to any member of the chosen team.

---

## 5. Step-by-Step Hands-On Configuration Guide

### Scenario: Building an Operational Shift-Handover Dashboard Component

In this exercise, we will create a high-performance **Unassigned High-Priority Incidents** Single Score report and link it with an **Assignment Group Interactive Filter**.

### Step 1: Create the Standard Data Source
1. Navigate to **Reports > Administration > Report Sources**.
2. Click **New**.
3. Fill out the fields:
   * **Name:** `Active Enterprise Incidents`
   * **Table:** `Incident [incident]`
   * **Filter Conditions:** `Active is true ^ Incident State is not Resolution`
4. Click **Submit**. Using governed Report Sources ensures all analysts query identical baselines without duplicating filter logic.

### Step 2: Build the Single Score Alarm Report
1. Navigate to **Reports > Create New**.
2. **Data Tab:**
   * **Report Name:** `Operational Alert: Unassigned P1/P2 Incidents`
   * **Source Type:** `Data source`
   * **Data Source:** Select `Active Enterprise Incidents`
3. Click **Next** to proceed to the **Type Tab**.
4. **Type Tab:**
   * Select category **Scores** -> Choose **Single Score**.
5. Click **Next** to proceed to the **Configure Tab**.
6. **Configure Tab:**
   * **Aggregation:** `Count`
   * **Filter Condition:** `Priority IN 1 - Critical, 2 - High ^ Assigned to IS EMPTY`
7. Click **Next** to proceed to the **Style Tab**.
8. **Style Tab:**
   * Check **Enable Color Rules**.
   * Add Rule: When Count `> 0`, Background Color = `#B91C1C` (High Red), Text Color = `#FFFFFF`.
   * Add Rule: When Count `= 0`, Background Color = `#15803D` (Safe Green), Text Color = `#FFFFFF`.
9. Click **Save**.

### Step 3: Configure an Assignment Group Interactive Filter
1. Navigate to **Reports > Administration > Interactive Filters**.
2. Click **New**.
3. **Filter based on:** Select `Reference`.
4. Fill in the parameters:
   * **Name:** `ITSM Operational Assignment Group Filter`
   * **UI Control Type:** `Select Multiple`
   * **Reference Table:** `Group [sys_user_group]`
   * **Reference Conditions:** `Type CONTAINS itsm ^ Active is true`
5. In the related list **Interactive Filter References**, click **New**:
   * **Reference Table:** `Incident [incident]`
   * **Reference Field:** `Assignment group [assignment_group]`
6. Click **Submit**.

### Step 4: Wire the Filter on Dashboard
1. Navigate to **Self-Service > Dashboards**.
2. Open or create the **ITSM Operations Lead Command Center**.
3. Click **+ (Add Widgets)** -> Select **Interactive Filters** -> Choose `ITSM Operational Assignment Group Filter`.
4. Add the `Operational Alert: Unassigned P1/P2 Incidents` report widget.
5. On the report widget header, click the **Gear Icon (Edit widget)**:
   * Check **"Follow interactive filter"**.
   * Click **Done**.
6. Now, selecting any group in the filter immediately recalculates the Single Score without reloading the page.

---

## 6. Report Performance Optimization & Anti-Patterns

Running heavy reports against multi-million-row production tables can degrade instance CPU performance and lock MySQL table rows.

```
+-----------------------------------------------------------------------------------+
|                           Report Performance Checklist                            |
+-----------------------------------------------------------------------------------+
|  [x] Index Check: Ensure filtered columns (e.g., assignment_group) are indexed.   |
|  [x] Avoid Leading Wildcards: Avoid conditions like Short Description LIKE '%vpn%'|
|  [x] Limit Dot-Walking: Avoid joining > 3 levels (e.g., cmdb_ci.support_group.mgr)|
|  [x] Scheduled Caching: Leverage Report Caching for executive widgets.            |
|  [x] Row Limits: Cap maximum records in list reports to 100 rows.                 |
+-----------------------------------------------------------------------------------+
```

### Anti-Pattern 1: Unbounded Date Queries on `sys_audit` or `sys_journal_field`
* **Problem:** Querying journal logs or audit tables directly in an operational report.
* **Impact:** `sys_audit` often contains tens of millions of records. A single table scan can trigger database transaction cancellation via `glide.transaction.max_time`.
* **Remedy:** Query metric tables (`metric_instance`) or the parent record (`incident`) instead of audit history.

### Anti-Pattern 2: Over-reliance on "Contains" (`LIKE`)
* **Problem:** Using `Short description CONTAINS "outage"` causes a full table scan, bypassing B-Tree indexes.
* **Remedy:** Use `STARTSWITH` where possible, or leverage ServiceNow AI Search / Text Indexes (`123TEXTQUERY321`).

---

## 7. Real-World Enterprise Scenario

### Incident Command Handover at Horizon Global Financial Services

**Context:** Horizon Global runs a 24/7 Follow-the-Sun IT operations model. During shift handover between the London and New York teams, unresolved priority tickets frequently slipped past SLA thresholds due to lack of real-time queue visibility.

**Implementation:**
The platform architect implemented an **Operational Handover Canvas**:
1. **Interactive Filter:** `Assignment Group` defaults to the user's logged-in groups using dynamic filter `Assignment Group IS (dynamic) One of My Groups`.
2. **Widget 1 (Single Score):** "Tickets Approaching SLA Breach (< 30 min)" based on `task_sla` where `stage = in_progress` and `percentage > 75`.
3. **Widget 2 (Stacked Column):** "Open Workload by Priority and State" grouped by `assigned_to`.
4. **Widget 3 (Donut):** "Incidents Awaiting Third-Party Vendor (`State = On Hold ^ On Hold Reason = Awaiting Vendor`)".

**Outcome:**
* Handover briefing time reduced from 45 minutes to 12 minutes.
* First-hour shift SLA breaches dropped by 64% across 8 consecutive sprints.

---

## 8. Troubleshooting & Common Pitfalls

| Issue / Symptom | Root Cause | Solution |
| :--- | :--- | :--- |
| Report widget does not update when Interactive Filter changes. | "Follow interactive filter" checkbox is unchecked on the dashboard widget instance. | Edit the dashboard widget settings (Gear icon) and toggle **Follow interactive filter** to **True**. |
| User receives error: *Security constraints prevent access to this data*. | Underlying table has Access Control Lists (ACLs) restricting read access, or Report Sharing is missing. | Verify user roles match table ACLs (e.g., `itil` role for `incident`). Ensure the report is shared with user's group via **Share > Groups**. |
| Bar chart shows "Empty" bucket containing 50% of tickets. | Mandatory field discipline was not enforced on the underlying table (e.g., `category` was optional on record creation). | Implement UI Policies or Data Policies to make the categorical field mandatory on submission. |
| Report execution times out with transaction cancellation. | Unindexed sorting on non-indexed text or excessive dot-walking. | Review slow queries in `sys_query_pattern`. Add database index via ServiceNow Support or index request. |

---

## 9. Technical Interview Questions & Expert Answers

### Q1: What is the difference between a Report Data Source and a standard Report Filter?
**Answer:** A standard Report Filter is stored directly within an individual `sys_report` record and is managed independently by each author. A **Report Data Source** (`sys_report_source`) is a centralized, reusable, pre-approved data definition managed by administrators. It standardizes common queries (e.g., "Active Critical Production Incidents"), ensures index compliance, and allows administrators to modify the underlying filter logic centrally without updating hundreds of individual reports.

### Q2: How does the ServiceNow Interactive Filter architecture avoid executing separate SQL queries for each report manually?
**Answer:** Interactive Filters use the platform's client-side event bus. When a user selects a value in an Interactive Filter, the widget publishes an event containing the encoded query string to the page canvas via the `sys_ui_hp_publisher` framework. Each listening widget that has **Follow interactive filter** enabled catches the event, dynamically appends the filter query string to its existing encoded query (`sysparm_query`), and asynchronously fetches its updated aggregation payload via REST/GlideAjax.

### Q3: When should you avoid using an operational report and transition to Performance Analytics?
**Answer:** Operational reports are strictly point-in-time, real-time queries. You must transition to Performance Analytics (PA) when the business requirement demands:
1. **Historical trending** (e.g., "Show me the trend of our open backlog count every Monday for the past 12 months").
2. **Target setting and thresholds** (e.g., setting a monthly reduction goal of 10%).
3. **Statistical process control** or moving averages over rolling 30/60/90-day intervals.

---

## 10. Summary & Key Takeaways

1. **Operational Reporting is Real-Time:** Designed for active queues, shift monitoring, and immediate tactical intervention.
2. **Business Questions First:** Never build a visualization without an articulated operational action and designated persona.
3. **Select Visualizations Responsibly:** Single Scores for alerts, Bars for comparisons, Donuts only for low-cardinality splits (<= 7 categories).
4. **Interactive Filters eliminate dashboard sprawl:** One dynamic canvas with interactive group/date filters replaces dozens of static team-specific pages.
5. **Protect Instance Health:** Always query indexed fields, leverage Report Data Sources, and avoid wildcards on unindexed text fields.
