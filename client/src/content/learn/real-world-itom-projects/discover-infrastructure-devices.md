# Project 2: Multi-Platform Infrastructure Discovery & CMDB Population

## Overview & Executive Summary

ServiceNow Discovery is an agentless inventory and diagnostic engine that autonomously scans enterprise networks to identify hardware, operating systems, hypervisors, network switches, and installed software suites. It replaces error-prone, manual asset tracking spreadsheets with a living, continuous stream of IT telemetry.

This project outlines an end-to-end implementation blueprint for discovering a heterogeneous enterprise subnet containing **Linux servers**, **Windows servers**, and **network switches/routers**. You will configure credentials across multiple access protocols, tune Shazzam port probes for maximum scanning throughput, execute a scheduled discovery run, and validate deep configuration item (CI) and relational population inside the ServiceNow Configuration Management Database (CMDB).

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| ServiceNow Discovery works like an automated enterprise building inspector conducting a census:     |
| 1. Scanning (Shazzam): The inspector knocks on every door in the building to see which rooms are   |
|    occupied and what language they speak (Port 22=SSH, Port 135/5985=WMI/WinRM, Port 161=SNMP).     |
| 2. Classification: The inspector asks for identification (OS type, version, architecture).         |
| 3. Identification: The inspector checks the building's central resident register (IRE) to see if  |
|    the occupant is already registered by national ID (Serial Number / MAC), preventing duplicate records.|
| 4. Exploration: The inspector enters the room and conducts a comprehensive inventory of furniture, |
|    appliances, and connections (RAM, disks, network adapters, running software services).          |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

The discovery lifecycle traverses dedicated tables that govern schedules, authentication, port probing, and CI persistence:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `discovery_schedule` | Discovery Schedules | Orchestrates scan execution, defining target IP ranges, assigned MID Servers, and execution frequency. |
| `discovery_range_item` | Range Items | Specific CIDR blocks (e.g., `10.100.20.0/24`) or IP lists assigned to a schedule. |
| `discovery_credentials` | Credentials | Base credential table storing encrypted secrets (SSH, Windows/WMI, SNMP community strings/v3). |
| `discovery_port_probe` | Port Probes | Defines port tests used in the Shazzam phase (e.g., `ssh` on 22, `wmi` on 135, `winrm` on 5985, `snmp` on 161). |
| `discovery_status` | Discovery Status | Execution run logs recording total devices scanned, active status, classification counts, and duration. |
| `discovery_device_history` | Device History | Per-device audit trail detailing classification, identification, and payload payloads per scan. |
| `cmdb_ci_server` | Server Base CI | Parent class for all server hardware (`cmdb_ci_win_server`, `cmdb_ci_linux_server`). |
| `cmdb_ci_ip_switch` | IP Switch CI | Houses Layer 2/3 network switch assets discovered via SNMP. |
| `cmdb_ci_network_adapter` | Network Adapters | Dependent CI table storing MAC addresses, IP bindings, and subnets linked via `cmdb_rel_ci`. |
| `cmdb_ci_storage_device` | Storage Devices | Child table capturing local disks, SSDs, and SAN LUN attachments. |
| `cmdb_ci_spkg` | Software Packages | Captures inventory of installed software packages (RPM, Debian, MSI). |

---

## The 4-Phase Discovery Architecture Flow

```mermaid
flowchart TD
    subgraph Phase1["Phase 1: Scanning (Shazzam)"]
        S1["Discovery Schedule Triggered"] --> S2["MID Server sends Shazzam probe"]
        S2 --> S3["Port Probe sweeps TCP/UDP ports<br/>(22, 135, 5985, 161, 443)"]
        S3 --> S4{"Are required ports open?"}
        S4 -- No --> S5["Mark IP as Dead / Unresponsive"]
        S4 -- Yes --> S6["Return Open Ports Payload to ECC Queue"]
    end

    subgraph Phase2["Phase 2: Classification"]
        S6 --> C1["Trigger Classifiers matching open ports"]
        C1 --> C2["Execute SSH: uname -a / WMI: Win32_OperatingSystem / SNMP: sysDescr"]
        C2 --> C3{"Matches CI Class Criteria?"}
        C3 -- No --> C4["Classify as generic cmdb_ci_ip_device"]
        C3 -- Yes --> C5["Assign target class (cmdb_ci_linux_server, win_server, ip_switch)"]
    end

    subgraph Phase3["Phase 3: Identification (IRE)"]
        C5 --> I1["Query CI Identifiers (Serial Number, BIOS UUID, MAC Address)"]
        I1 --> I2["ServiceNow IRE Engine evaluates sys_ire_identification_rule"]
        I2 --> I3{"Does CI exist in CMDB?"}
        I3 -- Yes --> I4["Match existing CI Sys ID (Update Mode)"]
        I3 -- No --> I5["Generate new Sys ID (Insert Mode)"]
    end

    subgraph Phase4["Phase 4: Exploration"]
        I4 --> E1["Launch Exploration Patterns / Probes"]
        I5 --> E1
        E1 --> E2["Harvest serials, CPUs, RAM, storage disks, network interfaces, installed software"]
        E2 --> E3["Commit CIs to CMDB & build relationships in cmdb_rel_ci"]
    end
```

---

## Lab Subnet Configuration & Target Hardware

For this project, our MID Server (`10.100.20.15`) will execute discovery against the laboratory subnet `10.100.20.0/24`:

1. **Linux Server (`10.100.20.51`):** Ubuntu 22.04 LTS / RHEL 9 (SSH TCP 22).
2. **Windows Server (`10.100.20.52`):** Windows Server 2022 (WinRM TCP 5985 / WMI TCP 135/445).
3. **Network Switch (`10.100.20.1`):** Cisco Catalyst / VyOS Virtual Router (SNMPv2c/SNMPv3 UDP 161).

---

## Step-by-Step Implementation Walkthrough

### Step 1: Configure Multi-Platform Credentials

Navigate to **Discovery > Credentials** and configure the required authentication records:

#### 1. Linux SSH Credentials
- Click **New** > **SSH Credentials**.
- **Name:** `Lab_Linux_SSH_Service_Account`
- **User name:** `svc-discovery`
- **Authentication type:** `Password` (or `Public Key` with private key pem)
- **Password:** `<Enter-Secure-Password>`
- Click **Submit**.

> [!TIP]
> Ensure the Linux user `svc-discovery` has sudo permissions configured in `/etc/sudoers` to run diagnostic commands without a password prompt:
> ```bash
> svc-discovery ALL=(ALL) NOPASSWD: /usr/sbin/dmidecode, /bin/netstat, /sbin/ifconfig, /sbin/ip
> ```

#### 2. Windows Credentials (WMI / WinRM)
- Click **New** > **Windows Credentials**.
- **Name:** `Lab_Windows_Domain_Admin`
- **User name:** `LAB\svc-discovery-win`
- **Password:** `<Enter-Domain-Admin-Password>`
- Click **Submit**.

#### 3. SNMP Community Credentials
- Click **New** > **SNMPv2c Credentials**.
- **Name:** `Lab_SNMP_Read_Community`
- **Community:** `public_lab_ro`
- Click **Submit**.

---

### Step 2: Tune Shazzam Port Probes

By default, Shazzam scans dozens of legacy ports (e.g., AppleTalk, Netware, HP JetDirect), which slows down scanning throughput on enterprise subnets.

1. Navigate to **Discovery Definition > Port Probes**.
2. Deactivate obsolete probes (`appletalk`, `netware`, `hp-jetdirect`, `lexmark`) by setting `Active = false`.
3. Open the **ssh** port probe:
   - Ensure **Port:** `22`
   - **Classification Type:** `SSH`
4. Open the **wmi** and **winrm** port probes:
   - Ensure **Port:** `135` (WMI) and `5985` (WinRM)
   - **Classification Type:** `Windows`
5. Open the **snmp** port probe:
   - Ensure **Port:** `161`
   - **Classification Type:** `SNMP`

---

### Step 3: Configure the Discovery Schedule

1. Navigate to **Discovery > Discovery Schedules**.
2. Click **New**.
3. Fill in the schedule header:
   - **Name:** `Lab Subnet 10.100.20.0 - Infrastructure Discovery`
   - **Discover:** `Configuration Items`
   - **MID Server Selection:** `Specific MID Server`
   - **MID Server:** `MID-LAB-WIN-01`
   - **Type:** `Daily` (or `Run Once` for initial testing)
4. Right-click the form header and click **Save**.
5. Scroll down to the **Included IP Ranges** related list and click **New**.
   - **Type:** `IP Network`
   - **Network IP:** `10.100.20.0`
   - **Netmask:** `255.255.255.0` (/24)
   - Click **Submit**.

---

### Step 4: Execute and Monitor Discovery Status

1. On the Discovery Schedule record, click the **Discover Now** UI Action button.
2. The browser redirects to the newly spawned record in `discovery_status`.
3. Monitor the execution tabs:
   - **ECC Queue Entries:** Tracks outbound probes and incoming payloads.
   - **Device History:** Displays each IP address as it is evaluated.
   - **Discovery Log:** Logs system messages, timeouts, and credential matches.

```
+----------------------------------------------------------------------------------------------------+
| DISCOVERY STATUS: Lab Subnet 10.100.20.0 - Infrastructure Discovery                                |
| State: Completed   Total devices: 3   Completed: 3   Errors: 0                                     |
+----------------------------------------------------------------------------------------------------+
| IP Address    | Class                     | Name            | Status       | Credential Used       |
| 10.100.20.51  | cmdb_ci_linux_server      | ubu-prod-app-01 | Success      | Lab_Linux_SSH         |
| 10.100.20.52  | cmdb_ci_win_server        | win-db-node-01  | Success      | Lab_Windows_Domain    |
| 10.100.20.1   | cmdb_ci_ip_switch         | cisco-core-sw01 | Success      | Lab_SNMP_Read         |
+----------------------------------------------------------------------------------------------------+
```

---

### Step 5: Validate Discovered Configuration Items

Navigate to the CMDB to confirm that the CIs were populated with full relational depth:

#### 1. Linux Server Validation (`cmdb_ci_linux_server`)
- Navigate to **Configuration > Servers > Linux**.
- Open `ubu-prod-app-01`.
- Verify the following attributes:
  - **Serial Number:** e.g., `VMware-42 1a 8c 3d...`
  - **RAM:** `8192 MB`
  - **CPU Count / Cores:** `2 / 4`
  - **Operating System:** `Ubuntu 22.04 LTS`
- Check Related Lists:
  - **Network Adapters (`cmdb_ci_network_adapter`):** Interface `eth0` with IP `10.100.20.51` and correct MAC address.
  - **Disks (`cmdb_ci_storage_device`):** `/dev/sda1` with filesystem capacity and mount points.
  - **Installed Software (`cmdb_ci_spkg`):** Lists `openssh-server`, `python3`, `nginx`, etc.

#### 2. Network Switch Validation (`cmdb_ci_ip_switch`)
- Navigate to **Configuration > Network > Switches**.
- Open `cisco-core-sw01`.
- Verify attributes:
  - **Model ID:** `Cisco Catalyst 3850`
  - **Serial Number:** Hardware chassis serial number.
  - **Switch Ports (`cmdb_ci_network_adapter`):** GigabitEthernet1/0/1 through 1/0/48.
  - **Relationships (`cmdb_rel_ci`):** Verified upstream/downstream connections to adjacent router interfaces.

---

## Automated Verification Script

Run this script in **System Definition > Scripts - Background** to programmatically audit discovered CIs and their dependent components:

```javascript
(function verifyDiscovery() {
    var targets = ['ubu-prod-app-01', 'win-db-node-01', 'cisco-core-sw01'];
    
    gs.info('================= DISCOVERY VERIFICATION AUDIT =================');
    for (var i = 0; i < targets.length; i++) {
        var ciGr = new GlideRecord('cmdb_ci');
        ciGr.addQuery('name', targets[i]);
        ciGr.query();
        
        if (ciGr.next()) {
            var className = ciGr.sys_class_name.toString();
            var serial = ciGr.serial_number.toString();
            
            // Check Network Adapters
            var nicCount = 0;
            var nicGr = new GlideRecord('cmdb_ci_network_adapter');
            nicGr.addQuery('cmdb_ci', ciGr.sys_id);
            nicGr.query();
            nicCount = nicGr.getRowCount();
            
            // Check Disks
            var diskCount = 0;
            var diskGr = new GlideRecord('cmdb_ci_storage_device');
            diskGr.addQuery('computer', ciGr.sys_id);
            diskGr.query();
            diskCount = diskGr.getRowCount();
            
            gs.info('[PASS] CI: ' + targets[i] + ' | Class: ' + className + ' | Serial: ' + serial + ' | NICs: ' + nicCount + ' | Disks: ' + diskCount);
        } else {
            gs.error('[FAIL] CI ' + targets[i] + ' was NOT found in CMDB!');
        }
    }
    gs.info('================================================================');
})();
```

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Windows Server Fails with "RPC Server Unavailable" (0x800706BA)
- **Symptoms:** Windows discovery fails in classification. Discovery log displays `WMI connection failed: The RPC server is unavailable. (Exception from HRESULT: 0x800706BA)`.
- **Diagnosis:** Windows Firewall on the target host is blocking TCP port 135 or dynamic RPC ports (49152–65535), or the Remote Procedure Call service is stopped.
- **Resolution:**
  1. On the target Windows Server, execute via PowerShell as Administrator:
     ```powershell
     Enable-NetFirewallRule -DisplayGroup "Windows Management Instrumentation (WMI)"
     # Or switch to WinRM (preferred for modern ServiceNow releases)
     winrm quickconfig -quiet
     ```
  2. In ServiceNow Discovery Credentials, enable **Use WinRM** on the Windows credential record.

### Scenario 2: Network Switch Discovered as Generic `cmdb_ci_ip_device`
- **Symptoms:** The IP switch responds to SNMP, but creates a record in the generic parent class `cmdb_ci_ip_device` instead of `cmdb_ci_ip_switch`.
- **Diagnosis:** The device's SNMP `sysObjectID` (e.g., `.1.3.6.1.4.1.9.1.1858`) is not mapped to an SNMP OID Classification record in ServiceNow.
- **Resolution:**
  1. In the Discovery Log for the device, find the reported `sysObjectID`.
  2. Navigate to **Discovery Definition > CI Classification > SNMP**.
  3. Click **New**.
  4. Enter the **Name** (e.g., `Cisco Catalyst 3850`), set **Table** to `cmdb_ci_ip_switch`, and enter the exact **OID** string.
  5. Re-run Discovery against the IP address. The CI will now correctly reclassify as an IP Switch.

---

## Best Practices vs. Common Antipatterns

| Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Schedule Scoping** | Divide subnets into logical clusters (e.g., DMZ, Internal Servers, Network Devices) and schedule during off-peak maintenance windows. | Running a massive `/16` discovery scan across 65,534 IP addresses during peak production business hours. |
| **Credential Management** | Order credentials by priority and assign specific credential tags or domains to avoid lockouts. | Trying 50 different credentials sequentially against every host, causing Active Directory account lockouts. |
| **Port Probe Pruning** | Disable unused legacy port probes (Printer, Fax, SNA) in `discovery_port_probe` to cut scan times by up to 60%. | Leaving all default port probes active across high-latency WAN links. |
| **Sudo Permissions** | Restrict Linux discovery service accounts to explicit whitelisted binary paths in `/etc/sudoers`. | Granting unrestricted root access (`ALL=(ALL) NOPASSWD: ALL`) to discovery service accounts. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Discovery Status Artifact:** Completed `discovery_status` record showing successful scanning, classification, identification, and exploration of all 3 target nodes.
- [ ] **Credential Affinity Log:** Audit confirming appropriate SSH, Windows, and SNMP credentials were used without authentication failure errors.
- [ ] **CMDB Records:** Verified `cmdb_ci_linux_server`, `cmdb_ci_win_server`, and `cmdb_ci_ip_switch` records with populated serial numbers and model specifications.
- [ ] **Relational Graph:** Evidence of child CIs (`cmdb_ci_network_adapter`, `cmdb_ci_storage_device`) linked via `cmdb_rel_ci`.
