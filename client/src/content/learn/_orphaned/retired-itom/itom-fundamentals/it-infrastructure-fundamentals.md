# IT Infrastructure Fundamentals for ITOM Architects

## Overview: The Technical Anatomy of the Modern Enterprise

A ServiceNow ITOM Architect cannot design effective Discovery schedules, Service Maps, or Event Correlation rules without a deep, foundational understanding of enterprise infrastructure. Discovery does not operate in an abstract cloud; it sends concrete network packets across physical wires, authenticates to operating system shells, issues SCSI inquiries to storage arrays, and parses web server configuration files.

To model enterprise technology accurately within the ServiceNow Configuration Management Database (CMDB), an ITOM specialist must master four core infrastructure pillars:
1. **Compute:** Bare-metal servers, virtualization hypervisors, and cloud compute instances.
2. **Storage:** Storage Area Networks (SAN), Network Attached Storage (NAS), Logical Unit Numbers (LUNs), and cloud object/block storage.
3. **Networking:** Switches, routers, firewalls, load balancers, subnets, and virtual local area networks (VLANs).
4. **Application Runtimes & Middleware:** Web servers, application runtimes, message brokers, and relational/NoSQL database engines.

Each technical component possesses distinct discovery protocols, authentication mechanisms, and corresponding ServiceNow CMDB CI classes.

---

## 1. Compute Infrastructure: Physical, Virtual, and Cloud

Compute represents the physical or logical processing power executing enterprise workloads.

```mermaid
flowchart TD
    subgraph Compute_Stack["Enterprise Compute Hierarchy"]
        direction TB
        BareMetal["Physical Server Chassis (Dell PowerEdge / Cisco UCS)<br/>Class: cmdb_ci_server"]
        Hypervisor["Hypervisor Layer (VMware ESXi / Microsoft Hyper-V)<br/>Class: cmdb_ci_esx_server"]
        VM["Virtual Machine Guest (RHEL / Windows Server 2022)<br/>Class: cmdb_ci_linux_server / cmdb_ci_win_server"]
        CloudVM["Cloud Compute Instance (AWS EC2 / Azure Virtual Machine)<br/>Class: cmdb_ci_ec2_instance / cmdb_ci_azure_vm"]
    end

    BareMetal -->|Hosts::Hosted on| Hypervisor
    Hypervisor -->|Instantiates::Instantiated by| VM
    CloudVM -.->|Parallels Virtual Guests| VM
```

- **Physical Bare-Metal:** High-capacity enterprise servers (e.g., Dell PowerEdge, HPE ProLiant, Cisco UCS blades). Interrogated via Baseboard Management Controllers (BMC / IPMI) or out-of-band management interfaces (Dell iDRAC, HPE iLO) using SNMP or Redfish APIs.
- **Hypervisors:** Bare-metal operating systems (such as VMware ESXi, Nutanix AHV, or Microsoft Hyper-V) that partition physical CPU, RAM, and PCIe buses into virtual machines. ServiceNow Discovery interrogates hypervisors through VMware vCenter API endpoints or WinRM/WMI.
- **Virtual Machines (VMs):** Software-emulated guest operating systems (Red Hat Enterprise Linux, Ubuntu, Windows Server). Interrogated directly via SSH (port 22) or WinRM/WMI (ports 5985/5986).
- **Public Cloud Compute:** Dynamic virtual instances running on hyperscale cloud fabrics (AWS EC2, Azure VMs, GCP Compute Engine). Discovered via cloud provider REST APIs without requiring network scans, then enriched with inside-the-OS Discovery via SSH/WinRM.

---

## 2. Storage Infrastructure: SAN, NAS, and Cloud Storage

Storage holds the persistent state of enterprise databases and application files.

- **Storage Area Network (SAN):** High-speed, dedicated block-level network connecting servers to centralized storage arrays (Dell EMC PowerStore, NetApp ONTAP, Pure Storage FlashArray). Communicates over Fibre Channel (FC) switches or iSCSI fabrics.
- **Logical Unit Number (LUN):** A unique block-level storage slice carved from a SAN storage pool and presented to a host operating system as a raw disk volume.
- **Network Attached Storage (NAS):** File-level storage accessible over traditional IP networks using Network File System (NFS) for Unix/Linux or Server Message Block (SMB/CIFS) for Windows.
- **Cloud Storage:** Elastic block storage attached directly to cloud VMs (AWS EBS, Azure Managed Disks) and scalable object storage buckets accessible via HTTPS APIs (AWS S3, Azure Blob Storage).

In ServiceNow, ITOM Discovery utilizes the **Storage Management Initiative Specification (SMI-S)** and vendor REST APIs to map the storage pathway from the physical disk array, through the SAN switch port, across the Fibre Channel HBA card, into the host volume, and down to the operating system mount point (`/u01` or `D:\Data`).

---

## 3. Network Infrastructure: Routing, Switching, and Traffic Shaping

The enterprise network fabric routes packets between clients, servers, and external internet gateways.

```
[ Client Request ] ────► [ Internet Firewall ] ────► [ F5 BIG-IP Load Balancer ]
                                                              │
                                      ┌───────────────────────┴───────────────────────┐
                                      ▼                                               ▼
                         [ Web Server Pool Member 1 ]                    [ Web Server Pool Member 2 ]
                         (Nginx on Linux - 10.0.1.15)                    (Nginx on Linux - 10.0.1.16)
```

- **Switches & Routers:** Layer 2/3 network hardware (Cisco Catalyst/Nexus, Arista, Juniper) directing packet traffic across VLANs and enterprise subnets. Discovered by ITOM via SNMP (Simple Network Management Protocol v2c/v3) and CLI SSH commands.
- **Firewalls:** Boundary security appliances (Palo Alto Networks, Check Point, Fortinet) enforcing network access control lists (ACLs) and stateful packet inspection.
- **Application Delivery Controllers / Load Balancers:** Enterprise load balancers (F5 BIG-IP Local Traffic Manager, Citrix NetScaler, AWS Application Load Balancer). Load balancers distribute incoming traffic across pools of application servers. They expose a **Virtual Server (VIP)**, evaluate health checks, and forward requests to individual **Pool Members (Nodes)**. In Service Mapping, load balancers represent the primary gateway for mapping application tiers.

---

## 4. Application Runtimes and Middleware

Middleware software provides execution runtimes for enterprise code and database transactions:

- **Web Servers:** Serve static content, terminate SSL/TLS connections, and reverse-proxy traffic into application tiers (Apache HTTP Server, Nginx, Microsoft Internet Information Services [IIS]).
- **Application Servers:** Host business logic, transaction management, and enterprise JavaBeans (Apache Tomcat, Oracle WebLogic, Red Hat JBoss/WildFly, Node.js).
- **Databases:** Relational and non-relational data storage engines:
  - *Relational:* Oracle Database, Microsoft SQL Server, PostgreSQL, MySQL.
  - *NoSQL / In-Memory:* MongoDB, Cassandra, Redis, Couchbase.

ServiceNow Discovery discovers running middleware through **horizontal discovery patterns**. The pattern inspects running processes (`ps -ef` or `Get-WmiObject Win32_Process`), identifies the command line flags, extracts installation paths, and reads configuration files (e.g., parsing `httpd.conf` or `server.xml`) to discover listening ports and database connection strings.

---

## CMDB CI Class Mapping Hierarchy

ServiceNow models infrastructure in a strict object-oriented inheritance model under the parent table `cmdb_ci`. The following table maps real-world enterprise infrastructure components to their exact ServiceNow CMDB CI classes, protocols, and discovery mechanisms:

| Enterprise Infrastructure Component | ServiceNow CMDB CI Class | Parent Table | Discovery Protocol / Mechanism |
| :--- | :--- | :--- | :--- |
| **Physical Blade / Rack Server** | `cmdb_ci_server` | `cmdb_ci_hardware` | SNMP, IPMI, Redfish, SSH, WMI |
| **Windows Server Operating System** | `cmdb_ci_win_server` | `cmdb_ci_server` | WMI / WinRM (Ports 135, 5985, 5986) |
| **Linux Server Operating System** | `cmdb_ci_linux_server` | `cmdb_ci_server` | SSH (Port 22), Pattern-based discovery |
| **VMware ESXi Hypervisor Host** | `cmdb_ci_esx_server` | `cmdb_ci_server` | VMware vCenter API / CIM |
| **AWS EC2 Virtual Machine** | `cmdb_ci_ec2_instance` | `cmdb_ci_vm_instance` | AWS REST API / Cloud Discovery |
| **SAN Storage Array** | `cmdb_ci_storage_server` | `cmdb_ci_hardware` | SMI-S (Port 5988/5989), Vendor REST API |
| **Fibre Channel SAN Switch** | `cmdb_ci_san_switch` | `cmdb_ci_network_gear`| SNMP v2c/v3, SSH CLI |
| **Storage Volume / LUN** | `cmdb_ci_storage_volume` | `cmdb_ci` | SMI-S, Host Storage Pattern |
| **Network IP Switch** | `cmdb_ci_ip_switch` | `cmdb_ci_network_gear`| SNMP v2c/v3 (Port 161) |
| **Enterprise Router** | `cmdb_ci_ip_router` | `cmdb_ci_network_gear`| SNMP v2c/v3, OSPF/BGP discovery |
| **Hardware Firewall** | `cmdb_ci_ip_firewall` | `cmdb_ci_network_gear`| SNMP v2c/v3, Palo Alto XML API |
| **Load Balancer Service (VIP)** | `cmdb_ci_lb_service` | `cmdb_ci` | SNMP, F5 iControl REST API |
| **Load Balancer Server Pool** | `cmdb_ci_lb_pool` | `cmdb_ci` | SNMP, F5 iControl REST API |
| **Apache HTTP / Nginx Web Server** | `cmdb_ci_web_server` | `cmdb_ci_appl` | Pattern via SSH/WMI process inspection |
| **Tomcat / WebLogic App Server** | `cmdb_ci_app_server` | `cmdb_ci_appl` | Pattern via SSH/WMI process inspection |
| **Oracle Database Instance** | `cmdb_ci_db_ora_instance`| `cmdb_ci_db_instance` | SSH / SQL Query probe via MID Server |
| **Microsoft SQL Server Instance** | `cmdb_ci_db_mssql_instance`| `cmdb_ci_db_instance` | WMI / WinRM / SQL Query probe |

---

## Topological Relationship Mapping in the CMDB

The true power of ITOM is not merely listing CIs in tables, but discovering and maintaining the relationships (`cmdb_rel_ci`) that connect them. The following sequence demonstrates how a multi-tier banking application maps into the CMDB:

```mermaid
flowchart TD
    VIP["Load Balancer VIP: ebank.corporate.com<br/>[cmdb_ci_lb_service]"]
    Pool["Load Balancer Pool: ebank-web-pool<br/>[cmdb_ci_lb_pool]"]
    
    Web1["Web Server: Apache 2.4 (web-prod-01)<br/>[cmdb_ci_web_server]"]
    Web2["Web Server: Apache 2.4 (web-prod-02)<br/>[cmdb_ci_web_server]"]
    
    Host1["Linux VM: web-prod-01 (10.10.20.11)<br/>[cmdb_ci_linux_server]"]
    Host2["Linux VM: web-prod-02 (10.10.20.12)<br/>[cmdb_ci_linux_server]"]
    
    App1["App Server: Tomcat 9 (app-prod-01)<br/>[cmdb_ci_app_server]"]
    AppHost1["Linux VM: app-prod-01 (10.10.30.15)<br/>[cmdb_ci_linux_server]"]
    
    DB["Database: Oracle 19c (PROD-CDB)<br/>[cmdb_ci_db_ora_instance]"]
    DBHost["Bare-Metal Server: ora-node-01<br/>[cmdb_ci_server]"]

    VIP -->|"Contains::Contained by"| Pool
    Pool -->|"Routes to::Routed by"| Web1
    Pool -->|"Routes to::Routed by"| Web2
    Web1 -->|"Runs on::Runs"| Host1
    Web2 -->|"Runs on::Runs"| Host2
    Web1 -->|"Connects to::Connected by"| App1
    Web2 -->|"Connects to::Connected by"| App1
    App1 -->|"Runs on::Runs"| AppHost1
    App1 -->|"Depends on::Used by"| DB
    DB -->|"Runs on::Runs"| DBHost
```

---

## Practical Configuration Walkthrough: Verifying Discovery Class Classifiers

To inspect how ServiceNow assigns an IP device to its appropriate CI class during horizontal discovery:

### Step 1: Inspect Discovery Classifiers
1. In the Filter Navigator, navigate to **Discovery > CI-Type Specifications > Discovery Classification > UNIX** (or **Windows**).
2. Open the record for **Linux**.
3. Inspect the **Classification Criteria**:
   - `osName Contains Linux`
   - `sysDescr Contains Linux`
4. Inspect the **Target Table**: Confirms that upon successful match, the target CI will be inserted into `cmdb_ci_linux_server`.

### Step 2: Validate Pattern Triggering
1. Under the related links of the Linux Classifier record, locate the **Trigger Probes** or **Patterns** tab.
2. Verify that `Linux Server` pattern is assigned to trigger upon successful classification.
3. Observe how the classifier ensures that network devices (which respond to `sysDescr` with `Cisco IOS`) are routed to `cmdb_ci_ip_switch` rather than a server class.

---

## Real-World Enterprise Troubleshooting Scenario: The Broken VIP-to-Web Server Relationship

### The Context
An ITOM Discovery schedule scanned a DMZ network segment housing an F5 BIG-IP load balancer cluster and a fleet of 40 Linux Apache web servers. While both the F5 appliance (`cmdb_ci_lb_bigip`) and all 40 Linux servers (`cmdb_ci_linux_server`) were successfully created in the CMDB, the Service Mapping team reported that the relationship links between the Load Balancer VIPs and the underlying web servers were missing.

### The Breakdown
- **Symptoms:** The load balancer VIP CI showed zero pool members, and Service Mapping could not traverse past the load balancer.
- **Diagnosis:**
  1. The ITOM engineer opened the ECC Queue log for the `F5 - Load Balancer` discovery pattern.
  2. The pattern parsed the F5 configuration using SNMP and the F5 iControl REST API.
  3. The F5 configuration represented pool members by private IP addresses (e.g., `192.168.100.25:8080`), but the web servers had been discovered across their external management IP addresses (`10.200.50.25`).
  4. Because the Identification and Reconciliation Engine (IRE) could not match the internal private IP address returned by the F5 pattern to any known network interface in the CMDB, it discarded the pool member relationship (`cmdb_rel_ci`).
- **Resolution:**
  1. The engineer inspected the Linux Server discovery pattern.
  2. The engineer enabled the **Network (ARP) and IP Interfaces** extension step in the `Linux Server` pattern to collect all secondary and private network interface cards (NICs) on each Linux host, populating the `cmdb_ci_ip_address` and `cmdb_ci_network_adapter` tables.
  3. Discovery was re-run on both the Linux subnets and the F5 cluster.
  4. During the subsequent scan, the IRE successfully resolved `192.168.100.25` to the secondary NIC of `web-prod-01`.
  5. The `cmdb_rel_ci` table correctly generated the `Contains::Contained by` and `Routes to::Routed by` records between `cmdb_ci_lb_pool` and `cmdb_ci_web_server`.

---

## Enterprise Best Practices and Common Antipatterns

### Best Practices to Adopt
- **Always Model Cluster VIPs Accurately:** In clustered application and database architectures, ensure relationships link to the cluster virtual IP (`cmdb_ci_lb_service` or `cmdb_ci_cluster`) rather than hardcoding dependencies directly to a single physical node that could fail over.
- **Maintain Network Interface Granularity:** Always discover all physical and virtual network adapters (`cmdb_ci_network_adapter`). Omitting secondary NICs cripples top-down Service Mapping when middleware communicates across backplane networks.
- **Align with CSDM Class Hierarchies:** Place servers strictly into specific operating system classes (`cmdb_ci_linux_server`, `cmdb_ci_win_server`) rather than leaving them in the generic base table `cmdb_ci_server`.

### Critical Antipatterns to Avoid
- **Treating Virtual Machines as Physical Servers:** Never store virtual machines in `cmdb_ci_server` without discovering their host hypervisor. Failing to link VMs to their physical ESXi hosts prevents VMware cluster impact analysis when an entire physical chassis loses power.
- **Skipping Mid-Tier Discovery:** Discovering only the end-user browser URL and the backend database while ignoring intermediate load balancers and web proxy servers creates inaccurate service topologies that fail during Change risk evaluations.
- **Hardcoding Static IP Addresses in Patterns:** Custom discovery patterns must never rely on hardcoded subnet rules or static IP assignments. Always leverage dynamic system variables, configuration file parsing, and active connection tables (`netstat`/`ss`).

---

## Summary

Enterprise IT infrastructure is a dynamic, layered web of compute, storage, networking, and middleware runtimes. Mastering how each physical appliance, hypervisor, and application process maps to ServiceNow CMDB CI classes provides the essential foundation for Discovery, Service Mapping, and Event Management. In the next lesson, we will explore the internal platform engine that powers these capabilities in **ITOM Architecture in ServiceNow**.
