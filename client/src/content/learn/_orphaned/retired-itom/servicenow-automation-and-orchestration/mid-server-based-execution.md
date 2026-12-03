# MID Server-Based Execution

## Overview
Enterprise security architectures enforce strict boundary perimeters. Corporate data centers, private clouds, and internal management subnets sit behind multi-layered firewalls that categorically block inbound traffic originating from the public Internet. Because the ServiceNow platform is hosted in the cloud, it cannot directly initiate a TCP connection to an internal Windows domain controller or a bare-metal Linux database.

The **Management, Instrumentation, and Discovery (MID) Server** is the architectural cornerstone that bridges this security divide. Operating as an outbound-only Java service deployed inside the customer's private network, the MID Server enables Flow Designer, IntegrationHub, and Event Management to execute scripts, orchestrate hypervisors, and remediate infrastructure without requiring inbound firewall rules.

---

## Enterprise Analogy: The Embassy Diplomatic Courier Pouch

```
+---------------------------------------------------------------------------------------------------------+
|                                    THE DIPLOMATIC COURIER ANALOGY                                       |
|                                                                                                         |
|  [ Ministry of Foreign Affairs ]  ====>  [ Secure Outbound Drop Box ]  <====  [ Diplomatic Courier ]   |
|  Headquarters (Cloud Instance)           Asynchronous Message Box (ECC)        Stationed in Embassy     |
|  Places sealed mission instructions      Holds sealed encrypted tasks          Initiates all connections|
|                                                                                                         |
|  [ Diplomatic Courier ]           ====>  [ Local Embassy Staff / Assets ]                              |
|  Opens sealed task with internal         Executes mission on secure premises                            |
|  embassy keys (Local Credentials)        Returns signed mission report to Drop Box                      |
+---------------------------------------------------------------------------------------------------------+
```

Consider an embassy operating in a high-security foreign nation. The home government's Ministry of Foreign Affairs cannot directly beam radio transmissions or enter local facilities due to perimeter security:
1. Instead, the ministry places sealed diplomatic orders into a **Secure Outbound Drop Box**.
2. A **Diplomatic Courier** stationed inside the embassy periodically checks the drop box. All communication is outbound from the embassy to the drop box over encrypted channels.
3. The courier retrieves the instructions, unlocks the relevant internal vaults using local embassy keys, performs the required actions inside the facility, and deposits the sealed results back into the drop box.
4. The Ministry retrieves the results and updates its records.

In ServiceNow:
- The **ServiceNow Cloud Instance** is the Ministry.
- The **ECC Queue (`ecc_queue`)** is the Secure Outbound Drop Box.
- The **MID Server** is the Diplomatic Courier, initiating outbound HTTPS (Port 443) connections to poll for tasks, decrypting credentials locally, running commands on internal hosts, and returning the outputs.

---

## The ECC Queue Execution Pipeline

The External Communication Channel (ECC) Queue is the asynchronous relational message bus connecting the ServiceNow instance to internal MID Servers. Every action dispatched by Flow Designer or IntegrationHub translates into records in the `ecc_queue` table.

```mermaid
sequenceDiagram
    autonumber
    participant Flow as Flow Designer Action
    participant ECC_Out as ECC Queue [queue=output]
    participant AMB as Asynchronous Message Bus (AMB)
    participant MID as MID Server (Java Service)
    participant Target as On-Premises Target Server
    participant ECC_In as ECC Queue [queue=input]

    Flow->>ECC_Out: Insert Output Record (topic=PowerShell/SSH, state=ready)
    ECC_Out->>AMB: Push WebSocket Notification
    AMB-->>MID: Wakeup Signal (or 5s Poll Loop)
    MID->>ECC_Out: Query & Claim Record (state=processing)
    MID->>MID: Resolve Credentials from Memory / Vault
    MID->>Target: Execute Command (WinRM / SSH / REST)
    Target-->>MID: Return stdout, stderr, and exit_code
    MID->>ECC_In: Insert Input Record (topic=PowerShell/SSH, state=ready, payload=XML)
    ECC_In->>Flow: Sensor Worker Wakes Up Flow Context (state=SUCCESS)
    Flow->>Flow: Parse XML/JSON & Continue Next Flow Step
```

### The Life Cycle of an Execution Packet
1. **Output Creation:** Flow Designer creates a record in `ecc_queue`:
   - `queue` = `output`
   - `state` = `ready`
   - `agent` = `mid.server.<mid_name>` (or cluster name)
   - `topic` = `Command`, `PowerShell`, or `SSH`
   - `payload` = XML envelope containing script parameters and target host.
2. **Notification & Retrieval:** The instance notifies the MID Server via the Asynchronous Message Bus (AMB) over long-lived WebSocket connections (Port 443). If AMB is interrupted, the MID Server falls back to polling `ecc_queue` every 5 seconds.
3. **Execution on Target:** The MID Server claims the record (`state=processing`), executes the command against the target host using local protocols (WinRM, SSH, WMI, JDBC), and captures standard output, standard error, and exit codes.
4. **Input Insertion:** The MID Server inserts a response into `ecc_queue`:
   - `queue` = `input`
   - `state` = `ready`
   - `payload` = Structured XML containing execution metrics and outputs.
5. **Flow Resumption:** A platform scheduler worker reads the input record, transforms the payload into flow data pills, and resumes the paused Flow Designer execution context.

---

## MID Server Architecture Components

To support sophisticated automations, the MID Server host relies on three extensible architectural components:

```
+---------------------------------------------------------------------------------------------------+
|                                     MID SERVER HOST ARCHITECTURE                                  |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  | JVM Container (Java Runtime Environment)                                                    |  |
|  |                                                                                             |  |
|  |  +---------------------------+  +--------------------------+  +--------------------------+  |  |
|  |  | Synchronized Script       |  | Custom Java Libraries    |  | Credential Vault Client  |  |  |
|  |  | Includes                  |  | (JAR Files)              |  | (CyberArk / HashiCorp)   |  |  |
|  |  | ecc_agent_script_include  |  | ecc_agent_jar            |  | Dynamic Secret Retrieval |  |  |
|  |  +---------------------------+  +--------------------------+  +--------------------------+  |  |
|  |                                                                                             |  |
|  |  +---------------------------+  +--------------------------+  +--------------------------+  |  |
|  |  | PowerShell Wrapper Engine |  | SSH POSIX Transport      |  | HTTP/REST Connector      |  |  |
|  |  | (WinRM / JEA Pipeline)    |  | (JSch SSH Client)        |  | (Apache HttpClient)      |  |  |
|  |  +---------------------------+  +--------------------------+  +--------------------------+  |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

### 1. MID Server Script Includes (`ecc_agent_script_include`)
Unlike standard ServiceNow Script Includes that execute within the cloud instance's Rhino/Nashorn JavaScript engine, **MID Server Script Includes** are synchronized down to the MID Server host. They run directly inside the MID Server's Java Virtual Machine (JVM).
- **Use Cases:** Advanced network diagnostics, custom socket communications, complex binary parsing, or wrapping proprietary command-line utilities.
- **Synchronization:** The MID Server checks `ecc_agent_script_include` on startup and whenever a record changes, compiling and caching the scripts locally.

### 2. Custom JAR Files (`ecc_agent_jar`)
When an orchestration flow requires interaction with proprietary enterprise systems—such as legacy IBM MQ queues, non-standard JDBC drivers, or specialized encryption libraries—architects upload compiled `.jar` files to `ecc_agent_jar`.
- The MID Server automatically downloads the JAR files into its `/extlib` directory and appends them to the JVM classpath.

### 3. MID Clustering & Capabilities
- **Capabilities (`ecc_agent_capability_m2m`):** Tagging MID Servers with specific roles (e.g., `PowerShell`, `SSH`, `AWS`, `vSphere`) ensures that scripts are only routed to MID hosts with proper OS permissions and software dependencies.
- **Clusters (`ecc_agent_cluster`):** Grouping MID Servers into **Load Balancing** clusters (distributing ECC queue volume across multiple nodes) or **Failover** clusters (automatically redirecting commands if the primary node goes offline).

---

## Security Architecture: Credential Isolation & Payload Sanitization

Executing remote commands across an enterprise introduces significant security risks. ServiceNow enforces defense-in-depth isolation mechanisms:

```
+---------------------------------------------------------------------------------------------------+
|                                  CREDENTIAL ISOLATION PATTERN                                     |
|                                                                                                   |
|  [ Cloud Instance ]                                                [ MID Server Behind Firewall ] |
|  Flow references:                                                  Resolves:                      |
|  Credential Tag: "WinDomainOps"  ==== No Plaintext Password ===>   Decrypts RSA Secret via Local  |
|  Target Host: "db01.corp.local"     Sent Over Wire or ECC Queue    Keystore or External Vault     |
|                                                                    Authenticates WinRM Session    |
+---------------------------------------------------------------------------------------------------+
```

### 1. Zero Plaintext Passwords in the ECC Queue
- ServiceNow **never** stores plaintext passwords inside `ecc_queue.payload`.
- Flows pass a **Credential Tag** or a reference `sys_id`.
- The payload contains an encrypted token. When the MID Server processes the packet, it decrypts the credential in-memory using its local RSA keypair (`security/agent.keystore`).
- Even if a platform administrator has read access to `ecc_queue`, they cannot view endpoint administrative passwords.

### 2. Integration with External Enterprise Vaults
For organizations with strict compliance policies (e.g., zero persistent credentials in the cloud), MID Servers integrate directly with enterprise vaults such as **CyberArk**, **HashiCorp Vault**, or **AWS Secrets Manager**:
- The instance sends only the vault identifier.
- The MID Server queries the internal vault directly over the corporate network, obtains a temporary checkout token, executes the command, and releases the secret.

### 3. Least Privilege Execution Context
- The MID Server Windows Service or Linux Daemon should **never** run under a Domain Admin account.
- The host service account should possess only local execution privileges, relying on explicitly passed credentials or Just Enough Administration (JEA) endpoints for remote actions.

---

## Architectural Data Model & Tracking Tables

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `ecc_queue` | ECC Queue | Central message queue between instance and MID Servers. | `agent`, `topic`, `name`, `source`, `state`, `payload`, `queue` |
| `ecc_agent` | MID Server | Registration record for each installed MID Server service. | `name`, `status`, `ip_address`, `host_name`, `version`, `threads` |
| `ecc_agent_cluster` | MID Server Cluster | Manages load balancing and failover groups. | `name`, `type` (`Load Balancing`, `Failover`), `active` |
| `ecc_agent_capability_m2m` | MID Capabilities | Maps specific execution capabilities to individual MID Servers. | `agent`, `capability` (`PowerShell`, `SSH`, `REST`, `SNMP`) |
| `ecc_agent_script_include` | MID Server Script Include | Custom JavaScript executed inside the MID Server JVM. | `name`, `script`, `active`, `description` |
| `ecc_agent_jar` | MID Server JAR | Custom Java `.jar` libraries distributed to MID nodes. | `name`, `jar`, `description`, `version` |

---

## Practical Configuration Walkthrough: Building a Capability-Routed PowerShell Remediation Step

### Step 1: Tag the MID Server with Capabilities
1. Navigate to **MID Server > Servers** (`ecc_agent.list`).
2. Select your internal Windows MID Server (e.g., `mid.corp.win01`).
3. Scroll to the **Capabilities** related list and click **Edit**.
4. Add the **PowerShell** capability and the **Windows Server** IP range.
5. Click **Save**.

### Step 2: Create a Dedicated MID Server Cluster
1. Navigate to **MID Server > Clusters**.
2. Click **New**. Name: `Production_Remediation_Cluster`.
3. Select **Cluster type:** `Load Balancing`.
4. In the **Cluster Members** related list, add your primary and secondary Windows MID Servers.
5. Click **Submit**.

### Step 3: Build the Action in Action Designer
1. Navigate to **Process Automation > Flow Designer > New Action**.
2. Name: `Execute Remote Disk Health Probe`.
3. Add Input: `target_host` (String).
4. Add Step: **PowerShell Step**.
5. Configure MID Server Selection:
   - Select **Use MID Server Cluster**.
   - Choose `Production_Remediation_Cluster`.
   - Set **Required Capabilities** to `PowerShell`.
6. Configure the Script:
   ```powershell
   # Safe execution using parameterized input
   param([string]$ComputerName)
   Get-Volume -CimSession $ComputerName | Select-Object DriveLetter, FileSystemLabel, SizeRemaining, Size | ConvertTo-Json
   ```
7. Click **Save** and **Publish**.

---

## Enterprise Troubleshooting Scenario: ECC Queue Command Stuck in "Ready" State

### Symptom
An automated restart flow dispatches a remote reboot script. The flow context reports `Running`, but no progress occurs for 30 minutes. In the ECC Queue, an outbound record is present with `queue=output` and `state=ready`, but it is never claimed by the target MID Server.

### Diagnosis
1. Inspect the record in `ecc_queue`:
   - `queue` = `output`
   - `state` = `ready`
   - `agent` = `mid.server.na_mid_win_01`
2. Open the MID Server record in `ecc_agent`. The status indicates `Up`, but the **Threads** metric shows `100/100` active threads.
3. Review the MID Server `agent.log` and `wrapper.log` files on the host filesystem (`C:\ServiceNow\agent\logs\agent.log`):
   ```
   2026-10-18 04:12:01 [Worker-98] SEVERE *** WARNING *** Thread pool exhausted: 100/100 threads busy.
   2026-10-18 04:12:05 [AMB-Client] WebSocket connection closed unexpectedly: connection timeout.
   ```
4. Root Cause: A high-frequency Discovery schedule was launched simultaneously with an aggressive network sweep, consuming all 100 available worker threads in the JVM thread pool. As a result, operational remediation commands are queued behind hundreds of discovery probes.

### Resolution
1. **Configure Dedicated MID Server Operational Capabilities:**
   - Dedicate specific MID Servers strictly for **Automation and Remediation** by removing the `Discovery` capability from the remediation cluster.
   - Discovery schedules must be restricted to separate Discovery-dedicated MID servers.
2. **Increase Thread Allocation in `config.xml`:**
   - On the MID Server host, modify `config.xml`:
     ```xml
     <parameter name="threads.max" value="200"/>
     ```
   - Increase the JVM maximum heap size in `wrapper-override.conf`:
     ```
     wrapper.java.maxmemory=4096
     ```
   - Restart the MID Server Windows service.
3. **Verify AMB WebSocket Connectivity:**
   - Confirm firewall rules allow uninterrupted, long-lived WebSocket connections to `wss://<instance>.service-now.com/amb`.

---

## Best Practices and Antipatterns

### Best Practices
- **Segregate ITOM Workloads Across MID Clusters:** Always maintain dedicated MID Server clusters for interactive operational remediation separate from bulk Discovery and Service Mapping scans.
- **Enforce Strict Action Timeouts:** Never allow a MID step to wait indefinitely. Always configure timeout limits (e.g., 30 to 90 seconds) on PowerShell and SSH steps.
- **Use Load-Balanced Clusters:** Never bind critical operational actions to a single MID Server hostname. Always route execution through a load-balanced cluster.
- **Regularly Rotate Keystores and Certificates:** Monitor the expiration dates of the Java SSL certificates used to secure communication between the MID Server and the ServiceNow cloud.

### Antipatterns
- **Running the MID Server as Domain Admin:** Installing the MID Server service under a domain administrator account introduces catastrophic blast radius risks if the host is compromised.
- **Transmitting Gigabyte Payloads in the ECC Queue:** Capturing complete operating system core dumps or multi-gigabyte log files inside `ecc_queue.payload`, causing database bloat and severe instance performance degradation.
- **Allowing AMB Fallback to High-Latency Polling:** Ignoring broken WebSocket connections and allowing the MID Server to rely solely on 5-second polling loops, introducing unacceptable latency into real-time remediation flows.
