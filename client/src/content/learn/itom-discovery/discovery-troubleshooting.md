# Troubleshooting Discovery Failures: The Enterprise Playbook

## The ITOM Architect's Diagnostic Methodology

When troubleshooting ServiceNow ITOM Discovery in an enterprise environment, raw guesswork is costly and ineffective. An enterprise discovery schedule may scan 20,000 IP addresses across multiple data centers, firewalls, and cloud enclaves. When failures occur, architects must apply a structured, phased diagnostic methodology.

Because Discovery executes across four discrete, sequential phases (**Scanning -> Classification -> Identification -> Exploration**), any failure can immediately be categorized by identifying the exact phase where execution broke down.

```
+-------------------------------------------------------------------------------+
|                       The Discovery Failure Diagnostic Matrix                 |
+-------------------+---------------------------+-------------------------------+
| Phase Failure     | Typical Error Indicator   | Root Cause Domain             |
+-------------------+---------------------------+-------------------------------+
| 1. Scanning       | Active, Couldn't Classify | Network, Firewall, Routing,   |
|    (Shazzam)      | Dead Device               | Closed Ports, IPS Blocking    |
+-------------------+---------------------------+-------------------------------+
| 2. Classification | Authentication Failed     | Missing Credentials, Expired  |
|                   | Connection Timed Out      | Passwords, Shell Prompts      |
+-------------------+---------------------------+-------------------------------+
| 3. Identification | Identification Engine     | Duplicate Hardware Serial,    |
|    (IRE)          | Error: Incomplete Payload | Missing Identifier Rules      |
+-------------------+---------------------------+-------------------------------+
| 4. Exploration    | Pattern Execution Failed  | Sudo Permissions, WMI Denied, |
|    (Patterns)     | Step Terminated with Exit | Disk Mount Regex Mismatch     |
+-------------------+---------------------------+-------------------------------+
```

---

## End-to-End Troubleshooting Decision Tree

```mermaid
flowchart TD
    Issue["Discovery Job Fails or Incomplete"] --> PhaseCheck{"Which Phase<br/>Did It Fail In?"}

    PhaseCheck -- Phase 1: Scanning --> PortCheck{"Did Shazzam Detect<br/>Any Open Ports?"}
    PortCheck -- No --> NetDiag["Network / Firewall Issue<br/>Run Test-NetConnection / nc from MID"]
    PortCheck -- Yes --> ClassCheck

    PhaseCheck -- Phase 2: Classification --> ClassCheck{"Did Target<br/>Classify (OS Known)?"}
    ClassCheck -- No --> AuthCheck{"Did Credential<br/>Authenticate?"}
    AuthCheck -- No --> CredFix["Authentication Error<br/>Validate Credentials / Affinity / Lockout"]
    AuthCheck -- Yes --> ClassifierFix["Classifier Rule Issue<br/>Update discovery_classy criteria"]

    PhaseCheck -- Phase 3: Identification --> IRECheck{"Did IRE Match<br/>or Insert CI?"}
    IRECheck -- No --> IREDiag["IRE Identification Rule Failure<br/>Missing Serial / MAC / Hostname"]
    IRECheck -- Yes --> ExplCheck

    PhaseCheck -- Phase 4: Exploration --> ExplCheck{"Did Discovery Pattern<br/>Complete All Steps?"}
    ExplCheck -- No --> PatDiag["Pattern Step Error<br/>Run Pattern Debugger with live MID session"]
    ExplCheck -- Yes --> QueueCheck{"Is ECC Queue<br/>Stuck in Ready/Processing?"}
    QueueCheck -- Yes --> MIDQueue["MID Server JVM Saturation / Thread Exhaustion"]
```

---

## Deep-Dive into Top 6 Enterprise Discovery Failures

### 1. Target Down / No Response to Shazzam Port Scan
* **Symptom:** Target IPs appear in `discovery_device_history` as `Dead` or `Active, couldn't classify` with zero open ports detected.
* **Root Causes:**
  * Host is powered off or disconnected from the network.
  * Intermediate hardware firewalls or AWS Security Groups / Azure NSGs drop TCP SYN packets.
  * Host-level software firewalls (Windows Defender Firewall or Linux `iptables`/`firewalld`) drop incoming probe connections.
* **Remediation Workflow:**
  1. Log into the MID Server host operating system.
  2. Test network layer reachability using native CLI commands:
     ```powershell
     # Windows PowerShell Test from MID Server
     Test-NetConnection -ComputerName 10.10.40.15 -Port 22
     Test-NetConnection -ComputerName 10.10.40.20 -Port 135
     Test-NetConnection -ComputerName 10.10.40.20 -Port 5985
     ```
  3. If TCP connection fails, engage network security to open firewall rules between the MID Server IP and the target subnet.

---

### 2. "No Credentials Found" & Account Lockout
* **Symptom:** Discovery Log displays `Authentication failure with available credentials` or `No credentials found for target`. Simultaneously, Active Directory logs multiple bad password attempts, locking out the service account.
* **Root Causes:**
  * Target machine requires credentials that have not been entered into `discovery_credentials`.
  * The service account password was rotated in Active Directory but not updated in ServiceNow.
  * Multiple invalid credentials with identical `Order` numbers are being tried sequentially against a host with a low lockout threshold (e.g., 3 failed attempts).
* **Remediation Workflow:**
  1. Test the credential directly in the ServiceNow UI: Navigate to **Discovery > Credentials**, open the record, and click **Test Credential**.
  2. Inspect the **Credential Affinity** table (`discovery_credential_affinity.list`). If the IP is bound to an obsolete or rotated credential, delete the stale record.
  3. Apply **Credential Tags** to ensure Discovery only attempts relevant credentials on specific subnets.

---

### 3. WMI Error: "Access is Denied" & "RPC Server is Unavailable (0x800706BA)"
* **Symptom:** Windows classification or exploration fails with `0x800706BA - The RPC server is unavailable` or `Access is denied (0x80070005)`.
* **Root Causes:**
  * **The Dynamic Port Problem:** Port 135 (RPC Endpoint Mapper) is open, but the firewall blocks the dynamic high-port range (TCP ports `49152-65535`) required by Microsoft DCOM/RPC.
  * The Remote Procedure Call (RPC) or Windows Management Instrumentation (WMI) service is stopped on the target.
  * The user account lacks DCOM Remote Activation rights or WMI namespace permissions on `root\cimv2`.
* **Remediation Workflow:**
  1. **Migrate to WinRM:** Stop using legacy WMI/DCOM. Migrate all Windows discovery to **WinRM over HTTP (5985)** or **HTTPS (5986)**, which requires only a single static firewall port.
  2. Test WinRM connectivity directly from the MID Server:
     ```powershell
     # Test WinRM service responsiveness
     Test-WSMan -ComputerName 10.10.40.20 -Port 5985
     ```
  3. On the target Windows host, verify permissions:
     ```powershell
     # Enable WinRM listeners
     winrm quickconfig -q
     ```

---

### 4. SSH Command Timeouts & Sudo Permission Errors
* **Symptom:** Linux exploration hangs indefinitely or times out after 120 seconds. Discovery Log displays `sudo: a password is required` or `Pattern execution failed: Exit code 1`.
* **Root Causes:**
  * The SSH daemon on the target host is configured with an interactive shell banner or custom prompt (`PS1`) that waits for user keystrokes.
  * The `sudoers` file does not permit the discovery user to run commands without a password prompt (`NOPASSWD`).
  * `requiretty` is enabled in `/etc/sudoers`, preventing non-interactive execution.
* **Remediation Workflow:**
  1. SSH directly into the target server from the MID Server using the discovery private key:
     ```bash
     ssh -i /path/to/private_key sn_discovery@10.10.40.15 "uname -a"
     ```
  2. Verify that `/etc/sudoers.d/servicenow` contains the necessary directives:
     ```bash
     Defaults:sn_discovery !requiretty
     sn_discovery ALL=(ALL) NOPASSWD: /usr/sbin/dmidecode, /sbin/fdisk, /usr/bin/lsof
     ```
  3. Ensure the **Must use sudo** checkbox is enabled on the SSH Credential form in ServiceNow.

---

### 5. SNMP Timeouts & Wrong Community String or Engine ID
* **Symptom:** Network switches, firewalls, or PDUs do not classify; SNMP queries time out after 5 seconds.
* **Root Causes:**
  * Typo in the SNMP v1/v2c Read-Only Community String.
  * SNMP v3 configuration error: Incorrect `Engine ID`, Authentication protocol (SHA vs MD5), or Privacy encryption password (AES vs DES).
  * The network switch has an **SNMP Access-Control List (ACL)** that restricts SNMP queries to legacy monitoring IPs, dropping packets from the newly deployed MID Server IP.
* **Remediation Workflow:**
  1. Run an SNMP walk directly from the MID Server host:
     ```bash
     # Linux MID Host SNMPv2 Walk Test
     snmpwalk -v2c -c public_readonly 10.10.10.1 1.3.6.1.2.1.1.1
     ```
  2. Check the Cisco switch configuration:
     ```text
     # Verify SNMP Access-List on Cisco IOS
     show run | include snmp-server
     snmp-server community sn_read_only RO 10
     access-list 10 permit 10.10.50.5  <-- Must include MID Server IP!
     ```

---

### 6. ECC Queue Stuck in "Ready" or "Processing" State
* **Symptom:** A Discovery schedule appears permanently hung at 20% progress. Hundreds of output records in `ecc_queue` remain in `Ready` or `Processing` for hours.
* **Root Causes:**
  * **MID Server Thread Exhaustion:** The MID Server has exhausted its configured worker thread pool (`mid.threads.max`), and all threads are blocked waiting for unresponsive targets.
  * **JVM Out of Memory:** The MID Server JVM has crashed with `java.lang.OutOfMemoryError: Java heap space`.
  * **Massive Shazzam XML Payload:** The Shazzam probe returned an XML payload larger than the instance HTTP transaction quota (typically 20 MB+), causing the instance to drop the connection.
* **Remediation Workflow:**
  1. Check the live MID Server log file: `<MID_INSTALL_DIR>/agent/logs/wrapper.log` and `agent0.log.0`.
  2. Increase the MID Server JVM heap size in `agent/conf/wrapper-override.conf`:
     ```properties
     wrapper.java.maxmemory=8192
     ```
  3. Restart the MID Server service.
  4. Reduce the Shazzam batch size property (`glide.discovery.shazzam.batch_size`) from `5000` to `1000`.

---

## Core Diagnostic Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `discovery_status` | Discovery Status | Tracks overall schedule execution, start/end timestamps, and device counts. |
| `discovery_log` | Discovery Log | Granular log messages, warnings, and system exceptions tied to a specific run. |
| `ecc_queue` | ECC Queue | Contains the raw XML/JSON request and response payloads exchanged with the MID Server. |
| `ecc_agent_issue` | MID Server Issues | System-generated health records alerting on JVM memory spikes, dropped heartbeats, and disk space exhaustion. |
| `sys_watermark` | Watermarks | Records transaction sequence watermarks used to process ECC Queue payloads. |

---

## Practical Configuration Walkthrough

### Step 1: Diagnosing an Error via Discovery Log and ECC Queue
1. Navigate to **Discovery > Discovery Schedules**.
2. Open the schedule that failed and scroll down to the **Discovery Runs** related list.
3. Open the latest `discovery_status` record.
4. Click on the **Discovery Log** tab and set the filter: `Level = Error`.
5. Identify the failing IP and note the error description (e.g., `Failed to access WMI namespace root\cimv2 on 10.20.1.45: Access is denied`).
6. Click on the **ECC Queue** tab and filter by `Source = 10.20.1.45`.
7. Open the `input` payload record and inspect the raw XML payload to read the exact vendor error code and stack trace.

```
+-------------------------------------------------------------------------------+
| ECC Queue Input Record: ECC1004921                                            |
| Topic: WMI: Classify               State: Error       Source: 10.20.1.45      |
+-------------------------------------------------------------------------------+
| Raw Payload View:                                                             |
| <results error="Access is denied" error_code="0x80070005">                    |
|   <output>User account lacks Remote Activation permissions on DCOM</output>   |
| </results>                                                                    |
+-------------------------------------------------------------------------------+
```

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Mystery Network Hardening Breakage (0x800706BA)
* **Symptom:** Over a holiday weekend, the corporate network security team implemented a zero-trust network hardening baseline. On Monday morning, all 1,200 Windows production database servers failed Discovery with `The RPC server is unavailable (0x800706BA)`. Shazzam reported that TCP port 135 was open, but classification failed completely.
* **Diagnosis:**
  1. The ITOM team confirmed that credentials were valid and that the Windows hosts were online.
  2. Running `Test-NetConnection -Port 135` from the MID Server host succeeded.
  3. However, running a manual WMI query from the MID Server failed:
     ```powershell
     Get-CimInstance -ClassName Win32_OperatingSystem -ComputerName 10.10.40.20
     # Throws: 0x800706BA (RPC server unavailable)
     ```
  4. Network firewall inspection logs confirmed that the security team had closed all high ports above 1024 between the MID Server VLAN and the Database VLAN.
  5. While port 135 was permitted for the initial RPC endpoint handshake, the dynamic TCP ports negotiated by DCOM (`49152-65535`) were blocked by the firewall.
* **Resolution:**
  1. Rather than requesting the security team to reopen 16,000 dynamic ports, the ITOM Architect led a migration to **WinRM**.
  2. The network team opened a single static TCP port: **5985 (HTTP)** and **5986 (HTTPS)** between the MID Server and the target subnets.
  3. A Group Policy Object (GPO) was pushed across the Active Directory domain to enable WinRM listeners on all database servers.
  4. Discovery resumed immediately, successfully classifying and exploring all 1,200 database servers over port 5985 without requiring dynamic RPC high ports.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Use the Pattern Debugger for Step Failures:** Never attempt to troubleshoot pattern regex or parsing failures in production runs. Open the Pattern Designer in Debug mode to test commands against a live target in real time.
* **Maintain Automated Alerting on MID Issues:** Configure Event Management rules on the `ecc_agent_issue` table to alert the ITOM team immediately if a MID Server encounters high memory or thread contention.
* **Test Ports from the MID Host Directly:** When port scans fail, always run diagnostic CLI commands (`Test-NetConnection`, `nc`, `snmpwalk`) directly from the MID Server OS to isolate network blocks from platform configuration issues.

### Antipatterns to Avoid
* **Arbitrarily Increasing Timeout Values:** Never change probe timeouts from 5 seconds to 10 minutes to "fix" slow responses. This masks underlying network latency and causes discovery schedules to exceed their operational windows.
* **Disabling Host Firewalls Completely:** Never request server administrators to disable local firewalls (`systemctl stop firewalld` or turning off Windows Firewall) to make discovery work. Always configure explicit port inbound rules.
* **Ignoring Stale Credential Affinities:** Never rotate service account passwords without clearing stale records in `discovery_credential_affinity`.
