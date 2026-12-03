# Public, Private, and Hybrid Cloud Architectures in ServiceNow

## Overview: The Hybrid Infrastructure Continuum

Enterprise IT architecture rarely conforms to a single deployment model. Instead, modern organizations operate across a hybrid continuum: running high-compliance database workloads on private VMware or Nutanix infrastructure behind corporate firewalls, while scaling customer-facing web tiers, microservices, and event processing across public clouds like Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP).

In ServiceNow ITOM, each cloud paradigm requires distinct discovery protocols, credential models, MID Server topologies, and Common Service Data Model (CSDM) alignments. Without a unified configuration model, IT operations fractures into disconnected silos—leaving architects blind to cross-environment failure propagation and security vulnerabilities.

### The Enterprise Analogy: The Global Intermodal Freight Network
Think of an international logistics network. Cargo begins in a private automated warehouse (Private Cloud/VMware), moves onto high-speed international container vessels traversing open oceans (Public Cloud/AWS & Azure), transfers across regional customs checkpoints (Hybrid DirectConnect/ExpressRoute), and finally lands on local courier vans for immediate delivery (Edge compute nodes). 

Each transit mode has different shipping manifests, fuel constraints, and tracking sensors. **ServiceNow ITOM and CSDM** function as the unified supply-chain orchestration platform. It tracks the complete route of a package (a business transaction) across ship, truck, and warehouse, ensuring that a breakdown in any single leg triggers immediate rerouting before customer deliveries are delayed.

---

## Architectural Comparison: Public vs. Private vs. Hybrid Cloud

```
+-----------------------------------------------------------------------------------------+
|                                ServiceNow Enterprise Platform                           |
+-----------------------------------------------------------------------------------------+
       |                                       |                                    |
       | HTTPS REST APIs                       | HTTPS SOAP/REST                    | Hybrid Bridge
       v                                       v                                    v
+-------------------------------+  +-------------------------------+  +-------------------------------+
|     Public Cloud (AWS/Azure)  |  |   Private Cloud (VMware/Nutanix) |  |   Hybrid Interconnect (Edge)  |
| - IAM Roles / Service Princ.  |  | - vCenter Read-Only Accounts  |  | - DirectConnect / ExpressRoute |
| - Cloud MID in VPC / Public   |  | - On-Premises MID Cluster     |  | - Transit Gateway / VPN Mesh  |
| - Ephemeral, API-driven       |  | - Persistent hypervisors      |  | - Distributed Microservices   |
+-------------------------------+  +-------------------------------+  +-------------------------------+
```

| Dimension | Public Cloud (AWS / Azure / GCP) | Private Cloud (VMware / Nutanix) | Hybrid & Edge Topologies |
| :--- | :--- | :--- | :--- |
| **Discovery Mechanism** | Cloud REST APIs (ARM, AWS SDK, GCP API) | vCenter API (SOAP/REST), Nutanix Prism REST | Cloud APIs + On-prem IP probes + Network Pattern Probes |
| **Credential Framework** | IAM Roles (`sts:AssumeRole`), Entra ID Service Principals | VMware Read-Only vCenter Service Accounts, SSH/WMI | Multi-tier: Cloud IAM + On-Prem Active Directory / Local Credentials |
| **MID Server Placement** | Within Cloud VPC/VNet or On-Prem MID with outbound HTTPS (443) | On-Premises corporate LAN with direct vCenter/ESXi access | Distributed MID Server clusters located on both sides of DirectConnect |
| **Core CI Classes** | `cmdb_ci_ec2_instance`, `cmdb_ci_azure_vm`, `cmdb_ci_cloud_function` | `cmdb_ci_vcenter`, `cmdb_ci_esx_server`, `cmdb_ci_vmware_instance` | `cmdb_ci_network_router`, `cmdb_ci_ip_router`, `cmdb_ci_cloud_gateway` |
| **Resource Lifecycle** | Highly ephemeral (hours, days, minutes) | Persistent to semi-static (months, years) | Mixed: ephemeral cloud frontends bound to static on-prem backends |
| **Service Mapping Approach**| API-driven + Traffic-based + Tag-based | Pattern-based + Traffic-based (TCP sockets) + Process | Mixed-mode: Entry point in Cloud API Gateway -> On-Prem Database |

---

## CSDM 4.0 Modeling for Hybrid Multi-Cloud Services

The ServiceNow **Common Service Data Model (CSDM 4.0)** provides the standard prescriptive schema to connect multi-cloud technical infrastructure to business applications. A resilient hybrid service must correctly map across domains:

```mermaid
flowchart TD
    subgraph Conceptual_Domain["CSDM: Manage Portfolio"]
        BA["Business Application\n[cmdb_ci_business_app]\n'Global Payments Portal'"]
    end

    subgraph Service_Domain["CSDM: Manage Technical Services"]
        TSO["Technical Service Offering\n[service_offering]\n'Payments Processing - Production'"]
        AS["Application Service\n[cmdb_ci_service_discovered]\n'Payments-Prod-US'"]
    end

    subgraph Public_Cloud["Public Cloud Tier (AWS / Azure)"]
        ALB["Application Load Balancer\n[cmdb_ci_lb_application]"]
        EKS["EKS Kubernetes Cluster\n[cmdb_ci_k8s_cluster]"]
        LAMBDA["Auth Lambda Function\n[cmdb_ci_cloud_function]"]
        S3["Document S3 Bucket\n[cmdb_ci_cloud_storage_bucket]"]
    end

    subgraph Interconnect["Hybrid Interconnect Tier"]
        DX["AWS DirectConnect Gateway\n[cmdb_ci_cloud_gateway]"]
        FW["Enterprise Edge Firewall\n[cmdb_ci_ip_firewall]"]
    end

    subgraph Private_Cloud["Private Cloud Tier (VMware On-Premises)"]
        VC["vCenter Management Server\n[cmdb_ci_vcenter]"]
        ESX["ESXi Host Cluster\n[cmdb_ci_esx_server]"]
        VM["Oracle RAC VM\n[cmdb_ci_vmware_instance]"]
        DB["Oracle DB Instance\n[cmdb_ci_db_ora_instance]"]
        SAN["SAN Storage Pool\n[cmdb_ci_storage_pool]"]
    end

    BA -->|Consumes| AS
    TSO -->|Delivers| AS
    AS -->|Depends on| ALB
    ALB -->|Routes to| EKS
    EKS -->|Invokes| LAMBDA
    EKS -->|Reads/Writes| S3
    EKS -->|Connects via| DX
    DX -->|Enters| FW
    FW -->|Routes to| VM
    VM -->|Hosted on| ESX
    ESX -->|Managed by| VC
    VM -->|Runs| DB
    VM -->|Attached to| SAN
```

### Key CSDM Principles for Hybrid Architectures:
1. **The Application Service is the Keystone:** The Application Service (`cmdb_ci_service_discovered`) bridges business context with technical infrastructure. In a hybrid model, the Application Service topology spans across cloud and datacenter boundaries.
2. **Encapsulate Microservices cleanly:** Do not model individual ephemeral containers as permanent CIs; model the Kubernetes Service and Pod controllers to avoid CMDB bloat.
3. **Capture Network Interconnects:** Inter-cloud circuits (AWS DirectConnect, Azure ExpressRoute, SD-WAN) must be represented as infrastructure CIs to identify when cloud-to-on-prem network degradation impacts transactional latency.

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose in Hybrid Cloud |
| :--- | :--- | :--- |
| `cmdb_ci_vcenter` | vCenter Server | Central management entity for private VMware infrastructure. |
| `cmdb_ci_esx_server` | ESXi Server | Physical compute hypervisors hosting virtual machines. |
| `cmdb_ci_vmware_instance` | VMware Virtual Machine | Private virtual machines discovered via vCenter APIs. |
| `cmdb_ci_ec2_instance` | AWS EC2 Instance | Public compute instances discovered via AWS Cloud APIs. |
| `cmdb_ci_azure_vm` | Azure Virtual Machine | Public compute instances discovered via Azure ARM APIs. |
| `cmdb_ci_cloud_gateway` | Cloud Gateway | Virtual Private Gateways, DirectConnect, and ExpressRoute circuits. |
| `cmdb_ci_service_discovered` | Discovered Application Service | Service-mapped application boundaries spanning hybrid workloads. |
| `cmdb_rel_ci` | CI Relationship | Stores structural dependencies (`Hosted on`, `Contained in`, `Connects to`). |
| `service_offering` | Service Offering | Defines SLAs and technical commitments for hybrid service components. |

---

## Step-by-Step Configuration Walkthrough: Unifying vCenter and Cloud Discovery

### Step 1: Configure On-Premises vCenter Discovery
1. Navigate to **Discovery > Discovery Credentials**.
2. Click **New** and select **VMware Credentials**.
3. Supply a service account with `Read-Only` permissions on the vCenter root folder.
4. Navigate to **Discovery > Discovery Schedules** and click **New**.
5. Set **Discover** to `Configuration Items`, designate an internal on-premises MID Server, and enter the vCenter Server FQDN or IP.
6. Click **Discover Now** to ingest ESXi hosts, clusters, datastores, and virtual machines.

### Step 2: Configure Public Cloud Discovery (AWS Example)
1. In AWS IAM, create a cross-account role with `ReadOnlyAccess` policy and trust relationship.
2. In ServiceNow, navigate to **Discovery > Cloud Discovery > Cloud Service Accounts**.
3. Create the AWS Cloud Service Account and select the AWS Discovery Credential.
4. Click **Discover Datacenters** and select active regions.
5. Create and run the Cloud Discovery Schedule using a MID Server configured with outbound internet access.

### Step 3: Establish Cross-Environment Identification & Reconciliation
1. Navigate to **System Definition > Identification & Reconciliation > CI Class Manager**.
2. Open class **Virtual Machine Instance** (`cmdb_ci_vm_instance`).
3. Verify that `bios_uuid` and `object_id` are primary identification attributes across both `cmdb_ci_vmware_instance` and `cmdb_ci_ec2_instance`.
4. Ensure that Data Source Precedence rules grant appropriate authority to vCenter Discovery for private compute and Cloud Discovery for public compute.

---

## Real-World Troubleshooting Scenario

### The Problem: Service Mapping Severed at the Cloud-to-Datacenter Boundary
**Symptom:** During an automated Service Mapping execution for the hybrid "Global Payments Portal", mapping successfully discovers the cloud tier (AWS Application Load Balancer -> ECS Fargate containers). However, traversal abruptly stops at the egress API call, failing to connect to the on-premises Oracle database cluster. The resulting map shows the cloud tier as an isolated island.

**Diagnosis:**
1. Navigate to **Service Mapping > Home** and open the failed map log for `Payments-Prod-US`.
2. Review the discovery log for the outbound HTTP call from the microservice. The microservice targets an internal FQDN `payments-db.corp.internal:1521`.
3. The MID Server executing the cloud discovery pattern resides in the public AWS VPC and cannot resolve internal on-premises corporate DNS names.
4. Furthermore, on-premises firewalls perform Network Address Translation (NAT) across the DirectConnect link. The IP discovered by the cloud pattern does not match the actual private IP discovered on the VMware ESXi host.

**Resolution:**
1. **Assign Hybrid MID Server Capabilities:** Configure the Cloud Discovery Schedule to utilize a MID Server Cluster that has dual homing: direct connectivity into the AWS Transit Gateway and corporate on-premises routing.
2. **Configure DNS Search Domains on MID Server:** Update the `wrapper-override.conf` and OS DNS resolver on the MID Server host to append internal enterprise search domains (`corp.internal`).
3. **Deploy Entry Point Bridge in Service Mapping:** In the Service Mapping pattern for the Payments service, add an explicit TCP connection rule that maps the NAT egress virtual IP to the real internal cluster IP of the Oracle listener.
4. Re-run discovery: Service Mapping traverses the DirectConnect gateway, matches the Oracle listener port, and completes the dependency link from the cloud container to the on-prem database CI.

---

## Best Practices and Antipatterns

### Best Practices
- **Standardize on CSDM 4.0 Application Services:** Never create separate disconnected business services for cloud components versus on-premises components. Model one cohesive Application Service that contains both.
- **Strategically Position MID Server Clusters:** Deploy dedicated MID Server clusters in each major network security zone: one cluster inside AWS VPCs, one inside Azure VNets, and a redundant cluster inside the on-premises datacenter.
- **Leverage vCenter Discovery for Hypervisor Depth:** Use vCenter API discovery rather than running individual IP scans against thousands of virtual machines; it is faster, causes zero guest OS overhead, and accurately maps VM-to-ESXi relationships.

### Antipatterns to Avoid
- **Treating Private Cloud and Public Cloud as Separate CMDB Silos:** Customizing distinct tables for cloud VMs instead of utilizing the out-of-the-box ServiceNow hierarchy (`cmdb_ci_vm_instance` base table) creates reporting havoc and breaks Event Management correlation.
- **Ignoring Network Gateways in Topologies:** Omitting DirectConnect, ExpressRoute, or VPN tunnels from the CMDB leaves operations teams unable to determine if a cloud-to-on-prem outage is caused by a compute failure or an interconnect network carrier drop.
- **Allowing IP Address Collisions in Hybrid Spaces:** Enterprises often use overlapping RFC 1918 private subnets between cloud VPCs and legacy datacenters. Without proper IRE configuration using MAC address and BIOS UUID, overlapping IP addresses will cause IRE to overwrite private servers with cloud instances.
