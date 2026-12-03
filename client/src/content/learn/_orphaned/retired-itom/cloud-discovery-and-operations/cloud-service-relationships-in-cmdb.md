# Cloud Service Relationships and Topology in CMDB

## Overview: The Power of Contextual Topology

A Configuration Management Database (CMDB) populated with isolated, disconnected cloud CIs is merely a glorified asset spreadsheet. In enterprise IT Operations Management (ITOM), the true business value of the CMDB is realized only when infrastructure components are connected via **semantic dependency relationships**.

When an AWS Elastic Load Balancer degrades, a DynamoDB database experiences throttling, or an Azure ExpressRoute circuit fails, IT operations cannot wait for engineers to manually correlate logs. By modeling cloud resources and their dependencies in the `cmdb_rel_ci` table, ServiceNow ITOM provides automated root cause analysis, calculates downstream service impact, powers Service Mapping, and enables intelligent Event Management correlation.

### The Enterprise Analogy: The City Power Grid
Imagine a modern metropolis. A high-voltage generating station (AWS Datacenter) supplies regional electrical substations (VPCs). These substations split power into neighborhood distribution transformers (Subnets). From these transformers, branch cables feed commercial skyscrapers (EC2 Web Servers), hospital life-support systems (Core Transaction Databases), and automated transit signals (Serverless Microservices). 

If a transformer explodes, emergency dispatchers do not inspect individual lightbulbs across the city. They inspect the power grid topology map. Because they know which skyscrapers and hospitals are connected to that specific transformer, they immediately dispatch emergency generators to the hospital before life-support systems fail. The **ServiceNow CMDB Relationship Topology** is that precise infrastructure grid.

---

## Standard Cloud Relationship Semantics in `cmdb_rel_ci`

ServiceNow standardizes relationships between Configuration Items using directional pairs defined in `cmdb_rel_type`. When modeling cloud architectures, specific relationship types are enforced across the IaaS, PaaS, and FaaS layers:

```
+------------------------------------------------------------------------------------+
| Parent CI                     Relationship Type (Parent::Child)           Child CI |
+------------------------------------------------------------------------------------+
| AWS Datacenter                Hosts :: Hosted on                  EC2 Instance     |
| Virtual Private Cloud (VPC)   Contains :: Contained in            Cloud Subnet     |
| Cloud Subnet                  Contains :: Contained in            EC2 Instance     |
| Application Load Balancer     Members of :: Member                EC2 Target Group |
| Lambda Microservice           Connects to :: Connected by         RDS Aurora DB    |
| Microservice / App Service    Depends on :: Used by               S3 Bucket        |
+------------------------------------------------------------------------------------+
```

### Core Cloud Relationship Types:
1. **`Hosted on::Hosts` (Physical/Logical Infrastructure Hosting):**
   - Represents compute running on an execution plane.
   - *Examples:* EC2 Instance (`cmdb_ci_ec2_instance`) `Hosted on` AWS Datacenter (`cmdb_ci_aws_datacenter`); Azure VM `Hosted on` Azure Datacenter; Docker Container `Hosted on` Kubernetes Pod.
2. **`Contained in::Contains` (Network Boundaries & Logical Enclosures):**
   - Represents software-defined network boundary containment.
   - *Examples:* Cloud Subnet (`cmdb_ci_cloud_subnet`) `Contained in` Virtual Network (`cmdb_ci_network`); EC2 Instance `Contained in` Cloud Subnet; Azure SQL Database `Contained in` Resource Group (`cmdb_ci_resource_group`).
3. **`Connects to::Connected by` (Data Flow & Transactional Communication):**
   - Represents network or API communication between services.
   - *Examples:* AWS Lambda Function (`cmdb_ci_cloud_function`) `Connects to` Amazon DynamoDB / RDS Database; Web Application `Connects to` Payment Gateway API.
4. **`Members of::Member` (Pools, Clusters & Load Balancing):**
   - Represents dynamic membership in a traffic-distributing entity.
   - *Examples:* EC2 Instance `Member of` Application Load Balancer Target Group; VM `Member of` Auto-Scaling Group.
5. **`Depends on::Used by` (Storage & Configuration Dependencies):**
   - Represents operational dependencies on external services.
   - *Examples:* Business Application `Depends on` Cloud Storage Bucket (`cmdb_ci_cloud_storage_bucket`).

---

## Full Cloud-Native Application Topology

The diagram below illustrates how ServiceNow ITOM models an entire cloud-native enterprise application stack in the CMDB:

```mermaid
flowchart TD
    subgraph Business_Layer["Business & Application Service Layer"]
        BA["Business Application\n[cmdb_ci_business_app]\n'Customer Mobile Banking'"]
        AS["Application Service\n[cmdb_ci_service_discovered]\n'Mobile Banking - Production'"]
    end

    subgraph Network_Boundary["Cloud Infrastructure Boundary: AWS us-east-1"]
        DC["AWS Datacenter: us-east-1\n[cmdb_ci_aws_datacenter]"]
        VPC["VPC: vpc-08a9c4b2\n[cmdb_ci_network]"]
        SUB_PUB["Public Subnet: 10.0.1.0/24\n[cmdb_ci_cloud_subnet]"]
        SUB_PRIV1["Private App Subnet: 10.0.2.0/24\n[cmdb_ci_cloud_subnet]"]
        SUB_PRIV2["Private DB Subnet: 10.0.3.0/24\n[cmdb_ci_cloud_subnet]"]
    end

    subgraph Traffic_Tier["Ingress & Load Balancing"]
        DNS["Route 53 Hosted Zone\n[cmdb_ci_dns_name]"]
        ALB["Application Load Balancer\n[cmdb_ci_lb_application]"]
    end

    subgraph Compute_Tier["Elastic Compute & Microservices"]
        EC2_1["EC2 Web Instance 01\n[cmdb_ci_ec2_instance]"]
        EC2_2["EC2 Web Instance 02\n[cmdb_ci_ec2_instance]"]
        SQS["Transaction Queue\n[cmdb_ci_cloud_queue]"]
        LAMBDA["Settlement Function\n[cmdb_ci_cloud_function]"]
    end

    subgraph Data_Storage["Managed Database & Cloud Storage Tier"]
        RDS["RDS Aurora Multi-AZ Cluster\n[cmdb_ci_cloud_database]"]
        S3["Statement S3 Bucket\n[cmdb_ci_cloud_storage_bucket]"]
    end

    BA -->|Consumes| AS
    AS -->|Depends on| DNS
    DNS -->|Routes to| ALB
    
    ALB -->|Contains| SUB_PUB
    SUB_PUB -->|Contained in| VPC
    VPC -->|Hosted on| DC
    
    ALB -->|Members of| EC2_1
    ALB -->|Members of| EC2_2
    
    EC2_1 -->|Contained in| SUB_PRIV1
    EC2_2 -->|Contained in| SUB_PRIV1
    SUB_PRIV1 -->|Contained in| VPC
    
    EC2_1 -->|Hosted on| DC
    EC2_2 -->|Hosted on| DC
    
    EC2_1 -->|Sends to| SQS
    EC2_2 -->|Sends to| SQS
    
    SQS -->|Triggers| LAMBDA
    LAMBDA -->|Connects to| RDS
    RDS -->|Contained in| SUB_PRIV2
    SUB_PRIV2 -->|Contained in| VPC
    
    LAMBDA -->|Writes to| S3
    AS -->|Depends on| S3
```

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `cmdb_rel_ci` | CI Relationship | Stores the physical, logical, and semantic links between parent and child CIs. |
| `cmdb_rel_type` | CI Relationship Type | Defines directional relationship descriptors (`Hosts::Hosted on`, `Contains::Contained in`). |
| `cmdb_ci_logical_datacenter` | Logical Datacenter | Base table for cloud regions (`cmdb_ci_aws_datacenter`, `cmdb_ci_azure_datacenter`). |
| `cmdb_ci_network` | Cloud Network / VPC | Software-defined virtual private clouds and virtual networks. |
| `cmdb_ci_cloud_subnet` | Cloud Subnet | IP range segments assigned to specific availability zones. |
| `cmdb_ci_lb_application` | Application Load Balancer | Layer 7 load balancers distributing traffic to compute target pools. |
| `cmdb_ci_cloud_database` | Managed Cloud Database | Cloud PaaS databases (RDS Aurora, Azure SQL, Cloud Spanner). |
| `cmdb_ci_cloud_function` | Cloud Function | Serverless execution units (AWS Lambda, Azure Functions). |
| `sa_discovered_service` | Discovered Service | Represents mapped Application Services visible in Dependency Views. |

---

## Step-by-Step Technical Execution Flow: How Relationships are Built

1. **Top-Level Regional Linking:**
   - The Cloud Discovery Pattern queries the Cloud Service Account (`cmdb_ci_cloud_service_account`) and queries active regions.
   - It creates `cmdb_ci_aws_datacenter` records and inserts a `Hosts::Hosted on` relationship between the Service Account and the Datacenter.
2. **Software-Defined Network Scaffolding:**
   - The pattern queries VPCs (`DescribeVpcs`) and Subnets (`DescribeSubnets`).
   - For each VPC, it links: `Datacenter` **Hosts** `VPC`.
   - For each Subnet, it links: `VPC` **Contains** `Cloud Subnet`.
3. **Compute and Network Association:**
   - When discovering EC2 or Azure VM instances, the pattern retrieves the Elastic Network Interface (ENI) metadata.
   - The pattern identifies the subnet ID containing the ENI and creates the link: `Cloud Subnet` **Contains** `EC2 Instance`.
   - Simultaneously, it creates: `Datacenter` **Hosts** `EC2 Instance`.
4. **Load Balancer and Target Group Association:**
   - The load balancer pattern queries target group health descriptions (`DescribeTargetHealth`).
   - It retrieves target instance IDs and creates: `Load Balancer` **Members of** `EC2 Instance`.
5. **IRE Relationship Processing:**
   - All relationships are sent in the IRE JSON payload under the `relations` block:
     ```json
     {
       "parent": 0,
       "child": 1,
       "type": "Contains::Contained in"
     }
     ```
   - IRE evaluates relationship rules to ensure compatibility and writes records to `cmdb_rel_ci`.

---

## Practical Configuration Walkthrough

### Step 1: Inspect Relationship Types in ServiceNow
1. Navigate to **Configuration > Relationships > Suggested Relationships**.
2. Filter by **Base class** = `cmdb_ci_vm_instance`.
3. Verify that valid relationship types include:
   - `Hosted on::Hosts` with parent `cmdb_ci_logical_datacenter`.
   - `Contained in::Contains` with parent `cmdb_ci_cloud_subnet`.
   - `Member of::Members` with parent `cmdb_ci_lb_service`.

### Step 2: Validate Relationships in Dependency Views
1. Navigate to **Discovery > Cloud Discovery > Virtual Machine Instances**.
2. Open any discovered cloud instance record (e.g., an AWS EC2 instance).
3. Click the **Dependency Views** map icon next to the Configuration Item name.
4. Verify the visual hierarchy:
   - Upstream: Datacenter -> VPC -> Subnet.
   - Downstream: Network Adapters, Disks, and Running Processes.

---

## Real-World Troubleshooting Scenario

### The Problem: Orphaned Cloud Databases Severing Service Mapping
**Symptom:** During an automated Cloud Discovery run across an enterprise AWS environment, 45 AWS RDS Aurora database instances are discovered into `cmdb_ci_cloud_database`. However, none of the RDS databases have relationships to their parent VPC or Cloud Subnet. In Dependency Views and Service Mapping, the databases appear floating as disconnected orphans. Consequently, Service Mapping fails to stitch web microservices to the underlying database cluster, and Event Management fails to compute impact during RDS failovers.

**Diagnosis:**
1. Navigate to `discovery_log` and filter by Pattern = `AWS - Relational Database Service (RDS)`.
2. Inspect the Discovery Pattern execution steps in **Pattern Designer**.
3. Step 14 of the pattern executes AWS REST call `rds:DescribeDBSubnetGroups` to match the DB Subnet Group identifier to the discovered `cmdb_ci_cloud_subnet` records in the CMDB.
4. The execution log indicates an error:
   `AWS API Call Failed: 403 Forbidden. User is not authorized to perform: rds:DescribeDBSubnetGroups on resource: * with an explicit deny`
5. The Cloud Security team had updated the IAM `ServiceNowDiscoveryRole` with a restrictive policy that permitted `rds:DescribeDBInstances` but accidentally omitted `rds:DescribeDBSubnetGroups`.
6. Without subnet group metadata, the pattern could not resolve the subnet ARNs to create the `Contained in::Contains` relationship.

**Resolution:**
1. **Update AWS IAM Policy:** Amend the `ServiceNowDiscoveryRole` policy in AWS to explicitly allow the subnet group inspection action:
   ```json
   {
     "Effect": "Allow",
     "Action": [
       "rds:DescribeDBInstances",
       "rds:DescribeDBClusters",
       "rds:DescribeDBSubnetGroups"
     ],
     "Resource": "*"
   }
   ```
2. **Re-execute RDS Discovery Pattern:** Run the RDS Cloud Discovery schedule.
3. The pattern successfully retrieves the subnet group mappings, looks up existing `cmdb_ci_cloud_subnet` records via IRE, and creates the missing `Contained in::Contains` relationships.
4. Dependency Views now shows the complete chain: VPC -> Subnet -> RDS Aurora Cluster, restoring automated Service Mapping traversal.

---

## Best Practices and Antipatterns

### Best Practices
- **Strictly Adhere to Out-of-the-Box Relationship Types:** Always use standard ServiceNow relationship types (`Hosted on::Hosts`, `Contains::Contained in`). Never invent custom relationship types (such as `Runs on` or `Deployed in`) unless certified by enterprise architecture, as custom types break OOTB Service Mapping rules and Event Management impact trees.
- **Maintain Network Hierarchy Integrity:** Ensure that the chain `Datacenter -> VPC -> Subnet -> Instance` is completely unbroken. If subnets are missing, relationship traversal stops, preventing accurate network security analysis.
- **Prune Stale Relationships on Decommission:** When a cloud resource is terminated, ensure that your cloud pattern or CMDB Data Manager job deletes or archives associated `cmdb_rel_ci` records to prevent phantom dependency paths.

### Antipatterns to Avoid
- **Creating Direct Connections Between Disconnected VPCs:** Never create `Connects to` relationships between CIs in different VPCs unless a verified VPC Peering connection, Transit Gateway route, or PrivateLink endpoint exists.
- **Manually Inserting Relationships in Production:** Avoid manually creating relationships via script (`gr.insert()` on `cmdb_rel_ci`) without validating against IRE and Suggested Relationships; manual insertions frequently reverse parent and child roles, turning trees upside down.
- **Modeling Ephemeral Serverless Invocations as Permanent CIs:** Do not create a separate CI for each individual execution instance of a Lambda function or Cloud Run container; model the parent Function/Service entity to prevent billions of dead relationships.
