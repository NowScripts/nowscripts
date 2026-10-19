# Service Maps and Dependency Visualization

## 1. Visualizing Enterprise Topologies in Modern IT Operations

In an enterprise environment spanning hybrid clouds, virtualized datacenters, and containerized microservices, raw CMDB table lists fail to convey operational context. When an outage occurs, an operations engineer reading a flat list of 25,000 servers cannot quickly discern how an unresponsive server impacts revenue-generating customer applications.

ServiceNow **Service Maps** provide a dynamic, real-time visual representation of an Application Service. Accessible through **Service Operations Workspace (SOW)** and the classic Service Mapping canvas, service maps transform fragmented infrastructure configuration items (CIs) into a cohesive, live, interactive dependency graph.

```
+-----------------------------------------------------------------------------------------+
| Service Operations Workspace (SOW) - Service Map: Online Banking - Production           |
+-----------------------------------------------------------------------------------------+
| [Timeline: Real-Time] [Export PDF] [Filter: Active Alerts] [Root Cause Analysis (RCA)]  |
|                                                                                         |
|                    +---------------------------------------------+                      |
|                    |  [Entry Point] https://banking.bank.com     |                      |
|                    +----------------------+----------------------+                      |
|                                           |                                             |
|                                           v                                             |
|                    +---------------------------------------------+                      |
|                    |  [Load Balancer] AWS ALB VIP                |                      |
|                    |  Status: [GREEN - Healthy]                  |                      |
|                    +----------------------+----------------------+                      |
|                                           |                                             |
|                    +----------------------+----------------------+                      |
|                    |                                             |                      |
|                    v                                             v                      |
|     +------------------------------+              +------------------------------+      |
|     | [App Server] tomcat-prod-01  |              | [App Server] tomcat-prod-02  |      |
|     | Status: [GREEN - Healthy]    |              | Status: [GREEN - Healthy]    |      |
|     +--------------+---------------+              +--------------+---------------+      |
|                    |                                             |                      |
|                    +----------------------+----------------------+                      |
|                                           |                                             |
|                                           v                                             |
|                    +---------------------------------------------+                      |
|                    |  [Database] ora-prod-node01                 |                      |
|                    |  Status: [RED - Critical Alert]             |                      |
|                    |  Alert: Oracle Tablespace Exhaustion 99.8%  |                      |
|                    +---------------------------------------------+                      |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Real-Time Alert Overlays and Health Color Codes

The primary operational benefit of Service Mapping is the convergence of **CMDB Topology** with **Event Management (AIOps)** telemetry. Alerts ingested into the `em_alert` table bind automatically to the corresponding CI. The service map paints each node with intuitive status indicators based on calculated impact:

| Node Indicator | Severity Status | Operational Interpretation | Typical Engine Trigger |
| :--- | :--- | :--- | :--- |
| **Green** | Healthy / Clear | Node is operating within nominal thresholds. No active open alerts. | Routine operational state. |
| **Yellow** | Minor / Warning | Non-service-affecting issue (e.g., Disk usage > 80%, high CPU spike). | Alert severity `3 - Warning` or `4 - Minor` bound to CI. |
| **Orange** | Major | Redundancy degraded (e.g., One node in a two-node cluster has failed). | Alert severity `2 - Major`; service operating on failover. |
| **Red** | Critical Outage | Complete component failure directly causing service degradation or outage. | Alert severity `1 - Critical` bound to non-redundant CI. |
| **Black / Dark Red** | Service Inactive | The overall Application Service SLA is breached or offline. | Impact tree rolls critical alert up to root service node. |

```mermaid
flowchart TD
    RAW["Raw Telemetry: Splunk, Dynatrace, CloudWatch"] --> EM["Event Management Engine (em_event)"]
    EM --> ALERT["Correlated Alert Created (em_alert)"]
    ALERT --> BIND["IRE Binds Alert to Database CI: 'ora-prod-node01'"]
    
    subgraph Map_Overlay ["Service Map Real-Time Overlay"]
        CI_NODE["Database Node: ora-prod-node01"]
        CI_PARENT["App Server Node: tomcat-prod-01"]
        CI_ROOT["Root Service Node: Online Banking - Production"]
        
        CI_NODE -->|Impact Rule: Single Point of Failure| CI_PARENT
        CI_PARENT -->|Impact Rollup| CI_ROOT
    end
    
    BIND --> CI_NODE
    CI_NODE -->|Color updates to RED| CI_NODE
    CI_ROOT -->|Color updates to RED| CI_ROOT
```

---

## 3. Root Cause Analysis (RCA) and Impact Tree

When multiple nodes turn red simultaneously due to cascading failures, identifying the initial trigger can be difficult. Service Mapping features an integrated **Impact Tree** and **Root Cause Analysis (RCA)** engine:

- **Impact Calculation Rules:** Determine how alert severity propagates upward. For example, if two nodes exist in a cluster (`Cluster Members`), the failure of one node may turn that node red while keeping the parent service yellow (redundancy intact). If a single point of failure (SPOF) fails, the entire application service immediately shifts to red.
- **RCA Drawer:** Clicking on an affected service node opens the RCA side panel, revealing:
  1. The exact root cause alert (e.g., `Port 1521 Unreachable - Network Interface Down`).
  2. The exact change request applied within the last 4 hours that may have caused the anomaly.
  3. Direct action buttons to initiate a Major Incident or launch an automated remediation workflow.

---

## 4. The Historical Timeline: Rewinding Service Maps

One of the most powerful capabilities of ServiceNow Service Mapping is the **Historical Timeline**. Infrastructure is not static: developers deploy new microservices, database administrators adjust connection strings, and cloud teams reprovision subnets.

When a service experiences an outage at 10:15 AM, engineers can use the timeline slider to rewind the topology to 08:00 AM, comparing the working baseline against the current failure state.

```
[ 08:00 AM - Baseline ]               [ 10:00 AM - Deployment ]             [ 10:15 AM - Outage ]
   (Normal State)                        (Change Executed)                     (Map Turns Red)
+-----------------------+             +-----------------------+             +-----------------------+
|  Tomcat App Server    |             |  Tomcat App Server    |             |  Tomcat App Server    |
+-----------+-----------+             +-----------+-----------+             +-----------+-----------+
            |                                     |                                     |
    Connected to :5432                    Updated to :5433 (WRONG)              Connection Refused
            |                                     |                                     |
            v                                     v                                     v
+-----------------------+             +-----------------------+             +-----------------------+
| PostgreSQL (Port 5432)|             | [Endpoint 5433]       |             | [Endpoint 5433 - RED] |
| (Healthy)             |             | (Unreachable)         |             | Critical Alert        |
+-----------------------+             +-----------------------+             +-----------------------+
```

### Tracking State Changes via `svc_model_obj`

Behind the visual timeline, ServiceNow persists changes to map topology in the `svc_model_obj` and `sa_discovered_service_history` tables:
- **Baseline Creation:** When an application service is validated, the administrator captures a **Baseline**.
- **Difference Highlighting:** When comparing current discovery against a baseline, deleted CIs appear with dashed outlines and red crosses; new CIs appear in highlighted blue; modified connections appear in orange.

---

## 5. Key ITOM Architecture Tables

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `cmdb_ci_service_discovered` | Discovered Application Service | Stores the operational service container displayed in the map canvas. |
| `svc_model_obj` | Service Model Object | Links CIs to specific service map coordinates, layers, and visual states. |
| `em_alert` | Alert | Holds operational alerts displayed as color overlays on map nodes. |
| `sa_discovered_service_history` | Discovered Service History | Retains point-in-time snapshots of service topology for timeline comparisons. |
| `change_request` | Change Request | Overlaid on the timeline to correlate recent deployments with service degradation. |
| `sa_node_status` | Service Map Node Status | Dynamic cache of CI operational health calculated by the impact engine. |

---

## 6. Practical Configuration Walkthrough: Using the Map in Service Operations Workspace

Here is how an operations engineer navigates, analyzes, and shares an application service map in ServiceNow:

1. **Open Service Operations Workspace (SOW):**
   - Navigate to **Workspaces > Service Operations Workspace**.
   - Under the **Service Reliability** dashboard, locate the affected service: `Retail Mobile Banking - Production`.
2. **Launch Map View:**
   - Click on the service name, then select the **Service Map** tab.
   - The interactive topology loads with real-time alert badges.
3. **Inspect Active Incidents and Alerts:**
   - Click on a node marked with a red halo (e.g., `db-aurora-cluster-01`).
   - The right-hand inspector pane displays active alerts from `em_alert`.
   - Click **Show Secondary Alerts** to view noise-reduced suppressed events.
4. **Utilize Timeline Rewind:**
   - At the bottom of the map, toggle the **Timeline** bar.
   - Drag the time cursor back 3 hours.
   - Click **Compare with Current**.
   - The map highlights that a new load balancer target group was added 45 minutes prior, identifying the unauthorized change that caused the outage.
5. **Exporting and Sharing the Map:**
   - Click the **Export** menu in the top-right corner.
   - Select **Export to PDF (High Resolution)** or **Export to Visio (VDX)**.
   - Attach the resulting architectural map to the CAB Change Request or Major Incident post-mortem record.

---

## 7. Real-World Troubleshooting Scenario: Ghost Alerts on Disconnected Map Nodes

### Problem Statement
An application service map for an internal HR Benefits application repeatedly displayed a critical red indicator on a retired Apache server (`hr-web-old-03`). The server had been decommissioned two months earlier and horizontal discovery was disabled for it, yet the Application Service remained stuck at 0% SLA health.

### Diagnostic Investigation
1. **Analyze `em_alert` Query Binding:**
   Queried the `em_alert` table for alerts matching `hr-web-old-03`. Found a legacy Nagios probe sending disk alerts for that hostname. Because the CI still existed in the CMDB, IRE matched the alert to the CI.
2. **Inspect Service Model Membership in `svc_model_obj`:**
   Ran a background script to inspect the service map's internal object model:
   ```javascript
   var gr = new GlideRecord('svc_model_obj');
   gr.addQuery('service', 'a892b101c0a8010e01237e19f949c811'); // HR Benefits Application Service
   gr.addQuery('cmdb_ci.name', 'hr-web-old-03');
   gr.query();
   if (gr.next()) {
       gs.info("CI still present in service model. Object state: " + gr.state);
   }
   ```
   Output: `CI still present in service model. Object state: Manual / Stale`.
3. **Root Cause:**
   During a previous maintenance cycle, an administrator had manually marked the node as "Manually Added" in the Service Mapping canvas. Discovered service updates do not automatically purge manually locked nodes. Consequently, when the Nagios alert struck the legacy CI, the Service Mapping impact tree rolled the critical alert straight to the root service.

### Resolution Procedure
1. Opened the `HR Benefits` Application Service in the Service Mapping editing canvas.
2. Selected the decommissioned `hr-web-old-03` node.
3. Clicked **Remove from Service** and chose **Delete Relationship**.
4. Updated the service baseline by clicking **Set New Baseline**.
5. The node was purged from `svc_model_obj`. The Application Service status immediately refreshed to **Green (Healthy)**.
6. Retired the legacy CI in `cmdb_ci_server` by setting `install_status = 7 (Retired)`.

---

## 8. Best Practices and Antipatterns

### Best Practices
- **Establish Formal Map Baselines:** Always capture an official service baseline after completing initial discovery and validating the map with application owners.
- **Leverage Change Overlays During P1 Outages:** In major incident war rooms, check the **Timeline** first to see all change requests executed within the preceding 24 hours against map nodes.
- **Configure Custom Node Grouping for Large Clusters:** When an application tier contains 50 identical microservice pods or web nodes, enable **Cluster Grouping** to condense them into a single visual node icon, keeping the map readable.

### Antipatterns to Avoid
- **Relying on Unverified Discovered Maps:** Never assume a discovered map is 100% complete without reviewing it with application owners and enterprise architects.
- **Manually Altering Discovered Relationships:** Manually drawing connections on a top-down pattern-discovered service causes reconciliation conflicts during subsequent automated scans.
- **Ignoring Stale Retired Nodes in Service Models:** Decommissioning a server in the CMDB without updating the corresponding Application Service model leaves orphan references that degrade impact calculation accuracy.
