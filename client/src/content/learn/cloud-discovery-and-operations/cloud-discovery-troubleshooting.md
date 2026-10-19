# Cloud Discovery Troubleshooting and Diagnostics

## Overview: Enterprise Diagnostic Engineering

In modern multi-cloud environments, ServiceNow Cloud Discovery orchestrates thousands of distributed API interactions across heterogeneous hyperscalers. When discovery schedules fail or yield incomplete data, ITOM architects cannot rely on superficial guesswork. Pinpointing the root cause requires a disciplined diagnostic methodology that systematically traverses every architectural layer: MID Server outbound connectivity, cloud identity authentication, fine-grained IAM policy authorization, pattern execution engines, and Identification and Reconciliation Engine (IRE) processing.

Mastering Cloud Discovery troubleshooting means understanding how data flows from cloud control planes through the External Communication Channel (`ecc_queue`), how to inspect raw JSON payloads, and how to debug Discovery Patterns in real-time.

### The Enterprise Analogy: The Avionics Black Box and Pre-Flight Inspection
When a modern jetliner experiences an in-flight system failure, aviation engineers do not dismantle the engine on the runway at random. They follow a rigorous fault-tree isolation protocol. First, they review the avionics warning log (Discovery Status & Log). Next, they inspect the flight data recorder (the ECC Queue and MID Server `agent.log`). Finally, they run isolated diagnostic simulations on the specific subsystem (Pattern Designer Debug Mode) to pinpoint the exact broken wire or faulty sensor before returning the aircraft to service.

---

## Cloud Discovery Troubleshooting Decision Tree

The flowchart below provides the standard enterprise diagnostic workflow for resolving Cloud Discovery errors:

```mermaid
flowchart TD
    START(["Cloud Discovery Schedule Triggers"]) --> MID_CHECK{"MID Server Status\n& Network Reachable?"}
    
    MID_CHECK -- No --> FIX_MID["Check MID Server Service & Outbound HTTPS (443)\nto Cloud Endpoints\n[MID agent.log]"]
    MID_CHECK -- Yes --> AUTH_CHECK{"Cloud Authentication\nSuccessful?"}
    
    AUTH_CHECK -- No (401/403) --> FIX_AUTH["Diagnose Identity Credentials:\n- AWS: Invalid Access Key or sts:ExternalID\n- Azure: Expired Secret or Invalid Tenant ID\n[discovery_credentials]"]
    AUTH_CHECK -- Yes --> PERM_CHECK{"IAM / RBAC Permissions\nGranted?"}
    
    PERM_CHECK -- No (403 Forbidden) --> FIX_PERM["Diagnose Authorization:\n- AWS: Missing ReadOnlyAccess / Trust Policy\n- Azure: Missing 'Reader' Role Assignment\n[Cloud Provider IAM Console]"]
    PERM_CHECK -- Yes --> RATE_CHECK{"API Rate Limiting\n(HTTP 429)?"}
    
    RATE_CHECK -- Yes --> FIX_RATE["Configure Schedule Batching,\nStagger Runs & Adjust Concurrency\n[mid.cloud.rest.request_interval_ms]"]
    RATE_CHECK -- No --> PATTERN_CHECK{"Pattern Parsing\nSucceeded?"}
    
    PATTERN_CHECK -- No --> FIX_PATTERN["Debug Pattern in Pattern Designer:\n- Verify Cloud API Response Format\n- Check JSON XPath/NDL Parser Steps\n[sa_execution_log]"]
    PATTERN_CHECK -- Yes --> IRE_CHECK{"IRE Ingestion\nSuccessful?"}
    
    IRE_CHECK -- No --> FIX_IRE["Diagnose Identification & Reconciliation:\n- Missing Mandatory Identifiers (object_id, bios_uuid)\n- Reconciliation Precedence Conflicts\n[sys_ire_identification_rule]"]
    IRE_CHECK -- Yes --> SUCCESS(["CMDB Updated Successfully\nwith CIs & Relationships"])
```

---

## Top Enterprise Cloud Discovery Errors and Resolutions

### 1. AWS IAM Permission Denied & STS AssumeRole Failures
- **Error Manifestation:**
  `com.amazonaws.services.securitytoken.model.AWSSecurityTokenServiceException: User: arn:aws:iam::111122223333:user/snow-mid is not authorized to perform: sts:AssumeRole on resource: arn:aws:iam::999988887777:role/ServiceNowDiscoveryRole`
- **Root Cause:**
  - The trust relationship on the target role does not list the master account ARN as a trusted entity.
  - The `sts:ExternalId` configured in the ServiceNow AWS Credential does not match the `Condition` block in the target role's trust policy.
  - An AWS Service Control Policy (SCP) at the Organizational Unit (OU) level explicitly denies `sts:AssumeRole`.
- **Resolution:** Verify the target account role exists, confirm the External ID string matches byte-for-byte, and ensure SCP policies do not block cross-account STS actions.

### 2. Azure Service Principal Authentication & Expiration
- **Error Manifestation:**
  `AADSTS7000222: The provided client secret keys for app '12345678-abcd-...' are expired. Visit the Azure portal to create new secret keys for your application.`
- **Root Cause:** Azure Entra ID client secrets have a maximum lifetime of 24 months. When secrets expire, all scheduled discovery immediately terminates with authentication failures.
- **Resolution:** Generate a new client secret in Microsoft Entra ID App Registrations, update the secret in `discovery_credentials`, test the connection, and establish automated calendar alerts for secret renewals.

### 3. Hyperscaler API Rate Limiting (HTTP 429 Too Many Requests)
- **Error Manifestation:**
  - AWS: `RequestLimitExceeded: Request limit exceeded for API ec2:DescribeInstances`
  - Azure: `HTTP 429 Too Many Requests. Header: x-ms-ratelimit-remaining-subscription-reads: 0`
- **Root Cause:** Running massive concurrent discovery schedules across hundreds of accounts simultaneously floods the cloud provider API gateway, exceeding regional or tenant-level read limits.
- **Resolution:**
  - Stagger discovery schedules across different times of day rather than launching all accounts simultaneously.
  - On the MID Server, set parameter `mid.cloud.rest.request_interval_ms = 150` to introduce a polite delay between HTTP calls.
  - Reduce MID Server thread pool size for cloud discovery from `50` down to `20`.

### 4. Cloud Resources Missing in CMDB After Schedule Completes
- **Error Manifestation:** Discovery status reports `Completed`, but newly provisioned VPCs, RDS instances, or Azure VMs do not appear in the CMDB.
- **Root Cause:**
  - The resources reside in a cloud region that is flagged as `Status = Excluded` in the Cloud Service Account.
  - Cloud provider resource tags were applied that trigger exclusion filters in discovery patterns.
  - The IRE rejected the payload because mandatory identifier attributes (`object_id` or `bios_uuid`) were null.
- **Resolution:** Check the **Datacenters** related list on the Cloud Service Account to ensure all active regions are set to `Included`. Inspect the `ecc_queue` input payload to verify if the cloud API returned the asset.

---

## Core ServiceNow Architecture Diagnostic Tables

| Table Name | Display Label | Operational Diagnostic Purpose |
| :--- | :--- | :--- |
| `discovery_status` | Discovery Status | Top-level execution record tracking start time, state, and CI counts. |
| `discovery_log` | Discovery Log | Detailed event log recording errors, warnings, and milestone messages. |
| `sn_cmp_cloud_discovery_log` | Cloud Discovery Log | Specialized log tracking cloud API responses, STS calls, and account harvesting. |
| `ecc_queue` | ECC Queue | Stores raw REST probe commands (`output`) and raw cloud JSON responses (`input`). |
| `sa_execution_log` | Pattern Execution Log | Step-by-step debug traces of Discovery Patterns and NDL scripts. |
| `sys_watermark` | Watermark Tracking | Tracks event timestamps for incremental/delta cloud discovery schedules. |
| `cmdb_ci_cloud_service_account`| Cloud Service Account | Stores account IDs, discovery status, and active region selections. |

---

## Step-by-Step Diagnostic Walkthrough: Investigating a Failed Discovery Run

When a Cloud Discovery schedule fails, follow this exact sequence:

```
Step 1: Discovery Status -> Step 2: Discovery Log -> Step 3: ECC Queue Payloads -> Step 4: Pattern Debug Mode
```

### Step 1: Inspect Discovery Status
1. Navigate to **Discovery > Discovery Schedules > Discovery Status**.
2. Locate the failed execution. Observe the **State** (`Completed`, `Error`, or `Cancelled`).
3. Note the numbers in the summary counters: *Created*, *Updated*, *Unchanged*, *Errors*.

### Step 2: Analyze the Discovery Log
1. Click the **Discovery Log** related list.
2. Filter by `Level = Error`.
3. Read the message string. It will indicate the exact phase of failure (e.g., `Authentication failure`, `Pattern execution failed`, `IRE reconciliation failure`).

### Step 3: Examine Raw Payloads in the ECC Queue
1. Click the **ECC Queue** related list on the Discovery Status record.
2. Filter by `Topic` = `CloudRESTGate` or `RESTProvider`.
3. Locate the `input` record corresponding to the failed API call.
4. Click into the record and view the **Payload** field.
5. If the payload is truncated, look for the full XML/JSON attachment on the record. Inspect the cloud provider's raw error code and message.

### Step 4: Isolate and Debug in Pattern Designer
1. If the failure occurs during pattern execution, navigate to **Pattern Designer > Discovery Patterns**.
2. Open the offending pattern (e.g., `AWS - Virtual Server (EC2)`).
3. Click **Debug Mode**.
4. Enter the MID Server and the target Cloud Service Account credentials.
5. Step through the pattern steps sequentially. Inspect the variables table at each step to see exactly where the JSON parser or attribute assignment failed.

---

## Real-World Troubleshooting Scenario

### The Problem: The Phantom Subscription
**Symptom:** In an enterprise Microsoft Azure environment containing 25 subscriptions, the nightly Cloud Discovery schedule runs and marks the Discovery Status as `Completed`. However, infrastructure engineers notice that for 5 newly added subscriptions belonging to the "Data Analytics" division, exactly **zero** Resource Groups, Virtual Machines, or Storage Accounts appear in the CMDB. No errors appear on the top-level Discovery Status summary.

**Diagnosis:**
1. Navigate to **Discovery > Cloud Discovery > Cloud Service Accounts** and open the Azure Service Account.
2. In the **Datacenters** related list, observe that the target regions (`East US 2`, `Central US`) are marked `Status = Included`.
3. In the **Sub-Accounts (Subscriptions)** related list, the 5 Data Analytics subscriptions appear with `Status = Active`.
4. Open the `discovery_status` record for the nightly run and inspect the **ECC Queue**.
5. Find the `input` payload for probe `Azure - Get Resource Groups` targeting subscription `f9a2e1c4-0000-0000-0000-000000000000`.
6. Inspecting the JSON payload reveals:
   ```json
   {
     "value": []
   }
   ```
   The Azure ARM API returned an empty array! It did not return an HTTP 403 error; it returned an HTTP 200 with zero resources.
7. Log into the Azure Portal with an administrator account. The resources clearly exist in the subscription.
8. Inspect **Access control (IAM)** on the target subscription:
   During a recent enterprise management group migration, the Data Analytics subscriptions were moved into a newly created management group where the root `Reader` role assignment for the ServiceNow Service Principal was **not inherited**. 
9. Because the Service Principal had permissions on the tenant to *list* subscriptions via the subscription API, but had zero role assignments on the resources *inside* the subscription, Azure ARM silently returned empty arrays without generating an authentication error.

**Resolution:**
1. **Assign RBAC Role:** In the Azure Portal, navigate to the parent Management Group containing the Data Analytics subscriptions.
2. Add a role assignment granting the ServiceNow Service Principal the **Reader** role with inheritance enabled for all child subscriptions.
3. Wait 5 minutes for Azure Entra ID role replication.
4. **Re-execute Discovery:** In ServiceNow, navigate to the Cloud Discovery Schedule and click **Execute Now**.
5. The `Azure - Get Resource Groups` probe returns a JSON payload containing all resource groups and compute instances.
6. The IRE processes the payload and inserts 120 new Virtual Machines and 18 Storage Accounts into the CMDB.

---

## Best Practices and Antipatterns

### Best Practices
- **Enable ECC Queue Payload Logging for Troubleshooting:** During initial deployment or pattern customization, set system property `glide.discovery.debug.payload = true` to log full XML/JSON payloads to the ECC Queue for granular inspection.
- **Monitor MID Server JVM Health:** Cloud discovery payloads can exceed 50 MB when querying large environments. Ensure the MID Server JVM max heap size (`wrapper.java.maxmemory` in `wrapper-override.conf`) is allocated at least 4096 MB (4 GB) to prevent `java.lang.OutOfMemoryError` heap dumps during JSON deserialization.
- **Regularly Audit Discovery Status Metrics:** Configure an automated platform notification on `discovery_status` where `state = 'Error'` or where the ratio of `errors / (created + updated)` exceeds 5%.

### Antipatterns to Avoid
- **Ignoring Silent Empty API Responses:** Do not assume a discovery run succeeded merely because the Discovery Status shows `State = Completed`. If zero CIs are created or updated across active subscriptions, treat the run as a silent authorization failure.
- **Modifying Out-of-the-Box Patterns Directly:** Never edit base ServiceNow Cloud Discovery Patterns in the global scope without creating an extension section. Upgrades and ITOM store updates will overwrite your changes or fail to apply critical patches.
- **Leaving Debug Logging Permanently Enabled:** Always disable verbose debug logging (`glide.discovery.debug.payload = false`) after troubleshooting is complete. Leaving debug logging enabled generates gigabytes of database bloat in `sys_log` and `ecc_queue`.
