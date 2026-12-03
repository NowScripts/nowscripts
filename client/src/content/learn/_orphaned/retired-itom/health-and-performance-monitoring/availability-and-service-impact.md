# Availability and Service Impact: Measuring Reliability in ServiceNow ITOM

## Overview: The Business Reality of Availability

In modern enterprise operations, the ultimate measure of IT health is not whether individual CPU cores operate below 80%, but whether core business services remain **available** to end users and customers. A 15-minute outage on a global payment processing gateway can result in millions of dollars in lost revenue, regulatory compliance penalties, and irreversible brand damage.

To govern this, enterprises establish formal contracts:
- **Service Level Agreements (SLAs):** Legally binding commitments between an IT service provider and external business clients defining target uptime percentages (e.g., 99.99% availability).
- **Operational Level Agreements (OLAs):** Internal agreements between internal IT teams (e.g., database administration, network engineering) defining component availability targets necessary to support the master SLA.

ServiceNow ITOM bridges technical monitoring alerts with formal SLA reporting by automating the creation, tracking, and reconciliation of **Service Outages** in the `cmdb_ci_outage` table.

```
+---------------------------------------------------------------------------------+
| OUTAGE IMPACT SPECTRUM IN SERVICENOW                                            |
|                                                                                 |
| 1. UNPLANNED OUTAGE                                                             |
|    - Sudden, unexpected infrastructure failure (e.g., SAN storage fiber cut).   |
|    - Penalizes SLA availability metrics directly.                               |
|                                                                                 |
| 2. SERVICE DEGRADATION                                                          |
|    - Partial failure; service functions at reduced throughput/capacity.         |
|    - Penalizes SLA partially or counts toward latency threshold commitments.    |
|                                                                                 |
| 3. PLANNED MAINTENANCE (SCHEDULED OUTAGE)                                       |
|    - Approved Change Request (`change_request`) executed in maintenance window. |
|    - Carved out of SLA uptime calculations (zero availability penalty).         |
+---------------------------------------------------------------------------------+
```

---

## Reliability Mathematics: MTBF, MTTR, and Availability

ServiceNow calculates service availability using foundational reliability engineering metrics:

```
Total Operating Time
│◄─────────────────────────────────────────────────────────────────────────────►│
┌───────────────────────┬──────────────┬────────────────────────┬───────────────┐
│     Uptime (MTBF)     │ Downtime(MTTR│     Uptime (MTBF)      │ Downtime(MTTR)│
│  Service Operational  │ Incident Fix │  Service Operational   │  Incident Fix │
└───────────────────────┴──────────────┴────────────────────────┴───────────────┘
▲                       ▲              ▲                        ▲
│ Failure 1 Occurs      │ Restored     │ Failure 2 Occurs       │ Restored
```

### 1. Mean Time Between Failures (MTBF)
MTBF quantifies the average elapsed operational time between inherent system failures:
$$\text{MTBF} = \frac{\sum (\text{Start of Outage} - \text{End of Prior Outage})}{\text{Total Number of Failures}}$$
A high MTBF reflects a stable, resilient infrastructure architecture with low failure rates.

### 2. Mean Time to Repair / Resolve (MTTR)
MTTR measures the average time required to diagnose, troubleshoot, and restore service following an unexpected failure:
$$\text{MTTR} = \frac{\sum (\text{End of Outage} - \text{Start of Outage})}{\text{Total Number of Outages}}$$
Lowering MTTR is the primary objective of ServiceNow AIOps, automated alert correlation, and Flow Designer remediation.

### 3. Service Availability Percentage
Availability expresses the ratio of actual operational uptime to total agreed operational time:
$$\text{Availability \%} = \left( \frac{\text{MTBF}}{\text{MTBF} + \text{MTTR}} \right) \times 100$$
Alternatively, when evaluated against contractual business schedules:
$$\text{Availability \%} = \left( \frac{\text{Agreed Service Time} - \text{Unplanned Downtime}}{\text{Agreed Service Time}} \right) \times 100$$

### The "Nines" of Availability
In SLA contracting, availability targets are expressed in "nines":

| Target Availability | Permissible Unplanned Downtime (Per Year) | Permissible Unplanned Downtime (Per Month) | Typical Architecture |
| :--- | :--- | :--- | :--- |
| **99.0% ("Two Nines")** | 3.65 Days | 7.31 Hours | Single server, no active clustering |
| **99.9% ("Three Nines")** | 8.77 Hours | 43.83 Minutes | Redundant application nodes, standard failover |
| **99.99% ("Four Nines")** | 52.60 Minutes | 4.38 Minutes | Multi-region active-active cloud deployment |
| **99.999% ("Five Nines")** | 5.26 Minutes | 26.30 Seconds | Fault-tolerant hardware, hitless zero-downtime CI/CD |

---

## Outage Tracking Mechanics: The `cmdb_ci_outage` Table

ServiceNow manages service interruptions using the Outage table (`cmdb_ci_outage`). Each outage record links an impacted Configuration Item (`cmdb_ci`) to specific operational time boundaries.

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Infrastructure Monitoring
    participant EM as Event Management (em_alert)
    participant Outage as Outage Engine (cmdb_ci_outage)
    participant Inc as Incident Management (incident)
    participant SLA as SLA Calculation Engine (contract_sla)

    Mon->>EM: Critical Failure Signal (Host Down)
    EM->>EM: Promotes Event to Critical Alert
    EM->>Inc: Triggers P1 Critical Incident
    EM->>Outage: Automatically inserts cmdb_ci_outage (Type = Outage, Begin = Now)
    Outage->>SLA: Starts active downtime timer against Business Service
    Note over Mon,SLA: SRE executes automated remediation flow or fails over cluster
    Mon->>EM: Clear Signal (Host Restored / Health Check Passed)
    EM->>EM: Closes Alert
    EM->>Inc: Resolves Incident
    EM->>Outage: Updates Outage (End = Now, Calculates Duration)
    Outage->>SLA: Finalizes Outage Duration & Updates Availability Score
```

### Outage Classifications (`cmdb_ci_outage.type`)
1. **Outage (`Outage`):** Full loss of service capability. The CI or service is completely inaccessible or inoperable. Deducted at 100% value from SLA uptime.
2. **Degradation (`Degradation`):** The service is operational but experiences degraded performance, severe latency, or loss of secondary features. Often weighted at 50% impact or evaluated against performance SLAs.
3. **Planned Outage (`Planned Outage`):** Pre-authorized downtime initiated under an approved Change Request (`change_request`). Carved out of contractual SLA penalties.

---

## Planned Maintenance vs. Unplanned Outages

Contractual SLAs govern availability strictly within **Agreed Service Time**. If an enterprise agreement defines business hours as Monday through Friday, 08:00 to 18:00:
- An outage occurring on Sunday does not breach the core SLA if Sunday is excluded in the **Schedule (`cmn_schedule`)**.
- A planned maintenance window executed at 02:00 AM under a registered Change Request is excluded from the calculation.

```
Contractual Service Window (Schedule: 08:00 - 18:00 M-F)
[ 08:00 ]=================================================[ 18:00 ]
             [ Unplanned Outage: 45 min ]
             (PENALIZES SLA DOWNTIME)

Maintenance Window (Schedule: Sunday 01:00 - 05:00)
[ 01:00 ]-------------------------------------------------[ 05:00 ]
             [ Approved Change Request ]
             (EXCLUDED FROM SLA DOWNTIME)
```

If an emergency maintenance occurs without an approved Change Request, ServiceNow treats the downtime as an **Unplanned Outage**, applying full SLA penalties.

---

## Architecture & Core Data Tables

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `cmdb_ci_outage` | Outage | Stores start time, end time, duration, and classification type of service outages. |
| `service_offering_sla` | Service Offering SLA | M2M link binding contractual SLA definitions to specific technical and business service offerings. |
| `contract_sla` | SLA Definition | Defines percentage targets (e.g., 99.95%), measurement schedules, and escalation workflows. |
| `cmn_schedule` | Schedule | Defines valid business operating schedules, work days, maintenance windows, and holidays. |
| `em_alert` | Alert | Generates the operational signals that trigger automated outage record creation. |
| `incident` | Incident | Correlated ITSM record linked directly to outage records for audit and post-mortem tracking. |
| `cmdb_ci_service_auto` | Application Service | The primary CI entity evaluated for availability score tracking in SOW. |

---

## Practical Configuration Walkthrough

### Walkthrough: Automating Outage Creation from Critical Alerts

Follow these steps to configure automated Outage generation when a critical alert strikes an Application Service:

1. **Create an Alert Action Rule:**
   - Navigate to **Event Management > Rules > Alert Action Rules**.
   - Click **New**.
   - **Name:** `Auto Create Outage for Critical Service Alerts`
   - **Filter:** `[Severity] [is] [Critical]` AND `[Impacted Services] [is not empty]`.

2. **Define the Outage Generation Script:**
   - In the **Actions** tab, configure a script execution:
   ```javascript
   (function executeRule(current) {
       // Only fire if an outage does not already exist for this alert
       var grOutage = new GlideRecord('cmdb_ci_outage');
       grOutage.addQuery('cmdb_ci', current.cmdb_ci);
       grOutage.addQuery('end', ''); // Check for active unclosed outage
       grOutage.query();
       
       if (!grOutage.hasNext()) {
           grOutage.initialize();
           grOutage.cmdb_ci = current.cmdb_ci;
           grOutage.type = 'Outage';
           grOutage.begin = gs.nowDateTime();
           grOutage.short_description = 'Automated ITOM Outage: ' + current.description;
           grOutage.details = 'Triggered by Critical Alert: ' + current.number;
           var outageId = grOutage.insert();
           
           // Link Outage to the Alert
           current.outage = outageId;
           current.update();
       }
   })(current);
   ```

3. **Configure Automated Outage Closure:**
   - Create a corresponding Business Rule on `em_alert` running **After Update** when `[State] [changes to] [Closed]`:
   ```javascript
   (function executeRule(current) {
       if (current.outage) {
           var grOutage = new GlideRecord('cmdb_ci_outage');
           if (grOutage.get(current.outage) && grOutage.end.nil()) {
               grOutage.end = gs.nowDateTime();
               grOutage.update();
               gs.info('Closed Outage ' + grOutage.number + ' following alert closure.');
           }
       }
   })(current);
   ```

4. **Verify SLA Calculation:**
   - Trigger a simulated critical alert.
   - Confirm the automated creation of the `cmdb_ci_outage` row.
   - Close the alert; verify the outage record is automatically closed with accurate duration calculation.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The False SLA Breach from an Unlinked Maintenance Window
**Symptoms:** 
At the end of Q3, the automated Service Availability report for the core *Billing & Invoicing Application* shows **98.4% uptime**, severely breaching the contractual 99.9% SLA target. The finance director faces a $150,000 SLA penalty payout to corporate clients. However, infrastructure logs indicate zero unexpected downtime occurred during production operating hours.

**Diagnosis Flow:**
1. **Query Outage Records:** Navigate to `cmdb_ci_outage.list` and filter by `Configuration Item = Billing & Invoicing` during Q3.
2. **Identify Offending Outages:** Two 6-hour outages are listed on successive Saturdays from 00:00 to 06:00. Both records have `Type = Outage` instead of `Type = Planned Outage`.
3. **Investigate Change Requests:** Cross-reference `change_request` records. Approved Change Requests `CHG0034101` and `CHG0034299` existed for those exact maintenance windows, but the change coordinator failed to check the "Associated Outage" box during change submission. Consequently, the SLA engine evaluated the downtime as an unplanned, catastrophic failure.

**Resolution Steps:**
1. **Reclassify Outage Records:**
   - Open the two Saturday outage records in `cmdb_ci_outage`.
   - Update `Type` from `Outage` to `Planned Outage`.
   - Populate the `Task` reference field with the corresponding approved `change_request` numbers.
2. **Execute SLA Recalculation:**
   - Navigate to **Service Level Management > Recalculate SLA**.
   - Trigger the recalculation script for the affected Billing Service Offering contracts across the Q3 date range.
3. **Verify Compliance:**
   - The revised availability calculation jumps to **99.97%**, exonerating the IT operations team and eliminating the financial penalty.
4. **Implement Governance Control:** Add a platform Data Policy requiring all Emergency and Normal Change Requests on tier-1 services to automatically declare and validate scheduled outage windows prior to change approval.

---

## Best Practices and Antipatterns

### Best Practices
- **Bind Outages to CSDM Application Services:** Always generate outages against Application Services (`cmdb_ci_service_auto`) or Service Offerings (`service_offering`) rather than isolated infrastructure nodes. A single server rebooting in an active-active cluster does not constitute a service outage.
- **Link Outages to Approved Changes:** Establish automated platform logic that associates scheduled outages with approved Change Requests to guarantee exclusion from SLA penalty calculations.
- **Enforce Business Schedules (`cmn_schedule`):** Ensure SLA definitions specify appropriate operating schedules (e.g., 24x7 vs 8x5 weekdays) so off-hours work is not erroneously penalized.

### Antipatterns to Avoid
- **Manual Retrospective Outage Creation:** Allowing engineers to manually log outages days after an incident results in inaccurate start and end times, corrupting MTTR and SLA integrity. Automate outage generation directly from `em_alert` and `incident`.
- **Ignoring Degraded States:** Treating every slow performance event as 100% down alienates business stakeholders. Accurately leverage the `Degradation` outage type to capture reduced performance without declaring complete service collapse.
- **Double-Counting Cascading Failures:** When a core switch failure takes down 20 virtual machines, avoid generating 20 separate service outages. Consolidate alerts to root-cause CIs so a single service outage is recorded.

---

## Summary

Measuring availability and service impact transforms IT operations from low-level technical maintenance into a disciplined business partner. By systematically tracking MTBF and MTTR, automating outage creation in `cmdb_ci_outage`, distinguishing between planned maintenance and unexpected failure, and evaluating uptime against contractual schedules, ServiceNow ITOM delivers the definitive system of record for enterprise service reliability.
