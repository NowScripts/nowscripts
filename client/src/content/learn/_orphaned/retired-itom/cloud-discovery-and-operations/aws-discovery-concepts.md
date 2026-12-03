# AWS Discovery Concepts and Multi-Account Architecture

## Overview: Amazon Web Services at Enterprise Scale

Amazon Web Services (AWS) is often the primary public cloud infrastructure provider for large global enterprises. Large organizations rarely manage a single AWS account; instead, they deploy AWS Organizations managing hundreds or thousands of interconnected member accounts partitioned across Landing Zones, Organization Units (OUs), and geographic regions.

Discovering AWS assets into the ServiceNow Configuration Management Database (CMDB) requires an architecture capable of discovering ephemeral compute, managed serverless architectures, and software-defined networks across hundreds of accounts without manual credential maintenance. ServiceNow ITOM accomplishes this via Cloud Discovery Patterns and native AWS API integration.

### The Enterprise Analogy: The Corporate Master Key System
Imagine a global hotel chain with hundreds of branch properties (AWS Member Accounts), all governed by corporate headquarters (AWS Management Account). Giving the maintenance inspector a separate brass physical key for every single room in every single hotel creates a catastrophic security and operational failure. 

Instead, corporate headquarters issues a single cryptographic badge (the Master IAM Role in the Management Account). When the inspector arrives at any branch property, that badge requests temporary access from the local front desk (`sts:AssumeRole`), receiving a short-lived keycard valid for only one hour to inspect the premises before automatically expiring.

---

## AWS Credential Architecture: Master Account & AssumeRole

ServiceNow supports two credential models for AWS Discovery:
1. **Static IAM User (Access Key & Secret Key):** Legacy model. Creates long-lived credentials that must be rotated manually or via API, posing compliance risks.
2. **Cross-Account AssumeRole via AWS STS (Enterprise Standard):** A single IAM User or Role in the Master (Management) Account assumes an IAM Role in each target Member Account using AWS Security Token Service (`sts:AssumeRole`).

```
+---------------------------------------------------------------------------------------+
|  ServiceNow Instance                                                                  |
|  - Cloud Service Account (Management Account)                                         |
|  - Discovery Schedule: AWS Organization Discover                                      |
+---------------------------------------------------------------------------------------+
        |
        | 1. Sends task via ECC Queue
        v
+---------------------------------------------------------------------------------------+
|  MID Server (Behind Corporate Firewall or AWS VPC)                                    |
+---------------------------------------------------------------------------------------+
        |
        | 2. Calls organizations:ListAccounts with Management Credentials
        v
+---------------------------------------------------------------------------------------+
|  AWS Management (Payer) Account                                                       |
|  - Returns list of 500+ Member Account IDs                                            |
+---------------------------------------------------------------------------------------+
        |
        | 3. For each Member Account: MID Server calls sts:AssumeRole
        v
+---------------------------------------------------------------------------------------+
|  AWS Member Account (e.g., Account ID: 123456789012)                                  |
|  - Trust Policy validates Principal & External ID                                     |
|  - Issues short-lived STS credentials (AccessKeyId, SecretAccessKey, SessionToken)    |
+---------------------------------------------------------------------------------------+
        |
        | 4. MID Server executes Cloud Discovery Patterns (DescribeInstances, etc.)
        v
+---------------------------------------------------------------------------------------+
|  Discovered AWS Resources: EC2, VPC, RDS, S3, Lambda, ALB, IAM                        |
+---------------------------------------------------------------------------------------+
```

---

## AWS Organizations Cross-Account Discovery Sequence

```mermaid
sequenceDiagram
    autonumber
    participant SN as ServiceNow Instance
    participant MID as MID Server
    participant AWS_Org as AWS Org Master Account
    participant STS as AWS Security Token Service (STS)
    participant AWS_Member as AWS Member Account (Workloads)
    participant CMDB as ServiceNow CMDB (IRE)

    SN->>MID: Trigger Cloud Discovery Schedule (AWS Master Account)
    MID->>AWS_Org: API: organizations:ListAccounts
    AWS_Org-->>MID: Returns list of active Member Account IDs
    
    loop For each active AWS Member Account
        MID->>STS: Call sts:AssumeRole(RoleArn="arn:aws:iam::MemberID:role/ServiceNowDiscoveryRole", ExternalID)
        STS-->>MID: Returns Temporary Credentials (AccessKey, SecretKey, SessionToken)
        
        MID->>AWS_Member: Query EC2 (DescribeInstances, DescribeVpcs, DescribeSubnets)
        AWS_Member-->>MID: EC2 / Network Metadata JSON
        
        MID->>AWS_Member: Query RDS, S3, Lambda, ALB APIs
        AWS_Member-->>MID: PaaS & Serverless Metadata JSON
        
        MID->>SN: Upload Processed Payload via ECC Queue [ecc_queue]
        SN->>CMDB: Ingest via IRE [sys_ire_identification_rule]
    end
```

---

## Discovered AWS CIs and CMDB Table Architecture

ServiceNow maps AWS infrastructure into dedicated extensions of base CMDB classes:

| AWS Infrastructure Entity | ServiceNow CMDB Table | Extends Table | Key Discovered Attributes |
| :--- | :--- | :--- | :--- |
| **AWS Region** | `cmdb_ci_aws_datacenter` | `cmdb_ci_logical_datacenter` | `region`, `name`, `state`, `object_id` |
| **Availability Zone** | `cmdb_ci_availability_zone` | `cmdb_ci_logical_datacenter` | `zone_name`, `datacenter` |
| **EC2 Virtual Machine** | `cmdb_ci_ec2_instance` | `cmdb_ci_vm_instance` | `object_id` (i-xxx), `state`, `vcpus`, `ram`, `public_ip`, `private_ip` |
| **Virtual Private Cloud** | `cmdb_ci_network` | `cmdb_ci_logical_datacenter` | `cidr`, `network_id` (vpc-xxx), `is_default` |
| **Cloud Subnet** | `cmdb_ci_cloud_subnet` | `cmdb_ci_logical_datacenter` | `cidr_block`, `subnet_id` (subnet-xxx), `available_ips` |
| **S3 Storage Bucket** | `cmdb_ci_cloud_storage_bucket` | `cmdb_ci_storage_pool` | `bucket_name`, `arn`, `encryption_type`, `versioning` |
| **RDS Relational Database** | `cmdb_ci_cloud_database` | `cmdb_ci_database` | `engine`, `engine_version`, `endpoint`, `multi_az`, `allocated_storage` |
| **Lambda Serverless Function** | `cmdb_ci_cloud_function` | `cmdb_ci_appl` | `function_name`, `arn`, `runtime`, `memory_size`, `timeout` |
| **Application Load Balancer** | `cmdb_ci_lb_application` | `cmdb_ci_lb` | `dns_name`, `scheme`, `vpc_id`, `type` |
| **Security Group** | `cmdb_ci_security_group` | `cmdb_ci_logical_datacenter` | `group_id` (sg-xxx), `group_name`, `description` |

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose in AWS Discovery |
| :--- | :--- | :--- |
| `cmdb_ci_cloud_service_account` | Cloud Service Account | Stores Master and Member AWS Account IDs and status. |
| `discovery_credentials` | Discovery Credentials | Stores Master IAM credentials and STS AssumeRole configuration. |
| `discovery_schedule` | Discovery Schedule | Controls execution frequency, target account scope, and MID cluster. |
| `cmdb_ci_aws_datacenter` | AWS Datacenter | CMDB table for AWS geographic regions (`us-east-1`, `eu-west-1`). |
| `cmdb_ci_ec2_instance` | AWS EC2 Instance | Dedicated class for Elastic Compute Cloud instances. |
| `cmdb_key_value` | Key Value | Stores AWS Resource Tags (`Owner`, `Project`, `Env`). |
| `sn_cmp_cloud_account` | Cloud Account (Cloud Mgmt) | Used in Cloud Provisioning and Governance (CPG) modules. |
| `ecc_queue` | ECC Queue | Carries REST request outputs and AWS JSON payload inputs. |

---

## Step-by-Step Technical Execution Flow

1. **Service Account Query:** The discovery engine queries the master Cloud Service Account record (`cmdb_ci_cloud_service_account`).
2. **Account Enumeration:** The pattern `AWS - Cloud Account` invokes the AWS Organizations API (`organizations:ListAccounts`). Active accounts are synchronized into ServiceNow as sub-service accounts.
3. **Region / Datacenter Discovery:** For each account, the `AWS - Datacenter` pattern invokes `ec2:DescribeRegions`. Active datacenters are created or updated in `cmdb_ci_aws_datacenter`.
4. **AssumeRole Token Acquisition:** The MID Server calls STS `AssumeRole` specifying the target Account ID and Role ARN (`arn:aws:iam::<AccountID>:role/ServiceNowDiscoveryRole`).
5. **Pattern Execution (Resource Ingestion):**
   - **VPC & Subnet Discovery:** Invokes `DescribeVpcs`, `DescribeSubnets`, `DescribeRouteTables`, `DescribeInternetGateways`.
   - **Compute Discovery:** Invokes `DescribeInstances`, `DescribeImages`, `DescribeVolumes`, `DescribeNetworkInterfaces`.
   - **PaaS & Storage Discovery:** Invokes `rds:DescribeDBInstances`, `s3:ListBuckets`, `lambda:ListFunctions`, `elasticloadbalancing:DescribeLoadBalancers`.
6. **Tag Ingestion:** AWS resource tags are extracted from the API response and transformed into records in the `cmdb_key_value` table, bound to the CI's `sys_id`.
7. **IRE Processing:** Identification rules evaluate the AWS ARN (`arn:aws:ec2:...`) and Instance ID (`i-0a1b2c3d4e5f6g7h8`). The CI is inserted or updated without creating duplicates.

---

## Practical Configuration Walkthrough

### Step 1: Configure AWS IAM Trust Relationship
In every target Member Account, provision an IAM Role named `ServiceNowDiscoveryRole` with policy `arn:aws:iam::aws:policy/ReadOnlyAccess` and the following Trust Policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::111122223333:root"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "SNOW-DISCOVERY-ORG-PROD-2026"
        }
      }
    }
  ]
}
```
*(Where `111122223333` is your Master Management Account ID and `ExternalId` matches the secret token in ServiceNow).*

### Step 2: Configure AWS Credential in ServiceNow
1. Navigate to **Discovery > Discovery Credentials**.
2. Click **New** > **AWS Credentials**.
3. Name: `AWS Master Organization Credential`.
4. Supply the IAM User Access Key and Secret Key for the Master Account.
5. In the **Assume Role ARN** field, enter: `arn:aws:iam::${account_id}:role/ServiceNowDiscoveryRole`.
6. In the **External ID** field, enter: `SNOW-DISCOVERY-ORG-PROD-2026`.
7. Click **Submit**.

### Step 3: Configure Cloud Service Account and Schedule
1. Navigate to **Discovery > Cloud Discovery > Cloud Service Accounts**.
2. Click **New**, select **AWS Account**, and input the Master Account ID.
3. Link the AWS Credential created above.
4. Click related link **Discover Sub-Accounts**. ServiceNow will run the organization discovery pattern and populate all member accounts.
5. Click **Create Discovery Schedule**, select desired regions, and set the execution schedule.

---

## Real-World Troubleshooting Scenario

### The Problem: AssumeRole AccessDenied in Newly Provisioned Accounts
**Symptom:** Cloud Discovery runs smoothly for 450 existing AWS member accounts. However, for 20 newly provisioned accounts deployed via Terraform in the "Fintech-Dev" Organizational Unit, the Discovery Log displays:
`com.amazonaws.services.securitytoken.model.AWSSecurityTokenServiceException: User: arn:aws:iam::111122223333:user/snow-mid is not authorized to perform: sts:AssumeRole on resource: arn:aws:iam::999988887777:role/ServiceNowDiscoveryRole (Service: AWSSecurityTokenService; Status Code: 403; Error Code: AccessDenied)`

**Diagnosis:**
1. Check the target role `arn:aws:iam::999988887777:role/ServiceNowDiscoveryRole` in AWS IAM console. The role exists and has `ReadOnlyAccess`.
2. Check the Trust Policy: The trust policy has a typo in the `sts:ExternalId` condition (`SNOW-DISCOVERY-ORG-DEV` instead of `SNOW-DISCOVERY-ORG-PROD-2026`).
3. Furthermore, the AWS Organization has an active Service Control Policy (SCP) attached to the "Fintech-Dev" OU:
   ```json
   {
     "Effect": "Deny",
     "Action": ["sts:AssumeRole"],
     "Resource": "*",
     "Condition": {
       "StringNotEquals": { "aws:PrincipalArn": "arn:aws:iam::111122223333:role/TerraformDeployer" }
     }
   }
   ```
   The SCP explicitly denied all role assumptions except for the Terraform deployment pipeline!

**Resolution:**
1. **Fix Trust Policy:** Update the Terraform module for the landing zone to inject the exact External ID `SNOW-DISCOVERY-ORG-PROD-2026` across all member roles.
2. **Update Service Control Policy (SCP):** Amend the SCP on the "Fintech-Dev" OU to whitelist the ServiceNow discovery IAM user ARN:
   ```json
   "Condition": {
     "ArnNotEquals": {
       "aws:PrincipalArn": [
         "arn:aws:iam::111122223333:role/TerraformDeployer",
         "arn:aws:iam::111122223333:user/snow-mid"
       ]
     }
   }
   ```
3. Re-run Cloud Discovery on the newly provisioned accounts from the ServiceNow Cloud Service Account form. Discovery completes successfully with status `Success`.

---

## Best Practices and Antipatterns

### Best Practices
- **Always Mandate `sts:ExternalId`:** When configuring cross-account IAM roles, always enforce a secret External ID condition in the trust policy to prevent the "confused deputy" security vulnerability.
- **Scope Active Regions:** In enterprise AWS organizations spanning 500+ accounts, querying all regions results in tens of thousands of unnecessary API calls. Disable inactive regions in the Master Service Account to avoid API throttling.
- **Implement AWS CloudTrail Read-Only Logging:** Ensure the IAM role has `cloudtrail:LookupEvents` permissions to empower event-driven discovery patterns to identify recently modified or terminated resources.

### Antipatterns to Avoid
- **Provisioning Static Access Keys in Every Account:** Generating individual IAM User Access Keys in every member account creates an unmanageable security nightmare. Always utilize AWS Organizations + `sts:AssumeRole`.
- **Granting `AdministratorAccess` to ServiceNow:** Never attach full administrative policies to the ServiceNow discovery role. Discovery requires only `ReadOnlyAccess` and specific STS permissions.
- **Running Discovery During Peak Production Deployments:** Cloud API requests consume regional AWS service quotas. Scheduling massive concurrent AWS discoveries across 500 accounts during peak business hours can cause developer CI/CD pipelines to fail with `RequestLimitExceeded` (429).
