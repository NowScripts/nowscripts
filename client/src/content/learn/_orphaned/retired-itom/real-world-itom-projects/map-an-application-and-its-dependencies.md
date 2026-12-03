# Project 4: Top-Down Service Mapping & Application Dependency Modeling

## Overview & Executive Summary

In complex IT landscapes, infrastructure does not operate in isolation. While horizontal discovery catalogs every server, switch, and database across your enterprise, it cannot reveal how these disparate elements connect to power mission-critical business capabilities. If a database cluster fails, IT operations cannot afford to spend hours determining whether it supports internal employee cafeterias or the global customer payment processing gateway.

**Service Mapping** bridges this gap by creating top-down, service-aware visibility. It begins at a user-facing entry point (such as an HTTPS URL) and programmatically traces every outbound TCP/UDP connection, configuration file pointer, and process interaction through load balancers, web servers, application runtimes, message queues, and backend database clusters.

In this project, you will model and map a real-world multi-tier architecture (**Nginx Reverse Proxy -> Node.js/Tomcat Microservice -> PostgreSQL Database Cluster**). You will configure an HTTP entry point, run top-down pattern discovery, troubleshoot missing socket dependencies using the **Pattern Designer**, establish CSDM-compliant service relationships, and visualize the live dependency topology in **Service Operations Workspace (SOW)**.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| Think of Horizontal Discovery as a municipal phone directory: it lists every person, street address,|
| and landline in the city (servers, switches, databases), but has no understanding of human          |
| relationships or business organizations.                                                           |
| Service Mapping is an investigative detective tracing a specific business transaction: starting     |
| at the company front desk (Entry Point URL), following who takes the order (Nginx Web Server),      |
| who computes the invoice (Node.js / Tomcat), and which secure vault stores the records             |
| (PostgreSQL Database), drawing an exact relational map of dependencies.                             |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

Service Mapping relies on specialized schema tables that govern entry points, pattern execution, and service definitions:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `cmdb_ci_service_discovered` | Discovered Application Service | The top-level Configuration Item representing the business-facing application service. |
| `sa_discovered_service` | Discovered Services Metadata | Service Mapping engine operational table storing synchronization status, boundary state, and map layout. |
| `sa_endpoint` | Endpoints | Base table storing entry points (HTTP/HTTPS URL, TCP port, MQ Queue, SAP/JDBC endpoint). |
| `sa_endpoint_service` | Service Endpoints | Junction table associating entry points with their corresponding application services. |
| `sa_pattern` | Discovery Patterns | Pre-built and custom NDL (Network Discovery Language) patterns executed by the MID Server. |
| `cmdb_rel_ci` | CI Relationships | Persists top-down dependency links (`Depends on::Used by`, `Runs on::Hosts`, `Connects to::Connected by`). |
| `svc_model_appl_service` | Application Service Models | CSDM alignment table connecting technical topology to Business Applications (`cmdb_ci_business_app`). |
| `sa_message` | Service Mapping Messages | Diagnostic log capturing step-by-step pattern execution, connection failures, and IRE errors. |

---

## Top-Down Service Discovery Architecture Flow

```mermaid
flowchart TD
    EP["1. Entry Point Defined<br/>http://10.100.20.51:80/api/v1/checkout"] --> SM["Service Mapping Engine"]
    
    subgraph Tier1["Tier 1: Web Reverse Proxy"]
        SM --> MID1["MID Server executes HTTP Classification"]
        MID1 --> NGINX["Nginx Web Server<br/>(cmdb_ci_web_server)"]
        NGINX --> HOST1["Host: ubu-proxy-01<br/>(cmdb_ci_linux_server)"]
    end

    subgraph DependencyAnalysis["Active Connection Discovery"]
        NGINX --> SS1["MID runs ss/netstat & parses nginx.conf<br/>Detects outbound TCP 3000 to 10.100.20.52"]
    end

    subgraph Tier2["Tier 2: Application Microservice"]
        SS1 --> MID2["MID Server identifies process on port 3000"]
        MID2 --> NODE["Node.js / Express API<br/>(cmdb_ci_appl)"]
        NODE --> HOST2["Host: ubu-app-01<br/>(cmdb_ci_linux_server)"]
    end

    subgraph DataTierAnalysis["Database Connection Discovery"]
        NODE --> SS2["MID reads env/connection pool config<br/>Detects outbound TCP 5432 to 10.100.20.53"]
    end

    subgraph Tier3["Tier 3: Database Storage"]
        SS2 --> MID3["MID queries PostgreSQL catalog"]
        MID3 --> PG["PostgreSQL DB Instance<br/>(cmdb_ci_db_postgresql_instance)"]
        PG --> HOST3["Host: ubu-db-01<br/>(cmdb_ci_linux_server)"]
    end

    subgraph Commit["CMDB Persistence"]
        PG --> REL["Build CI Relationships in cmdb_rel_ci<br/>Depends on / Hosted on"]
        REL --> SOW["Approve Service Map & View in<br/>Service Operations Workspace"]
    end
```

---

## Target Application Architecture Stack

Our laboratory deployment simulates a distributed retail checkout application:
1. **Web Tier (`10.100.20.51`):** Nginx 1.22 listening on TCP port 80, proxying `/api/v1` to `10.100.20.52:3000`.
2. **Application Tier (`10.100.20.52`):** Node.js / Express application listening on TCP port 3000, connecting to PostgreSQL on `10.100.20.53:5432`.
3. **Database Tier (`10.100.20.53`):** PostgreSQL 15 listening on TCP port 5432 hosting the `checkout_prod` database.

*(Note: Prior to service mapping, all three underlying Linux hosts must be successfully discovered by horizontal discovery as established in Project 2).*

---

## Step-by-Step Implementation Walkthrough

### Step 1: Create the Discovered Application Service

1. In the Application Navigator, go to **Service Mapping > Services > Application Services**.
2. Click **New**.
3. Fill in the service definition fields:
   - **Name:** `Retail Checkout Payment Gateway`
   - **Environment:** `Production`
   - **Service Classification:** `Application Service`
   - **Business Criticality:** `1 - Most Critical`
   - **Operational Status:** `In Development` (transitions to `Operational` upon approval)
4. Click **Save**.

---

### Step 2: Define and Attach the HTTP Entry Point

The entry point defines how users or clients initiate communication with the application service.

1. In the newly created service form, locate the **Entry Points** section.
2. Click **Add Entry Point**.
3. Configure the endpoint:
   - **Entry point type:** `HTTP(S) Endpoint`
   - **URL:** `http://10.100.20.51:80/api/v1/checkout`
4. Click **Add**.
5. Service Mapping immediately validates whether the entry point syntax is valid and associates it with the service record in `sa_endpoint_service`.

---

### Step 3: Trigger Top-Down Service Discovery

1. Click the **Run Discovery** UI Action button on the Application Service form.
2. The Service Mapping engine sends discovery probes to the designated MID Server.
3. Open the **Discovery Progress** modal to view live execution:
   - **Step 1: Identifying Entry Point:** Sends HTTP GET request, matches Nginx response headers.
   - **Step 2: Exploring Nginx:** Launches the `Nginx on Linux` pattern, parses `/etc/nginx/nginx.conf`, discovers upstream proxy directive `proxy_pass http://10.100.20.52:3000`.
   - **Step 3: Following Outbound Connection:** Queries target IP `10.100.20.52` on TCP 3000.
   - **Step 4: Identifying Node.js Process:** Launches the `Generic Application / Node.js` pattern.
   - **Step 5: Exploring Database Connection:** Evaluates active socket connections from the Node.js PID to PostgreSQL on port 5432.
   - **Step 6: Classifying PostgreSQL Instance:** Identifies `checkout_prod` database instance.

---

### Step 4: Resolve Missing Connection Dependencies

In enterprise environments, security restrictions or custom proxy configurations can sometimes prevent the automated detection of downstream connections.

#### Diagnosing Missing Connection:
Suppose the map stops at Node.js and fails to discover the PostgreSQL database.
1. In the map view, right-click the `Node.js` node and select **Pattern Log**.
2. Inspect the **Connection Sections**. You see that `netstat -anp` or `ss -tupn` failed with `Permission Denied` because the discovery user cannot see sockets owned by the `node` process user.

#### Resolving the Dependency Gap:
1. Grant appropriate socket inspection capabilities on the target Linux host:
   ```bash
   sudo setcap cap_net_admin,cap_net_raw+ep /usr/bin/ss
   ```
2. Alternatively, in the ServiceNow **Pattern Designer**, open the `Node.js on Linux` pattern:
   - In the **Identification Section**, find step *Get listening and outgoing ports*.
   - Add an environment parsing step that reads `DATABASE_URL` from `/etc/environment` or the service configuration `/opt/checkout/config.json`.
   - Use regex `postgresql://(?<db_user>.*):(?<db_pass>.*)@(?<db_host>.*):(?<db_port>\d+)/(?<db_name>.*)` to extract host and port.
   - Insert a **Create Connection** step referencing the parsed `db_host` and `db_port`.
3. Save and publish the pattern.
4. Click **Re-discover Service**. The PostgreSQL node now appears correctly linked to Node.js!

---

### Step 5: Validate CI Relationships and Approve the Service Map

1. In the Service Mapping canvas, inspect the full topology tree:
   - `Retail Checkout Payment Gateway` (Application Service)
     - `--> Depends on:` Nginx Web Server (`10.100.20.51:80`)
       - `--> Runs on:` Host `ubu-proxy-01`
       - `--> Connects to:` Node.js Checkout API (`10.100.20.52:3000`)
         - `--> Runs on:` Host `ubu-app-01`
         - `--> Connects to:` PostgreSQL Instance (`10.100.20.53:5432`)
           - `--> Runs on:` Host `ubu-db-01`
2. Under **Service Actions**, click **Approve Map**.
3. In the confirmation dialog, set **Operational Status** to `Operational`.
4. ServiceNow writes all directional links to the CMDB relationship table (`cmdb_rel_ci`).

---

### Step 6: Visualize in Service Operations Workspace (SOW)

1. Navigate to **Workspaces > Service Operations Workspace**.
2. Select the **Services** tab.
3. Open `Retail Checkout Payment Gateway`.
4. Review the interactive topology widget:
   - Real-time operational health (100% green).
   - Direct visibility into related Incidents, Problems, and Active Changes.
   - Impact propagation preview: Click **Simulate Outage** on `ubu-db-01` to verify that the entire upstream business service turns red/critical.

```
+----------------------------------------------------------------------------------------------------+
| SERVICE OPERATIONS WORKSPACE: Retail Checkout Payment Gateway                                      |
| Health: [ 100% Operational ]   Tier: 1 - Mission Critical   Owner: E-Commerce Ops                 |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ Entry Point: :80 ]                                                                             |
|            |                                                                                       |
|   ( Nginx Web Proxy ) ----> [ Host: ubu-proxy-01 ]                                                 |
|            |                                                                                       |
|   ( Node.js API Svc ) ----> [ Host: ubu-app-01 ]                                                   |
|            |                                                                                       |
|   ( PostgreSQL DB   ) ----> [ Host: ubu-db-01 ]                                                    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Entry Point Fails with "No Pattern Matches Entry Point"
- **Symptoms:** The discovery job aborts immediately at Step 1 with `Identification Failed: No pattern found matching entry point http://10.100.20.51:80/api/v1/checkout`.
- **Diagnosis:** The web server returns a custom HTTP status code (e.g., 401 Unauthorized or 403 Forbidden) or drops HTTP HEAD requests, preventing default classifier evaluation.
- **Resolution:**
  1. Verify the URL returns HTTP 200 or 302 from the MID Server host:
     ```bash
     curl -IL http://10.100.20.51:80/api/v1/checkout
     ```
  2. If the endpoint requires basic authentication, create an HTTP entry point credential in **Discovery > Credentials** and associate it with the endpoint.
  3. Ensure the `HTTP(S)` entry point type rule in `sa_endpoint_type` has the correct protocol parsing enabled.

### Scenario 2: Traffic Clustered Through F5 Load Balancer Not Traversing to Backend
- **Symptoms:** The service map discovers the F5 BIG-IP Virtual Server, but does not identify the pool member servers behind it.
- **Diagnosis:** The MID Server lacks SNMP or REST API credentials to read F5 LTM configuration tables, or the F5 pattern cannot match virtual server IP with pool node members.
- **Resolution:**
  1. Add an SNMPv2/v3 credential or F5 iControl REST credential with read-only access to the F5 BIG-IP appliance.
  2. Run Discovery on the F5 load balancer host first to populate `cmdb_ci_lb_service` and `cmdb_ci_lb_pool`.
  3. Re-run Service Mapping; the engine will now automatically correlate virtual IPs to physical backend nodes.

---

## Best Practices vs. Common Antipatterns

| Dimension | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Prerequisites** | Execute complete horizontal discovery on all underlying infrastructure prior to running Service Mapping. | Attempting to map application services against raw subnets where hosts and OS CIs do not yet exist. |
| **CSDM Standards** | Attach every Discovered Application Service to a parent **Business Application** (`cmdb_ci_business_app`) per CSDM 4.0. | Creating orphan application services with no link to business capabilities or digital product models. |
| **Service Boundaries** | Define precise boundary rules to terminate mapping at shared enterprise services (e.g., Active Directory / DNS). | Allowing the map to endlessly traverse into shared identity systems, mapping 4,000 irrelevant enterprise servers into one service. |
| **Map Maintenance** | Leverage automated Change Tracking to review map changes whenever CI relationships drift. | Mapping a service once and never scheduling continuous re-discovery, leading to obsolete topology. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Application Service Record:** Approved service record in `cmdb_ci_service_discovered` with `Operational Status = Operational`.
- [ ] **Configured Entry Point:** Validated HTTP endpoint record in `sa_endpoint` and `sa_endpoint_service`.
- [ ] **Multi-Tier Dependency Graph:** Complete Service Operations Workspace visual showing Nginx, Node.js, and PostgreSQL CIs.
- [ ] **Relationship Audit (`cmdb_rel_ci`):** Verified database records confirming upstream/downstream parent-child dependency links.
