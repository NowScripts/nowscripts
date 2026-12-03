# Cloud Discovery & Operations

### Introduction

Traditional infrastructure changes slowly. A server is purchased, racked, configured, and kept for years. Cloud infrastructure is different. A developer can create a dozen virtual machines before lunch, delete them after a test, and create a new managed database in another region with a single template.

That speed is valuable, but it creates an operations problem. If the CMDB only knows about on-premises servers, the cloud half of the business is invisible. Costs, ownership, dependencies, and security risks become hard to manage.

**Cloud Discovery and Operations** extends ITOM into public, private, and hybrid cloud environments. It discovers cloud resources through provider APIs, records them in the CMDB, connects them to services, and helps teams monitor and govern them.

In this lesson, you will learn how cloud discovery differs from network discovery, how AWS and Azure discovery work at a high level, and what to watch out for in a hybrid environment.

---

### Lesson overview

This lesson covers:

- Public, private, and hybrid cloud
- Why cloud discovery is different
- Cloud accounts, credentials, and regions
- How AWS and Azure discovery work
- Cloud CIs and relationships
- Tagging and ownership
- Cloud monitoring and cost visibility
- Common cloud discovery problems

---

### Public, private, and hybrid cloud

| Model | What it means | Example |
| --- | --- | --- |
| **Public cloud** | Resources are rented from a provider and shared across customers | AWS, Microsoft Azure, Google Cloud |
| **Private cloud** | Cloud-like automation runs on dedicated infrastructure | VMware private cloud |
| **Hybrid cloud** | Workloads run across both public and private environments | On-premises database plus cloud web tier |

Most large organizations operate in a hybrid reality. Some systems stay on-premises because of latency, regulation, or legacy constraints. Others move to the cloud for flexibility. ITOM must see both sides and understand how they connect.

> [!NOTE]
> "Cloud" does not mean "someone else's problem." The provider manages the physical hardware, but the customer still owns configuration, access, monitoring, patching, and cost for the resources it creates.

---

### Why cloud discovery is different

Network discovery scans IP addresses and connects to devices. Cloud discovery usually works through provider APIs instead.

| On-premises discovery | Cloud discovery |
| --- | --- |
| Scans IP ranges | Queries provider APIs |
| Uses SSH, WMI, or SNMP | Uses cloud service accounts and API tokens |
| Devices are usually long-lived | Resources can be created and destroyed in minutes |
| Network topology is relatively stable | Networks, subnets, and security groups change often |
| Credentials are per-device or per-domain | Credentials are per-account, subscription, or project |

Cloud discovery must handle:

- **Ephemeral resources:** a server may exist for only a few hours.
- **API rate limits:** providers restrict how many requests can be made.
- **Permissions:** the discovery account needs read access to the right services.
- **Multiple accounts and regions:** large organizations have many of both.
- **Tagging quality:** tags often determine ownership and cost allocation.

A network scan that assumes every resource will still exist tomorrow will struggle in a cloud environment.

---

### Cloud accounts and credentials

Before cloud discovery can run, the organization must decide how ServiceNow will authenticate to the provider.

Common patterns include:

- A dedicated read-only service account
- A role that ServiceNow can assume
- A service principal with scoped permissions
- An API key or token stored as a credential

The account should have the minimum permissions needed for discovery. It usually needs to list and read resources, but it should not be able to delete or modify them.

> [!WARNING]
> A cloud discovery credential with broad administrative rights is a major security risk. Use read-only access and scope it to the accounts, subscriptions, or projects that need discovery.

---

### AWS discovery at a high level

AWS discovery typically follows these steps:

1. **Create or choose a service account** with read-only access to the relevant AWS services.
2. **Store the credential** in ServiceNow.
3. **Configure the AWS account and regions** to discover.
4. **Select the MID Server** that will run the discovery.
5. **Run the discovery schedule.**
6. **Review the discovered resources** and their relationships.

The discovery can find resources such as:

- EC2 instances
- VPCs, subnets, and security groups
- Load balancers
- RDS databases
- S3 buckets
- Lambda functions
- ECS and EKS resources

The exact coverage depends on the ServiceNow release and the installed cloud discovery content.

---

### Azure discovery at a high level

Azure discovery follows a similar pattern:

1. **Register an application or service principal** in Azure.
2. **Grant read-only permissions** to the relevant subscriptions or resource groups.
3. **Store the credential** in ServiceNow.
4. **Configure the subscription and regions** to discover.
5. **Select the MID Server** and run the schedule.
6. **Review the discovered resources** and relationships.

Azure discovery can find resources such as:

- Virtual machines
- Virtual networks and subnets
- Load balancers
- Azure SQL databases
- Storage accounts
- App Services
- Kubernetes services

As with AWS, the goal is to bring cloud resources into the same CMDB and service model as on-premises infrastructure.

---

### Cloud CIs and relationships

Discovered cloud resources become CIs in the CMDB, often in cloud-specific classes.

Relationships matter as much in the cloud as on-premises. Examples:

- A virtual machine **runs in** a subnet.
- A subnet **belongs to** a virtual network.
- A load balancer **routes traffic to** a virtual machine.
- An application service **depends on** a managed database.
- A cloud resource **is owned by** a business unit.

These relationships let ServiceNow answer questions such as:

- Which business services depend on this cloud account?
- If this subnet is misconfigured, which applications are affected?
- Which resources are not linked to an owner?
- Which cloud databases are outside the standard backup policy?

Cloud resources that are not related to a service are still worth tracking, but they provide much less operational value.

---

### Tagging and ownership

Cloud providers use **tags** (AWS) or **labels** (Azure and Google Cloud) to attach metadata to resources. Common tags include:

- `owner`
- `environment`
- `application`
- `cost-center`
- `data-classification`

Good tagging makes cloud operations manageable. It supports:

- Cost allocation
- Ownership and support routing
- Security and compliance reporting
- Service mapping
- Lifecycle management

Poor tagging creates orphaned resources, unclear ownership, and cost surprises. Discovery can collect tags, but it cannot fix a tagging standard by itself. The organization needs a policy and a way to enforce it.

> [!TIP]
> Start with a small set of mandatory tags, such as owner, environment, application, and cost center. A short standard that people follow is better than a long standard that nobody uses.

---

### Cloud monitoring and operations

Cloud discovery is only one part of cloud operations. Teams also need to monitor:

- **Availability:** are the resources running and reachable?
- **Performance:** are latency, CPU, memory, and connections within target?
- **Cost:** which resources are consuming budget?
- **Security:** are storage buckets public? Are security groups too open?
- **Compliance:** are resources tagged, backed up, and patched?

ServiceNow can integrate with cloud monitoring services and third-party tools. Events from those tools flow into Event Management, where they are correlated with cloud CIs and services.

Cloud operations also benefits from automation:

- Stop non-production resources outside working hours.
- Tag resources that are missing required metadata.
- Alert on public storage buckets.
- Create incidents when a critical cloud service is unhealthy.
- Route cost anomalies to the right owner.

---

### Common cloud discovery problems

| Symptom | Likely cause | What to check |
| --- | --- | --- |
| No resources found | Wrong account, region, or permissions | Credential, account ID, subscription, region, discovery logs |
| Some services missing | Discovery content not installed or permissions too narrow | Installed cloud content, IAM policy, service support |
| Duplicate cloud CIs | Weak identification rules | IRE rules, resource IDs, tags |
| Resources appear and disappear | Ephemeral workloads | Discovery frequency, lifecycle policy, expected behavior |
| Orphaned resources | Missing tags or ownership data | Tagging policy, CI ownership fields |
| API throttling | Too many requests or too many regions at once | Schedule scope, concurrency, provider limits |
| Relationships missing | Network or dependency data not collected | Discovery pattern, cloud content, service map |

Cloud discovery should be tuned like any other discovery schedule: start with one account and one region, verify the results, then expand.

---

### A real-world example

A company runs its web tier in AWS and its customer database in a private data center.

1. Cloud discovery finds the AWS account's VPC, subnets, load balancer, and six EC2 instances.
2. Service Mapping shows that the load balancer routes traffic to the EC2 instances, which connect to the on-premises database.
3. The CMDB links the cloud resources to the "Customer Portal" business service.
4. Event Management receives an alert that one EC2 instance is failing health checks.
5. Impact analysis shows that the load balancer has five healthy instances, so the service is degraded but not down.
6. Automation removes the unhealthy instance from the load balancer and opens an incident for the engineering team.

The company can see and manage the hybrid service because cloud and on-premises data live in the same model.

---

### Try it yourself

Think about a cloud service you use, such as a personal project, a school account, or a work environment.

Write down:

1. One resource that is probably running in the cloud
2. One tag you would require for ownership
3. One relationship that would be useful to record
4. One monitoring signal that would show a problem
5. One automated action that would be safe to run

If you have access to a cloud free tier, explore the resource list and notice how many resources exist without clear ownership tags.

---

### Knowledge check

<details>
<summary>1. How does cloud discovery differ from network discovery?</summary>

Cloud discovery usually queries provider APIs rather than scanning IP ranges. It uses cloud service accounts and tokens, handles ephemeral resources, and must respect API rate limits. Network discovery connects to devices using protocols such as SSH, WMI, and SNMP.

</details>

<details>
<summary>2. Why should cloud discovery credentials be read-only?</summary>

Discovery only needs to list and read resources. Read-only access reduces the risk of accidental or malicious changes. A discovery account with administrative rights could delete or modify critical infrastructure if compromised.

</details>

<details>
<summary>3. Why are tags important in cloud operations?</summary>

Tags attach metadata such as owner, environment, application, and cost center to cloud resources. They support cost allocation, ownership, security, compliance, service mapping, and lifecycle management.

</details>

<details>
<summary>4. What is a hybrid cloud environment?</summary>

A hybrid cloud environment combines public cloud, private cloud, or on-premises infrastructure. Workloads may span both, and ITOM must discover and relate resources across the boundary.

</details>

<details>
<summary>5. What should you do before expanding cloud discovery to every account and region?</summary>

Start with one account and one region. Verify credentials, permissions, discovered resources, relationships, and CMDB quality. Then expand gradually while monitoring API usage, performance, and data quality.

</details>

---

### Key takeaways

- Cloud discovery uses provider APIs and cloud credentials rather than network scans.
- Public, private, and hybrid clouds require a shared CMDB and service model.
- Read-only, scoped credentials are essential.
- Tags and labels provide ownership, cost, and compliance context.
- Cloud resources are ephemeral, so discovery frequency and lifecycle handling matter.
- Cloud operations includes monitoring, cost, security, and automation, not just inventory.
- Start small, verify, and expand.

---

### What's next

In the next lesson, you will learn how to act on what ITOM discovers and monitors. You will see how Flow Designer, IntegrationHub, MID Servers, approvals, and error handling combine to automate safe operational work.

---

### Additional resources

- [ServiceNow documentation: Cloud Discovery](https://docs.servicenow.com/)
- [ServiceNow documentation: Cloud Operations](https://docs.servicenow.com/)
- [ServiceNow Community: Cloud ITOM](https://www.servicenow.com/community/)
