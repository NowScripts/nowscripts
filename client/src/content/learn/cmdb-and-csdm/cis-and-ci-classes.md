# Configuration Items (CIs) and CI Classes: Anatomy, Hierarchy, and Class Design

In ServiceNow, every trackable IT component—whether a multi-terabyte Oracle database cluster, a Top-of-Rack Arista switch, a virtual machine on AWS, or an enterprise SaaS endpoint—is represented as a **Configuration Item (CI)**. Understanding how CIs are structured, how attributes inherit across the schema, and how to architect custom CI classes without breaking platform engines like Discovery and the Identification and Reconciliation Engine (IRE) is fundamental to ITOM success.

---

## 1. Anatomy of a Configuration Item

A Configuration Item is not merely a row in a relational database table; it is an instantiated schema object that inherits attributes, business logic, access controls, identification criteria, and health metrics from its ancestry.

```
+-------------------------------------------------------------------------------------------------+
|                                 ANATOMY OF A CONFIGURATION ITEM                                 |
+-------------------------------------------------------------------------------------------------+
| 1. CORE SYSTEM METADATA (from `cmdb`)                                                           |
|    - sys_id, sys_class_name, sys_created_on, sys_updated_by                                    |
+-------------------------------------------------------------------------------------------------+
| 2. PLATFORM OPERATIONAL ATTRIBUTES (from `cmdb_ci`)                                             |
|    - name, operational_status, ip_address, mac_address, asset, support_group, cost_center       |
+-------------------------------------------------------------------------------------------------+
| 3. CLASS FAMILY ATTRIBUTES (e.g., from `cmdb_ci_hardware` / `cmdb_ci_appl`)                     |
|    - serial_number, model_id, chassis_type, ram, cpu_count, manufacturer                        |
+-------------------------------------------------------------------------------------------------+
| 4. SPECIALIZED LEAF ATTRIBUTES (e.g., from `cmdb_ci_db_instance`)                              |
|    - tcp_port, instance_name, data_directory, version, collation, max_connections              |
+-------------------------------------------------------------------------------------------------+
| 5. RELATIONAL GRAPH LINKS (via `cmdb_rel_ci`)                                                   |
|    - Upstream Parents: "Runs on::Runs", "Depends on::Used by"                                   |
|    - Downstream Children: "Contains::Contained by", "Hosted on::Hosts"                          |
+-------------------------------------------------------------------------------------------------+
```

### Inherited vs. Class-Specific Fields
- **Inherited Fields:** When a column is created on `cmdb_ci_hardware` (e.g., `warranty_expiration`), every descendant—including servers, storage controllers, network switches, and IoT gateways—inherits that exact column. This ensures standardized querying and uniform reporting.
- **Class-Specific Fields:** Columns added strictly to leaf classes (such as `cmdb_ci_db_ora_instance`) apply only to that specific technology (e.g., `oracle_sid`, `archive_log_dest`). This prevents table bloat at higher levels of the inheritance chain.

---

## 2. Key CI Classes in the ITOM Ecosystem

ServiceNow organizes IT infrastructure into four major operational pillars: Compute, Network, Storage, and Software Applications.

```mermaid
flowchart TD
    CMDB_CI["cmdb_ci\n(Configuration Item Root)"] --> HW["cmdb_ci_hardware\n(Physical / Virtual Hardware)"]
    CMDB_CI --> APPL["cmdb_ci_appl\n(Software & Application Runtimes)"]
    CMDB_CI --> CLOUD["cmdb_ci_cloud_resource\n(Cloud Virtual Infrastructure)"]
    
    HW --> SRV["cmdb_ci_server\n(Compute Servers)"]
    HW --> NET["cmdb_ci_netgear\n(Network Infrastructure)"]
    HW --> STR["cmdb_ci_storage_device\n(Storage Hardware)"]
    
    SRV --> WIN["cmdb_ci_win_server"]
    SRV --> LIN["cmdb_ci_linux_server"]
    
    CLOUD --> VM["cmdb_ci_vm_instance\n(AWS EC2, Azure VM, GCP Compute)"]
    
    NET --> SW["cmdb_ci_ip_switch"]
    NET --> RTR["cmdb_ci_ip_router"]
    NET --> LB["cmdb_ci_lb_bigip\n(F5 Load Balancer)"]
    
    STR --> SAN["cmdb_ci_san\n(SAN Switch)"]
    STR --> POOL["cmdb_ci_storage_pool\n(Array Pool)"]
    
    APPL --> WEB["cmdb_ci_web_server\n(IIS, Apache, NGINX)"]
    APPL --> DB["cmdb_ci_db_instance\n(Database Engines)"]
    
    DB --> ORA["cmdb_ci_db_ora_instance"]
    DB --> MSSQL["cmdb_ci_db_mssql_instance"]

    classDef root fill:#1e293b,stroke:#0284c7,stroke-width:2px,color:#fff;
    classDef branch fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#e2e8f0;
    classDef leaf fill:#0369a1,stroke:#0284c7,stroke-width:2px,color:#fff;

    class CMDB_CI root;
    class HW,APPL,CLOUD,SRV,NET,STR,DB branch;
    class WIN,LIN,VM,SW,RTR,LB,SAN,POOL,WEB,ORA,MSSQL leaf;
```

### 1. Compute & Virtualization
- **`cmdb_ci_server`**: Base class for enterprise compute hardware and operating systems. Extended into `cmdb_ci_win_server`, `cmdb_ci_linux_server`, `cmdb_ci_aix_server`, and `cmdb_ci_esx_server`.
- **`cmdb_ci_vm_instance`**: Specialized class representing guest virtual machines across hyperscalers (AWS EC2, Azure Virtual Machines, GCP Compute Engine) and private hypervisors (VMware vSphere, Nutanix AHV). Captures ephemeral attributes such as `state` (running/terminated), `vcpus`, `memory_bytes`, and `cloud_account`.

### 2. Network Infrastructure
- **`cmdb_ci_ip_switch`**: Layer 2 and Layer 3 switches (Cisco Catalyst, Arista, Juniper EX). Captures VLAN configurations, trunk ports, and forwarding tables.
- **`cmdb_ci_ip_router`**: Core and edge routers tracking routing tables (BGP, OSPF) and interface metrics.
- **`cmdb_ci_lb_bigip`**: F5 BIG-IP application delivery controllers, modeling high-availability pairs, virtual servers (VIPs), pools, and pool members.

### 3. Enterprise Storage
- **`cmdb_ci_san`**: Storage Area Network directors and switches (Brocade, Cisco MDS).
- **`cmdb_ci_storage_pool`**: Aggregated storage capacity pools residing on NetApp, EMC, or Pure Storage arrays, tracking usable, allocated, and free bytes.

### 4. Application & Software Services
- **`cmdb_ci_appl`**: Base class for running application processes and software instances.
- **`cmdb_ci_db_instance`**: Relational and NoSQL database engines (Oracle, Microsoft SQL Server, PostgreSQL, MongoDB). Tracks instance names, ports, and data paths.
- **`cmdb_ci_web_server`**: Web tier daemons (Apache HTTPD, Nginx, Microsoft IIS) serving traffic to frontend consumers.

---

## 3. Designing Custom CI Classes: Extension Strategy

When enterprise teams introduce emerging technologies (e.g., an industrial edge IoT Gateway or custom proprietary appliance), architects must decide whether to leverage existing classes or create an extension.

```
                  +----------------------------------------------+
                  | Does an Out-of-the-Box Class Already Match?  |
                  +----------------------------------------------+
                                         |
                                         +------------------+
                                         | YES              | NO
                                         v                  v
                            Use Baseline Class      +--------------------------------+
                            (e.g., cmdb_ci_server)  | Is it an IP-bearing Device,    |
                                                    | Software, or Logical Entity?   |
                                                    +--------------------------------+
                                                            |
                                        +-------------------+-------------------+
                                        | Hardware                              | Software
                                        v                                       v
                             Extend cmdb_ci_hardware                 Extend cmdb_ci_appl
                             (e.g., u_cmdb_ci_iot_hub)               (e.g., u_cmdb_ci_microservice)
```

### Decision Framework: Extend vs. Standalone
1. **Never Create Standalone CMDB Roots:** Never build a standalone table from `sys_id` without extending `cmdb_ci`. Doing so bypasses:
   - Dependency Views (BSM mapping).
   - Identification and Reconciliation Engine (IRE) processing.
   - Event Management alert binding.
   - CMDB Health tracking (Completeness, Correctness, Compliance).
2. **Naming Convention:** All custom classes must strictly follow the platform naming standard: `u_cmdb_ci_<technology_name>` (e.g., `u_cmdb_ci_medical_scanner`).
3. **Preserving IRE Compatibility:** When extending a class, verify whether the parent class has an active identification rule. If extending `cmdb_ci_hardware`, your new class automatically inherits rules checking Serial Number and MAC Address.

---

## 4. Architecture Reference Table

The following platform dictionary tables govern class definitions and extensions:

| Table Physical Name | Display Label | Purpose | Key Attributes |
| :--- | :--- | :--- | :--- |
| `sys_db_object` | Tables | Core dictionary cataloging all tables and class extensions. | `name`, `super_class`, `is_extendable` |
| `sys_dictionary` | System Dictionary | Holds individual column definitions and inheritance flags. | `name`, `element`, `internal_type`, `read_only` |
| `cmdb_class_info` | CMDB Class Info | Metadata cache powering the CI Class Manager interface. | `class_name`, `icon`, `is_principal` |
| `sys_ire_identification_rule` | Identification Rule | Defines how IRE discovers and matches records for this class. | `name`, `applies_to`, `active` |
| `sys_ire_identifier_entry` | Identifier Criterion | Specific attributes evaluated by the IRE rule (e.g., serial_number). | `identifier`, `criterion_type`, `priority` |

---

## 5. Practical Configuration Walkthrough: CI Class Manager

The **CI Class Manager** is the centralized, authoritative cockpit for creating classes, configuring attributes, setting identification criteria, and tuning health KPIs.

### Step-by-Step: Extending `cmdb_ci_hardware` for a Custom Medical Device

#### Step 1: Access the CI Class Manager
1. Navigate to **Configuration > CI Class Manager**.
2. Click **Hierarchy** to expand the taxonomy tree.
3. Drill down to: **Configuration Item > Hardware**.

#### Step 2: Create Child Class
1. With `Hardware` selected, click the kebab menu (three dots) and select **Add Child Class**.
2. Populate the class metadata:
   - **Label**: `Medical Imaging Device`
   - **Table Name**: `u_cmdb_ci_medical_device` (auto-prefixed)
   - **Extends table**: `cmdb_ci_hardware`
3. Click **Save** to commit the schema change to `sys_db_object`.

#### Step 3: Define Custom Attributes
1. In the left navigation pane under the new class, click **Attributes**.
2. Click **Add Attribute**:
   - Column Label: `FDA Compliance ID` | Name: `u_fda_compliance_id` | Type: `String` | Max length: `40`
   - Column Label: `DICOM Port` | Name: `u_dicom_port` | Type: `Integer`
3. Click **Save**.

#### Step 4: Configure IRE Identification Rule
1. Under the class tree, click **Identification Rule**.
2. Notice the parent rule inherited from `cmdb_ci_hardware`:
   - Priority 1: Serial Number + Serial Number Type
   - Priority 2: MAC Address
3. Click **Add Identifier Entry** if your device identifies primarily via FDA Compliance ID:
   - Criterion: `FDA Compliance ID`
   - Priority: `50` (higher precedence than generic hardware serial numbers if required)
4. Select **Save**.

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Appliance Misclassification Loop
**Symptom:** Network operations discovers several high-performance F5 BIG-IP load balancers via SSH. Instead of being classified under `cmdb_ci_lb_bigip`, they appear as generic Linux Servers (`cmdb_ci_linux_server`). Furthermore, subsequent discovery schedules wipe out network interfaces and overwrite the CI name with the underlying TMOS kernel hostname.

### Diagnosis
1. Inspect the ECC Queue payload for the discovery job. The input payload reveals:
   - Operating System: `Linux 3.10.0-862.el7.x86_64`
   - SSH Command Output: TMOS banner string detected: `BIG-IP 15.1.2 Build 0.0.9`.
2. Review **Discovery Definition > CI Classification > UNIX**:
   - A generic Linux classifier (`Linux - OS Details`) ran first because it evaluated generic SSH shell responses and matched the Linux kernel regex.
   - The specialized F5 Load Balancer classifier was either disabled or lacked sufficient priority.
3. **Root Cause Analysis:** The generic Linux classifier matched first, changing the `sys_class_name` on `cmdb_ci` to `cmdb_ci_linux_server`. Because `cmdb_ci_linux_server` does not trigger load balancer pattern probes, VIPs, pools, and SSL profiles were never populated.

### Resolution Protocol
1. Navigate to **Discovery Definition > CI Classification > Network**:
   - Verify the **F5 BIG-IP Load Balancer** classifier is active.
   - Under **Classification Criteria**, ensure the OID or shell command checks for TMOS:
     ```
     Table: discovery_classy_snmp / discovery_classy_proc
     Condition: description CONTAINS "BIG-IP" OR command CONTAINS "tmsh"
     Class: cmdb_ci_lb_bigip
     ```
2. Navigate to **System Definition > Scripts - Background** to safely reclassify existing misclassified CIs back to the correct branch without losing historical operational data:
   ```javascript
   (function reclassifyCIs() {
       var misclassifiedGr = new GlideRecord('cmdb_ci_linux_server');
       misclassifiedGr.addQuery('name', 'STARTSWITH', 'f5-lb-');
       misclassifiedGr.query();
       
       while (misclassifiedGr.next()) {
           gs.info('Reclassifying: ' + misclassifiedGr.getValue('name'));
           misclassifiedGr.setValue('sys_class_name', 'cmdb_ci_lb_bigip');
           misclassifiedGr.setWorkflow(false); // Bypass triggers
           misclassifiedGr.update();
       }
   })();
   ```
3. Re-execute the discovery schedule targeting the F5 management IP. Discovery now launches the F5 BIG-IP pattern, creating the load balancer configuration item and mapping all virtual servers and child pools.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Leverage the Principal Class Concept:** Designate high-impact classes (e.g., `cmdb_ci_server`, `cmdb_ci_db_instance`) as **Principal Classes** (`cmdb_class_info.is_principal = true`). This filters out noise in ITSM incident and change picklists, preventing technicians from linking irrelevant components.
- **Audit Field Duplication:** Before adding custom fields to a child class, verify whether an equivalent attribute already exists in an ancestor class (e.g., using `serial_number` on `cmdb_ci_hardware` instead of creating `u_serial_no` on a child table).
- **Consistently Map Model Categories:** Always link every custom hardware class to an active model category to maintain automated asset generation.

### Architectural Antipatterns
- **Class Sprawl:** Creating a new class for every software revision (e.g., creating `u_cmdb_ci_apache_2_4` instead of populating the `version` field on `cmdb_ci_web_server`). This fragments IRE rules and destroys reporting uniformity.
- **Modifying Superclasses Directly in Dictionary:** Adding custom fields directly to `cmdb_ci` via the table schema list rather than the CI Class Manager. This triggers full database table rebuilds across millions of rows, degrading instance performance.
- **Misaligned Superclass Extension:** Extending `cmdb_ci_hardware` for a logical entity (such as a Docker Container or a Kubernetes Service) that has no physical chassis, MAC address, or power supply. Logical entities must extend `cmdb_ci_appl` or logical cloud classes.
