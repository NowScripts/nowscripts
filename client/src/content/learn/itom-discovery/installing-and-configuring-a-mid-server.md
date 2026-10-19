# Installing and Configuring a MID Server

## Enterprise Deployment Overview & Security Prerequisites

Installing a Management, Instrumentation, and Discovery (MID) Server is a foundational milestone in any ServiceNow ITOM deployment. Because the MID Server holds encrypted credentials and executes remote commands inside corporate datacenters, its host operating system and ServiceNow user accounts must adhere to strict security baselines.

Before beginning the installation, verify that the host machine and network satisfy the following enterprise prerequisites:
* **Operating System:** Clean installation of Windows Server 2019/2022 or Linux (RHEL 8/9, Ubuntu 20.04/22.04 LTS).
* **Network Connectivity:** Outbound HTTPS (TCP port 443) communication to your ServiceNow instance domain (`https://<instance_name>.service-now.com`).
* **Corporate Proxy & Firewalls:** If outbound web traffic passes through an enterprise forward proxy (such as Zscaler, BlueCoat, or Squid), obtain the proxy hostname, listening port, and proxy authentication credentials.
* **Service Account Permissions:** On Windows, create a dedicated domain or local service account (or Group Managed Service Account - gMSA) with permissions to run as a Windows Service (`SeServiceLogonRight`). Avoid running as `Local System`.

---

## Complete Step-by-Step Installation Lifecycle

```mermaid
flowchart TD
    S1["Step 1: Create Dedicated User<br/>sys_user with 'mid_server' role"] --> S2["Step 2: Download Package<br/>Windows ZIP/MSI or Linux TAR.GZ"]
    S2 --> S3["Step 3: Extract & Configure<br/>Update config.xml (URL, user, password, name)"]
    S3 --> S4["Step 4: Install System Service<br/>Windows mid.bat or Linux systemd daemon"]
    S4 --> S5["Step 5: Start Service<br/>Initiate outbound TLS 443 handshake"]
    S5 --> S6{"Does MID Connect<br/>to ecc_agent?"}
    S6 -- No --> SSLDiag["Diagnose SSL / Proxy / Auth Error<br/>Import Root CA into cacerts"]
    SSLDiag --> S5
    S6 -- Yes --> S7["Step 6: Validate in ServiceNow<br/>Click 'Validate' UI Action on ecc_agent"]
    S7 --> S8["Step 7: Configure Scopes<br/>Set Supported Applications & IP Ranges"]
    S8 --> Complete(["MID Server Production Ready"])
```

---

## Step 1: Creating the Dedicated ServiceNow MID User

The MID Server authenticates to the ServiceNow instance using a dedicated service user account.

1. Log into your ServiceNow instance as a System Administrator (`admin`).
2. Navigate to **User Administration > Users** (`sys_user.list`).
3. Click **New** and configure the user record:
   * **User ID:** `svc_mid_east_prod`
   * **First Name:** `MID Server`
   * **Last Name:** `Service Account`
   * **Password:** Enter a strong, random enterprise password.
   * **Web service access only:** Check this box (prevents interactive UI login via web browser).
   * **Internal Integration User:** Check this box (exempts the account from interactive password expiry policies).
4. Click **Submit**.
5. Re-open the newly created `svc_mid_east_prod` record.
6. Scroll down to the **Roles** related list and click **Edit...**.
7. Assign the **`mid_server`** role to the user.
8. Click **Save**.

> [!IMPORTANT]
> The `mid_server` role grants the necessary permissions to read and update records in the `ecc_queue`, download auto-update patches, and sync discovery patterns. Never assign the `admin` role to a MID Server user account.

---

## Step 2: Downloading the MID Server Package

1. In ServiceNow, navigate to **MID Server > Downloads**.
2. Select the distribution package that matches your host OS architecture:
   * **Windows 64-bit:** Available as a ZIP archive or standard MSI installer.
   * **Linux 64-bit:** Available as a `tar.gz` archive.
3. Download the package and transfer it securely to the target host server.

---

## Step 3: Extracting Files and Configuring `config.xml`

For enterprise deployments requiring repeatable configuration management (via Ansible, Terraform, or PowerShell DSC), manual ZIP extraction provides maximum control over directory structures.

1. Extract the archive into the corporate standard directory:
   * Windows: `D:\ServiceNow\MID_Prod_01\agent\`
   * Linux: `/opt/servicenow/mid_prod_01/agent/`
2. Navigate to the `agent` directory and open **`config.xml`** in a text editor.
3. Locate and modify the core parameters:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<parameters>
    <!-- Target ServiceNow Instance URL -->
    <parameter name="url" value="https://acme-prod.service-now.com/"/>

    <!-- MID Server Name as displayed in ecc_agent -->
    <parameter name="name" value="MID-EAST-PROD-01"/>

    <!-- Dedicated ServiceNow Service Account Credentials -->
    <parameter name="mid.instance.username" value="svc_mid_east_prod"/>
    <parameter name="mid.instance.password" value="YourSuperSecretPassword123!"/>

    <!-- Corporate Proxy Settings (Omit or leave blank if direct access) -->
    <parameter name="mid.proxy.use_proxy" value="true"/>
    <parameter name="mid.proxy.host" value="proxy.corporate.local"/>
    <parameter name="mid.proxy.port" value="8080"/>
    <parameter name="mid.proxy.username" value="proxy_user"/>
    <parameter name="mid.proxy.password" value="ProxyPassword123!"/>
</parameters>
```

> [!NOTE]
> When the MID Server service boots for the first time, it automatically encrypts the plaintext passwords in `config.xml` into secure ciphertext hashes using an AES algorithm.

---

## Step 4 & 5: Installing and Starting the System Service

### On Microsoft Windows Server
Open an elevated Administrator PowerShell prompt:
```powershell
# Navigate to the MID agent bin directory
cd "D:\ServiceNow\MID_Prod_01\agent\bin"

# Install the Windows Service wrapper
.\mid.bat install

# Configure the service to execute under the dedicated gMSA or domain service account
$serviceName = "sn_mid_MID-EAST-PROD-01"
Set-Service -Name $serviceName -StartupType Automatic

# Start the service
.\mid.bat start
```

### On Linux (RHEL / Ubuntu)
Execute the service installation script and configure systemd management:
```bash
# Navigate to the agent directory
cd /opt/servicenow/mid_prod_01/agent/bin

# Install the service
sudo ./mid.sh install

# Enable and start via systemd
sudo systemctl daemon-reload
sudo systemctl enable mid
sudo systemctl start mid

# Check live startup log
tail -f /opt/servicenow/mid_prod_01/agent/logs/agent0.log.0
```

---

## Step 6: Validating the MID Server in ServiceNow

Once the service starts and completes its initial cryptographic TLS handshake, it registers itself in the ServiceNow platform. However, it cannot execute tasks until an administrator formally **validates** it.

```
+-------------------------------------------------------------------------------+
|                       MID Server Validation Screen                            |
| Name: MID-EAST-PROD-01             Status: Up          Validated: No          |
+-------------------------------------------------------------------------------+
| [Validate]  [Restart Service]  [Grab Logs]  [Test Connection]                 |
+-------------------------------------------------------------------------------+
```

1. In ServiceNow, navigate to **MID Server > Servers** (`ecc_agent.list`).
2. Locate the record for `MID-EAST-PROD-01`. Its **Status** will display `Up`, and **Validated** will display `No`.
3. Open the record.
4. Under the **Related Links** section, click **Validate**.
5. In the confirmation dialog, click **OK**.
6. The ServiceNow instance pushes an encrypted validation probe down to the MID Server via the ECC Queue. The MID Server verifies its identity and responds. Within 30 seconds, the **Validated** field switches to `Yes`.

---

## Step 7: Configuring Supported Applications and IP Ranges

To prevent discovery jobs from running through inappropriate MID servers, restrict the MID Server's operational scope:

### Supported Applications
1. On the `ecc_agent` form, scroll to the **Supported Applications** related list.
2. Click **Edit...**.
3. Select the specific modules this MID Server should handle (e.g., `Discovery`, `Service Mapping`, `Event Management`).
4. Click **Save**.

### Assigned IP Ranges
1. Scroll to the **IP Ranges** related list.
2. Click **New** to create an assigned range.
3. Configure the boundary:
   * **Target:** `10.100.0.0/16`
   * **Type:** `Include`
4. Click **Submit**. The MID Server will now only accept Discovery jobs targeting IPs within `10.100.0.0/16`.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `sys_user` | User | Contains the dedicated MID Server service account record. |
| `sys_user_has_role` | User Roles | Maps the `mid_server` role to the service account. |
| `ecc_agent` | MID Server | Core table recording all MID Server instances, host specs, validation state, and version. |
| `ecc_agent_application_m2m` | Supported Applications | Defines which ServiceNow applications (Discovery, Cloud Management, etc.) the MID may process. |
| `ecc_agent_ip_range_m2m` | MID IP Ranges | Restricts the MID Server to scan only specified enterprise subnets. |
| `ecc_agent_property` | MID Properties | Pushes configuration parameters from the instance down to the MID Server host. |

---

## Resolving Initial Cryptographic Certificate & Proxy Issues

In enterprise environments with TLS inspection firewalls (Zscaler, Palo Alto Networks, Fortinet), outbound HTTPS traffic is intercepted. The firewall replaces the public DigiCert/Entrust SSL certificate of ServiceNow with an internal enterprise Root CA certificate. Because the Java JRE bundled with the MID Server does not have this internal corporate CA certificate in its default truststore, the connection fails immediately.

### Diagnostic Command & Java Truststore Injection
1. Verify the exact SSL error in `<MID_INSTALL_DIR>/agent/logs/agent0.log.0`:
   ```text
   javax.net.ssl.SSLHandshakeException: PKIX path building failed:
   sun.security.provider.certpath.SunCertPathBuilderException: 
   unable to find valid certification path to requested target
   ```
2. Export your corporate Root CA certificate from your local machine as a Base-64 encoded X.509 certificate (`corp_root_ca.cer`).
3. Copy `corp_root_ca.cer` to the MID Server host.
4. Import the certificate into the MID Server's private Java Truststore using the `keytool` utility:

```powershell
# Windows PowerShell Example
cd "D:\ServiceNow\MID_Prod_01\agent\jre\bin"

.\keytool.exe -import -trustcacerts `
  -alias "CorporateRootCA" `
  -file "C:\Certs\corp_root_ca.cer" `
  -keystore "D:\ServiceNow\MID_Prod_01\agent\jre\lib\security\cacerts" `
  -storepass "changeit" `
  -noprompt
```

5. Restart the MID Server service. The SSL handshake will now succeed, and the MID Server will transition to `Up`.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Auto-Upgrade Loop Failure
* **Symptom:** After an enterprise platform upgrade from Washington DC to Xanadu, a production Windows MID Server goes offline. The `agent0.log.0` log reveals that the MID Server enters an infinite restart loop, repeatedly logging `Failed to replace wrapper.jar: Access is denied`.
* **Diagnosis:**
  1. During platform family upgrades, the ServiceNow instance automatically triggers a self-upgrade on all connected MID Servers, downloading new Java binaries, wrappers, and libraries.
  2. The corporate endpoint antivirus / EDR agent (CrowdStrike Falcon / Microsoft Defender for Endpoint) detected the rapid extraction of `.exe` and `.jar` files in the MID Server folder and locked the files for real-time behavioral scanning.
  3. When the MID Server installer attempted to overwrite the running `wrapper.jar`, Windows threw an `Access is denied` file lock exception.
* **Resolution:**
  1. Open a request with the Enterprise Endpoint Security team to configure official **Antivirus Path Exclusions** for the entire ServiceNow MID Server installation root (`D:\ServiceNow\MID_Prod_01\**`).
  2. Kill any hung Java wrapper processes via Task Manager (`kill -f -im wrapper.exe`).
  3. Start the MID service manually; the upgrade process resumes and completes within 3 minutes.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Use Group Managed Service Accounts (gMSA):** On Windows Server, run the MID Server under a gMSA. This completely eliminates manual password rotations and eliminates service account credential expiration incidents.
* **Dedicated Partitions for Installations:** Install the MID Server on a secondary data disk (e.g., `D:\` or `/opt/`) rather than the operating system root drive (`C:\` or `/`). This prevents system crashes if discovery logs expand.
* **Implement Health Monitoring Notifications:** Configure automated email and Slack/Teams alerts on the `ecc_agent` table that trigger immediately whenever an enterprise MID Server transitions to `Down`.

### Antipatterns to Avoid
* **Running as Local System or Root:** Never run the MID Server process under `NT AUTHORITY\SYSTEM` on Windows or `root` on Linux. Always use a least-privileged service user.
* **Configuring Multiple Instances on One Host Without Resource Quotas:** If deploying multiple MID Servers on a single virtual machine (e.g., one for Dev and one for Test), never let them compete unthrottled for CPU and RAM. Allocate explicit JVM heap limits in `wrapper-override.conf`.
* **Bypassing the Validate Action:** Never attempt to manipulate database flags directly in `ecc_agent` to force `validated=true` without running the official Validate link. This bypasses the critical mutual cryptographic handshake.
