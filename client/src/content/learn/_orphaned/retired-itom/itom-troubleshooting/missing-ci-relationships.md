# Missing CI Relationships: Debugging cmdb_rel_ci, Process Classifiers, and Connection Tables

A Configuration Management Database without relationships is merely an unlinked asset list. The core intelligence of ServiceNow ITOM—powering Automated Change Risk calculation, Event Management root-cause blast radius analysis, and Service Mapping dependency trees—relies entirely on the **CI Relationship table** (`cmdb_rel_ci`).

When horizontal discovery runs but fails to link running software to the host computer (`Runs on::Runs`), or fails to establish TCP interconnectivity between web tiers and database clusters (`Connects to::Connected by`), the digital twin is fractured. This guide explains how relationships are generated, why they fail to populate, and how to systematically diagnose missing topology links.

---

## 1. The Relationship Generation Architecture

ServiceNow builds CI relationships through three distinct discovery mechanisms:

1. **Host-to-Hardware Containment (Containment/Hosting Rules):** Automatic hierarchical relationships linking virtual machines to hypervisors, disk partitions to computers, and network interfaces to chassis.
2. **Process Classification (Running Software Binding):** Triggered when the MID Server inspects active processes (`ps -ef` or `Get-WmiObject Win32_Process`) and matches an active process against **Process Classifiers** (`discovery_classy_proc`).
3. **Network Connection Harvesting (TCP Dependency Mapping):** The MID Server inspects open listening ports and active sockets (`netstat`, `lsof`, `ss`, `Get-NetTCPConnection`) to infer connections between separate CIs.

```mermaid
flowchart TD
    subgraph Host_Discovery ["Host Discovery (Hardware & OS)"]
        ExploreHost["Discover Host Computer\n(e.g., Linux Server 'app-srv-01')"]
        CaptureProc["Capture Running Process Table\n(Command Line, Arguments, PID)"]
        CaptureTCP["Capture Network Sockets\n(Listening Ports, Active TCP Connections)"]
        ExploreHost --> CaptureProc & CaptureTCP
    end

    subgraph Process_Matching ["Process Classification"]
        CaptureProc --> MatchClassy{"Matches record in\ndiscovery_classy_proc?"}
        MatchClassy -- No --> IgnoreProc["Process Ignored\n(No Application CI Created)"]
        MatchClassy -- Yes --> LaunchPattern["Launch Application Pattern / Probe\n(e.g., Apache Tomcat, Oracle DB)"]
        LaunchPattern --> CreateAppCI["Insert/Update Application CI\n(cmdb_ci_appl descendant)"]
        CreateAppCI --> CreateRel1["Create Relationship:\nApp CI 'Runs on::Runs' Host Server"]
    end

    subgraph TCP_Matching ["Network Connection Matching"]
        CaptureTCP --> CheckNetProps{"TCP Connection\nProperties Enabled?"}
        CheckNetProps -- Yes --> MatchEndpoints["Match Remote IP/Port\nto Known CMDB CI"]
        MatchEndpoints --> CreateRel2["Create Relationship:\nApp CI 'Connects to::Connected by' Target CI"]
        CheckNetProps -- No --> DiscardSockets["TCP Sockets Dropped\nNo Cross-Host Relationships"]
    end

    CreateRel1 & CreateRel2 --> CMDB_Rel["cmdb_rel_ci\n(Authoritative Relationship Graph)"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    classDef step fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class CreateRel1,CreateRel2,CMDB_Rel ok;
    class IgnoreProc,DiscardSockets fail;
    class Host_Discovery,Process_Matching,TCP_Matching,ExploreHost,CaptureProc,CaptureTCP,MatchClassy,LaunchPattern,CreateAppCI,CheckNetProps,MatchEndpoints step;
```

### Critical Architecture Tables

| Table Name | System Table | Critical Fields | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **CI Relationships** | `cmdb_rel_ci` | `parent`, `child`, `type`, `connection_strength` | The operational core storing all directional dependency edges. |
| **Relationship Types** | `cmdb_rel_type` | `parent_descriptor`, `child_descriptor` | Defines semantics (e.g., `Runs on::Runs`, `Depends on::Used by`). |
| **Process Classifiers** | `discovery_classy_proc` | `process_name`, `condition`, `target_table`, `pattern` | Rules matching running process parameters to trigger application patterns. |
| **TCP Connection Table** | `discovery_net_arp_table` | `ip_address`, `mac_address`, `interface` | Low-level ARP data used to resolve layer 2/3 connections. |
| **Discovery Patterns** | `discovery_pattern` | `name`, `cpt_payload`, `ci_type` | Pattern scripts containing explicit `Create Relation` operations. |

---

## 2. Root Causes of Missing Relationships

### Root Cause 1: Missing or Overly Specific Process Classifiers
When an application server (e.g., Apache Kafka, NGINX, or a custom microservice) runs on a discovered server, it will not instantiate a CI in `cmdb_ci_appl` unless an active process classifier matches its process string.

**Common Pitfalls:**
- **Custom Wrapper Scripts:** A Java application is launched via an enterprise wrapper script (`/opt/company/run_service.sh`) rather than standard `java -jar`. The discovery classifier looking for `process_name = java` fails if the process name is masked or truncated by the OS.
- **Regex Arguments Mismatch:** The classifier checks for parameter `-Dapp.name=OrderService`, but a developer changed the configuration parameter to `-Dapplication=OrderService`.
- **Result:** The host computer is discovered, but no application CI is created, and no `Runs on::Runs` relationship is generated.

### Root Cause 2: Disabled TCP Connection Harvesting
To protect MID Server performance on high-density networks, ServiceNow allows administrators to disable TCP connection probing. 

If the following properties are disabled, ServiceNow will discover server hardware and software applications in complete isolation, never establishing the cross-host network relationships (`Connects to::Connected by`):
- `mid.discovery.explore_process_connections` (Default: `true`)
- `glide.discovery.explore_network_interfaces` (Default: `true`)

Furthermore, modern Linux security profiles (SELinux, AppArmor) or non-root discovery accounts without `sudo` access will fail to run `netstat -tlpn` or `ss -tupn`, returning empty socket tables.

### Root Cause 3: Dynamic CI Reclassification Wiping Relationships
When a server's discovered attributes change (e.g., an endpoint previously classified as a generic `cmdb_ci_computer` is upgraded to `cmdb_ci_win_server` or `cmdb_ci_esx_server`), ServiceNow executes a **reclassification**.
- If the reclassification moves across disparate class hierarchies, legacy relationships where the CI was the parent or child can be severed if the target relationship type is constrained by metadata rules.
- Custom business rules operating on `cmdb_ci` tables often intercept insert/update operations and fail to cascade old relationship pointers to the reclassified record.

---

## 3. Step-by-Step Diagnostic & Remediation Flow

### Step 1: Validating Process Classifiers
1. Open the target host's Discovery Status (`discovery_status`).
2. Drill into **ECC Queue** and locate the input payload for the `Process - Active Processes` probe (or `UNIX - Get Process Details`).
3. Download and inspect the XML/JSON payload. Search for the process command line of the target application (e.g., `postgres`, `mongod`, `catalina`).
4. Navigate to **Discovery Definition > CI Classification > Processes** (`discovery_classy_proc.list`).
5. Verify whether a classifier exists for that process name.
6. Test your condition using the parameters captured in the ECC Queue payload:

```javascript
// Verification logic executed by ServiceNow Process Classifier
// Ensure both process_name and parameters match your regex
var processName = "java";
var commandLine = "/usr/bin/java -Xmx4096m -Dspring.profiles.active=prod -jar /app/payment-service.jar";

var regex = /-Dspring\.profiles\.active=prod.*payment-service\.jar/;
if (regex.test(commandLine)) {
    gs.info('Match found! Pattern should trigger.');
} else {
    gs.warn('Classifier condition failed to match process command line.');
}
```

### Step 2: Debugging Patterns Using Pattern Designer Live Debug
If an application is classified, but the pattern fails to link downstream components (e.g., databases, web servers, or SAN storage):

1. Navigate to **Pattern Designer > Discovery Patterns** (`discovery_pattern.list`).
2. Open the pattern (e.g., `PostgreSQL on Linux`).
3. Click the UI Action **Debug**.
4. In the Debug dialog, provide:
   - **MID Server:** Select a MID Server with network line-of-sight.
   - **Host IP:** The target server's IP address.
   - **Credential:** The appropriate administrative credential.
5. Step through the **Identification Sections**.
6. Inspect the step where the **Create Relation** operation executes:
   - Verify that both the parent CI (`$cmdb_ci_appl`) and child CI (`$target_host`) variables contain valid, populated attributes.
   - Ensure the relationship type (e.g., `Runs on::Runs`) exists in `cmdb_rel_type`. If either variable contains an empty sys_id or unpopulated class name, the relationship operation silently skips without throwing a fatal exception.

```mermaid
sequenceDiagram
    autonumber
    participant MID as MID Server
    participant Target as Linux Host
    participant Pattern as Pattern Engine
    participant CMDB as cmdb_rel_ci

    MID->>Target: Execute 'ss -tupn' & 'ps -ef'
    Target-->>MID: Raw TCP Socket & Process Table
    MID->>Pattern: Submit Execution Context to Pattern Engine
    Pattern->>Pattern: Step: Filter process matching 'payment-service.jar'
    Pattern->>Pattern: Step: Resolve listening port (8443)
    Pattern->>Pattern: Step: Parse DB connection string from application.yml
    Pattern->>Pattern: Operation: Create Relation (App -> DB Server)
    Pattern->>CMDB: Write Relationship: payment-service 'Connects to::Connected by' db-prod-01
    Note over CMDB: Relationship registered & visible in Dependency View
```

---

## 4. Real-World Troubleshooting Scenario

### Incident Context
An automated retail banking application service (`sa_discovered_service`) presented a broken topology map. The application server tier (`cmdb_ci_app_server_tomcat`) appeared in isolation, completely detached from the underpinning Oracle RAC database cluster (`cmdb_ci_oracle_db`). Consequently, when an unplanned database failover occurred, Event Management failed to flag an impact on the customer-facing core banking service.

### Diagnostic Protocol
1. **Verifying Relationship Existence:**
   - Navigated to `cmdb_rel_ci.list` filtering by `parent.name = "Tomcat-CoreBanking"` and `child.name = "ORCL-RAC-NODE01"`.
   - Query returned **0 records**.
2. **Inspecting Discovery Process Classifiers:**
   - Checked the Tomcat host: the application was classified properly, and its CI existed in `cmdb_ci_app_server_tomcat`.
   - The missing link was the TCP dependency edge (`Connects to::Connected by`).
3. **MID Server & Host Socket Triangulation:**
   - Logged into the Tomcat server host via SSH. Ran `netstat -antp | grep 1521`.
   - Confirmed active TCP ESTABLISHED connections between the Tomcat server and Oracle DB on port `1521`.
   - Inspected the MID Server configuration: `mid.discovery.explore_process_connections` was set to `true`.
   - Navigated to the ECC Queue input for `Network Connections` on the Tomcat host. The raw payload showed an empty `<connections>` XML tag.
4. **Root Cause Analysis:**
   - Inspected Linux permissions on the Tomcat host. The discovery account `svc_snow` lacked sudo rights to execute `/usr/sbin/ss` and `/bin/netstat`.
   - Because the commands were executed without elevated privileges, the Linux kernel redacted socket inodes belonging to other service accounts (the `oracle` and `tomcat` system users), returning only sockets owned directly by `svc_snow`.
5. **Resolution:**
   - Updated `/etc/sudoers` on the target host to include:
     ```text
     svc_snow ALL=(ALL) NOPASSWD: /usr/sbin/ss, /bin/netstat
     ```
   - Updated the Linux discovery pattern to invoke `sudo ss -tupn`.
   - Re-executed Discovery. The `Network Connections` probe captured the active socket to port `1521`, resolved the destination IP to `ORCL-RAC-NODE01`, and created the `Connects to::Connected by` record in `cmdb_rel_ci`.
   - Re-synchronized Service Mapping; the core banking service map instantly turned green with full end-to-end dependency tracking.

---

## 5. Best Practices & Antipatterns

| Category | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Process Regex Tuning** | Use anchor tags (`^`, `$`) and precise argument matching in `discovery_classy_proc` to prevent broad accidental matches. | Creating broad process classifiers that match generic binary names (e.g. `python` or `node`) without checking runtime parameters. |
| **TCP Harvesting Overhead** | Limit TCP connection harvesting to designated subnets hosting core business applications. | Running unrestricted socket sweeps across edge user VDI subnets, generating millions of transient client connections in `cmdb_rel_ci`. |
| **Relationship Types** | Always adhere to out-of-the-box CSDM-approved relationship types (`Runs on::Runs`, `Depends on::Used by`, `Contains::Contained by`). | Creating custom relationship type definitions that bypass platform business logic and dependency visualization models. |
| **Pattern Variable Validation** | Use Pattern Designer's **Precondition** and **If conditions** to confirm that parent/child CIs exist before calling `Create Relation`. | Calling `Create Relation` with empty or null string variables, generating corrupt or orphaned relationship records. |
| **Reclassification Safety** | Test class changes in sub-production; ensure identifier rules do not alter the CI's fundamental `sys_class_name` unexpectedly. | Allowing dynamic discovery to repeatedly swap CIs between parent and child classes, corrupting relational hierarchy. |
