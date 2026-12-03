# Project 1: Configure a Production-Grade MID Server in a Lab Environment

## Overview & Executive Summary

The Management, Instrumentation, and Discovery (**MID**) Server is the operational backbone of ServiceNow IT Operations Management (ITOM). It functions as a lightweight Java application that runs inside an enterprise's private intranet or public cloud virtual private cloud (VPC). By design, the MID Server prevents the need to punch holes in corporate edge firewalls: it opens **no inbound listening ports** from the external Internet. Instead, it maintains persistent, outbound-only HTTPS connections (TCP port 443) to the ServiceNow cloud instance, polling the External Communication Channel (**ECC**) Queue for instructions, executing infrastructure scans and orchestrations locally, and pushing results back to the instance.

This lab provides an end-to-end blueprint for provisioning, configuring, hardening, validating, and testing a dedicated lab MID Server on a Windows or Linux virtual machine connected to a ServiceNow Personal Developer Instance (PDI) or enterprise sandbox.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| Think of the MID Server as a diplomatic courier stationed inside a secure corporate facility.       |
| The central headquarters (ServiceNow Cloud) cannot call into the embassy directly through the      |
| high-security perimeter. Instead, the courier regularly calls headquarters over a dedicated,       |
| encrypted telephone line (Outbound HTTPS polling), asks "What packages need inspection?", collects |
| the list, inspects the local servers using local security badges (SSH/WMI/SNMP), and uploads the   |
| inspection reports back to headquarters.                                                           |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

The MID Server relies on a tightly integrated set of tables within the ServiceNow schema to handle communication, scheduling, security, and lifecycle management:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `mid_server` | MID Servers | Stores registered MID Server instances, host OS specs, status (`Up`/`Down`/`Upgrading`), version, and heartbeat timestamps. |
| `ecc_queue` | ECC Queue | Asynchronous communication bus. Probes queued as `queue=output`; results returned as `queue=input`. |
| `mid_server_capability` | MID Server Capabilities | Maps functional workloads (`Discovery`, `Event Management`, `Service Mapping`, `Cloud Management`) to specific MID nodes. |
| `mid_server_ip_range` | MID Server IP Ranges | Explicit subnets (e.g., `192.168.1.0/24`) assigned to a MID Server to enforce routing segregation. |
| `sys_user` | Users | Houses the dedicated service account with the `mid_server` role used for mutual authentication. |
| `ecc_agent_issue` | MID Server Issues | Automated health checks flagging Java version deprecations, credential sync issues, or high memory threshold breaches. |
| `discovery_credentials` | Credentials | Encrypted credential store (SSH, Windows/WMI, SNMP) synchronized to the MID Server via RSA key exchanges. |

---

## Architectural Flow Diagram

The sequence below illustrates how the MID Server communicates with the ServiceNow cloud instance and internal target infrastructure without inbound firewall holes:

```mermaid
sequenceDiagram
    autonumber
    participant SN as ServiceNow Instance (Cloud)
    participant ECC as ecc_queue Table
    participant MID as MID Server (Local Host)
    participant Target as Local Target CI (192.168.1.50)

    SN->>ECC: Insert Probe Record (queue=output, state=ready, agent=mid-lab-01)
    loop Long Polling (every 2-5s)
        MID->>ECC: Query pending messages (state=ready & agent=mid-lab-01)
        ECC-->>MID: Deliver Probe XML Payload (WMI/SSH/SNMP task)
    end
    MID->>ECC: Update output record (state=processing)
    MID->>Target: Execute local network query (e.g. WMI on TCP 135/445 or SSH on TCP 22)
    Target-->>MID: Return hardware, OS, and network telemetry
    MID->>ECC: Insert Sensor Record (queue=input, state=ready, agent=mid-lab-01)
    SN->>ECC: Scheduled sensor job picks up input payload
    SN->>SN: Sensor parses XML/JSON and updates cmdb_ci records
```

---

## Prerequisites & Lab Specifications

Before starting the deployment, verify that your lab environment meets the following specifications:

- **Host Machine:** Windows 10/11 Pro, Windows Server 2019/2022, or Ubuntu 20.04/22.04 LTS (VM or bare metal).
- **Hardware Resources:** Minimum 2 CPU cores, 4 GB RAM (8 GB recommended if running Discovery + Service Mapping), and 15 GB free disk space.
- **Java Runtime:** OpenJDK 17 (ServiceNow Rome+ embeds its own verified JRE inside the installer zip package).
- **Network Egress:** Unrestricted outbound HTTPS (TCP 443) to `https://<your-instance>.service-now.com`.
- **ServiceNow Instance:** Utah, Vancouver, Washington DC, or Xanadu Personal Developer Instance (PDI) with Administrator credentials.

---

## Step-by-Step Implementation Walkthrough

### Step 1: Provision a Dedicated MID Service Account

Never configure a MID Server using an administrator personal account. Security best practices require a non-interactive, principle-of-least-privilege service account.

1. In ServiceNow, navigate to **User Administration > Users**.
2. Click **New** and fill in the user form:
   - **User ID:** `mid.service.lab`
   - **First Name:** `MID Server`
   - **Last Name:** `Lab Service Account`
   - **Password:** `<Generate-Secure-Enterprise-Password>`
   - **Internal Integration User:** `true` (checked - prevents interactive UI logins)
   - **Password needs reset:** `false` (unchecked)
   - **Active:** `true`
3. Click **Submit**.
4. Re-open the `mid.service.lab` user record, scroll to the **Roles** related list, and click **Edit...**.
5. Add the `mid_server` role. This grant includes all necessary rights to read and write to `ecc_queue`, `mid_server`, and credential cache structures.

> [!IMPORTANT]
> Do NOT grant the `admin` role to the MID Server user account. In an enterprise environment, if the host server hosting the MID is compromised, an `admin` role allows attackers full API control over your entire ServiceNow instance.

---

### Step 2: Download and Extract the MID Server Package

1. In ServiceNow, navigate to **MID Server > Downloads**.
2. Download the package matching your host operating system (e.g., **Windows 64-bit MSI** or **ZIP Archive** / **Linux 64-bit tar.gz**).
3. Create a dedicated directory on the target host:
   - Windows: `C:\ServiceNow\MID_Lab_01`
   - Linux: `/opt/servicenow/mid_lab_01`
4. Extract the archive contents into this directory. The structure includes `bin/`, `agent/`, `jre/`, and `conf/`.

---

### Step 3: Configure `config.xml`

Inside the `agent/` folder, find `config.xml`. This configuration file tells the local Java agent how to locate and authenticate with your ServiceNow instance.

Open `C:\ServiceNow\MID_Lab_01\agent\config.xml` in an administrator text editor. Update the critical parameters:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<parameters>
    <!-- Instance Connection Details -->
    <parameter name="url" value="https://dev12345.service-now.com/"/>
    
    <!-- MID Server Authentication Credentials -->
    <parameter name="mid.instance.username" value="mid.service.lab"/>
    <parameter name="mid.instance.password" value="YourSuperSecretLabPass123!" encrypt="true"/>
    
    <!-- Unique MID Server Identifier inside ServiceNow -->
    <parameter name="name" value="MID-LAB-WIN-01"/>
    
    <!-- JVM Tuning -->
    <parameter name="wrapper.java.maxmemory" value="2048"/>
    <parameter name="mid.log.level" value="info"/>
    
    <!-- Mutual SSL / Proxy Configuration (Optional for Lab) -->
    <parameter name="mid.ssl.bootstrap.default.check_cert_hostname" value="true"/>
</parameters>
```

> [!NOTE]
> When the MID Server process boots for the first time, it automatically reads the plaintext string in `mid.instance.password`, encrypts it using an AES-256 instance-derived key, sets `encrypt="true"`, and rewrites the file in place. You will never see the plaintext password stored on disk after the first launch.

---

### Step 4: Install and Start the Host Service

#### On Windows (PowerShell Run as Administrator):
```powershell
Set-Location -Path "C:\ServiceNow\MID_Lab_01\agent"

# Install as a Windows Service
.\bin\mid.bat install

# Start the Windows Service
.\bin\mid.bat start

# Verify the Windows Service Status
Get-Service -Name "sn_mid_MID-LAB-WIN-01"
```

#### On Linux (Bash Terminal):
```bash
cd /opt/servicenow/mid_lab_01/agent
# Ensure execution permissions
chmod 755 bin/mid.sh
# Install systemd service
sudo ./bin/mid.sh install
# Start daemon
sudo ./bin/mid.sh start
# Tail the agent boot log
tail -f logs/agent0.log.0
```

Inspect `agent0.log.0`. You should observe:
```text
INFO: Logged in to instance as mid.service.lab
INFO: MID Server MID-LAB-WIN-01 initialized successfully.
INFO: Waiting for validation from the instance...
```

---

### Step 5: Validate the MID Server in the ServiceNow UI

When a new MID Server checks in, ServiceNow places it in an unvalidated quarantine state to prevent unauthorized machines from executing automation tasks.

1. Navigate to **MID Server > Servers**.
2. Locate `MID-LAB-WIN-01`. Notice that **Status** shows `Up`, but **Validated** shows `No`.
3. Open the record.
4. Under **Related Links**, click **Validate**.
5. A confirmation dialog appears asking: *"Are you sure you want to validate this MID Server?"* Click **OK**.
6. The instance generates a validation probe. Wait 15-30 seconds and refresh the form.
7. Status will display:
   - **Status:** `Up`
   - **Validated:** `Yes`

```
+-------------------------------------------------------------------------+
| [MID Server: MID-LAB-WIN-01]                                            |
| Status: [ Up ]   Validated: [ Yes ]   Version: WashingtonDC-01-08-2024   |
| Hostname: LAB-SRV-01   OS: Windows Server 2022   IP: 192.168.1.15       |
+-------------------------------------------------------------------------+
```

---

### Step 6: Configure Capabilities and IP Ranges

To ensure Discovery queries are properly routed to this MID Server, define its capabilities and network domains.

1. On the `MID-LAB-WIN-01` form, scroll to the **Supported Applications** related list. Verify or add:
   - `Discovery`
   - `Event Management`
   - `Service Mapping`
2. Scroll to the **Capabilities** related list. Add:
   - `Discovery`
   - `SNMP`
   - `SSH`
   - `WMI`
3. Scroll to the **IP Ranges** related list.
   - Click **New**.
   - Set **Type:** `Include`.
   - Set **Subnet:** `192.168.1.0/24` (or your local laboratory subnet / `127.0.0.1/32` for local loopback).
   - Click **Submit**.

---

### Step 7: Verification Test with Quick Discovery

Validate that the full pipeline (Cloud -> ECC Queue -> MID -> Local Network Target -> ECC Queue -> CMDB) operates reliably.

1. Navigate to **Discovery > Discovery Schedules**.
2. In the header bar, click the **Quick Discovery** UI action button.
3. In the pop-up modal:
   - **Target IP address:** Enter the IP address of your default local gateway router (e.g., `192.168.1.1`) or the MID Server's own host IP (`192.168.1.15`).
   - **MID Server:** Select `MID-LAB-WIN-01`.
4. Click **OK**.
5. Navigate to **Discovery > Discovery Status** and open the newly created discovery execution job.
6. Observe the phases transition: `Discovery Phase: Scanning` -> `Classifying` -> `Identifying` -> `Exploring` -> `Complete`.
7. Navigate to **Discovery > ECC Queue** and filter by `Agent = MID-LAB-WIN-01`. Verify that you see pairs of `output` (probes) and `input` (sensors) records with state `processed`.

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: MID Server Stuck in "Down" State Immediately After Startup
- **Symptoms:** The Windows service starts and immediately stops, or status remains `Down` in the ServiceNow console.
- **Diagnosis:** Open `agent/logs/agent0.log.0`. Look for `java.net.ConnectException: Connection refused` or `javax.net.ssl.SSLHandshakeException: PKIX path building failed`.
- **Root Cause:** A corporate SSL-decrypting proxy (Zscaler, BlueCoat, Palo Alto) is re-signing traffic with an internal root Certificate Authority (CA) not trusted by OpenJDK.
- **Resolution:**
  1. Export the corporate root and intermediate CA certificates in Base-64 `.cer` format.
  2. Import the certificate into the MID Server's embedded JRE trust store:
     ```bash
     keytool -importcert -alias corporate-root-ca -file corporate_ca.cer -keystore ..\jre\lib\security\cacerts -storepass changeit -noprompt
     ```
  3. Restart the MID Server service.

### Scenario 2: Probes Remain Stuck in "Ready" in the ECC Queue
- **Symptoms:** Quick Discovery or scheduled scans are triggered, but nothing happens. ECC Queue records remain stuck with `queue=output` and `state=ready`.
- **Diagnosis:** The MID Server is `Up`, but no probe is ever shifted to `processing`.
- **Root Cause:** Capability or IP Range routing mismatch. The scheduled discovery target IP does not match any configured Include IP Range on the MID Server, or the MID Server lacks the required capability (e.g., `Discovery`).
- **Resolution:**
  1. Open the MID Server record in ServiceNow.
  2. Navigate to **IP Ranges**. If specific subnets are defined, either add the target subnet or temporarily add `0.0.0.0/0` (Include) in a lab environment.
  3. Ensure the **Capabilities** list includes `ALL` or explicitly matches the probe type.

---

## Best Practices vs. Common Antipatterns

| Operational Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Authentication** | Dedicated non-interactive user with strictly the `mid_server` role and randomized 32+ character password. | Using a system administrator account (`admin`) or shared personal credentials. |
| **Resilience & HA** | Provision MID Server Clusters in **Load Balancing** and **Failover** configurations across different physical hosts. | Running a single standalone MID Server as a single point of failure for all production discovery and event ingestion. |
| **Host Maintenance** | Place MID Server data directory on an isolated volume or partition with monitoring for disk full events (`agent0.log.0` rotation). | Installing the MID Server on an engineer's personal laptop that sleeps, reboots, or changes IP addresses frequently. |
| **Security Isolation** | Place MID Servers in dedicated management network DMZ tiers with strictly outbound egress to TCP 443. | Opening inbound firewall ports (such as inbound SSH or RDP) from the Internet to the MID Server host. |

---

## Lab Deliverables & Verification Checklist

To validate and document this project for your enterprise portfolio, ensure you have gathered the following artifacts:

- [ ] **MID Server Form Artifact:** Screenshot of `MID-LAB-WIN-01` showing `Status = Up`, `Validated = Yes`, and assigned capabilities.
- [ ] **Config File Verification:** Sanitized `config.xml` demonstrating `encrypt="true"` for the password parameter.
- [ ] **ECC Queue Audit Log:** Filtered list from `ecc_queue` showing successful round-trip execution (`output` followed by `input`) with payload XML for a Quick Discovery scan.
- [ ] **CMDB Hardware Record:** Discovered device populated in `cmdb_ci_hardware` or `cmdb_ci_ip_switch` verifying end-to-end data ingestion.
