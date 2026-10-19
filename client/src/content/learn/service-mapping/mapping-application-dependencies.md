# Mapping Application Dependencies Across Multi-Tier Architectures

## 1. Enterprise Multi-Tier Application Architecture

Modern enterprise applications rarely run on a single monolithic virtual machine. Instead, they are distributed across multi-tiered, resilient, high-availability architectures spanning on-premises datacenters, public cloud enclaves, and container orchestrators.

A classic enterprise application topology comprises three fundamental operational tiers:

```
[ Tier 1: Web & Ingress Tier ]
  - External DNS / Edge CDN (Cloudflare / Akamai)
  - Hardware & Cloud Load Balancers (F5 BIG-IP, AWS ALB, Nginx Reverse Proxy)
  - SSL/TLS Termination, WAF filtering, and HTTP reverse proxy routing
          |
          | HTTP/2, gRPC, or Reverse Proxy Pass (e.g. proxy_pass http://app_cluster:8080)
          v
[ Tier 2: Application & Business Logic Tier ]
  - Application Servers & Microservices (Apache Tomcat, Spring Boot, Node.js, WebLogic)
  - Container Platforms (Docker daemon, Kubernetes Pods, OpenShift worker nodes)
  - In-Memory Cache (Redis clusters, Memcached nodes)
          |
          | JDBC, ODBC, or TCP (e.g. jdbc:oracle:thin:@scan-db:1521/ORCL)
          v
[ Tier 3: Data & Persistence Tier ]
  - Relational Databases (Oracle RAC / Data Guard, Microsoft SQL Server AlwaysOn, PostgreSQL)
  - NoSQL & Distributed Storage (MongoDB, Apache Cassandra, AWS DynamoDB)
  - Enterprise Message Queues (IBM MQ, Apache Kafka, RabbitMQ)
```

Top-Down Service Mapping must track and validate connections across each tier boundary, interpreting configurations, discovering load balancer pools, and linking physical or virtual CIs into an unbroken directed graph.

---

## 2. Multi-Tier Dependency Mapping Flow

The following Mermaid diagram illustrates how ServiceNow Service Mapping traverses through an enterprise 3-tier architecture:

```mermaid
flowchart TD
    subgraph Tier1 ["Tier 1: Ingress & Load Balancing"]
        EP["Entry Point URL: https://orders.retail.com"] --> ALB["AWS Application Load Balancer<br/>(cmdb_ci_lb_service)"]
        ALB -->|Routes to Target Group| NGINX1["Nginx Proxy 01<br/>(cmdb_ci_web_server)"]
        ALB -->|Routes to Target Group| NGINX2["Nginx Proxy 02<br/>(cmdb_ci_web_server)"]
    end

    subgraph Tier2 ["Tier 2: Application Microservices"]
        NGINX1 -->|proxy_pass :8080| TOMCAT1["Tomcat Order Service 01<br/>(cmdb_ci_app_server_tomcat)"]
        NGINX2 -->|proxy_pass :8080| TOMCAT2["Tomcat Order Service 02<br/>(cmdb_ci_app_server_tomcat)"]
        TOMCAT1 -->|TCP :6379| REDIS["Redis Session Cache<br/>(cmdb_ci_cache_redis)"]
        TOMCAT2 -->|TCP :6379| REDIS
    end

    subgraph Tier3 ["Tier 3: Database & Storage"]
        TOMCAT1 -->|JDBC :1521| ORA_P["Oracle Primary Instance<br/>(cmdb_ci_db_instance)"]
        TOMCAT2 -->|JDBC :1521| ORA_P
        ORA_P -.->|Data Guard Replication| ORA_S["Oracle Standby Instance<br/>(cmdb_ci_db_instance)"]
    end
```

---

## 3. Configuration File Parsing: Extracting Runtime Connections

While traffic-based discovery inspects transient network sockets, **Pattern-Based Configuration File Parsing** is the gold standard for deterministic dependency mapping. Configuration files declare intended application architecture regardless of whether transactions are flowing through the socket at that precise second.

```
+-----------------------------------------------------------------------------------+
| Host File System                                                                  |
| /opt/retail/app/config/application.properties                                     |
|                                                                                   |
| spring.datasource.url=jdbc:postgresql://postgres-ha.prod.internal:5432/orderdb   |
| spring.redis.host=redis-cluster.prod.internal                                     |
| spring.redis.port=6379                                                            |
+-----------------------------------------------------------------------------------+
                                     |
                                     | MID Server reads file via SSH
                                     v
+-----------------------------------------------------------------------------------+
| ServiceNow Pattern Designer Regex Extraction Step                                 |
|                                                                                   |
| Regex: jdbc:postgresql:\/\/([a-zA-Z0-9\.\-]+):([0-9]+)\/([a-zA-Z0-9_]+)           |
|                                                                                   |
| Captured Pattern Variables:                                                       |
|   $db_host = "postgres-ha.prod.internal"                                          |
|   $db_port = "5432"                                                               |
|   $db_name = "orderdb"                                                            |
+-----------------------------------------------------------------------------------+
                                     |
                                     | Engine triggers "Create Connection" step
                                     v
+-----------------------------------------------------------------------------------+
| ServiceNow CMDB Identification Engine (IRE)                                       |
| Creates child endpoint: postgres-ha.prod.internal:5432                             |
| Traverses to target database host and builds CI relationship in cmdb_rel_ci       |
+-----------------------------------------------------------------------------------+
```

### Common Configuration Targets and Extraction Patterns

Here are the standard configuration files and regular expressions used to map enterprise dependencies:

#### 1. Nginx Reverse Proxy (`/etc/nginx/nginx.conf` or `/etc/nginx/conf.d/*.conf`)
- **Directives:** `proxy_pass http://<host>:<port>;` or `upstream backend_cluster { server <host>:<port>; }`
- **Regex Extraction:**
  ```regex
  proxy_pass\s+https?:\/\/([a-zA-Z0-9\.\-]+)(?::([0-9]+))?
  ```

#### 2. Java / Spring Boot (`application.properties` or `application.yml`)
- **Directives:** `spring.datasource.url=jdbc:oracle:thin:@//<host>:<port>/<service>`
- **Regex Extraction:**
  ```regex
  jdbc:oracle:thin:@\/\/(.+?):(\d+)\/(\w+)
  ```

#### 3. Apache Tomcat (`/conf/context.xml` or `/conf/server.xml`)
- **Directives:** `<Resource url="jdbc:mysql://<dbhost>:3306/<dbname>" ... />`
- **XPath / Regex Parsing:** Extracts `url` attribute and decodes JDBC parameters.

---

## 4. CI Relationships: Containment vs. Connectivity in `cmdb_rel_ci`

ServiceNow differentiates between structural containment (where a CI lives) and operational connectivity (how CIs communicate):

| Relationship Type Name | Parent CI Class | Child CI Class | Architectural Meaning |
| :--- | :--- | :--- | :--- |
| `Connects to::Connected by` | `cmdb_ci_appl` (e.g. Tomcat) | `cmdb_ci_db_instance` | Operational runtime dependency between software tiers. |
| `Runs on::Runs` | `cmdb_ci_appl` | `cmdb_ci_server` | Software process running on an underlying operating system. |
| `Hosted on::Hosts` | `cmdb_ci_server` | `cmdb_ci_vm_instance` | Virtual machine running on a hypervisor or cloud tenant. |
| `Routes to::Routed by` | `cmdb_ci_lb_service` | `cmdb_ci_web_server` | Load balancer distributing traffic to web pool members. |
| `Members of::Contains` | `cmdb_ci_database` | `cmdb_ci_db_instance` | High-availability database cluster node relationship. |

---

## 5. Key ITOM Architecture Tables

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `cmdb_rel_ci` | CI Relationships | Physical table storing all parent-child relationships and types. |
| `sa_pattern` | Discovery Patterns | Holds discovery pattern execution definitions. |
| `sa_pattern_prepost_script` | Pattern Pre/Post Scripts | Custom scripts that execute before or after pattern execution to enrich parameters. |
| `cmdb_ci_lb_service` | Load Balancer Service | Represents virtual servers and VIPs on hardware or cloud balancers. |
| `cmdb_ci_lb_pool` | Load Balancer Pool | Groups backend target servers receiving load balancer traffic. |
| `cmdb_ci_endpoint` | Configuration Item Endpoint | Tracks target network sockets and connection references. |

---

## 6. Practical Configuration Walkthrough: Parsing a Database Connection in Pattern Designer

To teach ServiceNow to map an outgoing connection from a custom Spring Boot microservice to a downstream database:

1. **Open Pattern Designer:**
   - Navigate to **Pattern Designer > Discovery Patterns**.
   - Open the pattern for your application (e.g., `Custom Spring Boot Microservice`).
2. **Access the Connection Section:**
   - In the right-hand panel, click on **Connection Sections**.
   - Click **Add Section** and name it: `Connect to Database`.
3. **Step 1: Get Application Configuration File:**
   - Add step: **Get File**.
   - File Path: `${process.executable_path}/../config/application.properties`.
   - Output Variable: `$config_file_content`.
4. **Step 2: Parse JDBC URL via Regular Expression:**
   - Add step: **Parse File**.
   - Input Variable: `$config_file_content`.
   - Parser: `Regex`.
   - Expression: `spring\.datasource\.url=jdbc:postgresql:\/\/([a-zA-Z0-9\.\-]+):([0-9]+)\/([a-zA-Z0-9_\-]+)`
   - Destination Variables:
     - Group 1 -> `$db_target_host`
     - Group 2 -> `$db_target_port`
     - Group 3 -> `$db_instance_name`
5. **Step 3: Create Outgoing Connection:**
   - Add step: **Create Connection**.
   - Target Host: `$db_target_host`.
   - Target Port: `$db_target_port`.
   - Connection Type: `Application (TCP)`.
   - Relationship Type: `Connects to::Connected by`.
6. **Save and Publish:**
   - Click **Save**, then **Publish** to deploy the pattern to the active MID Server cache.

---

## 7. Real-World Troubleshooting Scenario: Load Balancer Pool Members Drop from Map

### Problem Statement
An application service map for an enterprise eCommerce checkout pipeline displayed an F5 BIG-IP Load Balancer, but stopped abruptly at the VIP. The 4 backend Apache web servers (`web-node-01` through `web-node-04`) were missing from the service map, showing a broken connection indicator.

### Diagnostic Investigation
1. **Inspect ECC Queue Output:**
   Located the probe/pattern payload dispatched to the MID Server for the F5 device.
2. **Review Pattern Debugger Output:**
   Ran Pattern Debugger against the F5 management IP. In step `Get Pool Members`, the pattern evaluated the SNMP table `ltmPoolMemberTable` (`.1.3.6.1.4.1.3375.2.2.5.3`).
   - The returned pool member IP addresses were formatted as internal IPv6-mapped IPv4 addresses: `::ffff:10.200.15.21`.
   - The downstream discovery step was configured to expect standard IPv4 dot-decimal strings (`10.200.15.21`).
3. **Root Cause:**
   A recent F5 BIG-IP firmware update (TMOS 16.x) shifted internal SNMP pool tables to return IP addresses with the `::ffff:` IPv6 prefix. The standard regex failed to parse the host IP, resulting in an empty `$target_ip` variable. Because the target IP was empty, the `Create Connection` step was skipped entirely.

### Resolution Procedure
1. Created an **Extension Section** in the `F5 BIG-IP - Load Balancer` pattern.
2. Added a string transformation step using JavaScript in Pattern Designer:
   ```javascript
   var raw_ip = ${pool_member_ip};
   if (raw_ip.indexOf("::ffff:") !== -1) {
       ${pool_member_ip} = raw_ip.replace("::ffff:", "");
   }
   ```
3. Verified in Pattern Debugger: `$pool_member_ip` correctly parsed as `10.200.15.21`.
4. Published the pattern and triggered discovery on the eCommerce checkout application service.
5. All 4 Apache web servers, along with their downstream Tomcat application clusters, were immediately discovered and linked into the application service graph.

---

## 8. Best Practices and Antipatterns

### Best Practices
- **Prefer Configuration Parsing Over Ephemeral Network Traffic:** Configuration file inspection provides deterministic mapping that does not depend on continuous network traffic during discovery windows.
- **Normalize Fully Qualified Domain Names (FQDNs):** Always resolve hostnames returned by configuration files (e.g., `db-cluster.internal.local`) to canonical IP addresses before creating connections, ensuring proper reconciliation in IRE.
- **Model Redundant HA Clustered Components:** Ensure patterns discover both Active and Standby nodes in database clusters (e.g., Oracle Data Guard or SQL Server AlwaysOn) so disaster recovery switchovers do not break service visibility.

### Antipatterns to Avoid
- **Hardcoding Port Assumptions:** Never assume a database runs on its standard default port (e.g., assuming Oracle is always `1521` or PostgreSQL is `5432`). Always parse the active configuration or socket table.
- **Ignoring Non-Standard Configuration Paths:** Assuming all enterprise Java applications store configurations in `/etc/` or default install directories. Use `$process.executable_path` and process command-line arguments (e.g., `-Dconfig.path=...`) to locate runtime configuration files dynamically.
- **Overlooking Application Firewalls and Proxies:** Failing to account for intermediate Layer-7 reverse proxies will cause downstream tiers to misidentify the proxy as the end server, breaking true end-to-end service lineage.
