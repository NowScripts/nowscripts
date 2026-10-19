# IntegrationHub Fundamentals

## Overview
In modern enterprise environments, infrastructure does not exist in isolation. Hybrid IT ecosystems span on-premises VMware clusters, bare-metal legacy databases, public clouds (AWS, Azure, GCP), directory services, and network appliances. Connecting ServiceNow workflows to these external systems historically required writing fragile custom scripts, hardcoding endpoints, and maintaining brittle point-to-point web service integrations.

**ServiceNow IntegrationHub** transforms the platform into an enterprise integration engine. By extending Flow Designer with modular connectors called **Spokes**, declarative **Connection & Credential Aliases**, and high-throughput **Data Stream Actions**, IntegrationHub enables ITOM architects to automate complex multi-system administrative tasks without writing custom HTTP or socket-level code.

---

## Enterprise Analogy: The Universal Power Adapter & Modular Power Tools

```
+---------------------------------------------------------------------------------------------------------+
|                                    THE UNIVERSAL POWER HUB ANALOGY                                      |
|                                                                                                         |
|  [ Wall Socket / Grid ]      [ Smart Adapter Hub ]          [ Modular Tool Head ]   [ Target Operation] |
|  110V / 230V Variable ====>  Standardizes Voltage,  =====>  Impact Drill / Saw   => Cuts Timber / Metal |
|  Physical Power Grid         Authenticates Plug             Interchangeable Head     Deterministic Work |
|                                                                                                         |
|  [ External IT Endpoint]     [ Connection & Credential ]    [ ITOM Spoke Action ]   [ Managed CI ]      |
|  AWS / Azure / vSphere ====> Resolves Token & MID   =====>  AWS EC2 Spoke:       => Spins up Instance   |
|  Multi-Cloud APIs            Manages Auth & Rotations       Start Instance Step      Updates CMDB       |
+---------------------------------------------------------------------------------------------------------+
```

Imagine a master carpenter traveling internationally. Instead of rewiring motors or carrying ten completely different electrical power cords for every country and every tool, the carpenter carries a single, robust **Universal Smart Power Base** with quick-disconnect modular tool heads:
- The base handles voltage conversion, surge suppression, and ground-fault protection regardless of the electrical socket.
- The carpenter simply clips on a drill bit, an impact driver, or an oscillating saw as the task requires.

IntegrationHub is the enterprise IT equivalent:
- **Connection & Credential Aliases (`sys_alias`)** act as the universal smart power base, safely handling API keys, OAuth 2.0 token refreshes, and MID Server routing without exposing secrets.
- **Spokes (AWS, VMware, Active Directory, Azure)** act as the interchangeable tool heads, giving the workflow direct, standardized actions (e.g., `Restart VM`, `Unlock Account`, `Attach Security Group`) regardless of whether the target system is in a private server room in Chicago or an AWS region in Frankfurt.

---

## Architecture Deep Dive: Core Components

IntegrationHub is structured around four architectural pillars:

```mermaid
flowchart TD
    subgraph FlowLayer ["Flow Designer Workflow (sys_hub_flow)"]
        F1["Trigger: Incident / Alert"] --> F2["Action: Look Up Virtual Machine"]
        F2 --> F3["Spoke Action: VMware vSphere - Power On VM"]
    end

    subgraph AliasLayer ["Connection & Credential Alias (sys_alias)"]
        A1["Alias Pointer: vSphere_Production_Alias"]
        A1 --> C1["Connection: https://vcenter.corp.local/api"]
        A1 --> CR1["Credential: discovery_credentials (vSphere API Token)"]
        A1 --> MID["MID Server: mid.server.internal_cluster"]
    end

    subgraph ActionArchitecture ["IntegrationHub Action Anatomy"]
        S1["Action Inputs (vm_name, datacenter)"]
        S2["Action Steps: REST / Script / PowerShell"]
        S3["Action Outputs (status_code, task_id)"]
    end

    subgraph TargetLayer ["Target Infrastructure"]
        T1["VMware vCenter"]
        T2["AWS Cloud API"]
        T3["Microsoft Active Directory"]
    end

    F3 --> A1
    A1 --> ActionArchitecture
    ActionArchitecture --> MID
    MID --> TargetLayer

    style FlowLayer fill:#e6f7ff,stroke:#1890ff,stroke-width:1px
    style AliasLayer fill:#fffbe6,stroke:#faad14,stroke-width:1px
    style ActionArchitecture fill:#f6ffed,stroke:#52c41a,stroke-width:1px
    style TargetLayer fill:#f9f0ff,stroke:#722ed1,stroke-width:1px
```

### 1. Spokes
A **Spoke** is a scoped application containing Flow Designer actions, subflows, and system definitions designed to interact with a specific external platform or service. Spokes are distributed through the ServiceNow Store and platform plugins. They encapsulate vendor-specific API semantics into natural language blocks such as `AWS EC2 > Stop Instances` or `Active Directory > Reset Password`.

### 2. Action Steps
Within Action Designer, IntegrationHub unlocks specialized execution steps:
- **REST Step:** Builds HTTP/S requests with visual query builders, header injection, multipart file uploads, and automatic JSON response formatting.
- **SOAP Step:** Generates XML envelopes against external WSDL definitions.
- **PowerShell & SSH Steps:** Dispatches remote commands to Windows and Linux endpoints via the MID Server.
- **Script Step:** Executes server-side JavaScript to transform data or compute hash signatures.

### 3. Data Stream Actions
When querying enterprise systems that return thousands of records (e.g., listing all cloud subnets or active directory users), traditional single REST actions risk exhausting JVM memory or timing out. **Data Stream Actions** solve this by:
- Paginating through large API datasets using cursor or offset tokens.
- Streaming each record as an individual object into the flow engine.
- Processing records iteratively in batches without accumulating large JSON payloads in memory.

### 4. Connection & Credential Aliases (`sys_alias`)
The cornerstone of secure, portable integrations:
- Flows reference an **Alias** rather than an absolute URL or physical credential record.
- Sub-production instances (Dev/Test) point the alias to sandbox endpoints, while Production points to production endpoints—without modifying a single flow line.
- The alias handles token renewals, OAuth 2.0 authorization grants, and cryptographic certificate verification.

---

## Popular ITOM Spokes

ServiceNow provides specialized spokes designed for infrastructure orchestration:

| Spoke Name | Primary CI Classes | Key Capabilities | Typical ITOM Use Case |
| :--- | :--- | :--- | :--- |
| **Microsoft Active Directory** | `cmdb_ci_win_domain`, `cmdb_ci_user` | Unlock user, reset password, add/remove group members, create computer object. | Automated de-provisioning of stale accounts; emergency privilege revocation. |
| **VMware vSphere** | `cmdb_ci_esx_server`, `cmdb_ci_vm_instance` | Power on/off VM, clone VM from template, hot-add CPU/RAM, create/delete snapshots. | Self-healing VM resizing when CPU alerts fire; automated pre-patching snapshot. |
| **AWS EC2 Spoke** | `cmdb_ci_ec2_instance`, `cmdb_ci_cloud_subnet` | Start/stop/reboot instances, attach/detach EBS volumes, modify security groups, manage tags. | Off-hours compute shutdown to optimize cloud spend; isolation of compromised nodes. |
| **Azure Virtual Machines** | `cmdb_ci_azure_vm`, `cmdb_ci_resource_group` | Deallocate VM, start/restart VM, capture VM image, resize disk partition. | Automated horizontal scaling of web tier during transactional peak events. |
| **SSH & PowerShell Spokes** | `cmdb_ci_linux_server`, `cmdb_ci_win_server` | Execute remote scripts, evaluate exit codes, capture stdout/stderr via MID Server. | General runbook execution: log rotation, service restarts, agent updates. |

---

## Subscription Tiers and Transaction Governance

IntegrationHub is licensed according to organizational consumption and feature tiers. Understanding these tiers prevents unexpected licensing overages.

```
+---------------------------------------------------------------------------------------------------+
|                                  INTEGRATIONHUB SUBSCRIPTION TIERS                                |
|                                                                                                   |
|  [ STARTER ]               [ STANDARD ]             [ PROFESSIONAL ]         [ ENTERPRISE ]       |
|  * Included in Platform    * Standard Spokes        * Complex ITOM Spokes    * Full Automation    |
|  * Custom REST/SOAP Steps  * AD, Jira, Slack        * AWS, Azure, VMware     * Data Stream Actions|
|  * Basic Connection Alias  * Teams Integration      * Dynamic PowerShell/SSH * High-Volume Limit  |
|  * Low Transaction Cap     * 1M Transactions/Year   * Enterprise Scalability * Multi-Million Txns |
+---------------------------------------------------------------------------------------------------+
```

### IntegrationHub Licensing Tiers
1. **Starter:** Included with many ServiceNow base packages. Allows basic custom REST and SOAP steps, but excludes enterprise packaged spokes and high-volume data streams.
2. **Standard:** Unlocks common enterprise SaaS spokes (e.g., Slack, Microsoft Teams, Jira, ServiceNow-to-ServiceNow).
3. **Professional:** Unlocks enterprise ITOM and core infrastructure spokes (e.g., VMware vSphere, Microsoft Active Directory, AWS, Azure, remote PowerShell/SSH).
4. **Enterprise:** Unlocks advanced Data Stream actions, complex SAP/Mainframe connectors, large-scale transaction allocations, and end-to-end hyperautomation capabilities.

### Transaction Counting Mechanics
- A **transaction** is counted each time an IntegrationHub step executes an outbound HTTP/REST call, SOAP call, or MID Server command.
- Internal flow actions (e.g., Look Up Record, Update Record, If/Else checks) **do not** consume IntegrationHub transactions.
- Transactions are tracked in the platform licensing dashboard (`license_details.list`).

---

## Architectural Data Model & Platform Tables

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `sys_alias` | Connection & Credential Alias | Stores the abstract pointer used by flows. | `id`, `name`, `type` (`connection`, `credential`, `both`), `connection_type` |
| `sys_connection` | Connection | Captures specific target URL and configuration attributes. | `connection_alias`, `host`, `port`, `connection_url`, `active`, `mid_server` |
| `discovery_credentials` | Credentials | Base table for all encrypted authentication credentials. | `type`, `user_name`, `password`, `header_name`, `api_key` |
| `sys_hub_action_type_definition` | Action Type Definition | Defines the structure of the spoke action. | `name`, `category`, `outputs`, `inputs`, `step_definitions` |
| `sys_hub_data_stream_action_instance`| Data Stream Action Instance | Manages runtime state for paginated streaming actions. | `action_type`, `flow`, `pagination_type`, `page_size` |
| `license_details` | License Details | Records usage and consumption against contracted caps. | `license_id`, `allocated_units`, `used_units`, `unit_type` |

---

## Practical Configuration Walkthrough: Setting Up a Connection & Credential Alias for AWS EC2

### Step 1: Create the Connection & Credential Alias
1. Navigate to **IntegrationHub > Connections & Credentials > Connection & Credential Aliases**.
2. Click **New**.
3. **Name:** `AWS_EC2_Remediation_Alias`.
4. **Type:** `Connection & Credential`.
5. **Connection Type:** `HTTP / Cloud API`.
6. Click **Submit**.

### Step 2: Configure the Credential Record
1. In the newly created Alias form, scroll to the **Credentials** related list and click **New**.
2. Select **AWS Credentials**.
3. **Name:** `AWS_Prod_Ops_Access_Key`.
4. **Access Key ID:** Enter the AWS IAM user key.
5. **Secret Access Key:** Enter the AWS IAM secret key (encrypted in database).
6. Click **Submit**.

### Step 3: Configure the Connection Record
1. On the Alias form, scroll to the **Connections** related list and click **New**.
2. **Name:** `AWS_EC2_US_East_Endpoint`.
3. **Connection URL:** `https://ec2.us-east-1.amazonaws.com`.
4. **Credential:** Select `AWS_Prod_Ops_Access_Key`.
5. **MID Server Selection:** Select `Auto-select MID Server` or choose an on-premises MID cluster if outbound traffic must traverse corporate proxies.
6. Click **Submit**.

### Step 4: Utilize the Alias in an Action
1. Open Flow Designer and create a new Action.
2. Add a **REST Step**.
3. In **Connection**, select **Use Connection Alias** and choose `AWS_EC2_Remediation_Alias`.
4. Notice the endpoint and credentials resolve dynamically without hardcoding.

---

## Enterprise Troubleshooting Scenario: OAuth 2.0 Token Refresh Loop Failure

### Symptom
An automated Azure VM scaling flow begins failing abruptly. Flow Execution Details report: `401 Unauthorized: Expired or Invalid Bearer Token`. The flow engine attempts to refresh the OAuth 2.0 token continuously, failing on every attempt and consuming 5,000 transactions in two hours.

### Diagnosis
1. Navigate to **IntegrationHub > Connections & Credentials > OAuth Credentials** (`oauth_credential.list`).
2. Filter for the Azure application credential linked to the alias.
3. Observe that the `Expires In` timestamp is in the past, but the `Refresh Token` field is empty or returned an invalid grant error.
4. Review the Azure Active Directory (Entra ID) enterprise application audit log. The client secret registered in Azure expired at midnight. ServiceNow's token renewal request was rejected by Microsoft's token endpoint (`https://login.microsoftonline.com/{tenant_id}/oauth2/v2.0/token`).

### Resolution
1. **Regenerate the Secret in Azure Portal:**
   - In Azure Entra ID > App Registrations, generate a new Client Secret with a 2-year expiration.
2. **Update the ServiceNow Credential Record:**
   - Navigate to the OAuth Entity in ServiceNow. Update the **Client Secret** field.
   - Click **Get OAuth Token** related link to trigger an immediate manual authorization exchange.
   - Verify the state updates to `Valid` and the access token is successfully cached.
3. **Configure Platform Expiration Monitoring:**
   - Create a scheduled platform script (`sys_trigger`) to monitor the expiration date of all records in `oauth_credential` and raise a reminder incident 14 days before any enterprise token secret expires.

---

## Best Practices and Antipatterns

### Best Practices
- **Strictly Use Connection Aliases:** Never hardcode absolute target URLs or raw IP addresses inside individual action steps. Always route requests through aliases to support seamless promotion across Dev, Test, and Prod instances.
- **Implement Rate Limiting on External APIs:** Many cloud providers enforce strict API throttling (e.g., AWS EC2 API rate limits). Introduce retry policies with exponential backoff on REST steps.
- **Utilize Data Stream Actions for Large Payloads:** If an API endpoint returns more than 500 records or 5 MB of payload data, use a Data Stream action to process records incrementally rather than risking heap memory overflow.
- **Restrict Credential Read Privileges:** Enforce strict role-based access control (`sn_tem_cred_admin` or custom roles) on `discovery_credentials` so that junior developers cannot inspect or extract sensitive API keys.

### Antipatterns
- **Direct Plaintext Credential Embedding:** Writing JavaScript script steps that construct authorization headers using plaintext username and password strings.
- **Bypassing the MID Server for Internal Endpoints:** Attempting to configure direct cloud-to-intranet connections without routing through the MID Server, resulting in firewall blocks.
- **Neglecting Transaction Consumption:** Designing high-frequency polling flows (e.g., querying external APIs every 10 seconds) that unnecessarily consume an organization's annual IntegrationHub transaction quota.
