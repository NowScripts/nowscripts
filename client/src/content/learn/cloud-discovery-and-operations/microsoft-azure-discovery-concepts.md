# Microsoft Azure Discovery Concepts and Enterprise Scale

## Overview: Microsoft Azure at Enterprise Scale

Microsoft Azure is a premier public cloud platform for enterprise environments, deeply integrated with Microsoft Entra ID (formerly Azure Active Directory), Office 365, and enterprise Windows workloads. Global enterprises structure their Azure footprint using hierarchical Management Groups, under which dozens or hundreds of Subscriptions reside across global geographic regions.

Discovering Microsoft Azure into the ServiceNow Configuration Management Database (CMDB) requires automated discovery of the Azure Resource Manager (ARM) hierarchy: Root Management Groups, Subscriptions, Resource Groups, Software-Defined Networks (VNets), Compute Virtual Machines, Managed Disks, Azure SQL Databases, and Application Gateways.

### The Enterprise Analogy: The Corporate Commercial Real Estate Ledger
Think of a multi-national real estate conglomerate. The parent corporation (Azure Tenant) owns multiple commercial divisions (Management Groups). Each division holds hundreds of individual property deeds (Subscriptions). Within each property, specific floors and suites are allocated to individual business teams (Resource Groups). Inside those suites, tenants install modular office desks, power grids, and servers (VMs, Storage Accounts, VNets). 

If corporate auditors had to request permission from every single tenant on every floor, auditing would take years. Instead, corporate building security gives the chief auditor an automated master keycard (Entra ID Service Principal with Root Management Group Reader role). Swiping this card at the central lobby instantly exports a real-time, tamper-proof architectural schematic of every floor, room, and asset.

---

## Azure Identity & Authentication: Entra ID Service Principal

To discover Azure resources, ServiceNow requires non-interactive API authentication via Microsoft Entra ID using an **App Registration / Service Principal**.

```
+-----------------------------------------------------------------------------------+
|  Microsoft Entra ID (Tenant ID: e56c07a1-xxxx-xxxx-xxxx-xxxxxxxxxxxx)            |
|  - App Registration: "ServiceNow-ITOM-Discovery" (Client ID / Application ID)      |
|  - Client Secret or X.509 Certificate Authentication                              |
+-----------------------------------------------------------------------------------+
                                         |
                                         | RBAC Assignment: Role = "Reader"
                                         v
+-----------------------------------------------------------------------------------+
|  Root Management Group (e.g., "Tenant Root Group")                                |
|  └── Business Unit Management Groups ("Corporate", "Digital", "Fintech")          |
|      ├── Subscription 01 ("Production-Core")                                      |
|      ├── Subscription 02 ("Digital-Web-EastUS")                                   |
|      └── Subscription 03 ("DataAnalytics-WestUS")                                 |
+-----------------------------------------------------------------------------------+
```

### Authentication Parameters Required in ServiceNow:
1. **Tenant ID (Directory ID):** The GUID identifying the organization's Entra ID directory.
2. **Client ID (Application ID):** The GUID representing the ServiceNow App Registration.
3. **Client Secret (or Private Key Certificate):** The secret string or certificate used to exchange for an OAuth 2.0 Bearer token via `https://login.microsoftonline.com/{tenant_id}/oauth2/v2.0/token`.
4. **Subscription IDs:** Discovered automatically when the Service Principal has permissions at the Management Group level, or specified manually.

---

## Azure Discovery Ingestion Architecture

```mermaid
flowchart TD
    subgraph Azure_Cloud["Microsoft Azure Environment"]
        Entra["Microsoft Entra ID\n(OAuth2 Token Endpoint)"]
        ARM["Azure Resource Manager\n(ARM API Gateway)"]
        MG["Management Group / Subscriptions"]
        RG["Resource Groups\n[cmdb_ci_resource_group]"]
        VNET["Virtual Networks & Subnets\n[cmdb_ci_network]"]
        VM["Azure Virtual Machines\n[cmdb_ci_azure_vm]"]
        SQL["Azure SQL Databases\n[cmdb_ci_cloud_database]"]
        TAGS["Resource Tags\n(CostCenter, Owner, Env)"]
    end

    subgraph MID_Network["Enterprise Network"]
        MID["ServiceNow MID Server\n(Cloud Management Engine)"]
    end

    subgraph ServiceNow_Instance["ServiceNow Platform"]
        Sched["Azure Discovery Schedule\n[discovery_schedule]"]
        Creds["Azure Credentials\n[discovery_credentials]"]
        Engine["Cloud Pattern Engine\n(Azure REST Patterns)"]
        IRE["Identification & Reconciliation (IRE)\n[sys_ire_identification_rule]"]
        CMDB[("Configuration Management Database\n[cmdb_ci / cmdb_rel_ci]")]
        KeyVal["Tag Key-Value Store\n[cmdb_key_value]"]
    end

    Sched -->|Initiates Discovery| MID
    MID -->|1. Authenticate with Client ID/Secret| Entra
    Entra -->>|2. Issues JWT Bearer Token| MID
    MID -->|3. HTTPS GET /subscriptions| ARM
    ARM -->|4. Returns Subscriptions| MG
    MID -->|5. Query Resource Groups & Resources| ARM
    ARM -->|6. JSON: VMs, Storage, VNets, Tags| MID
    MID -->|7. Sends Ingestion Payload| Engine
    Engine -->|8. Normalizes into CIs & Relationships| IRE
    IRE -->|9. Inserts / Updates Records| CMDB
    Engine -->|10. Ingests Tags| KeyVal
```

---

## Discovered Azure CIs and CMDB Table Architecture

| Azure Resource Entity | ServiceNow CMDB Table | Extends Table | Key Discovered Attributes |
| :--- | :--- | :--- | :--- |
| **Azure Location / Region** | `cmdb_ci_azure_datacenter` | `cmdb_ci_logical_datacenter` | `name` (e.g., East US), `region`, `object_id` |
| **Resource Group** | `cmdb_ci_resource_group` | `cmdb_ci_logical_datacenter` | `name`, `resource_id`, `state`, `subscription_id` |
| **Virtual Machine** | `cmdb_ci_azure_vm` | `cmdb_ci_vm_instance` | `object_id` (Azure Resource ID), `vm_size`, `os_type`, `state` |
| **Virtual Network (VNet)** | `cmdb_ci_network` | `cmdb_ci_logical_datacenter` | `cidr`, `network_id`, `state` |
| **Cloud Subnet** | `cmdb_ci_cloud_subnet` | `cmdb_ci_logical_datacenter` | `cidr_block`, `subnet_id`, `available_ips` |
| **Storage Account** | `cmdb_ci_storage_account` | `cmdb_ci_storage_pool` | `account_type`, `access_tier`, `redundancy` |
| **Azure SQL Database** | `cmdb_ci_cloud_database` | `cmdb_ci_database` | `engine` (MS SQL), `version`, `status`, `sku` |
| **Application Gateway** | `cmdb_ci_lb_application` | `cmdb_ci_lb` | `dns_name`, `frontend_ip`, `gateway_type` |
| **Azure Tag Metadata** | `cmdb_key_value` | N/A | `key`, `value`, `configuration_item` (`sys_id`) |

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose in Azure Discovery |
| :--- | :--- | :--- |
| `cmdb_ci_cloud_service_account` | Cloud Service Account | Stores Azure Tenant ID, Primary Subscription ID, and execution state. |
| `discovery_credentials` | Discovery Credentials | Stores Azure Client ID, Client Secret, and Tenant ID. |
| `cmdb_ci_azure_datacenter` | Azure Datacenter | Represents physical and logical Azure regions (`eastus`, `westeurope`). |
| `cmdb_ci_resource_group` | Resource Group | Logical grouping of Azure resources managed as a lifecycle unit. |
| `cmdb_ci_azure_vm` | Azure Virtual Machine | Dedicated CI class extending `cmdb_ci_vm_instance` for Azure IaaS. |
| `cmdb_ci_storage_account` | Storage Account | Blob, File, Queue, and Table storage namespaces. |
| `cmdb_key_value` | Key Value | Stores tags applied to Azure resources for CSDM automated service mapping. |
| `ecc_queue` | ECC Queue | Asynchronous XML/JSON broker for MID Server communication. |

---

## Step-by-Step Technical Execution Flow

1. **Token Acquisition:** The MID Server makes a `POST` request to `https://login.microsoftonline.com/{tenant_id}/oauth2/v2.0/token` with `client_id`, `client_secret`, and `scope=https://management.azure.com/.default`. Azure returns a JSON Web Token (JWT).
2. **Subscription Harvesting:** The MID Server invokes `GET https://management.azure.com/subscriptions?api-version=2020-01-01`. Azure returns all subscriptions the Service Principal has access to read.
3. **Region / Datacenter Filtering:** The pattern invokes `GET https://management.azure.com/subscriptions/{subId}/locations?api-version=2020-01-01`. Selected regions are updated in `cmdb_ci_azure_datacenter`.
4. **Resource Group Discovery:** Invokes `GET https://management.azure.com/subscriptions/{subId}/resourcegroups?api-version=2021-04-01`. Resource groups are inserted into `cmdb_ci_resource_group`.
5. **Compute & Network Ingestion:**
   - Calls `GET /subscriptions/{subId}/providers/Microsoft.Compute/virtualMachines` to ingest VM sizes, OS types, power states, and hardware profiles.
   - Calls `GET /subscriptions/{subId}/providers/Microsoft.Network/virtualNetworks` to ingest VNets, Subnets, and IP ranges.
   - Calls `GET /subscriptions/{subId}/providers/Microsoft.Network/networkInterfaces` to link private and public IPs to VMs.
6. **Tag Ingestion & Transformation:** Azure tags (e.g., `AppName`, `OwnerEmail`, `BillingTier`) are extracted from the resource JSON and inserted into `cmdb_key_value`.
7. **IRE Upsert:** The payload enters the Identification and Reconciliation Engine. Azure Resource IDs (`/subscriptions/.../resourceGroups/.../providers/...`) serve as authoritative unique identifiers to update existing CIs or insert new records.

---

## Practical Configuration Walkthrough

### Step 1: Register Service Principal in Microsoft Entra ID
1. In the **Microsoft Entra admin center**, navigate to **App registrations** > **New registration**.
2. Name: `ServiceNow-ITOM-Cloud-Discovery`.
3. Supported account types: *Accounts in this organizational directory only (Single tenant)*.
4. Click **Register**. Copy the **Application (client) ID** and **Directory (tenant) ID**.
5. Navigate to **Certificates & secrets** > **New client secret**.
6. Set expiration (e.g., 24 months), click **Add**, and immediately copy the **Value**.

### Step 2: Grant Azure RBAC Role
1. Navigate to **Management Groups** (or target Subscriptions).
2. Select the Root Management Group.
3. Click **Access control (IAM)** > **Add role assignment**.
4. Role: **Reader** (provides read-only access to all resources).
5. Assign access to: *User, group, or service principal*, select `ServiceNow-ITOM-Cloud-Discovery`.
6. Click **Review + assign**.

### Step 3: Configure Credentials & Service Account in ServiceNow
1. In ServiceNow, navigate to **Discovery > Discovery Credentials**.
2. Click **New** > **Azure Credentials**.
3. Fill in:
   - **Name:** `Azure Corporate Tenant Credential`
   - **Tenant ID:** `<Directory Tenant ID>`
   - **Client ID:** `<Application Client ID>`
   - **Secret Key:** `<Client Secret Value>`
4. Click **Submit**.
5. Navigate to **Discovery > Cloud Discovery > Cloud Service Accounts**.
6. Click **New**, select **Azure Service Account**, input Tenant ID, and associate the credential.
7. Click related link **Discover Sub-Accounts** to enumerate all Subscriptions.
8. Create a Cloud Discovery Schedule targeting active regions (e.g., `East US`, `West Europe`).

---

## Real-World Troubleshooting Scenario

### The Problem: Azure ARM Throttling HTTP 429 Too Many Requests
**Symptom:** During a nightly Cloud Discovery schedule across an enterprise Azure environment with 180 subscriptions, discovery fails halfway through execution. The `discovery_log` is filled with:
`Azure API error: 429 Too Many Requests. The user has reached the rate limit. Please retry after 360 seconds. Header: x-ms-ratelimit-remaining-subscription-reads: 0`
Over 80 subscriptions remain un-discovered, and new Azure VMs are missing from the CMDB.

**Diagnosis:**
1. Azure Resource Manager enforces a global tenant and subscription-level read quota of **12,000 read requests per hour**.
2. Reviewing the ServiceNow Cloud Discovery Schedule reveals that all 180 subscriptions were scheduled to run concurrently on a single MID Server with thread pool concurrency set to `50`.
3. The simultaneous execution fired over 15,000 calls to ARM within an 8-minute burst, triggering Azure's subscription-level protective rate limiting.
4. The MID Server retried immediately without respecting the `Retry-After` HTTP header, escalating the ban.

**Resolution:**
1. **Partition Discovery Schedules by Management Group:** Instead of one massive schedule for all 180 subscriptions, create 6 staggered schedules (30 subscriptions each), running 45 minutes apart.
2. **Configure MID Server Throttling Properties:** On the MID Server, configure the system property:
   `mid.cloud.rest.request_interval_ms = 150`
   This introduces a 150ms delay between consecutive REST calls, smoothing out the request spike.
3. **Enable Azure Rate-Limit Header Awareness:** In the ServiceNow Cloud REST Provider properties, ensure `glide.discovery.rest.retry_on_429 = true` and configure backoff to dynamically parse the `x-ms-ratelimit-retry-after-seconds` header.
4. Re-running the staggered schedules results in 100% completion with zero 429 HTTP errors.

---

## Best Practices and Antipatterns

### Best Practices
- **Assign RBAC at Management Group Level:** Assign the Reader role at the Root Management Group rather than individually on hundreds of subscriptions. As new subscriptions are created in the organization, ServiceNow discovers them automatically without administrative overhead.
- **Ingest Tags for Automated CSDM Mapping:** Leverage Azure tags (`Environment`, `Application`, `CostCenter`) to dynamically populate CMDB attributes and automatically associate VMs with Application Services via Tag-Based Service Mapping.
- **Track Client Secret Expiration:** Store the Service Principal secret expiration date in a ServiceNow reminder record or integrate with Azure Key Vault to prevent scheduled discovery outages when secrets expire.

### Antipatterns to Avoid
- **Assigning Contributor or Owner Roles to ServiceNow:** ServiceNow Cloud Discovery only reads configuration metadata. Never grant write or administrative roles (`Contributor`, `Owner`) to the discovery Service Principal.
- **Querying Unused Global Locations:** Microsoft Azure operates in over 60 global regions. Discovering every location when workloads only reside in `East US` and `West US` wastes 80% of your API quota and prolongs discovery runs.
- **Ignoring Ephemeral Disk Snapshots:** Do not enable discovery of temporary OS disk snapshots or backup replicas unless strictly required; this inflates CMDB storage volume tables with transient CIs.
