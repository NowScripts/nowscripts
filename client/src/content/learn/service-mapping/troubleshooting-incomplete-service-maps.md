# Troubleshooting Incomplete and Broken Service Maps

## 1. The Realities of Enterprise Service Mapping Troubleshooting

In a pristine laboratory environment, Service Mapping discovers a three-tier web application in under two minutes. In an enterprise environment, discovery encounters segmented DMZ firewalls, hardened bastion hosts, dynamic microservice proxies, expired SSL certificates, unprivileged service accounts, and circular network loops.

When a service map fails to complete or halts midway, ITOM engineers must avoid random guesswork. Troubleshooting Service Mapping requires a systematic, methodical triage process analyzing communication channels between the ServiceNow SaaS instance, the MID Server, and target endpoints.

```
       [ ServiceNow SaaS Instance ]
                     |
       (sa_message_log & ECC Queue)
                     |
                     v
             [ MID Server ]  <--- (agent.log & wrapper.log)
                     |
                     +-----------------------+-----------------------+
                     |                       |                       |
                     v                       v                       v
            [ Network / Firewall ]      [ Credentials ]     [ Pattern Execution ]
            - Port closed               - Access denied     - Regex mismatch
            - SSL handshake fail        - Sudoers missing   - Variable undefined
```

---

## 2. Root Cause Classification: The 5 Most Common Failures

### 1. Entry Point Uncontactable / HTTP 401/403/500 Errors
- **Symptom:** Discovery fails on Step 1 with `Entry point unreachable` or `HTTP 403 Forbidden`.
- **Cause:** The MID Server has no direct network path to the VIP, local firewalls drop SYN packets, or the web server requires client-side certificate authentication or Basic/Bearer tokens.
- **Resolution:** Verify network routing from the MID Server host (`Test-NetConnection` or `curl -vkI`). If authentication is required, attach an HTTP credential to the entry point in `sa_entry_point`.

### 2. Missing Host Credentials (Identification Failure)
- **Symptom:** The entry point responds, the host IP is identified, but the node displays a red icon: `Failed to classify host; process could not be identified`.
- **Cause:** The MID Server successfully completed a TCP handshake to port 80/443, but has no valid SSH (Linux) or WMI/WinRM (Windows) credentials to log in and inspect the listening process.
- **Resolution:** Create appropriate administrative read credentials in `discovery_credentials`. Validate SSH keys or service account permissions directly from the MID Server console.

### 3. Incomplete Mapping at Load Balancer VIPs
- **Symptom:** The load balancer VIP CI is discovered, but no downstream arrows or pool members appear.
- **Cause:** The pattern cannot retrieve backend pool members due to missing SNMPv3 credentials, disabled REST API access on the load balancer appliance, or unhandled pool member format variations.
- **Resolution:** Check SNMP community strings or REST credentials for F5/NetScaler. Use Pattern Debugger on the load balancer pattern to ensure pool member arrays populate correctly.

### 4. Permission Denied Reading Configuration Files
- **Symptom:** Host is classified, Tomcat/Nginx process is identified, but discovery halts before mapping downstream databases.
- **Cause:** The discovery service account lacks read permissions on configuration files (`chmod 600 /opt/app/conf/application.yml` owned by `root`).
- **Resolution:** Configure `sudoers` on Linux hosts to permit the discovery account to execute `cat` or helper inspection scripts without password prompting:
  ```text
  snow_svc ALL=(ALL) NOPASSWD: /bin/cat /opt/*/*/conf/*, /usr/sbin/ss, /bin/netstat
  ```

### 5. Traversal Loops and Recursion Limits
- **Symptom:** Service Mapping discovers 500+ nodes in a cyclical graph, finally aborting with `Traversal depth limit exceeded (20)`.
- **Cause:** Microservices with mutual API health-check calls (Service A calls Service B, which calls Service A) create circular references.
- **Resolution:** Add exclusion boundary rules or port filters on internal health endpoints. Lower `sa.mapping.max_depth` or configure explicit process boundary filters.

---

## 3. Systematic Diagnostic Methodology: The 4-Tier Inspection Pipeline

When an application service map displays an error, execute troubleshooting across these four diagnostic layers in order:

```mermaid
flowchart TD
    A["Service Map Node Shows Red Error Icon"] --> B["1. Check sa_message_log"]
    B -->|Provides High-Level Error Context| C{"Error Type?"}
    
    C -->|Network / Auth| D["2. Check ECC Queue (ecc_queue)"]
    D -->|Inspect Payload & Error Responses| E["Resolve Port / Credential Issue"]
    
    C -->|Pattern Parsing / Regex| F["3. Launch Pattern Debugger"]
    F -->|Step-by-Step Variable Inspection| G["Fix Regex / Add Extension Section"]
    
    C -->|MID Server Crash / Timeout| H["4. Inspect MID Server agent.log"]
    H -->|Review JVM Heap & Stack Traces| I["Tune MID Memory / Thread Pool"]
```

### Layer 1: The Service Mapping Log (`sa_message_log`)
Navigate to **Service Mapping > Administration > Service Mapping Messages** (`sa_message_log.list`). Filter by `Service = <Your Service Name>`. This log provides exact step-level failure messages generated by the top-down engine.

### Layer 2: The ECC Queue (`ecc_queue`)
Navigate to **Discovery > ECC Queue**. Filter by:
- `Agent = <Target MID Server>`
- `Queue = input`
- `State = ready OR error`
Inspect the XML payload. Look for `<error>` tags or standard error returns such as `Permission denied`, `Connection timed out`, or `Host key verification failed`.

### Layer 3: The Pattern Debugger
Navigate to **Pattern Designer > Discovery Patterns**. Open the failing pattern and launch **Debug Mode** pointing to the real host IP. Step through each execution step to identify which variable failed to populate or which regex failed to match.

### Layer 4: MID Server Internal Logs (`agent.log` and `wrapper.log`)
Access the MID Server host filesystem under `/opt/agent/logs/` (Linux) or `C:\ServiceNow\MID_Server\agent\logs\` (Windows).
- `agent.log`: Shows MID worker thread allocation, socket handshakes, and credentials evaluated.
- `wrapper.log`: Identifies JVM OutOfMemory errors, thread deadlocks, or service crashes.

---

## 4. Key ITOM Diagnostic Tables

| Table Name | Display Label | Troubleshooting Use Case |
| :--- | :--- | :--- |
| `sa_message_log` | Service Mapping Messages | Primary operational log containing pattern errors and step failures. |
| `ecc_queue` | External Communication Channel | Inspects raw input/output XML payloads between ServiceNow and MID. |
| `discovery_credentials` | Credentials | Audits credential validity, protocol types, and IP affinity assignments. |
| `sa_endpoint_discovered` | Discovered Endpoints | Shows discovered target endpoints that failed classification. |
| `sa_port_filter` | Port Filters | Verifies whether a required target port was unintentionally filtered out. |
| `discovery_status` | Discovery Status | Tracks full discovery execution time, errors, and cancellation reasons. |

---

## 5. Practical Configuration Walkthrough: Diagnosing a Broken Service Map

Follow this operational workflow to systematically diagnose and resolve an incomplete service map:

1. **Locate Failing Node in Service Map:**
   - Open the broken application service in the Service Mapping canvas.
   - Click on the node displaying a red warning badge.
   - Click **Show Log** in the properties drawer.
2. **Review Specific Step Failure:**
   - The log indicates: `Pattern 'Apache Web Server' failed at Step 4: 'Read httpd.conf'. Reason: Permission Denied.`
3. **Verify Host Permissions:**
   - Identify the user configured in `discovery_credentials` for this subnet (`svc_servicenow`).
   - Connect to the host from the MID Server via SSH using the service account credentials:
     ```bash
     ssh -i /path/to/key svc_servicenow@10.20.10.15
     cat /etc/httpd/conf/httpd.conf
     ```
   - Target host responds: `cat: /etc/httpd/conf/httpd.conf: Permission denied`.
4. **Remediate Host Sudo Configuration:**
   - Add a privileged wrapper or adjust read access:
     ```bash
     sudo chmod 644 /etc/httpd/conf/httpd.conf
     ```
5. **Resume Discovery:**
   - Return to the Service Mapping canvas in ServiceNow.
   - Right-click the Apache Web Server node and select **Resume Discovery on Node**.
   - The node successfully reads `httpd.conf`, extracts downstream application proxies, and paints the full application topology green.

---

## 6. Real-World Troubleshooting Scenario: The Infinite Traversal Loop

### Problem Statement
A distributed microservices application (`Omnichannel Inventory Engine`) was submitted for top-down discovery. Instead of finishing in 5 minutes, discovery ran for over **4 hours**, spawned 1,200 child endpoints, generated 35,000 ECC queue records, and triggered high memory alerts on two MID Servers before terminating with:
`Service Mapping error: Traversal depth limit exceeded (20). Maximum node count breached.`

### Diagnostic Investigation
1. **Analyze `sa_endpoint_discovered`:**
   Filtered endpoints by parent CI. Discovered a cyclical ping-pong pattern:
   - `Inventory-Microservice-A` on Port `8080` connected to `Notification-Microservice-B` on Port `8090`.
   - `Notification-Microservice-B` had an outgoing connection to `Inventory-Microservice-A` on Port `8080`.
2. **Review Process and Socket Configurations:**
   Inspected the code running on both microservices. Each service had an automated HTTP health checker that pinged the peer service's `/health` endpoint every 10 seconds.
3. **Root Cause:**
   Traffic-based discovery detected active TCP sockets between the two microservices. Because both services called each other continuously on high ports, the discovery engine treated each incoming connection as a new downstream tier, entering an infinite recursive loop until hitting the safety depth limit of 20 tiers.

```mermaid
flowchart LR
    A["Inventory Service<br/>(Port 8080)"] -->|Health Check: /health| B["Notification Service<br/>(Port 8090)"]
    B -->|Health Check: /health| A
    
    subgraph Engine_Behavior ["Service Mapping Engine Loop"]
        L1["Tier 1: Inventory"] --> L2["Tier 2: Notification"]
        L2 --> L3["Tier 3: Inventory"]
        L3 --> L4["Tier 4: Notification ... -> Tier 20"]
    end
```

### Resolution Procedure
1. Created a **Process Filter** in `sa_process_filter` for the internal health check daemon.
2. Under **Service Mapping > Administration > Service Mapping Properties**, verified that `sa.mapping.allow_traffic_based_discovery` was restricted to verified ports.
3. Created an **Endpoint Boundary Rule** designating the endpoint `http://inventory-svc.internal:8080/health` as a terminal boundary.
4. Cleaned up the bloated application service by clicking **Clear Topology** on the service record.
5. Re-triggered discovery. The map cleanly resolved to exactly 2 microservice CIs, 1 Redis cache instance, and 1 PostgreSQL cluster, completing in 3 minutes and 15 seconds.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Adopt the 4-Tier Diagnostic Ladder:** Always progress systematically: `sa_message_log` -> `ecc_queue` -> `Pattern Debugger` -> `agent.log`. Never attempt random configuration tweaks without identifying the exact failure step.
- **Configure Standardized Sudoer Profiles:** Deploy an enterprise-wide configuration management playbook (Ansible, Puppet, Chef) to ensure discovery accounts have uniform read permissions on configuration files across all Linux distributions.
- **Set Up Boundary Rules Proactively for Microservices:** Before mapping containerized or service-mesh environments (Istio, Envoy), configure boundary rules for health check ports and telemetry sidecars to prevent recursion loops.

### Antipatterns to Avoid
- **Blaming MID Servers for Network Firewalls:** Assuming the MID Server software is broken when a target endpoint fails. Over 80% of uncontactable endpoint errors are caused by corporate network firewalls or missing security group ingress rules.
- **Modifying Core Patterns in Production During Incidents:** Never test pattern edits directly on live production patterns. Always test within Pattern Debugger using an isolated test host or sub-production development instance.
- **Ignoring Orphaned ECC Queue Payloads:** Leaving thousands of stuck `ready` state payloads in `ecc_queue` degrades instance database performance. Purge obsolete discovery runs before re-triggering large maps.
