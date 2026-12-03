# Deep Dive into Service Mapping Patterns

## 1. Architectural Anatomy of a Service Mapping Pattern

In ServiceNow ITOM, a **Pattern** is an executable blueprint composed of sequential operational steps that interrogate a target system via a MID Server. While Discovery patterns focus primarily on cataloging a single Configuration Item (CI) and its host attributes, **Service Mapping Patterns** carry a dual responsibility:

1. **Identification Section:** Gathers attributes (version, install directory, configuration parameters, serial numbers) to uniquely classify the CI within the ServiceNow CMDB and satisfy Identification and Reconciliation Engine (IRE) rules.
2. **Connection Section:** Analyzes runtime configuration files, environment variables, command-line parameters, and active socket tables to discover outgoing downstream connections, effectively driving the top-down traversal to the next tier.

```
+------------------------------------------------------------------------------------+
|                         Service Mapping Pattern Anatomy                            |
|                                                                                    |
|  [ Basic Attributes ]                                                              |
|  - Pattern Name: Apache Kafka Broker                                               |
|  - CI Type: cmdb_ci_appl_kafka                                                     |
|                                                                                    |
|  +------------------------------------------------------------------------------+  |
|  | 1. Identification Section: "Identify Kafka Broker"                           |  |
|  |    Step 1: Match process name 'kafka.Kafka'                                  |  |
|  |    Step 2: Read /opt/kafka/config/server.properties                          |  |
|  |    Step 3: Extract broker.id, log.dirs, version                              |  |
|  |    Step 4: Set CI attributes on cmdb_ci_appl_kafka                           |  |
|  +------------------------------------------------------------------------------+  |
|                                                                                    |
|  +------------------------------------------------------------------------------+  |
|  | 2. Connection Section: "Connect to Zookeeper / Schema Registry"              |  |
|  |    Step 1: Parse zookeeper.connect=zk01.corp:2181,zk02.corp:2181             |  |
|  |    Step 2: Parse schema.registry.url=http://schema.corp:8081                 |  |
|  |    Step 3: Transform hostnames to IP addresses                               |  |
|  |    Step 4: Execute "Create Connection" -> Creates child entry points         |  |
|  +------------------------------------------------------------------------------+  |
|                                                                                    |
|  +------------------------------------------------------------------------------+  |
|  | 3. Extension Section (Safe Customization): "Extract Custom Auth Cluster"     |  |
|  |    (Executes without modifying baseline OOTB identification/connection)     |  |
|  +------------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------------+
```

---

## 2. Identification Sections vs. Connection Sections

A clear distinction between Identification and Connection operations is required when building resilient patterns:

| Dimension | Identification Section | Connection Section |
| :--- | :--- | :--- |
| **Primary Goal** | Instantiate and populate the host application CI in the CMDB | Identify target IP, port, and protocol of downstream CIs |
| **Target CI Class** | The current CI (e.g. `cmdb_ci_app_server_tomcat`) | Downstream target CI or Entry Point (`sa_entry_point`) |
| **Key Execution Steps** | `Get Process`, `Parse File`, `WMI Query`, `Match` | `Parse File`, `Parse Table (netstat)`, `Create Connection` |
| **IRE Involvement** | Directly evaluated by IRE identification rules | Indirect; registers downstream target coordinates |
| **Execution Precedence** | Must succeed before Connection Sections execute | Executes only after Identification Section completes successfully |
| **Failure Behavior** | Map halts; CI shows error status on map canvas | Current CI is mapped, but downstream branch remains unmapped |

---

## 3. Creating Outgoing Connections in Pattern Designer

The cornerstone of top-down discovery is the **Create Connection** step. This step instructs the Service Mapping engine to spawn a new child endpoint in `sa_endpoint_discovered`, prompting discovery to recurse down to the next tier.

```mermaid
flowchart TD
    A["Pattern Execution on Tomcat App Server"] --> B["Step: Parse File 'context.xml'"]
    B --> C["Regex Extraction produces:<br/>$db_host = '10.20.5.15'<br/>$db_port = '5432'"]
    C --> D["Step: Create Connection"]
    
    subgraph Step_Parameters ["Create Connection Parameters"]
        D1["Target Host: $db_host"]
        D2["Target Port: $db_port"]
        D3["Connection Type: Application (TCP)"]
        D4["Relationship: Connects to::Connected by"]
    end
    
    D --> Step_Parameters
    Step_Parameters --> E["Engine Registers Child Endpoint in sa_endpoint_discovered"]
    E --> F["Engine Dispatches Discovery for 10.20.5.15:5432 to MID Server"]
```

### Pattern Variable Syntax and Conventions

Pattern Designer uses a unified scripting and variable syntax:

- `$process.executable_path`: The full binary path of the running process detected on the host.
- `$process.command_line`: The complete command-line string (including all runtime flags like `-Dspring.config.location=...`).
- `$process.pid`: Process ID assigned by the OS kernel.
- `${table_name[index].column_name}`: Accesses tabular data resulting from file parsing, SQL execution, or command output.
- Custom Scalar Variables: Defined on the fly using `$variable_name` syntax (e.g., `$target_db_ip`, `$listen_port`).

---

## 4. Debugging Patterns Against Live Entry Points

The **Pattern Debugger** provides real-time, interactive execution against a target host via an active MID Server:

```
+-----------------------------------------------------------------------------------+
| Pattern Debugger - [ Apache Tomcat on 10.100.4.15:8080 ]                          |
+-----------------------------------------------------------------------------------+
| Step List                       | Step Details & Variable Watch Window            |
|---------------------------------+-------------------------------------------------|
| [x] 1. Match Process            | Variable: $process.pid = 4120                   |
| [x] 2. Get server.xml           | Variable: $server_xml = "<Server port=..."      |
| [x] 3. Parse HTTP Connector     | Variable: $http_port = 8080                     |
| [->] 4. Parse JDBC Resource     | Step Type: Parse File (Regex)                   |
| [ ] 5. Create Connection to DB  | Status: RUNNING                                 |
|                                 | Matched Lines: 1                                |
|                                 | $db_url = "jdbc:oracle:thin:@10.200.8.10:1521"  |
|                                 | $db_host = "10.200.8.10"                        |
|                                 | $db_port = "1521"                               |
+-----------------------------------------------------------------------------------+
```

### Step-by-Step Debugging Workflow
1. In ServiceNow, navigate to **Pattern Designer > Discovery Patterns**.
2. Open the targeted pattern (e.g., `Apache Tomcat`).
3. Click **Debug**.
4. In the Debug dialogue, select:
   - **MID Server:** Select an active MID server with network reachability to the target.
   - **Host / IP:** Enter the live application host IP (e.g., `10.100.4.15`).
   - **Service Mapping Entry Point:** Select the test entry point (e.g., `http://10.100.4.15:8080`).
5. Click **Connect-Sync**.
6. Step through the pattern execution sequentially. Examine the **Variable Watch** pane to verify string extractions, table structures, and connection parameters before saving changes.

---

## 5. Safe Pattern Customization: Extension Sections

A severe operational risk in ServiceNow ITOM maintenance is modifying baseline **Out-of-the-Box (OOTB)** patterns directly. Upgrading to a new ServiceNow release (e.g., Vancouver to Washington DC to Xanadu) flags customized OOTB patterns as skipped records, blocking critical vendor improvements and security fixes.

```
       [ Upstream ServiceNow Store / Platform Upgrade ]
                             |
             +---------------+---------------+
             |                               |
             v                               v
    [ Modified OOTB Pattern ]     [ Pattern with Extension Section ]
    Result: SKIPPED UPGRADE       Result: UPGRADED SEAMLESSLY
    - Custom logic blocks patch   - Vendor updates baseline steps
    - Broken discovery rules      - Custom logic preserved in extension
```

### Implementing Extension Sections

ServiceNow provides **NDL Extension Sections** to avoid this issue:

1. Never edit baseline steps in the `Identification Section` or `Connection Section`.
2. Scroll to the **Extension Sections** related list on the pattern record.
3. Click **New**.
4. Define your custom logic (e.g., parsing proprietary corporate configuration files or custom authentication brokers).
5. The ServiceNow engine automatically appends the Extension Section execution to the end of the baseline flow during discovery runs, ensuring complete upgrade immunity.

---

## 6. Key ITOM Architecture Tables

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sa_pattern` | Discovery Patterns | Master table storing pattern definitions and metadata. |
| `sa_pattern_prepost_script` | Pattern Pre/Post Scripts | Scripts executed before/after pattern triggers to manipulate inputs. |
| `sa_pattern_extension` | Pattern Extensions | Tracks custom extension blocks appended to baseline patterns. |
| `sa_entry_point_type` | Entry Point Types | Definitions of entry point categories and required parameters. |
| `sa_endpoint_discovered` | Discovered Endpoints | Temporary and permanent endpoints populated by `Create Connection` steps. |

---

## 7. Practical Configuration Walkthrough: Building an Outgoing Connection

Here is the exact procedure to add a custom outgoing connection step in Pattern Designer:

1. **Open the Pattern in Edit Mode:**
   - Navigate to **Pattern Designer > Discovery Patterns**.
   - Open `Nginx Reverse Proxy`.
2. **Add an Extension Section:**
   - Under **Extension Sections**, click **Add Section**.
   - Name: `Extract Custom Microservice Forwarding`.
3. **Add Step 1: Read Configuration File:**
   - Set **Operation:** `Get File`.
   - File Path: `/etc/nginx/conf.d/microservices.conf`.
   - Output Variable: `$ms_conf`.
4. **Add Step 2: Parse Target Endpoints:**
   - Set **Operation:** `Parse File`.
   - Parsing Method: `Regex`.
   - Input: `$ms_conf`.
   - Regular Expression: `proxy_pass\s+http:\/\/([a-zA-Z0-9\.\-]+):([0-9]+);`
   - Capture to Table:
     - Field `host`: Group `1`
     - Field `port`: Group `2`
   - Destination Table: `$downstream_targets`.
5. **Add Step 3: Loop and Create Connection:**
   - Set **Operation:** `Create Connection`.
   - Select: **Connect by Table**.
   - Table Name: `$downstream_targets`.
   - Host Column: `host`.
   - Port Column: `port`.
   - Connection Type: `Application (TCP)`.
   - Relationship Type: `Connects to::Connected by`.
6. **Save and Test:**
   - Click **Save**.
   - Execute in **Pattern Debugger** to verify that `$downstream_targets` populates correctly and spawns the target child endpoints.

---

## 8. Real-World Troubleshooting Scenario: Pattern Fails to Extract Downstream DB IP

### Problem Statement
An application service map for an enterprise Claims Management system successfully identified the Java Spring Boot application server (`claims-srv-01`), but failed to discover the downstream Oracle database. The service map displayed the Tomcat CI as a terminal node with no outgoing arrows.

### Diagnostic Investigation
1. **Analyze Pattern Logs in `sa_message_log`:**
   Found: `Step 'Parse Spring Datasource' in pattern 'Spring Boot Application' returned empty match for variable $db_host`.
2. **Review Configuration on Target Host:**
   Logged into `claims-srv-01` and inspected the runtime properties.
   Found `/opt/claims/config/application.yml`:
   ```yaml
   spring:
     datasource:
       url: ${DATABASE_JDBC_URL}
   ```
   The database URL was not hardcoded in the YAML file; it was injected dynamically via a container environment variable at runtime.
3. **Root Cause:**
   The baseline pattern attempted to parse the JDBC URL directly from the static YAML text file. Because the application was deployed using modern 12-factor configuration practices, the file contained only a variable placeholder (`${DATABASE_JDBC_URL}`). The pattern did not inspect the runtime environment variables of the running Linux process.

### Resolution Procedure
1. Created an **Extension Section** named `Extract Environment JDBC Variables`.
2. Added a step using the **Execute Command** operation over SSH:
   ```bash
   strings /proc/${process.pid}/environ | grep DATABASE_JDBC_URL
   ```
3. Extracted output: `DATABASE_JDBC_URL=jdbc:oracle:thin:@10.160.22.80:1521/CLAIMSPROD`.
4. Added a **Parse String (Regex)** step:
   - Regex: `DATABASE_JDBC_URL=jdbc:oracle:thin:@([0-9\.]+):([0-9]+)\/([a-zA-Z0-9_]+)`
   - Extracted: `$target_host = "10.160.22.80"`, `$target_port = "1521"`.
5. Added a **Create Connection** step using `$target_host` and `$target_port`.
6. Reran discovery on the Claims Management service. The Oracle database was discovered, classified, and linked to the Spring Boot application server within 40 seconds.

---

## 9. Best Practices and Antipatterns

### Best Practices
- **Always Isolate Custom Logic in Extension Sections:** Never overwrite or alter baseline OOTB steps. Use Extension Sections to ensure smooth family upgrades without upgrade review conflicts.
- **Support Dynamic Configuration Injection:** Modern applications use environment variables (`/proc/<pid>/environ` or system environment), Consul, and Kubernetes ConfigMaps. Design pattern steps to inspect process memory when static files yield template placeholders.
- **Normalize Fully Qualified Domain Names (FQDNs):** Always resolve hostnames returned by configuration files (e.g., `db-cluster.internal.local`) to canonical IP addresses before creating connections, ensuring proper reconciliation in IRE.

### Antipatterns to Avoid
- **Hardcoding Port Assumptions:** Never assume a database runs on its standard default port (e.g., assuming Oracle is always `1521` or PostgreSQL is `5432`). Always parse the active configuration or socket table.
- **Ignoring Process Paths:** Searching entire file systems (e.g., `find / -name application.properties`) during pattern execution causes extreme disk I/O and process timeouts. Always anchor configuration lookups to `${process.executable_path}`.
- **Creating Unvalidated Static Connections:** Never trigger `Create Connection` with hardcoded fallback IP addresses when parsing fails. If a configuration cannot be parsed, log an informative warning rather than creating phantom CMDB relationships.
