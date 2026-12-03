# Infrastructure Health Dashboards and Service Operations Workspace

## Overview: Enterprise Observability Visualizations

Modern enterprise IT estates generate massive volumes of operational data across cloud subscriptions, on-premises virtualization clusters, microservices, and network hardware. For IT executives, Site Reliability Engineers (SREs), and Network Operations Center (NOC) operators, raw tabular data is unusable during an active outage. Stakeholders require structured visual consoles that distill thousands of complex metrics into immediate operational insights.

In the ServiceNow platform, operational visualization is delivered through two complementary engines:
1. **Service Operations Workspace (SOW):** The real-time, Next Experience mission-control interface designed for rapid alert triage, service health monitoring, and incident correlation.
2. **Performance Analytics (PA):** The historical trending and forecasting engine that computes Key Performance Indicators (KPIs)—such as Mean Time to Resolution (MTTR), Alert Velocity, and Service Availability percentages (99.9x%)—across days, months, and years.

```
+---------------------------------------------------------------------------------+
| SERVICENOW OPERATIONAL HEALTH DASHBOARD ARCHITECTURE                            |
|                                                                                 |
| [ EXECUTIVE / CIO VIEW ]                                                        |
| Overall Health: 99.94% Availability | Active P1 Incidents: 1 | MTTR: 28 mins    |
| [ Global Heatmap: Core Banking (Green) | Retail Web (Amber) | CRM (Green) ]     |
|                                     │                                           |
|                                     ▼                                           |
| [ SRE / TIER-2 OPERATIONAL VIEW (SOW) ]                                         |
| Active Alert Stream | Alert Velocity: +45/hr | Primary CI Impact: DB-Cluster-02 |
| Correlated Incident: INC0089201 | Recent Changes: CHG001928 (Deployed 12m ago)  |
|                                     │                                           |
|                                     ▼                                           |
| [ PERFORMANCE ANALYTICS (HISTORICAL TELEMETRY) ]                                |
| 30-Day MTTR Trend | Unplanned Outage Hours | Top 10 Flapping Infrastructure CIs |
+---------------------------------------------------------------------------------+
```

---

## Service Operations Workspace (SOW): Executive vs. Operations Perspectives

Service Operations Workspace replaces disparate legacy UI pages with a unified persona-driven console.

### 1. Executive & Leadership View
The executive view provides high-level aggregation tailored for IT Directors and Service Owners:
- **Service Availability Gauge:** Aggregated uptime percentage across tier-1 business services calculated against SLA agreements.
- **Service Health Heatmap:** A visual matrix grouping services by business criticality (e.g., Mission Critical, Business Critical, Internal Support). High-impact outages pulse red to immediately communicate enterprise blast radius.
- **Incident to Alert Ratio:** A vital metric measuring ITOM maturity: as AIOps noise reduction improves, this ratio drops as hundreds of events are consolidated into single actionable incidents.

### 2. NOC & SRE Operations View
The operator view is engineered for low-latency triage and root-cause analysis:
- **Alert Velocity Tracker:** Real-time graphs showing the rate of incoming alerts per minute. Sudden spikes indicate cascading failures (e.g., core switch reboot or SAN storage disconnect).
- **Service Dependency Graph:** An interactive Next Experience canvas rendering CSDM relationships directly alongside active alerts, recent change requests, and open problem records.
- **Recommended Actions Engine:** Powered by Predictive Intelligence, this panel surfaces pre-approved Flow Designer remediation playbooks (e.g., "Purge `/var/log` partition" or "Reroute traffic to secondary AWS region").

---

## Performance Analytics for Infrastructure Health

While real-time dashboards query operational tables directly, querying millions of rows in `em_alert` or `incident` to compute rolling historical averages causes severe database performance degradation. **Performance Analytics (PA)** solves this by taking periodic snapshots of data, pre-aggregating scores into specialized multidimensional cubes:

```mermaid
flowchart TD
    subgraph DataSources["Transactional Platform Data"]
        Alerts["Operational Alerts<br/>(em_alert)"]
        Incidents["ITSM Incidents<br/>(incident)"]
        Metrics["Metric History<br/>(sa_metric_daily_data)"]
    end

    subgraph PAEngine["Performance Analytics Engine"]
        Collector["Daily PA Data Collector Job<br/>(sysauto_pa)"]
        Indicator["Automated Indicators<br/>(pa_indicators)"]
        Breakdown["Multidimensional Breakdowns<br/>(pa_breakdowns)"]
        Cube["Aggregated Scores & Snapshots<br/>(pa_scores / pa_snapshots)"]
    end

    subgraph VisualizationLayer["Visualization & Dashboard Workspaces"]
        SOW["Service Operations Workspace<br/>(Real-Time Health Tiles)"]
        ExecDash["Executive Health Dashboard<br/>(Uptime % & MTTR Trends)"]
    end

    Alerts --> Collector
    Incidents --> Collector
    Metrics --> Collector

    Collector --> Indicator
    Collector --> Breakdown
    Indicator --> Cube
    Breakdown --> Cube

    Cube --> ExecDash
    Cube --> SOW
```

### Essential ITOM Key Performance Indicators (KPIs)
1. **Mean Time to Resolution (MTTR):** The average duration from initial alert creation in `em_alert` to state closure:
   $$\text{MTTR} = \frac{\sum (\text{Alert Closed Time} - \text{Alert Created Time})}{\text{Total Closed Alerts}}$$
2. **Noise Reduction Ratio:** Measures the effectiveness of event deduplication and correlation rules:
   $$\text{Noise Reduction \%} = \left( 1 - \frac{\text{Total Alerts Promoted}}{\text{Total Raw Events Ingested}} \right) \times 100$$
3. **Service Availability Percentage:**
   $$\text{Availability \%} = \left( \frac{\text{Agreed Service Time} - \text{Unplanned Downtime}}{\text{Agreed Service Time}} \right) \times 100$$

---

## Architecture & Core Data Tables

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `pa_indicators` | Automated Indicator | Defines quantitative metrics (e.g., `ITOM: Average Alert MTTR (Hours)`) and aggregation formulas. |
| `pa_breakdowns` | Breakdown | Dimensional attributes used to slice indicator data (e.g., by CI Class, Assignment Group, or Service Tier). |
| `pa_scores` | Scores | Pre-aggregated numeric values stored per indicator, breakdown, and date bucket. |
| `sys_ui_dashboard` | Dashboard | Container table for responsive dashboards and UI visualization tabs. |
| `sys_ux_page_registry` | UX Page Registry | Configures Next Experience workspace routing, including Service Operations Workspace (`sow`). |
| `em_alert` | Alert | Primary operational alert table providing input metrics for alert velocity and MTTR. |
| `cmdb_ci_outage` | Outage | Authoritative record of service outages used to compute availability uptime percentages. |

---

## Practical Configuration Walkthrough

### Walkthrough: Building an Automated MTTR Indicator in Performance Analytics

Follow these steps to configure an automated PA indicator that tracks daily Alert MTTR sliced by CI Class:

1. **Create the Indicator Source:**
   - Navigate to **Performance Analytics > Sources > Indicator Sources**.
   - Click **New**.
   - **Name:** `Alerts.Closed.Daily`
   - **Valid for frequency:** `Daily`
   - **Source Table:** `Alert [em_alert]`
   - **Filter Conditions:**
     - `[State] [is] [Closed]` AND
     - `[Closed] [on] [Today]`
   - Click **Submit**.

2. **Configure the Automated Indicator:**
   - Navigate to **Performance Analytics > Automated Indicators**.
   - Click **New**.
   - **Name:** `Average Alert MTTR (Minutes)`
   - **Indicator Source:** Select `Alerts.Closed.Daily`.
   - **Unit:** `Minutes`
   - **Aggregate:** `Average`
   - **Value Column:** Select `Duration (in seconds) / 60` or script field calculating closed time minus created time.
   - Click **Save**.

3. **Link Breakdowns:**
   - In the **Breakdowns** related list on the indicator, click **Edit**.
   - Add **Alert.CI.Class** and **Alert.Assignment.Group**.
   - Click **Save**.

4. **Execute Collection Job and Add to SOW:**
   - Navigate to **Performance Analytics > Data Collector > Jobs**.
   - Select **[PA ITOM] Daily Data Collection** and click **Execute Now**.
   - Navigate to **Service Operations Workspace**, open the dashboard editor, add the **Score Card Widget**, and select the new indicator `Average Alert MTTR (Minutes)`.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Midnight PA Data Collector Hang and Workspace Timeout
**Symptoms:** 
Every morning at 08:30 AM, executive leadership reports that the Service Operations Workspace takes over 60 seconds to load, often throwing HTTP 504 Gateway Timeouts. Nightly batch jobs show that the Performance Analytics data collection job `[PA ITOM] Historic 90-Day Collector` has been stuck running for over 8 hours.

**Diagnosis Flow:**
1. **Analyze Slow Queries:** Navigate to **System Diagnostics > Stats > Slow Queries**. The top slow queries involve unindexed joins across `em_alert`, `cmdb_ci`, and `pa_snapshots`.
2. **Review PA Job Log:** In `sysauto_pa`, review the job execution log. The job attempted to collect historical snapshots across 14 million historical alert rows without partition filtering.
3. **Inspect SOW Widget Configuration:** A custom widget placed on the default SOW landing page was configured to perform live SQL queries (`COUNT(DISTINCT cmdb_ci)`) against the live `em_alert` table directly on page load rather than reading pre-aggregated scores from `pa_scores`.

**Resolution Steps:**
1. **Optimize PA Collection Script:**
   - Update the historic indicator source filter to constrain execution strictly to the rolling 30-day window (`Closed on Last 30 Days`).
   - Add database composite indexes on `em_alert(state, closed, cmdb_ci)`.
2. **Convert Live SOW Queries to PA Cached Scores:**
   - Reconfigure the SOW landing widget to query `pa_scores` instead of running live aggregate queries against `em_alert`.
3. **Verify Performance Recovery:**
   - The nightly PA job completes in 14 minutes (down from 8+ hours).
   - SOW page load times drop from 60+ seconds to 1.2 seconds.

---

## Best Practices and Antipatterns

### Best Practices
- **Use Pre-Aggregated PA Scores for Dashboards:** Always use Performance Analytics indicators for executive dashboards and historical trending. Never run live `GlideAggregate` queries across millions of raw alerts on high-traffic landing pages.
- **Tailor Views by Role:** Segregate executive views (focused on SLA compliance, service availability, and business impact) from NOC operator views (focused on active alert velocity, CI topology, and remediation workflows).
- **Index Custom Breakdown Fields:** If slicing indicators by custom CMDB attributes (such as `u_environment_tier` or `u_data_classification`), ensure those columns are indexed in the relational database.

### Antipatterns to Avoid
- **Dashboard Bloat:** Avoid placing more than 6 to 8 active visualization widgets on a single workspace page. Excessive widgets trigger concurrent browser API calls that degrade client-side rendering performance.
- **Reporting on Unreconciled Alerts:** Never publish availability dashboards based on events or alerts that have not undergone CMDB binding. Unbound alerts provide no service context and distort availability metrics.
- **Ignoring Flapping Alerts in MTTR:** Alerts that rapidly toggle between Open and Closed skew MTTR averages downward. Always filter flapping alerts when calculating true operational resolution efficiency.

---

## Summary

Infrastructure health dashboards and the Service Operations Workspace represent the operational culmination of ServiceNow ITOM. By combining real-time alert triage in SOW with long-term predictive analytics in Performance Analytics, organizations empower both executive leaders and frontline engineers with transparent, actionable, service-aware observability.
