# Cloud Monitoring Integrations and Event Management

## Overview: Proactive Telemetry in Multi-Cloud Operations

In a distributed multi-cloud ecosystem, discovering infrastructure into the CMDB is only half the battle. Infrastructure is not static; it emits an endless torrent of health events, threshold violations, operational logs, and lifecycle notifications. Cloud-native monitoring suites—such as Amazon CloudWatch, Microsoft Azure Monitor, and Google Cloud Operations (formerly Stackdriver)—excel at detecting immediate metric breaches. However, when managed in isolation, they bombard operations teams with fragmented, context-free alert noise.

ServiceNow **ITOM Event Management** provides the central telemetry aggregation and correlation fabric. By ingesting raw cloud alerts via webhook connectors, normalizing them into the `em_event` table, binding them directly to the corresponding CMDB Configuration Items (CIs), and executing machine-learning correlation into `em_alert`, ServiceNow transforms thousands of disparate cloud signals into actionable, service-aware operational intelligence.

### The Enterprise Analogy: The Hospital Intensive Care Central Monitor
In an intensive care unit (ICU), every patient is connected to dozens of individual monitors: pulse oximeters (CloudWatch), electrocardiograms (Azure Monitor), and ventilator sensors (GCP Operations). If each machine beeped in isolation, nurses would suffer severe alarm fatigue and miss a cardiac arrest. 

The **ServiceNow Event Management Engine** functions as the Central Nurse Station Console. It aggregates all telemetry streams, silences redundant beeps, identifies the exact patient (CMDB CI Binding), correlates an oxygen drop with an elevated heart rate, and alerts the surgical response team with the patient's complete medical history before a critical incident occurs.

---

## Cloud Alert Ingestion Architectures: AWS, Azure, and GCP

Modern cloud providers push alerts into ServiceNow using event-driven HTTPS webhooks rather than periodic polling, ensuring near-zero-latency incident response:

```
+-----------------------------------------------------------------------------------------+
|                                Cloud Telemetry Sources                                  |
+-----------------------------------------------------------------------------------------+
       |                                       |                                    |
       v (Alarm Triggers)                      v (Action Group)                     v (Pub/Sub Push)
+-------------------------------+  +-------------------------------+  +-------------------------------+
|      Amazon Web Services      |  |        Microsoft Azure        |  |     Google Cloud Platform     |
| - CloudWatch Alarms           |  | - Azure Monitor Alerts        |  | - GCP Cloud Monitoring        |
| - Amazon SNS Topic            |  | - Azure Action Group          |  | - Cloud Pub/Sub Topic         |
| - HTTPS Subscription Endpoint |  | - Secure Webhook Payload      |  | - Push Subscription Webhook   |
+-------------------------------+  +-------------------------------+  +-------------------------------+
       |                                       |                                    |
       +---------------------------------------+------------------------------------+
                                               |
                                               v HTTPS POST JSON Payload
       +-------------------------------------------------------------------------------+
       | ServiceNow Inbound Webhook: /api/sn_em_connector/em/inbound_event             |
       +-------------------------------------------------------------------------------+
```

1. **Amazon Web Services (AWS CloudWatch & SNS):**
   - CloudWatch Alarm changes state (e.g., `CPUUtilization > 90%` on `i-0fe4b12389a`).
   - Alarm sends a notification to an Amazon SNS (Simple Notification Service) Topic.
   - The SNS Topic dispatches an HTTPS POST request containing a structured JSON message to the ServiceNow Push Connector endpoint.
2. **Microsoft Azure (Azure Monitor & Action Groups):**
   - Azure Metric Alert, Activity Log Alert, or Resource Health Alert fires.
   - Triggers an **Azure Action Group** configured with a Webhook action type.
   - Sends the Common Alert Schema JSON payload directly to ServiceNow IntegrationHub.
3. **Google Cloud Platform (GCP Monitoring & Pub/Sub):**
   - Alerting Policy conditions are met in Google Cloud Operations.
   - GCP pushes the incident payload through a Cloud Pub/Sub push subscription directly to the ServiceNow REST endpoint.

---

## Event Ingestion, CI Binding, and Incident Pipeline

The diagram below details how ServiceNow processes an inbound cloud alert from raw JSON ingestion to automated incident remediation:

```mermaid
flowchart TD
    subgraph Cloud_Alert_Source["External Cloud Providers"]
        CW["AWS CloudWatch / SNS"]
        AZ["Azure Monitor / Action Groups"]
        GCP["GCP Monitoring / Pub/Sub"]
    end

    subgraph Ingestion_Layer["ServiceNow Event Management Pipeline"]
        EP["REST Webhook Endpoint\n[/api/sn_em_connector/em/inbound_event]"]
        EV["Event Table\n[em_event: State=Ready]"]
        ER["Event Rules Engine\n[em_event_rule: Normalization & Filtering]"]
        BIND["IRE CI Binding Engine\n[em_ci_binding_rule: Match ARN/ObjectID]"]
    end

    subgraph CMDB_Layer["CMDB Topology"]
        CI["Discovered Cloud CI\n[cmdb_ci_ec2_instance / cmdb_ci_azure_vm]"]
        SVC["Application Service\n[cmdb_ci_service_discovered]"]
    end

    subgraph Correlation_Action["Alert Correlation & Remediation"]
        ALT["Correlated Alert\n[em_alert: Severity=Major/Critical]"]
        CORR["Alert Correlation Rules\n[em_alert_correlation_rule]"]
        INC["ITSM Major Incident\n[incident: Urgency=1, Impact=1]"]
        FLOW["Flow Designer Subflow\n(Auto-Remediate / Restart Instance)"]
    end

    CW -->|HTTPS POST| EP
    AZ -->|HTTPS POST| EP
    GCP -->|HTTPS POST| EP
    EP -->|Insert Event Record| EV
    EV -->|Process Rule| ER
    ER -->|Extract Resource Identifier| BIND
    BIND -->|Query CMDB via IRE| CI
    CI -->|Impact Propagation| SVC
    BIND -->|Generate Actionable Alert| ALT
    ALT -->|Cluster by Root Cause| CORR
    CORR -->|Trigger ITSM Workflow| INC
    CORR -->|Execute Automated Flow| FLOW
```

---

## CI Binding: Connecting Alerts to Discovered Assets

The most critical step in Event Management is **CI Binding**. If an event fails to bind to a CMDB CI, it remains an anonymous log entry, unable to calculate business impact or navigate dependency trees.

ServiceNow ITOM binds cloud events using three deterministic strategies:
1. **Binding by Cloud Resource ID (ARN or Azure Resource ID):**
   - The JSON payload contains the full resource identifier (e.g., `arn:aws:ec2:us-east-1:123456789012:instance/i-0fe4b12389a` or `/subscriptions/.../resourceGroups/.../virtualMachines/vm-prod`).
   - The Event Rule extracts this string and queries `cmdb_ci.object_id` or `cmdb_ci.correlation_id`.
2. **Binding by Node and IP Address:**
   - The event rule parses the `node` field (private IP or hostname) and evaluates against `cmdb_ci_network_adapter` and `ip_address` tables.
3. **Custom CI Binding Rules (`em_ci_binding_rule`):**
   - Executes custom JavaScript or IRE payload matching when providers submit non-standard identifiers.

---

## Correlating Cloud Provider Outages with Business Services

Public cloud providers occasionally suffer major regional disruptions: an entire AWS Availability Zone losing power, an Azure region-wide WAN fiber cut, or a GCP regional storage outage. 

During such events, hundreds of cloud alerts flood the instance simultaneously. Rather than creating 500 separate incidents for every affected VM, ServiceNow ITOM ingests **Cloud Health Feeds**:
- **AWS Health Dashboard API**
- **Azure Service Health Alerts**
- **Google Cloud Service Health**

```
+-------------------------------------------------------------------------------------+
| AWS Service Health: "Networking degradation in us-east-1 Availability Zone us-east-1a"|
+-------------------------------------------------------------------------------------+
                                          |
                                          v Ingested into em_event -> em_alert
+-------------------------------------------------------------------------------------+
| Alert Rule binds to Parent Datacenter CI: cmdb_ci_aws_datacenter (us-east-1)        |
+-------------------------------------------------------------------------------------+
                                          |
                                          v Service Mapping Topology Traversal
+-------------------------------------------------------------------------------------+
| ServiceNow ITOM calculates downstream blast radius:                                 |
| - 12 Application Services impacted (e.g., "Global Payments Portal", "Customer CRM") |
| - Correlates 140 child EC2 alerts into a single Root Cause Outage Alert             |
| - Automatically suppresses secondary notifications and opens ONE P1 Major Incident   |
+-------------------------------------------------------------------------------------+
```

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose in Event Management |
| :--- | :--- | :--- |
| `em_event` | Event | Raw telemetry record received from cloud webhooks or polling connectors. |
| `em_alert` | Alert | Normalized, de-duplicated operational record requiring engineering attention. |
| `em_event_rule` | Event Rule | Logic defining event thresholding, attribute extraction, and message transform. |
| `em_mapping_rule` | Event Mapping Rule | Maps source alert severities (e.g., `ALARM`, `Sev1`) to ServiceNow severities. |
| `em_alert_correlation_rule` | Alert Correlation Rule | Groups primary root cause alerts with secondary symptom alerts. |
| `em_ci_binding_rule` | CI Binding Rule | Advanced script/rule to bind custom cloud identifiers to CMDB CIs. |
| `sa_discovered_service` | Discovered Application Service | Service-mapped application boundaries displaying real-time alert health. |

---

## Practical Configuration Walkthrough: AWS CloudWatch SNS Webhook

### Step 1: Configure Inbound Connector in ServiceNow
1. Navigate to **Event Management > Integrations > Push Connectors**.
2. Locate or create the connector for **Amazon CloudWatch SNS**.
3. Copy the ServiceNow Inbound Webhook URL:
   `https://<instance-name>.service-now.com/api/sn_em_connector/em/inbound_event?source=aws_cloudwatch`
4. Note the integration user credentials (e.g., `evt_connector_user` with role `evt_mgmt_integration`).

### Step 2: Configure Amazon SNS HTTPS Subscription
1. In the **AWS Management Console**, navigate to **Amazon SNS > Topics**.
2. Select or create an SNS Topic (e.g., `snow-cloudwatch-alarms`).
3. Click **Create subscription**:
   - **Protocol:** `HTTPS`
   - **Endpoint:** `https://evt_connector_user:<password>@<instance>.service-now.com/api/sn_em_connector/em/inbound_event?source=aws_cloudwatch`
4. Click **Create subscription**. ServiceNow automatically confirms the SNS subscription handshake handshake (`SubscriptionConfirmation`).

### Step 3: Create the Event Rule for CI Binding
1. Navigate to **Event Management > Rules > Event Rules**.
2. Click **New**:
   - **Rule Name:** `AWS CloudWatch EC2 Binding Rule`
   - **Source:** `aws_cloudwatch`
3. In the **Event Filter** tab, set:
   `additional_info` *contains* `"AlarmArn"`
4. In the **Transform and Compose Alert Output** tab:
   - **Node:** Parse from JSON `${additional_info.Trigger.Dimensions[0].value}` (extracts Instance ID `i-0fe4b12389a`).
   - **Metric Name:** `${additional_info.Trigger.MetricName}`
   - **Description:** `${additional_info.NewStateReason}`
   - **Severity:** Map `ALARM` -> `Major`, `OK` -> `Clear`.
5. In the **CI Binding** tab:
   - Select **CI Type:** `AWS EC2 Instance` (`cmdb_ci_ec2_instance`).
   - Select **Criterion:** Match `Node` against CI attribute `object_id`.
6. Click **Submit**.

---

## Real-World Troubleshooting Scenario

### The Problem: Thousands of Unbound Cloud Events Flooding the System
**Symptom:** Operations engineers report that following a cloud migration, 15,000 AWS CloudWatch alerts are arriving in ServiceNow every day. However, none of the events generate actionable incidents. The `em_event` table shows all events with state `Ready` or `Processed`, but the `cmdb_ci` reference is blank, and no alerts appear on the Service Health Dashboard.

**Diagnosis:**
1. Open an inbound event record in `em_event`.
2. Inspect the raw JSON payload in `additional_info`:
   ```json
   {
     "AlarmName": "awsec2-i-0fe4b12389a-High-CPU",
     "Trigger": {
       "MetricName": "CPUUtilization",
       "Dimensions": [
         {
           "name": "InstanceId",
           "value": "i-0fe4b12389a"
         }
       ]
     }
   }
   ```
3. Inspect the active Event Rule. The rule was configured to extract the `node` field using:
   `node = ${additional_info.AlarmName}`
   Consequently, the node was set to the entire alarm title string `awsec2-i-0fe4b12389a-High-CPU`.
4. When the CI Binding Engine attempted to query `cmdb_ci.name` or `cmdb_ci.object_id` for that string, it found zero matches in the CMDB.

**Resolution:**
1. **Amend Event Rule Extraction:** Update the Event Rule Transform tab.
   Set the **Node** mapping to use JSONPath:
   `${additional_info.Trigger.Dimensions[name='InstanceId'].value}`
   This extracts the precise value `i-0fe4b12389a`.
2. **Re-evaluate CI Binding Rule:** Set the CI binding target to `cmdb_ci_ec2_instance` where `object_id` matches the parsed Node.
3. **Reprocess Unbound Events:** Execute background script or click **Reprocess Event** on sample records.
4. The events instantly match existing `cmdb_ci_ec2_instance` CIs, propagate severity up through their parent Application Services, and generate properly correlated alerts.

---

## Best Practices and Antipatterns

### Best Practices
- **Adopt the Cloud Provider Common Alert Schema:** Where available (e.g., Azure Common Alert Schema), standardize alert payload formats across all subscriptions to simplify Event Rule maintenance.
- **Implement Alert Auto-Clear on Cloud Resolution:** Ensure that when a CloudWatch Alarm or Azure Alert returns to `OK` status, the resulting event severity is mapped to `Clear` (Severity 5), allowing ServiceNow to automatically close the associated `em_alert` without manual operator intervention.
- **Bind Directly to Cloud Object IDs:** Always configure Event Rules to bind against native cloud identifiers (`object_id`, `arn`, `resource_id`) rather than volatile hostnames or transient public IP addresses.

### Antipatterns to Avoid
- **Routing All Cloud Alerts Straight to ITSM Incidents:** Never configure webhooks to create records directly in the `incident` table. Bypassing `em_event` and `em_alert` bypasses noise reduction, de-duplication, and topological root cause analysis, overwhelming the service desk.
- **Ignoring Event Volume Throttling:** Cloud metric alerts can fire every 60 seconds during flapping incidents. Always configure Event Management de-duplication keys (combining `node`, `metric_name`, and `source`) to aggregate repeated signals into a single evolving alert.
- **Hardcoding Webhook Credentials in Cloud Scripts:** Always use secure credentials or ServiceNow REST API token authentication for inbound webhooks; never expose unauthenticated inbound endpoints.
