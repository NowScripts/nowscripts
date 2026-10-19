# MID Server Offline and Connection Failures: Deep Diagnostic & Recovery Guide

The Management, Instrumentation, and Discovery (MID) Server is the foundational conduit between the ServiceNow cloud platform and an enterprise's protected intranet. Functioning as a secure, unidirectional Java daemon deployed inside customer firewalls, the MID Server initiates outbound HTTPS connections over TCP port 443 to fetch execution tasks from the External Communication Channel (`ecc_queue`).

When a MID Server flips to **"Down"** (`ecc_agent.status = 'Down'`) or hangs in **"Upgrading"**, horizontal discovery halts, Service Mapping stalls, IntegrationHub spokes fail, and Event Management webhook listeners disconnect. This guide provides an architectural deep dive into root-cause diagnosis, OS-level telemetry inspection, TLS troubleshooting, and recovery procedures for enterprise MID Server failures.

---

## 1. Architectural Model & Failure Domains

To troubleshoot a disconnected MID Server, you must understand its state loop. The MID Server never accepts inbound connections from ServiceNow. Instead, it long-polls the `ecc_queue` using an AMB (Asynchronous Messaging Board) WebSocket connection (`/amb`) backed by scheduled REST polling (`/ecc_queue.do`). The instance monitors the MID Server's vitality via periodic heartbeats. If the MID Server fails to send a heartbeat within the threshold (default: 120 seconds), the instance marks the record in `ecc_agent` as **Down**.

```mermaid
flowchart TD
    subgraph ServiceNow_Cloud ["ServiceNow Cloud Instance"]
        ECC["ecc_queue\n(Queue Engine)"]
        AgentRec["ecc_agent\n(Status: Up / Down)"]
        HeartbeatMon["MID Server Heartbeat Monitor\n(Scheduled Script Job)"]
        HeartbeatMon -->|"Checks last heartbeat\nEvery 2 mins"| AgentRec
    end

    subgraph Corporate_DMZ ["Enterprise Intranet / DMZ"]
        Proxy["Corporate Forward Proxy /\nSSL Inspection Firewall"]
        
        subgraph Host_OS ["MID Server Host (Windows / Linux)"]
            ServiceManager["OS Service Manager\n(systemd / Win Service)"]
            Wrapper["Tanuki Java Service Wrapper\n(wrapper.log)"]
            JVM["MID Server Java Runtime\n(agent0.log.0)"]
            KeyStore["JRE Truststore\n(lib/security/cacerts)"]
            ConfigFile["agent/config.xml"]
            
            ServiceManager --> Wrapper
            Wrapper --> JVM
            JVM --> KeyStore
            JVM --> ConfigFile
        end
    end

    JVM -->|"1. TLS Handshake (443)"| Proxy
    Proxy -->|"2. Outbound HTTPS / WebSockets"| ECC
    JVM -->|"3. Heartbeat Probe Output"| ECC
    ECC -->|"4. Heartbeat Processed"| AgentRec

    classDef cloud fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef dmz fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#fff;
    classDef host fill:#1e1e2f,stroke:#10b981,stroke-width:1px,color:#fff;
    class ServiceNow_Cloud cloud;
    class Corporate_DMZ dmz;
    class Host_OS,ServiceManager,Wrapper,JVM,KeyStore,ConfigFile host;
```

### Key ITOM Architecture Tables

| Table Name | System Identifier | Critical Diagnostic Columns | Operational Function |
| :--- | :--- | :--- | :--- |
| **MID Server Registry** | `ecc_agent` | `status`, `last_refreshed`, `version`, `host_name`, `jvm_version`, `threads_active` | Authoritative operational record for MID health. |
| **MID Server Issues** | `ecc_agent_issue` | `mid_server`, `issue_type`, `message`, `remediation_action` | High-level errors (memory warnings, version mismatch, cert failures). |
| **ECC Queue** | `ecc_queue` | `agent`, `topic`, `name`, `source`, `queue`, `state`, `sys_created_on` | Unidirectional communication buffer between instance and host. |
| **MID Server Properties** | `ecc_agent_property` | `name`, `value`, `ecc_agent` | Fine-grained overrides for JVM behavior, logging, and concurrency. |
| **MID Capability Mappings** | `ecc_agent_capability_m2m` | `agent`, `capability` | Validates whether the down MID was responsible for Discovery, Cloud, or Event. |

---

## 2. Root Cause Analysis: The 4 Common Failure Vectors

### Vector A: Out of Memory (OOM) & JVM Crashes
The Tanuki wrapper continuously monitors the child Java process. If the JVM exhausts its configured heap (`-Xmx`), the garbage collector locks into stop-the-world cycles until it triggers `java.lang.OutOfMemoryError: Java heap space`. The JVM dies abruptly, and the Tanuki wrapper may either enter an infinite restart loop or permanently halt.

**Log Signature (`wrapper.log` and `agent0.log.0`):**
```text
STATUS | wrapper  | 2026/10/18 04:12:01 | JVM received a signal SIGKILL (or crash).
JVM    | java.lang.OutOfMemoryError: Java heap space
JVM    | Dumping heap to java_pid14208.hprof ...
JVM    | Heap dump file created [2147483648 bytes in 14.234 secs]
ERROR  | WrapperSimpleApp: Encountered an error running main: java.lang.OutOfMemoryError
```

**Remediation:**
1. Navigate to the host directory: `<MID_INSTALL_DIR>/agent/conf/`.
2. Edit `wrapper-override.conf` (never modify `wrapper.conf` directly, as platform upgrades overwrite it):
   ```properties
   # Increase Maximum Java Heap Size (in MB)
   wrapper.java.maxmemory=4096
   
   # Set Initial Java Heap Size (in MB)
   wrapper.java.initmemory=2048
   ```
3. Restart the host service:
   - **Linux:** `sudo systemctl restart mid`
   - **Windows:** `Restart-Service -Name "sn_mid_<instance_name>"`

---

### Vector B: Cryptographic Handshake & TLS Inspection Failures
In enterprise infrastructures, outbound corporate web traffic is frequently intercepted by Next-Gen Firewalls (Palo Alto, Zscaler, Fortinet) performing SSL/TLS Deep Packet Inspection (DPI). The proxy terminates the TLS connection to `https://<instance>.service-now.com` and presents a custom enterprise Root Certificate Authority (CA) certificate to the MID Server.

Because the MID Server relies on its embedded OpenJDK Java Runtime Environment (JRE), it queries `<MID_INSTALL_DIR>/agent/jre/lib/security/cacerts`. If the firewall's issuing CA is missing from this keystore, the TLS handshake terminates immediately.

**Log Signature (`agent0.log.0`):**
```text
javax.net.ssl.SSLHandshakeException: PKIX path building failed: 
sun.security.provider.certpath.SunCertPathBuilderException: unable to find valid certification path to requested target
    at sun.security.ssl.Alert.createSSLException(Alert.java:131)
    at sun.security.ssl.TransportContext.fatal(TransportContext.java:371)
    at org.apache.commons.httpclient.HttpMethodDirector.executeWithRetry(HttpMethodDirector.java:406)
```

**Step-by-Step Certificate Injection:**
1. Export your enterprise root and intermediate certificates in Base-64 encoded X.509 (`.cer` or `.pem`).
2. Run `keytool` using the bundled MID Server JRE to append the root certificate into the local truststore:
   ```bash
   # Linux / Unix
   cd /opt/sn_mid/agent/jre/bin
   ./keytool -importcert -alias "Corporate_Enterprise_Root_CA" \
     -keystore ../lib/security/cacerts \
     -storepass changeit -noprompt \
     -file /tmp/CorporateRootCA.crt
   ```
   ```powershell
   # Windows PowerShell (Run as Administrator)
   cd "C:\ServiceNow\MID_Server\agent\jre\bin"
   .\keytool.exe -importcert -alias "Corporate_Enterprise_Root_CA" `
     -keystore ..\lib\security\cacerts `
     -storepass changeit -noprompt `
     -file "C:\Certs\CorporateRootCA.cer"
   ```
3. Restart the MID Server daemon and verify that `agent0.log.0` outputs: `Connection to ServiceNow instance succeeded`.

---

### Vector C: Corporate Proxy Routing Configuration
If internet access requires passing through an authenticating forward proxy, the MID Server must have the proxy parameters explicitly defined in `config.xml`. If proxy environment variables change or domain credentials expire, the MID Server cannot reach the instance.

**Diagnostics in `config.xml` (`<MID_INSTALL_DIR>/agent/config.xml`):**
```xml
<!-- HTTP Proxy Configuration -->
<parameter name="mid.proxy.use_proxy" value="true"/>
<parameter name="mid.proxy.host" value="proxy.corporate.internal"/>
<parameter name="mid.proxy.port" value="8080"/>
<!-- Leave blank if proxy does not require NTLM/Basic auth -->
<parameter name="mid.proxy.username" value="svc-mid-proxy"/>
<parameter name="mid.proxy.password" value="EncryptedPasswordString" secure="true"/>
```

**Host-Level Network Connectivity Verification:**
Execute these diagnostic commands directly on the MID Server host OS to isolate DNS, transport, and SSL handshakes:

```powershell
# Windows PowerShell Diagnostic
Test-NetConnection -ComputerName "your-instance.service-now.com" -Port 443

# Test full HTTPS negotiation including proxy
Invoke-WebRequest -Uri "https://your-instance.service-now.com/amb" -Proxy "http://proxy.corporate.internal:8080"
```

```bash
# Linux Bash Diagnostic
curl -Iv https://your-instance.service-now.com/amb --proxy http://proxy.corporate.internal:8080

# Inspect TLS Certificate Chain Returned by Remote Host
openssl s_client -connect your-instance.service-now.com:443 -showcerts -servername your-instance.service-now.com
```

---

### Vector D: Stuck Upgrades and Auto-Upgrade Deadlocks
When a ServiceNow instance is upgraded (e.g., from Vancouver to Washington DC or Xanadu), the instance issues an upgrade command to all connected MID Servers. The MID Server downloads the distribution archive (`mid.zip`) to the `agent/package/` directory, spawns a standalone Java upgrade process, stops the main wrapper, replaces binary files in `agent/bin` and `agent/lib`, and restarts.

**Why Upgrades Freeze:**
1. **Windows File Locks:** Third-party anti-virus, security agents (CrowdStrike, Carbon Black, Defender), or administrators leaving a PowerShell terminal open inside `<MID_INSTALL_DIR>/agent/` lock executable files, preventing the upgrade script from overwriting binaries.
2. **Corrupted Package Download:** Incomplete download due to proxy packet drop results in MD5 checksum validation failure.

```mermaid
flowchart TD
    Start["Instance Upgrade Initiated"] --> Download["MID downloads mid.zip into agent/package/"]
    Download --> CheckMD5{"MD5 Checksum\nValid?"}
    CheckMD5 -- No --> Corrupt["Status: Upgrade Failed\nDelete package & retry"]
    CheckMD5 -- Yes --> SpawnUpgrade["Spawn Wrapper Upgrade Process"]
    SpawnUpgrade --> StopService["Stop Current MID Service"]
    StopService --> FileLockCheck{"Files locked by\nAntivirus / Shell / OS?"}
    FileLockCheck -- Yes --> Deadlock["Deadlock:\nWrapper stopped, cannot overwrite files\nMID Status: Down / Disconnected"]
    FileLockCheck -- No --> Overwrite["Overwrite agent/bin and agent/lib"]
    Overwrite --> StartService["Start Upgraded Service"]
    StartService --> Upgraded["Status: Up\nVersion matches instance"]

    classDef ok fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    classDef step fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    class Upgraded ok;
    class Corrupt,Deadlock fail;
    class Start,Download,CheckMD5,SpawnUpgrade,StopService,FileLockCheck,Overwrite,StartService step;
```

**Remediation Steps for Stuck Upgrades:**
1. Inspect `<MID_INSTALL_DIR>/agent/logs/agent0.log.0` and `wrapper.log`.
2. Stop the host service: `Stop-Service -Name "sn_mid_*"` or `kill -9 <PID>`.
3. Open Task Manager / Process Explorer and ensure no orphaned `java.exe` or `wrapper.exe` processes remain active.
4. Navigate to `<MID_INSTALL_DIR>/agent/` and delete temporary upgrade locks:
   - Delete `<MID_INSTALL_DIR>/agent/work/`
   - Delete `<MID_INSTALL_DIR>/agent/package/` (if it contains partial downloads)
5. Check if `agent/bin/` contains files with extensions like `.original` or `.new`. Revert or remove stale temporary files.
6. Verify file exclusions in your enterprise endpoint protection software: exclude the entire `<MID_INSTALL_DIR>` tree from dynamic real-time file-locking scans.
7. Restart the service manually. The MID Server will re-initiate the handshake, identify the version mismatch with the instance, and cleanly re-download the upgrade package.

---

## 3. Real-World Troubleshooting Scenario

### Incident Context
At 03:00 UTC on Sunday, the production MID Server cluster `PROD-MID-EAST-01` servicing high-priority infrastructure discovery and automated certificate lifecycle management turned **Down**. The operations dashboard lit up with 14 failed Discovery Schedules and 2,100 stuck outbound IntegrationHub executions.

### Diagnostic Flow
1. **ServiceNow Instance Inspection:**
   - Navigated to **MID Server > Servers** (`ecc_agent.list`).
   - `PROD-MID-EAST-01` displayed `Status: Down` and `Last Refreshed: 02:58:12 UTC`.
   - Navigated to `ecc_queue.list` filtering by `agent = mid.server.PROD-MID-EAST-01` and `state = ready`. Over 400 output records were queued with no input responses.
2. **Host-Level Log Triangulation:**
   - Logged into the Windows Server 2022 host hosting the MID Server.
   - Checked Windows Services: `sn_mid_prodeast01` was in state `Running`.
   - Opened `<MID_INSTALL_DIR>\agent\logs\agent0.log.0`:
     ```text
     2026-10-18 03:01:14 ERROR (StartupSequencer) [HttpClient:422] Connection failure: 
     javax.net.ssl.SSLHandshakeException: PKIX path building failed: 
     sun.security.provider.certpath.SunCertPathBuilderException: unable to find valid certification path to requested target
     ```
3. **Network & Cryptographic Root Cause Identification:**
   - Ran `openssl s_client -connect mycompany.service-now.com:443 -showcerts` in PowerShell.
   - The certificate issuer was returned as `CN=Corporate-Decryption-SubCA, O=EnterpriseSecurity, C=US`.
   - A security patch applied at 02:30 UTC had switched the outbound enterprise Palo Alto firewall profile to enforce SSL forward proxy inspection for all DMZ subnets. Because the MID Server's private JRE keystore lacked the newly deployed `Corporate-Decryption-SubCA` certificate, Java aborted the TLS handshake.
4. **Resolution:**
   - Exported `Corporate-Decryption-SubCA.cer` from the Windows Local Computer Trusted Intermediate Certification Authorities store.
   - Executed `keytool -importcert` into `agent/jre/lib/security/cacerts`.
   - Restarted the Windows MID service.
   - Within 45 seconds, the MID Server status transitioned to **Up**, the queued 400 ECC Queue payloads drained, and Discovery returned to operational status.

---

## 4. Best Practices vs. Antipatterns

| Category | Architectural Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **JVM Memory Sizing** | Override heap using `wrapper.java.maxmemory` in `conf/wrapper-override.conf`. Allocate at least 4GB for discovery clusters and 8GB for Service Mapping / Event Management. | Modifying `conf/wrapper.conf` directly, which gets overwritten during platform release upgrades. |
| **Cluster Redundancy** | Deploy MID Servers in **Load Balancing & Failover Clusters** (`ecc_agent_cluster`) across diverse hypervisors/AZs with identical capabilities and IP ranges. | Relying on a single monolithic MID Server for Discovery, Service Mapping, and IntegrationHub. |
| **Service Accounts** | Run the MID service under a dedicated, low-privilege domain service account with strict "Log on as a service" rights. | Running the MID Server under the host's `Local System` account or a shared interactive domain admin account. |
| **Antivirus / EDR** | Add enterprise AV exclusions for the entire MID directory tree (`agent/bin`, `agent/work`, `agent/package`). | Allowing antivirus to perform active scanning on SQLite DBs and `.jar` binaries during auto-upgrades. |
| **Instance Credentials** | Use dedicated `mid_server` role accounts in ServiceNow with mutual TLS (mTLS) certificate-based authentication. | Reusing administrative credentials or granting `admin` roles to the MID Server user account. |

---

## 5. Summary Diagnostic Checklist

When a MID Server goes down, run through this sequential triage protocol:

1. **Verify OS Process:** Is the OS process (`wrapper` and `java`) actually running, or did the service stop?
2. **Review `wrapper.log` First:** Look for JVM exit codes, signal crashes, and `OutOfMemoryError` signatures.
3. **Review `agent0.log.0` Next:** Look for TLS/PKIX exceptions, HTTP 401/403 credentials errors, or HTTP 502/504 proxy gateway timeouts.
4. **Test Network Connectivity from Host:** Execute `Test-NetConnection` or `curl -v` targeting the instance HTTPS endpoint.
5. **Inspect Upgrade State:** Check `<MID_INSTALL_DIR>/agent/work/` and `package/` for interrupted upgrade locks or `.original` binaries.
6. **Validate User Credentials:** Verify that the `mid_server` user account in ServiceNow is not locked out or expired in `sys_user`.
