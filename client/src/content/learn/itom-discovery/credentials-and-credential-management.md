# Credentials and Credential Management in Discovery

## The Critical Role of Credentials in ITOM Discovery

While the initial Scanning phase of ServiceNow ITOM Discovery (Shazzam) is unauthenticated, extracting deep configuration attributes, storage topologies, software installations, and running processes requires **authenticated, elevated read-only access** to target systems.

Without valid credentials, Discovery can only verify that an IP address is alive and listening on specific ports. It cannot determine the exact operating system build, disk partitioning, or application dependencies.

However, storing and managing administrative credentials across an entire enterprise presents significant security risks. ITOM Architects must balance the requirement for deep operational visibility against the principle of least privilege, safeguarding credentials using strong encryption, IP affinity caching, and integration with **External Credential Storage (ECS)** vaults such as CyberArk and HashiCorp Vault.

```
+-------------------------------------------------------------------------------+
|                       The Discovery Credential Framework                      |
|                                                                               |
|   Target Domain                Authentication Protocol      Credential Class  |
|   +--------------------+       +---------------------+      +---------------+ |
|   | Linux / UNIX       | ----> | SSH (Key / Password)| ---> | discovery_    | |
|   | Windows Server     | ----> | WinRM / WMI (DCOM)  | ---> | credentials   | |
|   | Network / Storage  | ----> | SNMP v1/v2c/v3      | ---> |               | |
|   | VMware vSphere     | ----> | vCenter REST/SOAP   | ---> | (AES-256      | |
|   | AWS / Azure / GCP  | ----> | IAM / REST APIs     | ---> |  Encrypted)   | |
|   +--------------------+       +---------------------+      +---------------+ |
+-------------------------------------------------------------------------------+
```

---

## Supported Credential Types & Configuration Specifications

ServiceNow stores credentials in the `discovery_credentials` hierarchy. All passwords, community strings, and private keys are encrypted at rest using platform-level AES-256 encryption.

### 1. SSH Credentials (Linux, UNIX, Solaris, AIX, Network CLI)
* **Table:** `discovery_credentials` (Type: `SSH Private Key` or `SSH Password`)
* **Key vs. Password:** While password authentication is supported, enterprise environments should enforce **SSH Public Key Authentication** using RSA (4096-bit) or Ed25519 keys with a passphrase.
* **Sudo Configuration:** Deep discovery commands (such as `dmidecode`, `lsof`, `fdisk -l`, and reading `/etc/sudoers`) require root privileges. Rather than granting the discovery user interactive root shell access, configure `/etc/sudoers.d/servicenow`:
  ```bash
  # Restrict discovery service account to specific read-only commands
  Defaults:sn_discovery !requiretty
  sn_discovery ALL=(ALL) NOPASSWD: /usr/sbin/dmidecode, /sbin/fdisk, /usr/bin/lsof, /sbin/ethtool
  ```
* **Form Option:** Check the **Must use sudo** checkbox on the credential form to instruct the pattern engine to prepend `sudo` to privileged commands.

### 2. Windows Credentials (WMI / WinRM)
* **Table:** `discovery_credentials` (Type: `Windows`)
* **Protocol Choice:** Modern Discovery strongly favors **WinRM (Windows Remote Management)** over legacy WMI/DCOM. WinRM operates over standard single ports (HTTP 5985 or HTTPS 5986), eliminating the need to open wide ranges of dynamic RPC high ports (49152-65535).
* **Least Privilege Access:** Never use `Domain Admin` credentials for Discovery. Create a dedicated Domain Service Account and grant it local administrative rights or granular WinRM/WMI permissions:
  * Enable WinRM service: `winrm quickconfig -q`
  * Add the service account to the built-in groups: **Remote Management Users** and **Performance Monitor Users**.
  * Grant Remote Enable and Enable Account permissions on the WMI namespace `root\cimv2` using `wmimgmt.msc`.

### 3. SNMP Community Strings (Network Switches, Routers, Firewalls, Storage)
* **Table:** `discovery_credentials` (Type: `SNMP v1/v2c` or `SNMP v3`)
* **SNMP v1 / v2c:** Requires only a cleartext **Read-Only Community String** (e.g., `sn_read_only_prod`). Note: Because v1/v2c transmits strings in cleartext across the network, security standards require migrating to SNMP v3.
* **SNMP v3:** Implements the User-based Security Model (USM) offering message integrity and data encryption:
  * **Authentication:** SHA-256 or SHA-512 (avoid MD5).
  * **Privacy (Encryption):** AES-128 or AES-256 (avoid DES).
  * Requires setting `User Name`, `Authentication Protocol`, `Authentication Password`, `Privacy Protocol`, and `Privacy Password`.

### 4. VMware Credentials (vCenter & Standalone ESXi)
* **Table:** `discovery_credentials` (Type: `VMware`)
* Connects directly to the VMware vCenter Server API (`https://<vcenter_fqdn>/sdk`).
* Requires a **Read-Only** service account role assigned at the Datacenter or root vCenter level, with permissions to read Datastores, Virtual Machines, ESXi Hypervisor Hardware, and Distributed Virtual Switches.

### 5. Cloud Service Account & API Credentials
* **AWS:** Requires an IAM Role or IAM Access Key with the AWS-managed policy `ReadOnlyAccess`. In enterprise setups, configure the MID Server on an EC2 instance assigned an IAM Instance Profile, using temporary STS AssumeRole tokens.
* **Microsoft Azure:** Requires an **Azure Service Principal** (Client ID, Client Secret, Tenant ID) assigned the `Reader` role at the Management Group or Subscription scope.
* **Google Cloud Platform (GCP):** Requires a GCP Service Account JSON key assigned the `Viewer` role.

---

## Credential Order, Brute-Force Risks, and IP Affinity

When Discovery encounters a target device, it does not immediately know which credential in the database belongs to that device. Without careful configuration, this presents a severe operational risk: **Automated Account Lockout**.

```mermaid
flowchart TD
    Target["Target Host Encountered<br/>IP: 10.10.20.15"] --> CheckAffinity{"Is IP in<br/>discovery_credential_affinity?"}
    
    CheckAffinity -- Yes (Cache Hit) --> CachedCred["Retrieve Cached Credential<br/>(Bypass Sequential Testing)"]
    CachedCred --> AuthTest{"Authentication<br/>Successful?"}
    
    AuthTest -- Yes --> Explore["Proceed to Exploration"]
    AuthTest -- No --> PurgeAffinity["Purge Stale Affinity Record"] --> IterateOrder
    
    CheckAffinity -- No (Cache Miss) --> IterateOrder["Query discovery_credentials<br/>Ordered by 'Order' ASC (100, 200, 300)"]
    
    IterateOrder --> TryNext["Attempt Next Credential in Sequence"]
    TryNext --> TestResult{"Success?"}
    
    TestResult -- Yes --> WriteAffinity["Insert new affinity record into<br/>discovery_credential_affinity"]
    WriteAffinity --> Explore
    
    TestResult -- No --> MoreCreds{"More matching<br/>credentials in range?"}
    MoreCreds -- Yes --> TryNext
    MoreCreds -- No --> FailAuth["Discovery Terminates<br/>Status: Authentication Failure"]
```

### The Account Lockout Threat
Suppose your ServiceNow instance contains 15 Windows credentials for different regional domains, and target Windows servers enforce an Active Directory lockout policy of **3 failed attempts**. 

If Discovery tests credentials sequentially from 1 to 15, the target server will record 3 bad password attempts on the third try and **immediately lock out the domain service account**, causing a major corporate authentication outage.

### How Credential Order Works
Every credential has an **`Order`** integer field (e.g., 100, 200, 300). Discovery attempts credentials from lowest numerical order to highest. 
* Place high-probability credentials (e.g., the primary corporate domain account) at `Order = 100`.
* Place niche or secondary credentials at `Order = 500`.

### The IP Affinity Mechanism (`discovery_credential_affinity`)
To prevent testing multiple credentials on every scheduled scan, ServiceNow implements **Credential Affinity**:
1. When a credential successfully authenticates against an IP address, Discovery writes a record to the **`discovery_credential_affinity`** table, binding that IP address directly to the winning Credential `sys_id`.
2. On the next discovery run, Discovery checks this table first. If an affinity record exists, it immediately uses the cached credential, skipping all other credentials.
3. If an affinity credential subsequently fails (e.g., due to a scheduled password rotation), Discovery automatically purges the stale affinity record and falls back to ordered iteration.

---

## External Credential Storage (ECS Vaults)

In regulated enterprise environments (finance, healthcare, defense), enterprise security policies strictly prohibit storing administrative passwords in cloud databases, even when encrypted.

ServiceNow ITOM resolves this using **External Credential Storage (ECS)**. The instance stores only a *credential locator reference* (such as a CyberArk Safe and Object name, or a HashiCorp Vault secret path). The MID Server retrieves the live password dynamically from the vault at runtime.

```
+-------------------------------------------------------------------------------+
|                      External Credential Storage (ECS) Flow                   |
|                                                                               |
|  [ServiceNow Cloud]                [MID Server (On-Prem)]    [CyberArk Vault] |
|  +--------------------+             +------------------+     +--------------+ |
|  | Credential Record  |             | External Storage |     | Enterprise   | |
|  | - Safe: UNIX_PROD  | -- Output-> | Resolver Plugin  | --> | Vault Safe   | |
|  | - Object: root_app |             +--------+---------+     +-------+------+ |
|  +--------------------+                      |                       |        |
|                                              | <--- Return Secret ---+        |
|                                              v (Decrypted in RAM)             |
|                                    [Authenticate to Target]                   |
+-------------------------------------------------------------------------------+
```

### Supported Enterprise Secret Stores
1. **CyberArk Enterprise Password Vault (EPV):** Integrates with the CyberArk Central Credential Provider (CCP) or Application Identity Manager (AIM) agent installed on the MID Server host.
2. **HashiCorp Vault:** Integrates via REST API and AppRole authentication, retrieving dynamic, time-limited tokens.
3. **Azure Key Vault & AWS Secrets Manager:** Integrated via IntegrationHub spokes for cloud discovery workloads.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `discovery_credentials` | Discovery Credentials | Base table holding encrypted credential records, order, and credential type. |
| `discovery_credential_affinity` | Credential Affinity | Maps IP addresses to specific winning credentials to eliminate sequential brute-forcing. |
| `discovery_credential_tag` | Credential Tags | Associates credentials with specific discovery schedules, domains, or network ranges. |
| `discovery_snmp_v3_credentials` | SNMP v3 Credentials | Stores user, authentication hash, and privacy encryption settings for SNMP v3. |
| `ecc_agent_credential` | MID Server Credentials | Maps which MID Servers are permitted to use specific credentials. |

---

## Practical Configuration Walkthrough

### Step 1: Creating a Linux SSH Credential with Private Key
1. In ServiceNow, navigate to **Discovery > Credentials**.
2. Click **New** and select **SSH Key Credentials**.
3. Configure the form:
   * **Name:** `SSH_PROD_LINUX_ED25519`
   * **User name:** `sn_discovery`
   * **Authentication type:** Select `Public Key`
   * **SSH Private Key:** Paste the encrypted OpenSSH private key.
   * **Passphrase:** Enter the private key decryption passphrase.
   * **Must use sudo:** Checked (true).
   * **Order:** `100`
4. Click **Submit**.

### Step 2: Testing Credential Connectivity Directly
Before scheduling an automated discovery, test the credential against a live host:
1. Open the newly created `SSH_PROD_LINUX_ED25519` record.
2. Under **Related Links**, click **Test Credential**.
3. In the modal dialog:
   * **Target IP:** Enter the IP address of a target Linux server (e.g., `10.10.40.15`).
   * **MID Server:** Select the assigned MID Server.
4. Click **OK**.
5. ServiceNow dispatches a test probe to the MID Server. If authentication succeeds, a green banner confirms: `Credential test completed successfully`.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: Mass Active Directory Account Lockout During Weekly Discovery
* **Symptom:** At 01:30 AM on Sunday, the enterprise Security Operations Center (SOC) receives automated alerts indicating that the corporate Windows discovery service account (`CORP\svc_snow_disc`) has been locked out in Active Directory. Over 2,000 Windows servers fail discovery with `Authentication failure: Account locked out`.
* **Diagnosis:**
  1. Active Directory security logs showed thousands of failed login attempts originating from `MID-PROD-01`.
  2. The corporate Identity Management team had rotated the service account password in Active Directory at midnight, but failed to update the password in ServiceNow `discovery_credentials`.
  3. When the discovery schedule began scanning the subnet, the MID Server attempted to log into every Windows server with the old, expired password.
  4. Because Windows servers enforce a 3-attempt lockout threshold, the account was locked out across the entire domain within 90 seconds.
* **Resolution:**
  1. Immediately unlock the service account in Active Directory.
  2. Navigate to **Discovery > Credentials** and update the `CORP\svc_snow_disc` record with the newly rotated password.
  3. Clear obsolete, stale records in the **Credential Affinity** table (`discovery_credential_affinity.list` -> delete records for the affected subnet).
  4. **Long-Term Preventive Architecture:** Migrate the Windows discovery account to a **Group Managed Service Account (gMSA)** or integrate with **CyberArk Central Credential Provider (CCP)**, ensuring the MID Server retrieves dynamically rotated passwords without manual human intervention.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Use Granular Credential Tags:** Tag credentials with specific IP ranges or schedule identifiers so that DMZ credentials are never tested against internal database servers.
* **Enforce SSH Keys Over Passwords:** Standardize on Ed25519 or RSA-4096 SSH keys with passphrase protection to eliminate cleartext password distribution.
* **Audit Credential Affinities Regularly:** Schedule monthly reviews of `discovery_credential_affinity` to prune stale IPs from decommissioned or re-IP'd hosts.

### Antipatterns to Avoid
* **Assigning Domain Admin Rights:** Never grant `Domain Admins` group membership to Windows discovery accounts. A compromised service account with Domain Admin privileges jeopardizes the entire corporate forest.
* **Default SNMP Community Strings:** Never leave SNMP community strings set to default vendor values like `public` or `private`.
* **Equal Order Values for Distinct Credentials:** Avoid configuring multiple credentials of the same type with identical `Order` values (e.g., all set to 100). This causes non-deterministic testing and increases account lockout risks.
