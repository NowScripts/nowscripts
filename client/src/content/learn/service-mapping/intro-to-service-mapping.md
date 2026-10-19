# Introduction to Service Mapping

## 1. Conceptual Breakdown: Horizontal Discovery vs. Top-Down Service Mapping

In enterprise IT ecosystems, infrastructure does not exist in a vacuum. A Linux server, an Amazon Aurora PostgreSQL database, an Nginx load balancer, and a microservice container do not provide value independently; they collaborate as a synchronized stack to deliver a business capability, such as customer payments, claims processing, or flight dispatching.

Traditional discovery solutions operate **horizontally (bottom-up)**. Horizontal Discovery scans broad subnets (e.g., `10.140.0.0/16`) via SNMP, SSH, WMI, or REST APIs. It catalogs physical servers, virtual machines, cloud instances, installed software packages, and network switches into the ServiceNow Configuration Management Database (CMDB). While horizontal discovery successfully answers the inventory question—*"What physical and virtual assets do we own?"*—it fails completely at answering the critical operational question:

> *"When Database Server DB-PROD-042 throws a critical memory exhaustion alert at 02:00 AM, exactly which business transactions, customer operations, and service offerings are degraded?"*

```
   Traditional Horizontal Discovery                   ServiceNow Top-Down Service Mapping
        (Asset Inventory Sprawl)                              (Service Context)

     +-------------------------------+                       +-----------------------+
     |       10.200.0.0/16 Subnet    |                       | Online Banking Service|
     +---------------+---------------+                       +-----------+-----------+
                     |                                                   |
      +--------------+--------------+                            [Entry Point URL]
      |              |              |                                    |
      v              v              v                                    v
  [Server A]    [Server B]    [Server C]                         [F5 Load Balancer VIP]
   (Linux)       (Windows)     (Oracle)                                  |
      |              |              |                            +-------+-------+
  [Tomcat ?]    [IIS 10 ?]    [Database ?]                       |               |
                                                                 v               v
   No contextual links or inter-tier                       [Tomcat Web 01] [Tomcat Web 02]
   dependencies identified. All CI nodes                         |               |
   appear as disconnected inventory.                             +-------+-------+
                                                                         |
                                                                         v
                                                                   [Oracle RAC DB]
                                                           (Only CIs supporting this
                                                            service are traversed)
```

**Top-Down Service Mapping** solves this disconnect. Instead of scanning blind IP ranges, Service Mapping begins at an **Entry Point**—a customer-accessible digital doorway such as an external HTTPS URL (`https://banking.enterprise.com`), an internal RPC port, a messaging queue topic, or a cloud API endpoint. From that entry point, Service Mapping:
1. Connects to the front-facing entry point and discovers the underlying running process and host.
2. Reads the live runtime configuration files and active socket traffic (`netstat`/`lsof`) of that process.
3. Automatically identifies outgoing downstream network connections to application servers, APIs, caching layers, and databases.
4. Recurses tier-by-tier down through the technology stack until it reaches data storage, creating an exact, live, directed dependency graph of the service.

---

## 2. Horizontal vs. Top-Down Discovery Comparison

Understanding when to leverage Horizontal Discovery versus Service Mapping is vital for ITOM architects:

| Dimension | Horizontal Discovery (Discovery) | Top-Down Service Mapping (Service Mapping) |
| :--- | :--- | :--- |
| **Starting Trigger** | IP Address Ranges / Subnet Schedules (e.g., `10.100.0.0/20`) | Service Entry Point (URL, Port, Queue, Endpoint) |
| **Primary Goal** | Asset inventory, software compliance, configuration baseline | Business service availability, impact analysis, change risk |
| **Discovery Scope** | Every reachable IP address on the target network | Only the CIs actively participating in the specific service |
| **Directionality** | Bottom-up (Infrastructure -> Host -> Software Process) | Top-down (Consumer Entry Point -> Web -> App -> DB) |
| **Relationship Depth** | Basic containment (`Runs on::Runs`, `Hosted on::Hosts`) | Precise execution connections (`Connects to::Connected by`, `Sends data to`) |
| **CMDB Impact** | Populates broad CI classes (`cmdb_ci_server`, `cmdb_ci_db_instance`) | Creates application service models (`cmdb_ci_service_discovered`) |
| **Event Management** | Alerts tie to an isolated server CI | Alerts roll up to business services for automated impact trees |
| **Credential Reliance** | Broad administrative read credentials | Focused credentials per technology tier (SSH, WMI, DB, JMX) |

---

## 3. Types of Service Mapping in ServiceNow

ServiceNow provides three complementary approaches to mapping services, depending on enterprise maturity and infrastructure volatility:

```mermaid
flowchart TD
    A["Service Mapping Strategy"] --> B["Discovered / Pattern-Based"]
    A --> C["Tag-Based Service Mapping"]
    A --> D["Dynamic CI Groups (DCIG)"]

    B --> B1["Inspects live config files & TCP connections"]
    B --> B2["Deepest precision for on-prem & hybrid stacks"]
    B --> B3["Auto-discovers uncataloged downstream tiers"]

    C --> C1["Leverages cloud tags (Environment, ServiceName)"]
    C --> C2["Ideal for ephemeral Kubernetes & cloud-native"]
    C --> C3["Requires rigorous CI/CD cloud tagging policies"]

    D --> D1["CMDB Query Builder filter criteria"]
    D --> D2["Ideal for regional infrastructure groups"]
    D --> D3["Does not track inter-tier network connections"]
```

### 1. Discovered (Pattern-Based) Service Mapping
- **Mechanism:** Leverages ServiceNow Patterns (via Pattern Designer) and Traffic-Based Discovery to analyze running processes, socket tables, configuration files (`web.xml`, `application.properties`, `nginx.conf`), and load balancer routing pools.
- **Best For:** Complex on-premises, hybrid, or mission-critical enterprise applications with multi-tier architectures where precise inter-tier network connectivity is required.
- **Enterprise Trade-off:** Requires robust host credentials (SSH/WMI/sudo) and access to network devices/firewalls.

### 2. Tag-Based Service Mapping
- **Mechanism:** Utilizes key-value metadata tags assigned to cloud resources (AWS, Azure, GCP, VMware) and Kubernetes pods (e.g., `Application = OnlineBanking`, `Environment = Production`).
- **Best For:** Modern cloud-native environments and serverless architectures where containers and lambdas spin up and down dynamically, making TCP connection tracking impractical.
- **Enterprise Trade-off:** Extremely fast to map, but relies 100% on cloud governance and CI/CD tagging hygiene. It does not validate active communication between CIs.

### 3. Dynamic CI Groups (DCIG)
- **Mechanism:** Groups configuration items dynamically using CMDB Query Builder expressions or saved CMDB filter criteria (e.g., "All Linux servers in Frankfurt datacenter supporting Tier-1 SAP").
- **Best For:** Infrastructure-centric operational groupings, technical services, or legacy stacks where detailed topological mapping is cost-prohibitive.

---

## 4. Key ServiceNow ITOM Architecture Tables

Service Mapping relies on dedicated data structures across the CMDB and ITOM engine:

| Table Name | Display Label | Architectural Purpose |
| :--- | :--- | :--- |
| `cmdb_ci_service_discovered` | Discovered Application Service | Stores the operational application service record created and maintained by top-down discovery. |
| `sa_discovered_service` | Discovered Service Track | Tracks the internal discovery engine state, discovery thresholds, and synchronization metadata for each map. |
| `sa_entry_point` | Service Mapping Entry Point | Defines starting coordinates: URL, IP/Port combination, JDBC URI, or MQ endpoint. |
| `sa_endpoint_discovered` | Discovered Endpoints | Contains intermediate network endpoints identified during traversal (e.g., downstream socket pairs). |
| `svc_model_obj` | Service Model Object | Links CIs and inclusion relationships directly to the service topology graph. |
| `cmdb_rel_ci` | CI Relationships | Physical CMDB table storing directional dependency relationships (e.g., `Connects to::Connected by`). |
| `sa_pattern` | Discovery Patterns | Execution blueprints containing identification and connection logic executed by the MID Server. |

---

## 5. End-to-End Execution Flow

When an administrator triggers discovery on an Application Service, the ServiceNow instance and the local MID Server execute the following workflow:

```mermaid
sequenceDiagram
    autonumber
    participant SN as ServiceNow Instance (ITOM Engine)
    participant MID as MID Server (Cluster)
    participant EP as Entry Point (e.g. Load Balancer)
    participant APP as App Server (Tomcat / Spring)
    participant DB as Database (Oracle / Postgres)

    SN->>MID: Send Discovery Payload (Target Entry Point URL)
    MID->>EP: Resolve DNS & Test TCP/HTTPS Handshake
    EP-->>MID: HTTP 200 OK & Host Identification
    MID->>SN: Return Entry Point CI & Process Info
    SN->>MID: Execute Pattern for Load Balancer
    MID->>EP: Read Pool Configuration & Members
    EP-->>MID: Target App Servers: 10.10.4.15:8080, 10.10.4.16:8080
    MID->>SN: Report Discovered Downstream Endpoints
    SN->>MID: Execute Patterns against App Servers
    MID->>APP: Inspect process, netstat, & application.yml
    APP-->>MID: Outgoing JDBC: jdbc:oracle:thin:@10.10.8.50:1521/PROD
    MID->>SN: Report Database Endpoint & Active Connection
    SN->>MID: Execute Database Pattern against 10.10.8.50:1521
    MID->>DB: Query Database Engine & Validate Tablespace
    DB-->>MID: DB Instance CI Identified (No further downstream endpoints)
    MID->>SN: Terminate traversal; Build full directed graph
    SN->>SN: Reconcile CIs via IRE and update cmdb_rel_ci
```

---

## 6. Practical Configuration Walkthrough: Creating a Discovered Service

Follow these steps to establish an initial discovered application service in ServiceNow:

1. **Verify Prerequisites:**
   - Ensure the MID Server is validated, assigned the `Service Mapping` capability, and has network visibility to the starting endpoint.
   - Verify necessary credentials exist in `discovery_credentials` (e.g., SSH key for web servers, HTTPS credentials if required).

2. **Navigate to Service Mapping:**
   - Open **Service Mapping > Home** or navigate to **Application Services** (`cmdb_ci_service_discovered.list`).
   - Click **New**.

3. **Specify Service Core Metadata:**
   - **Name:** `Retail Mobile Banking - Production`
   - **Environment:** `Production`
   - **Service Classification:** `Application Service`
   - **Business Criticality:** `1 - Most Critical`

4. **Define Entry Point:**
   - Under the **Entry Points** related list, click **New**.
   - Select Entry Point Type: `HTTP(S) Endpoint`.
   - **URL:** `https://mobile.retailbank.com/api/v1/health`
   - Select the target MID Server or MID Server Cluster.

5. **Run Discovery:**
   - Click **View Map**.
   - In the map interface, click **Discover Service**.
   - The engine initiates phase 1: Entry point validation, followed by pattern execution on the discovered host.

---

## 7. Real-World Enterprise Troubleshooting Scenario

### Problem Statement
A telecommunications enterprise attempted to map their customer self-service billing portal (`https://myaccount.telco.com`). Service Mapping successfully classified the edge F5 BIG-IP Load Balancer, but discovery halted abruptly with the status:
`Discovery stopped: Failed to identify downstream nodes for VIP 10.240.12.80:443`.

### Diagnostic Investigation
1. **Examine `sa_message_log`:**
   Filter logs by the application service ID. The log revealed:
   ```
   Pattern F5 BIG-IP Load Balancer failed on step 'Query Pool Members via SNMP/REST': 
   Error: SNMP Authentication Timeout for community string 'public'.
   ```
2. **Review ECC Queue:**
   Check `ecc_queue` where `queue = input` and `topic = Snmp`. The payload returned `No response from agent within timeout 6000ms`.
3. **Root Cause:**
   The enterprise network security team had migrated the F5 appliances from SNMPv2c to SNMPv3 with SHA-256 and AES encryption. Discovery was attempting legacy SNMPv2 queries, failing authentication, and unable to parse the pool member IP addresses (`10.240.18.11:8443` and `10.240.18.12:8443`).

### Resolution Procedure
1. Created an **SNMPv3 Credential** record in `discovery_credentials` with the correct Authentication Protocol (SHA) and Privacy Protocol (AES-128).
2. Linked the credential to the specific management IP range of the F5 appliances.
3. Reran discovery on `Retail Mobile Banking`.
4. Service Mapping authenticated, retrieved pool members, and successfully discovered both downstream Apache Tomcat application servers within 90 seconds.

---

## 8. Best Practices and Antipatterns

### Best Practices
- **Implement CSDM Foundation First:** Establish the Business Service and Business Service Offering hierarchy prior to generating hundreds of discovered application services.
- **Tune Connection Ingestion:** Set sensible thresholds for traffic-based discovery. Filter out high-volume diagnostic or ephemeral monitoring connections (e.g., Dynatrace, Datadog agents) to prevent map clutter.
- **Use Dedicated Service Accounts:** Configure MID Server SSH/WMI credentials with strictly audited, read-only administrative access to configuration directories and process inspection utilities.
- **Enforce Consistent Naming:** Name application services with their functional scope and environment (e.g., `Core Banking Settlement - PROD`, `Claims Engine - UAT`).

### Antipatterns to Avoid
- **Treating Service Mapping as an Asset Scanner:** Never use Service Mapping to catalog every workstation or disconnected VM. Use Horizontal Discovery for asset population; use Service Mapping strictly for business-critical transaction flows.
- **Ignoring Entry Point Health:** Do not map entry points that point to stale staging URLs or transient developer workstations. Always use production VIPs, active DNS names, or official API gateway endpoints.
- **Allowing Unbounded Map Traversal:** Failing to configure boundary exclusion rules for enterprise message buses (e.g., Kafka clusters or enterprise service buses) can cause a single map to traverse the entire enterprise IT infrastructure, connecting hundreds of unrelated services.
