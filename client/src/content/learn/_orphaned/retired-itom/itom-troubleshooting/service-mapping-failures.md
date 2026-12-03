# Service Mapping Failures: Resolving Incomplete Maps, Redirection Loops, and Traversal Blocks

While Horizontal Discovery explores enterprise infrastructure in broad, disconnected horizontal sweeps, **Service Mapping** executes a surgical, top-down exploration. Starting from an authoritative business service **Entry Point** (such as an HTTPS URL, message queue, or database listener), Service Mapping traverses down the application stack—following actual runtime connections through load balancers, reverse proxies, web servers, middleware, and backend databases.

When a service map remains incomplete, ends prematurely in a generic endpoint, or is blocked by an uncredentialed network appliance, ITOM loses service-aware visibility. This guide provides an architectural methodology for diagnosing top-down mapping halts, breaking redirection loops, and debugging Pattern Designer connection sections.

---

## 1. The Top-Down Traversal Architecture

Service Mapping operates as a graph traversal algorithm. It executes patterns that possess two distinct operational sections:
1. **Identification Section:** Validates what the technology is and creates or updates the CI in the CMDB.
2. **Connection Section:** Queries runtime configuration files, listening ports, and active socket connections to determine the *next downstream endpoint* in the chain.

```mermaid
flowchart TD
    EP["Business Service Entry Point\n(e.g., https://checkout.company.com:443)"] --> LB["F5 BIG-IP / NetScaler / AWS ALB\n(VIP & Pool Members)"]
    
    LB -- Traversal Success --> Web["Web / Reverse Proxy Tier\n(NGINX / Apache HTTPD)"]
    LB -. Traversal Blocked .-> Block1["Halt: Uncredentialed Load Balancer\nCannot resolve Pool Members"]
    
    Web -- Traversal Success --> App["Application Server Tier\n(Tomcat / Node.js / Spring Boot)"]
    Web -. Traversal Blocked .-> Block2["Halt: HTTP 301/302 Redirect Loop\nInfinite URL Traversal Cycle"]
    
    App -- Traversal Success --> DB["Database Cluster\n(Oracle RAC / PostgreSQL / MongoDB)"]
    App -. Traversal Blocked .-> Block3["Halt: Custom Wrapper Script\nPattern cannot parse DB URL"]

    DB --> CompleteMap["Complete Service Map:\nsa_discovered_service (Green)"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    classDef step fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class EP,LB,Web,App,DB step;
    class CompleteMap ok;
    class Block1,Block2,Block3 fail;
```

### Critical Architecture Tables

| Table Name | System Table | Critical Fields | Operational Function |
| :--- | :--- | :--- | :--- |
| **Discovered Services** | `sa_discovered_service` | `name`, `operational_status`, `state`, `environment`, `error_status` | Master definition and operational health state of an application service. |
| **Service Elements** | `sa_service_element` | `service`, `configuration_item`, `element_type` | Links specific CIs into an application service topology. |
| **Endpoint Service Elements** | `sa_endpoint_service_element` | `service`, `endpoint`, `state` | Tracks the entry points and discovered connection endpoints. |
| **Service Mapping Log** | `sa_message_log` | `service_id`, `ci_id`, `message`, `severity`, `source` | Fine-grained operational log containing pattern execution tracebacks. |
| **HTTP Endpoints** | `cmdb_ci_endpoint_http` | `url`, `port`, `path` | Explicit configuration item class representing URL entry points. |

---

## 2. Top-Down Failure Modes & Diagnostic Protocols

### Failure Mode 1: Traversal Blocked at Intermediate Load Balancers
In enterprise topologies, the initial entry point URL almost always lands on a load balancer (F5 BIG-IP Local Traffic Manager, Citrix ADC, or AWS Application Load Balancer). 

**The Failure Mechanism:**
- If Service Mapping cannot authenticate to the load balancer via SNMP, SSH, or REST API, it cannot inspect the Virtual Server configuration.
- It fails to extract the underlying **Pool Members** (the private backend web server IP addresses).
- **Symptom on Map:** The service map terminates immediately at the load balancer or at a generic `cmdb_ci_endpoint_ip` node, and the web/application tiers never appear.

**Remediation Steps:**
1. Ensure the load balancer is successfully discovered by Horizontal Discovery first.
2. In F5 BIG-IP environments, verify the discovery service account has administrative access across **all partitions** (`Common` and custom customer partitions). If using SNMP, ensure SNMPv3 context engine access is granted.
3. For AWS ALBs, ensure the AWS credential has `elasticloadbalancing:DescribeTargetGroups` and `elasticloadbalancing:DescribeTargetHealth` permissions.
4. Manually re-evaluate the node in the Service Mapping workspace by clicking **Run Discovery**.

---

### Failure Mode 2: HTTP Port 80 to 443 Infinite Redirection Loops
A ubiquitous misconfiguration occurs when defining an HTTP entry point (e.g., `http://portal.company.com`).

```mermaid
sequenceDiagram
    autonumber
    participant SM as Service Mapping Engine
    participant Proxy as NGINX / Cloudflare

    SM->>Proxy: GET http://portal.company.com/ (Port 80)
    Proxy-->>SM: HTTP/1.1 301 Moved Permanently (Location: https://portal.company.com/)
    SM->>Proxy: GET https://portal.company.com/ (Port 443)
    Proxy-->>SM: HTTP/1.1 302 Found (Location: http://portal.company.com/login)
    SM->>Proxy: GET http://portal.company.com/login (Port 80)
    Note over SM,Proxy: Infinite Redirection Loop Detected!\nService Mapping halts traversal with error: MAX_REDIRECTS_EXCEEDED
```

**Diagnostic Protocol:**
1. Open the Discovered Service in **Service Mapping > Services**.
2. Click on the red or orange exclamation mark next to the entry point.
3. Check `sa_message_log` for the error signature:
   ```text
   Failed to explore endpoint: http://portal.company.com. 
   Reason: Maximum number of redirects (10) exceeded.
   ```
4. **Remediation:**
   - Change the Entry Point definition in `cmdb_ci_endpoint_http` to point directly to the authoritative HTTPS URL (`https://portal.company.com`), bypassing intermediate cleartext HTTP port 80 rewrite gates.
   - If URL rewriting is performed internally by an application gateway, configure the discovery property `sa.http.max_redirects` or configure the HTTP entry point pattern to stop following external redirection chains.

---

### Failure Mode 3: Custom Application Wrappers and Parsing Failures
Out-of-the-box discovery patterns are tailored to standard commercial distributions (e.g., stock Apache Tomcat, standalone PostgreSQL, or default WebLogic). Enterprise developers frequently deploy applications using proprietary shell wrappers, container entry points, or obfuscated JVM start scripts.

**The Symptom:**
The application server host is identified, but its outbound connection section fails to extract database connection strings or message broker queues, leaving the downstream database undiscovered.

**Pattern Designer Live Debug Session:**
1. Navigate to **Pattern Designer > Discovery Patterns**.
2. Search for the pattern governing the application tier (e.g., `Apache Tomcat`).
3. Click **Debug** and specify the target host and credential.
4. Expand the **Connection Section** (e.g., `Find DB connections`).
5. Step through the execution sequence:

```text
Step 1: Get Process command line -> Returns: "/bin/sh /usr/local/bin/start-app.sh"
Step 2: Parse configuration file -> FAILS! Pattern looking for: "/conf/server.xml"
        Actual file location: "/opt/custom_app/etc/application-prod.properties"
```

6. **Fixing the Pattern Step:**
   - Insert a conditional step that tests if custom properties exist:
   - Use the **Parse File** operation pointing to the custom config file.
   - Use a regular expression to extract the JDBC URL:
     ```regex
     jdbc:postgresql:\/\/([a-zA-Z0-9\.\-]+):([0-9]+)\/([a-zA-Z0-9_]+)
     ```
   - Store the extracted hostname in `$target_host` and port in `$target_port`.
   - Use the **Create Connection** operation with type `Connects to::Connected by`.

```mermaid
flowchart LR
    Debug["Pattern Designer Debug Mode"] --> Step1["Step: Read application-prod.properties"]
    Step1 --> Step2["Step: Regex Extract\nTarget Host: db-prod-01\nTarget Port: 5432"]
    Step2 --> Step3["Step: Create Connection Endpoint\n(cmdb_ci_endpoint_postgresql)"]
    Step3 --> Verified["Verified Live:\nDownstream DB node attached to map!"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef proc fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class Verified ok;
    class Debug,Step1,Step2,Step3 proc;
```

---

## 3. Real-World Troubleshooting Scenario

### Incident Context
The enterprise e-commerce checkout service (`sa_discovered_service: "Global E-Commerce Checkout"`) failed its production mapping validation. The map displayed the external entry point `https://shop.enterprise.com/checkout`, connected to an F5 BIG-IP load balancer, but abruptly terminated there. The map was missing 8 backend Apache Tomcat nodes, 4 microservices, and the PostgreSQL database cluster.

### Diagnostic Flow
1. **Inspecting the Service Mapping Canvas:**
   - Opened the service in the **Service Mapping Service Center**.
   - The F5 BIG-IP node showed a black warning box with the label: `Connection to target pool could not be resolved`.
2. **Reviewing `sa_message_log`:**
   - Filtered `sa_message_log` by `service_id = <sys_id>` and `severity = Error`.
   - Found:
     ```text
     Pattern: F5 BIG-IP - Local Traffic Manager
     Error: Step 14 'Get Virtual Server Pool Members' returned empty table.
     SNMP query to OID 1.3.6.1.4.1.3375.2.2.10.2.3.1 (ltmPoolMemberTable) returned: NO_SUCH_OBJECT.
     ```
3. **Investigating F5 Device & Credential Architecture:**
   - Logged into the F5 BIG-IP administration interface with the network engineering team.
   - The F5 deployment utilized partitioned multi-tenancy. The e-commerce VIP resided in a custom administrative partition: `/Partition_Ecommerce/`.
   - The SNMP user configured in ServiceNow's `discovery_credentials` only had access to the default `/Common/` partition. When the pattern queried the pool member table, the F5 kernel blocked access to all pools outside of `/Common`.
4. **Remediation & Resolution:**
   - In F5 BIG-IP, modified the SNMPv3 configuration to allow the discovery account access to `/Partition_Ecommerce/` by attaching a partition context mapping.
   - Alternatively, added an administrative REST credential (iControl REST API) to `discovery_credentials`, which supports multi-partition inspection across all virtual servers.
   - Returned to ServiceNow, opened the F5 node in the map, and clicked **Re-discover Element**.
   - Within 3 minutes, the F5 pattern parsed all 8 pool member IPs, traversed down to the Tomcat web nodes, parsed the database configurations, and rendered the complete 16-node application topology.

---

## 4. Best Practices & Antipatterns

| Operational Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Entry Point Selection** | Define entry points using exact, authoritative HTTPS URLs representing the production user gateway. | Defining arbitrary IP addresses or port 80 HTTP entry points that trigger complex redirects. |
| **Network Appliances** | Ensure all intermediate load balancers and reverse proxies have working, tested credentials before starting service mapping. | Attempting to map services top-down when network infrastructure is uncredentialed. |
| **Pattern Customization** | Extend out-of-the-box patterns using **Extension Sections** rather than modifying core Identification/Connection sections directly. | Editing core platform patterns, causing future ServiceNow family release upgrades to be skipped. |
| **Boundary Configuration** | Configure inclusion and exclusion rules on service definitions to prevent sprawling into enterprise-wide shared services (e.g. Active Directory). | Permitting service mapping to crawl unbounded across shared infrastructure, creating maps with 5,000+ nodes. |
| **Traffic-Based Discovery** | Combine pattern-based mapping with targeted TCP traffic-based connection harvesting (`sa_discovered_service.use_traffic`). | Relying exclusively on traffic-based discovery, which captures transient noise, backup traffic, and SSH admin sessions. |
