# Cloud Operations Fundamentals

## Overview: The Enterprise Multi-Cloud Reality

Modern enterprise IT has decisively shifted from homogeneous, static on-premises datacenters to dynamic multi-cloud ecosystems. Global enterprises rarely run on a single cloud; rather, they orchestrate hybrid architectures spanning legacy on-premises VMware or Nutanix clusters, Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP). While this multi-cloud strategy delivers agility, vendor independence, and geographic resilience, it introduces unprecedented operational complexity:

- **Hyper-Ephemerality:** Cloud resources scale dynamically. Virtual machines, containers, and serverless executions spin up, reconfigure, and terminate within hours or minutes.
- **Fragmented Visibility:** Development teams provision resources across hundreds of distinct cloud accounts and subscriptions without centralized infrastructure oversight, fueling shadow IT.
- **Data Model Disconnect:** Cloud native dashboards (AWS CloudWatch, Azure Portal) operate in silos, unable to correlate cloud compute failures with downstream business processes or upstream enterprise applications.

### The Enterprise Analogy: The Air Traffic Control Tower
Consider an international airport managing hundreds of incoming and outgoing flights. Some flights are long-haul jumbo jets (on-premises core banking mainframes), some are regional commuter planes (AWS EC2 instances), and others are autonomous delivery drones operating for minutes at a time (AWS Lambda functions or Azure Container Instances). 

Attempting to manage this airspace with disparate binoculars for each airline guarantees runway collisions. **ServiceNow ITOM Cloud Operations** functions as the unified Air Traffic Control radar tower. It continuously ingests telemetry, tracks trajectories, normalizes identities across carriers, and maps how each aerial unit supports the overall transport network.

---

## Cloud Discovery vs. Traditional IP-Based Discovery

A foundational concept in ServiceNow ITOM is understanding when and why to deploy **Cloud Discovery (Control Plane)** versus **Traditional IP-Based Discovery (Data Plane)**.

```
Traditional IP Discovery: Scanning the Inside of the Building (Data Plane)
+-----------------------------------------------------------------------+
|  MID Server  --->  Port Probe (SSH 22 / WMI 135)  --->  OS Processes  |
+-----------------------------------------------------------------------+

Cloud Discovery: Inspecting the Architect's Blueprint (Control Plane)
+-----------------------------------------------------------------------+
|  MID Server  --->  Cloud REST APIs (AWS / Azure)   --->  Cloud Fabric  |
+-----------------------------------------------------------------------+
```

| Operational Dimension | Traditional IP-Based Discovery | Cloud Discovery (API-Based) |
| :--- | :--- | :--- |
| **Ingestion Layer** | Data Plane (inside the operating system) | Control Plane (cloud fabric management layer) |
| **Protocol / Port** | SSH (22), WMI/WinRM (135/5985), SNMP (161) | HTTPS (443) REST APIs to cloud endpoints |
| **Target Scope** | Static IP ranges, subnets, physical switches | Cloud Service Accounts, Subscriptions, Regions |
| **Authentication** | OS credentials (domain admin, SSH keys, sudo) | IAM Roles (`sts:AssumeRole`), Service Principals, OAuth2 |
| **Resource Breadth** | Compute instances, network switches, storage arrays | VPCs, Subnets, Security Groups, S3/Blob, Serverless, RDS |
| **Execution Speed** | Minutes per host (scans ports, runs commands) | Milliseconds per API call (bulk JSON responses) |
| **Visibility Blindspots**| Cannot see serverless, cloud networks, or managed PaaS | Cannot see inside guest OS (e.g., specific running daemons) |

### The Power of Dual-Layer Discovery
In mature ITOM architectures, enterprises deploy **both**:
1. **Cloud Discovery runs first** at high frequency (e.g., hourly or event-driven) to inventory virtual machines, managed databases, load balancers, and cloud networks via Cloud REST APIs.
2. **Traditional IP Discovery runs subsequently** on discovered private IP addresses to log into the operating system, collecting internal file systems, installed software packages, and active TCP socket connections needed for Service Mapping.

---

## Core Cloud Resource Hierarchy in the CMDB

ServiceNow models cloud infrastructure through an interconnected hierarchy aligned with provider architectures. Understanding this tree structure is vital for writing accurate identification rules, pattern extensions, and CSDM relationships.

```
Logical Datacenter (LDC) / Region [cmdb_ci_logical_datacenter]
    └── Resource Group / Project [cmdb_ci_resource_group]
        └── Virtual Private Cloud (VPC / VNet) [cmdb_ci_network]
            └── Cloud Subnet [cmdb_ci_cloud_subnet]
                ├── Virtual Machine Instance [cmdb_ci_vm_instance]
                │   ├── Network Interface (NIC) [cmdb_ci_nic]
                │   └── Storage Volume [cmdb_ci_storage_volume]
                ├── Managed Cloud Database [cmdb_ci_cloud_database]
                └── Serverless / Cloud Function [cmdb_ci_cloud_function]
```

1. **Cloud Service Account (`cmdb_ci_cloud_service_account`):** Represents the AWS Account ID, Azure Subscription/Tenant ID, or GCP Project ID.
2. **Logical Datacenter (`cmdb_ci_logical_datacenter`):** Abstract representation of a geographic cloud region (e.g., `us-east-1` in AWS, `East US 2` in Azure, `europe-west1` in GCP).
3. **Network Container / VPC (`cmdb_ci_network`):** The isolated software-defined network boundary containing routing tables and gateways.
4. **Cloud Subnet (`cmdb_ci_cloud_subnet`):** Segment of the VPC IP pool mapped to specific Availability Zones.
5. **Compute & PaaS Services (`cmdb_ci_vm_instance`, `cmdb_ci_cloud_database`, `cmdb_ci_cloud_function`):** Workloads hosted directly on the cloud fabric.
6. **Cloud Key-Value Tags (`cmdb_key_value`):** Dynamic tags (e.g., `Environment: Production`, `CostCenter: CC402`) attached to CIs to drive business service grouping.

---

## Architecture Flow: Ingesting Cloud Fabric into the CMDB

The ingestion lifecycle executes through the ServiceNow Management, Instrumentation, and Discovery (MID) Server using Cloud Discovery Patterns:

```mermaid
flowchart TD
    subgraph Cloud_Providers["Cloud Providers (External)"]
        AWS["AWS Management APIs\n(EC2, RDS, VPC)"]
        Azure["Azure Resource Manager\n(ARM REST API)"]
        GCP["GCP Cloud APIs\n(Compute, Cloud SQL)"]
    end

    subgraph Corporate_Network["Enterprise Network"]
        MID["ServiceNow MID Server\n(Cloud Management Engine)"]
    end

    subgraph ServiceNow_Instance["ServiceNow Enterprise Platform"]
        Sched["Cloud Discovery Schedule\n[discovery_schedule]"]
        ECC_Out["ECC Queue Output\n[ecc_queue: topic=REST]"]
        ECC_In["ECC Queue Input\n[ecc_queue: payload=JSON]"]
        Pattern["Cloud Pattern Engine\n(NDL / Discovery Patterns)"]
        IRE["Identification & Reconciliation (IRE)\n[sys_ire_identification_rule]"]
        CMDB[("Configuration Management Database\n[cmdb_ci / cmdb_rel_ci]")]
        CSDM["CSDM Service Mapping\n[sa_discovered_service]"]
    end

    Sched -->|Triggers Job| ECC_Out
    ECC_Out -->|Polls Queue| MID
    MID -->|HTTPS REST Request| AWS
    MID -->|HTTPS REST Request| Azure
    MID -->|HTTPS REST Request| GCP
    AWS -->|JSON Response| MID
    Azure -->|JSON Response| MID
    GCP -->|JSON Response| MID
    MID -->|Pushes Raw Ingestion Payload| ECC_In
    ECC_In -->|Processes Payload| Pattern
    Pattern -->|Generates IRE Payload| IRE
    IRE -->|Inserts / Updates CIs & Relationships| CMDB
    CMDB -->|Correlates into Topologies| CSDM
```

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `cmdb_ci_cloud_service_account` | Cloud Service Account | Stores credentials, provider type, account IDs, and discovery status. |
| `cmdb_ci_logical_datacenter` | Logical Datacenter | Represents provider regions and availability zones (base class for cloud datacenters). |
| `cmdb_ci_aws_datacenter` | AWS Datacenter | Extends Logical Datacenter specifically for AWS geographic regions. |
| `cmdb_ci_azure_datacenter` | Azure Datacenter | Extends Logical Datacenter specifically for Azure regions. |
| `cmdb_ci_network` | Cloud Network / VPC | Software-defined virtual private clouds and network boundaries. |
| `cmdb_ci_cloud_subnet` | Cloud Subnet | CIDR block partitions belonging to cloud networks. |
| `cmdb_ci_vm_instance` | Virtual Machine Instance | Base class for cloud VMs (extended by `cmdb_ci_ec2_instance`, `cmdb_ci_azure_vm`). |
| `cmdb_key_value` | Key Value | Stores tags, metadata labels, and key-value pairs linked to discovered CIs. |
| `ecc_queue` | External Communication Channel | Asynchronous message broker between ServiceNow instance and MID Server. |
| `discovery_schedule` | Discovery Schedule | Controls execution frequency, target cloud accounts, and datacenter scopes. |

---

## Step-by-Step Technical Execution Flow

1. **Schedule Initialization:** The `discovery_schedule` wakes up on schedule or via REST API trigger. A worker thread determines the active Cloud Service Account (`cmdb_ci_cloud_service_account`) and target regions.
2. **ECC Queue Dispatch:** An `output` record is created on `ecc_queue` with topic `CloudRESTGate` or `RESTProvider` and queue `output`, directed to the designated MID Server cluster.
3. **Credential Retrieval & Token Exchange:** The MID Server retrieves the encrypted credentials from `discovery_credentials` (or an external CyberArk/Azure Key Vault integration) and authenticates to the cloud identity endpoint (AWS STS or Entra ID OAuth2) to acquire a temporary session token.
4. **Cloud API Querying:** The MID Server calls cloud control-plane endpoints (e.g., AWS DescribeInstances, Azure ARM Resource List) using HTTPS.
5. **Payload Processing on MID:** The MID Server bundles the received JSON data into structured payloads, compresses it if large, and writes an `input` record to the `ecc_queue`.
6. **Pattern Parser Execution:** The pattern parser (Cloud Discovery Patterns) normalizes raw provider JSON schemas into standard ServiceNow CMDB attributes.
7. **IRE Upsert:** The normalized payload enters the Identification and Reconciliation Engine (`sys_ire_identification_rule`). The IRE matches against existing CIs using Object IDs, MAC addresses, or serial numbers, updating attributes or creating new records while populating `cmdb_rel_ci` relationships.

---

## Practical Configuration Walkthrough

### Step 1: Create the Cloud Service Account
1. Navigate to **Discovery > Cloud Discovery > Cloud Service Accounts**.
2. Click **New**.
3. Select the **Account Type** (e.g., *AWS Account* or *Azure Subscription*).
4. Provide the **Account ID** (for AWS: 12-digit Account ID; for Azure: Subscription ID).
5. Link the corresponding **Discovery Credential** previously created in `discovery_credentials`.
6. Click **Save**.

### Step 2: Discover Datacenters (Regions)
1. In the newly created Cloud Service Account record, click the related link **Discover Datacenters**.
2. ServiceNow dispatches a discovery probe via the MID Server to enumerate all active regions (e.g., `us-east-1`, `eu-central-1`, `ap-southeast-1`).
3. Once completed, navigate to the **Datacenters** related list and toggle only the regions where your enterprise actively hosts workloads (e.g., set inactive regions to `Status = Excluded` to save API quota and execution time).

### Step 3: Establish the Cloud Discovery Schedule
1. Click **Create Discovery Schedule** from the Cloud Service Account header.
2. Set **Discover** to `Cloud Resources`.
3. Set **MID Server Selection** to `Auto-Select` or designate a dedicated Cloud Discovery MID Server Cluster.
4. Configure the **Schedule** (e.g., Daily at 02:00, or every 4 hours for dynamic dev/test environments).
5. Click **Execute Now** to validate the initial baseline.

---

## Real-World Troubleshooting Scenario

### The Problem: Ghost Cloud Instances Cluttering CMDB
**Symptom:** Operations teams report that the CMDB contains 4,200 active AWS EC2 instances (`operational_status = 1 / Operational`), while the AWS Management Console only reports 1,800 running instances. Outdated alerts and incidents are continually generated against terminated virtual machines.

**Diagnosis:**
1. Navigating to `discovery_log` reveals that the Cloud Discovery schedule runs only once every 24 hours.
2. In the AWS Auto-Scaling Groups, spot instances spin up to handle batch jobs and terminate within 90 minutes.
3. Because traditional scheduled discovery only queries at fixed times, instances created and terminated *between* schedule runs leave behind stale records, and terminated instances are never updated because the API simply ceases returning them.
4. Reviewing the discovery pattern shows the pattern is not configured to update missing records to `Retired` or `Terminated`.

**Resolution:**
1. **Enable Cloud Event-Driven Discovery:** Configure AWS CloudWatch Events / Amazon EventBridge to publish an Amazon SNS notification on EC2 lifecycle changes (`EC2 Instance State-change Notification` for `terminated`).
2. Point the SNS topic to the ServiceNow Webhook endpoint (`/api/sn_em_connector/em/inbound_event`).
3. Enable the **Cloud Sub-Pattern: AWS - Terminated Instance Handler**, which automatically processes lifecycle notifications in near real-time, instantly setting `install_status = 7 (Retired)` and `operational_status = 2 (Non-Operational)`.
4. Configure **CMDB Data Manager** retirement policies to archive cloud CIs that have been in a `Retired` state for greater than 30 days.

---

## Best Practices and Antipatterns

### Best Practices
- **Separate Control Plane from Data Plane Discovery:** Always discover cloud resources via Cloud APIs first to establish fabric context (VPCs, Subnets, LDCs), then target specific private IPs with SSH/WMI only when deeper guest OS profiling is strictly required.
- **Scope Active Regions:** In the Cloud Service Account, explicitly exclude regions where your enterprise has no active workloads. Querying all 30+ global AWS/Azure regions multiplies API calls, risks provider rate throttling, and lengthens discovery windows.
- **Implement Event-Driven Ingestion:** Complement scheduled polling with real-time cloud provider event webhooks to capture ephemeral resource terminations instantly.

### Antipatterns to Avoid
- **Treating Cloud VMs as On-Premise Physical Servers:** Attempting to scan entire cloud VPC IP ranges using network ping probes and SSH probes causes massive firewall alert storms and fails to identify the parent VPC, security group, or hypervisor region.
- **Ignoring Cloud Resource Tags:** Failing to configure tag ingestion prevents automated application service grouping and leaves thousands of cloud CIs unmapped to their business owners.
- **Using a Single Shared Root Credential:** Never configure discovery schedules with root cloud credentials (e.g., AWS root account or Azure Tenant Global Admin). Always use dedicated service principals with strictly read-only policies.
