# Cloud Resource Identification and Dual-Layer Reconciliation

## Overview: The Dual-Layer Cloud Identity Dilemma

In an enterprise ITOM deployment, discovering cloud infrastructure presents a fundamental architectural challenge: **the Dual-Layer Visibility Problem**. When an organization operates workloads in AWS, Azure, or GCP, those assets are visible from two entirely distinct vantage points:

1. **The Cloud Control Plane (Cloud API Discovery):** ServiceNow queries AWS or Azure REST APIs via the MID Server. The API returns cloud fabric metadata: Cloud Instance ID (`i-0a8b9c1d2e3f`), Amazon Resource Name (ARN), Azure Resource ID, Cloud Datacenter, VPC, Subnet, VM Size, and Power State.
2. **The Operating System Data Plane (IP-Based Discovery):** ServiceNow initiates an internal network scan via SSH (for Linux) or WMI/WinRM (for Windows). The probe logs directly into the guest OS and collects internal metrics: Hostname (`prod-app-web-01`), Serial Number, BIOS UUID, installed software packages, network sockets, running processes, and configuration files.

Without an intelligent reconciliation framework, ServiceNow would see these two scans as completely separate machines, generating **duplicate Configuration Items (CIs)** in the CMDB. One record would represent the cloud container, and the other would represent the operating system host. 

ServiceNow resolves this conflict using the **Identification and Reconciliation Engine (IRE)**.

### The Enterprise Analogy: The Passport and The Fingerprint
Imagine an international traveler passing through border control. The booking reservation system has their airline confirmation number, flight itinerary, and seat assignment (Cloud API Metadata). When the passenger physically steps up to the biometric customs gate, the scanner reads their passport chip and scans their physical fingerprint (OS-Level Discovery: BIOS UUID and Serial Number). 

If the customs database treats the flight reservation and the physical human being as two separate travelers, security logs fall into chaos. The **IRE** acts as the biometric customs officer: it matches the flight reservation to the physical fingerprint, binding both datasets into a single, unified citizen record.

---

## CMDB Class Hierarchy for Cloud Virtual Machines

To understand how IRE reconciles cloud compute, we must examine the object-oriented inheritance model of the ServiceNow CMDB:

```
cmdb_ci (Base Configuration Item)
  └── cmdb_ci_hardware (Hardware)
        └── cmdb_ci_computer (Computer)
              └── cmdb_ci_server (Server)
                    ├── cmdb_ci_win_server / cmdb_ci_linux_server (OS Specific)
                    └── cmdb_ci_vm_instance (Virtual Machine Instance)
                          ├── cmdb_ci_ec2_instance (AWS Elastic Compute Cloud)
                          ├── cmdb_ci_azure_vm (Microsoft Azure Virtual Machine)
                          └── cmdb_ci_vmware_instance (VMware Virtual Machine)
```

In modern ServiceNow ITOM architectures, virtual machines can be modeled in one of two architectural patterns:
- **Single-CI Model:** The cloud instance record (`cmdb_ci_ec2_instance` or `cmdb_ci_azure_vm`) extends directly from `cmdb_ci_vm_instance` (which extends `cmdb_ci_server`), holding both cloud attributes (ARN, VM Size) and OS attributes (CPU, RAM, Disks).
- **Dual-CI Linked Model (Legacy/Virtualization Pattern):** A `cmdb_ci_vm_instance` represents the cloud virtual machine shell, while a related `cmdb_ci_linux_server` represents the guest OS, connected via an `Instantiates::Instantiated by` relationship in `cmdb_rel_ci`.

The out-of-the-box (OOTB) standard for ServiceNow Cloud Discovery natively leverages the unified hierarchy, ensuring that IRE identification attributes bridge the cloud API data and guest OS data onto the same record.

---

## How IRE Identifies Cloud Resources

The Identification and Reconciliation Engine evaluates incoming payloads against a strictly ordered set of **Identifier Rules** defined in `sys_ire_identification_rule` and `sys_ire_identifier_attribute`. When a discovery payload arrives, IRE evaluates criteria sequentially from Rule 1 down to the lowest rule until an exact match is discovered:

```
+-----------------------------------------------------------------------------------------+
|                        IRE Identifier Evaluation Order (Top-Down)                       |
+-----------------------------------------------------------------------------------------+
| Criterion 1: Cloud Object ID / ARN / Azure Resource ID                                 |
| - Matches against 'object_id' or 'correlation_id'                                       |
| - Primary match for Cloud REST API Discovery                                            |
+-----------------------------------------------------------------------------------------+
                                       | No Match
                                       v
+-----------------------------------------------------------------------------------------+
| Criterion 2: BIOS UUID / System Serial Number                                           |
| - Matches against 'bios_uuid' or 'serial_number' in cmdb_serial_number                  |
| - Crucial bridge: AWS/Azure set BIOS UUID inside the virtual hypervisor BIOS!          |
+-----------------------------------------------------------------------------------------+
                                       | No Match
                                       v
+-----------------------------------------------------------------------------------------+
| Criterion 3: Network Interface (MAC Address + IP Address)                               |
| - Matches child NIC records against 'cmdb_ci_network_adapter'                           |
| - Reconciles instances when serial numbers are masked by cloud hypervisors              |
+-----------------------------------------------------------------------------------------+
                                       | No Match
                                       v
+-----------------------------------------------------------------------------------------+
| Criterion 4: Fully Qualified Domain Name (FQDN) / Hostname                              |
| - Fallback match: evaluated only if configured and trusted                              |
+-----------------------------------------------------------------------------------------+
                                       | No Match
                                       v
+-----------------------------------------------------------------------------------------+
| Result: No matching CI found -> CREATE NEW RECORD in CMDB                               |
+-----------------------------------------------------------------------------------------+
```

---

## Dual Discovery Reconciliation Sequence

The sequence diagram below illustrates how an AWS EC2 instance is first discovered via Cloud API and subsequently enriched via internal IP scanning without creating a duplicate record:

```mermaid
sequenceDiagram
    autonumber
    participant AWS as AWS Management API
    participant EC2 as EC2 Guest OS (Linux)
    participant MID as ServiceNow MID Server
    participant IRE as Identification Engine (IRE)
    participant CMDB as ServiceNow CMDB

    Note over AWS,CMDB: Phase 1: Scheduled Cloud Discovery (Control Plane)
    MID->>AWS: API: DescribeInstances
    AWS-->>MID: Returns InstanceID: i-09a8b7c6d5e, Private IP: 10.0.4.15, BIOS UUID: ec2-9a8b...
    MID->>IRE: Process Cloud Payload (Object ID: i-09a8b7c6d5e)
    IRE->>CMDB: Lookup by Object ID -> Not Found
    IRE->>CMDB: INSERT cmdb_ci_ec2_instance (ID: i-09a8b7c6d5e, State: Running, Private IP: 10.0.4.15, BIOS UUID: ec2-9a8b...)
    
    Note over EC2,CMDB: Phase 2: Scheduled IP-Based Discovery (Data Plane)
    MID->>EC2: SSH Connection to 10.0.4.15 (Runs dmidecode / uname / ps)
    EC2-->>MID: Returns Hostname: prod-app-01, BIOS UUID: ec2-9a8b..., Serial: ec2-9a8b..., RAM: 16GB
    MID->>IRE: Process Host Payload (Hostname: prod-app-01, BIOS UUID: ec2-9a8b...)
    IRE->>CMDB: Evaluate Rule 1 (Object ID) -> None in SSH payload
    IRE->>CMDB: Evaluate Rule 2 (BIOS UUID: ec2-9a8b...) -> MATCH FOUND!
    IRE->>CMDB: UPDATE existing CI (sys_id: abc123) with Hostname, OS packages, RAM, and TCP Connections
```

---

## Reconciling Conflicting Attributes: Data Source Precedence

When both Cloud API and SSH/WMI discovery provide values for the same field (such as `ram`, `ip_address`, or `os_version`), which source takes precedence?

ServiceNow manages this through **Data Source Precedence Rules** (`sys_ire_datasource_rule`). Each discovery data source is assigned an authoritative ranking:

| CMDB Attribute | Preferred Data Source | Secondary Data Source | Operational Rationale |
| :--- | :--- | :--- | :--- |
| `state` / `operational_status` | **ServiceWatch (Cloud API)** | ServiceNow (IP Discovery) | The cloud provider API knows immediately if an instance is stopped or terminated. |
| `object_id` / `cloud_region` | **ServiceWatch (Cloud API)** | N/A | Control plane attributes exist exclusively in the cloud metadata API. |
| `os_version` / `os_service_pack` | **ServiceNow (IP Discovery)** | ServiceWatch (Cloud API) | Guest OS interrogation (`cat /etc/os-release`) reveals exact kernel patches. |
| `ram` / `disk_space` | **ServiceWatch (Cloud API)** | ServiceNow (IP Discovery) | Hardware allocation is defined by hypervisor instance size (e.g., `m5.xlarge`). |
| `name` / `host_name` | **ServiceNow (IP Discovery)** | ServiceWatch (Cloud API) | Hostname inside the OS is the true operational DNS name, not transient AWS tags. |

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `sys_ire_identification_rule` | IRE Identification Rule | Defines target CI class and evaluation priorities for incoming discovery data. |
| `sys_ire_identifier_attribute` | Identifier Attribute | Specific fields (e.g., `object_id`, `bios_uuid`) evaluated within an identifier rule. |
| `sys_ire_datasource_rule` | Data Source Rule | Sets attribute-level precedence between Cloud Discovery and IP Discovery. |
| `cmdb_ci_vm_instance` | Virtual Machine Instance | Base class holding unified cloud and virtualization attributes. |
| `cmdb_ci_ec2_instance` | AWS EC2 Instance | Hardware extension representing AWS virtual machines. |
| `cmdb_ci_azure_vm` | Azure Virtual Machine | Hardware extension representing Microsoft Azure virtual machines. |
| `sys_object_source` | Object Source | Tracks historical data sources, native IDs, and timestamps for each discovered CI. |
| `cmdb_serial_number` | Serial Number | Child table storing hardware serial numbers and BIOS UUIDs for IRE matching. |

---

## Practical Configuration Walkthrough

### Step 1: Inspect IRE Rules in CI Class Manager
1. Navigate to **Configuration > CI Class Manager**.
2. Click **Hierarchy** and expand **Hardware > Computer > Server > Virtual Machine Instance**.
3. Under the **Class Info** section, click **Identification Rule**.
4. Observe the primary identifier rules:
   - Rule 1: `object_id` (Criterion: Independent, Class: `cmdb_ci_vm_instance`).
   - Rule 2: `bios_uuid` (Criterion: Independent, Class: `cmdb_ci_vm_instance`).
   - Rule 3: `serial_number` and `serial_number_type` (Child Rule: `cmdb_serial_number`).

### Step 2: Configure Data Source Precedence
1. In CI Class Manager, navigate to **Reconciliation Rules**.
2. Select or create a Reconciliation Definition for **Virtual Machine Instance**:
   - **Data Source 1:** `ServiceWatch` (used by Cloud Discovery Patterns). Priority: `100`.
   - **Data Source 2:** `ServiceNow` (used by IP-based Discovery). Priority: `200`.
3. Under **Attribute Rules**, configure attribute-level exceptions:
   - For attribute `os`: Set `ServiceNow` to Priority `50` (wins over Cloud Discovery).
   - For attribute `state`: Set `ServiceWatch` to Priority `50` (wins over IP Discovery).
4. Click **Save**.

---

## Real-World Troubleshooting Scenario

### The Problem: Dual Duplicate Records for Every EC2 Instance
**Symptom:** Following the rollout of scheduled cloud discovery alongside weekly subnet IP scanning, service owners report that the CMDB contains duplicate records for 1,200 production Linux servers. One record has name `i-0fe4b12389a` (created by Cloud API), and the other has name `app-prod-worker01` (created by IP Discovery). Alerts from CloudWatch attach to the `i-*` record, while software compliance audits track the `app-prod-*` record.

**Diagnosis:**
1. Open the CMDB record for `i-0fe4b12389a`. The `object_id` is populated (`i-0fe4b12389a`), but the `bios_uuid` field is **empty**.
2. Open the record for `app-prod-worker01`. The `bios_uuid` is populated with `ec2fe4b1-2389-a000-0000-000000000000`, but the `object_id` is empty.
3. Review the discovery log for the Cloud Discovery schedule. The AWS Cloud Discovery Pattern step that queries `DescribeInstances` was customized by a former administrator to exclude the hypervisor BIOS UUID attribute from the JSON extraction step to optimize payload size.
4. Because the Cloud API CI lacked a `bios_uuid`, when IP Discovery executed SSH command `dmidecode -s system-uuid`, IRE attempted to match the BIOS UUID against existing CIs. Finding none, IRE concluded that `app-prod-worker01` was an entirely new server and inserted a duplicate record!

**Resolution:**
1. **Restore Cloud Pattern Attribute Mapping:** In **Pattern Designer**, open pattern `AWS - EC2 Virtual Machine`. Restore the step mapping `response.Reservations.Instances.SystemId` to `cmdb_ci_ec2_instance.bios_uuid`.
2. **Re-run Cloud Discovery:** Trigger the AWS Cloud Discovery Schedule. The pattern updates existing `cmdb_ci_ec2_instance` records with their legitimate AWS BIOS UUIDs.
3. **Remediate Existing Duplicates:** Navigate to **Configuration > Identification & Reconciliation > Duplicate CI Remediator**. Run the remediation job to merge `app-prod-worker01` into `i-0fe4b12389a`, re-parenting all relationships, incidents, and change requests.
4. Re-run IP Discovery: IRE evaluates Criterion 2 (`bios_uuid`), discovers the match on the AWS CI, and successfully updates the single consolidated record.

---

## Best Practices and Antipatterns

### Best Practices
- **Ensure BIOS UUID Ingestion in All Cloud Patterns:** Never disable or filter BIOS UUID / System UUID collection in cloud patterns. The BIOS UUID is the single most reliable bridge between hypervisor API metadata and internal guest OS interrogation.
- **Enforce Data Source Precedence:** Always define explicit reconciliation rules between Cloud Discovery (`ServiceWatch`) and IP Discovery (`ServiceNow`). Without precedence rules, whichever schedule runs last will blindly overwrite attributes like status and OS.
- **Leverage IRE Duplicate CI Remediator:** Regularly review the CMDB Health Dashboard under the "Uniqueness" KPI to catch duplicate cloud instances before they proliferate into ITSM incidents.

### Antipatterns to Avoid
- **Matching Solely on IP Address:** Never configure IRE to identify cloud instances primarily by IP address. Cloud private IPs are ephemeral and frequently recycled by DHCP upon instance replacement, causing IRE to incorrectly merge two completely different workloads.
- **Allowing IP Discovery to Rename Cloud CIs to Raw Hostnames:** If your organization requires cloud CIs to retain their instance IDs in the `name` field, configure CI Class Manager to populate `host_name` separately rather than overwriting `name`.
- **Bypassing IRE via Custom REST Scripts:** Ingesting cloud resources using custom Import Sets or direct table inserts (`sys_id = gr.insert()`) bypasses IRE completely, guaranteeing massive duplicate proliferation and corrupted relationship hierarchies.
