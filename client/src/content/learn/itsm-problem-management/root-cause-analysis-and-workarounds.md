---
title: "Root Cause Analysis (RCA) & Workarounds"
description: "Master structured RCA methodologies (5 Whys, Ishikawa Fishbone, Kepner-Tregoe), authoring effective workarounds, and managing the Known Error Database (KEDB) in ServiceNow Knowledge Management."
module: "Problem Management"
level: "Intermediate"
estimatedTime: 45
---

# Root Cause Analysis (RCA) & Workarounds

## Learning Objectives
By completing this lesson, you will be able to:
- Understand the formal definition of Root Cause Analysis (RCA) and distinguish between symptoms, triggers, and fundamental root causes.
- Apply industry-standard RCA methodologies including the **5 Whys**, **Ishikawa (Fishbone) Diagram**, and **Kepner-Tregoe Is / Is Not Analysis**.
- Formulate, document, and broadcast effective temporary **Workarounds** from Problem records to linked Incident records using ServiceNow out-of-the-box (OOTB) actions.
- Understand the architecture of the **Known Error Database (KEDB)** in ServiceNow and how it integrates with the Knowledge Base (`kb_knowledge`).
- Configure and execute the end-to-end workflow of generating a Known Error Article from a Problem record to deflect recurring service desk tickets.
- Implement governance controls around risk acceptance when permanent fixes are commercially or technically unviable.
- Master CIS-ITSM exam topics covering RCA workflows, Knowledge Base integration, and known error lifecycles.

---

## 1. What is Root Cause Analysis (RCA)?

In IT systems, failures rarely occur due to a single isolated event. Instead, an outage is usually the visible outcome of a complex chain reaction:

```
+-------------------------------------------------------------------------------------------------+
|                                 THE ANATOMY OF A SYSTEM DISRUPTION                              |
+-------------------------------------------------------------------------------------------------+
  [Symptom]               -> Users receive HTTP 504 Gateway Timeout during checkout.
     ^
  [Immediate Trigger]     -> Database server connection pool saturated at 100% capacity.
     ^
  [Contributing Factor]  -> Heavy analytical query executed during peak sales window without index.
     ^
  [ROOT CAUSE]            -> Lack of query timeout configurations and missing release gate 
                             governance for reporting services accessing production OLTP databases.
+-------------------------------------------------------------------------------------------------+
```

- **Symptom:** The observable manifestation of failure experienced by users (e.g., slow loading, error modal).
- **Trigger:** The specific event that ignited the failure (e.g., surge in traffic, scheduled cron job execution).
- **Contributing Factors:** Environmental or architectural conditions that exacerbated the failure (e.g., undersized virtual memory, network latency).
- **Root Cause:** The fundamental, systemic, or design defect that, if eliminated, permanently prevents the recurrence of the problem across the entire service lifecycle.

> [!NOTE]
> The primary objective of Root Cause Analysis is **not** to assign personal blame to individual engineers. Mature RCA focuses on systemic vulnerabilities, software bugs, design flaws, documentation gaps, and automated testing deficiencies.

---

## 2. Structured RCA Methodologies

Top engineering organizations do not rely on guesswork or chaotic brainstorming. They employ formal RCA frameworks:

### Methodology 1: The 5 Whys Technique
Developed by Sakichi Toyoda for the Toyota Production System, the 5 Whys is an iterative interrogative technique that peels away layers of symptoms to expose the underlying procedural or design flaw.

```mermaid
flowchart TD
    S[Outage: E-Commerce Web Cluster Crashed] --> W1[Why 1: Web servers ran out of physical disk space?]
    W1 --> W2[Why 2: Nginx access logs grew to 450 GB overnight?]
    W2 --> W3[Why 3: Log rotation script failed to execute at 00:00 UTC?]
    W3 --> W4[Why 4: Script permissions were stripped during OS hardening patch?]
    W4 --> W5[Why 5: Ansible hardening playbook lacked validation test for logrotate cron?]
    W5 --> RC[ROOT CAUSE: Missing automated CI/CD pipeline integration test for OS configuration playbooks.]
```

#### Real-World Application:
1. **Why 1:** Why did the web cluster crash? &rarr; *The `/var/log` partition ran out of disk space.*
2. **Why 2:** Why did disk space fill up? &rarr; *Nginx access log files grew to 450 GB without compression.*
3. **Why 3:** Why were logs not compressed? &rarr; *The scheduled `logrotate` service failed with a permission denied error.*
4. **Why 4:** Why did `logrotate` lose permissions? &rarr; *A security hardening script executed yesterday reset file ownership on `/etc/cron.daily`.*
5. **Why 5:** Why did the hardening script break cron permissions? &rarr; *The automation playbook had not been tested in staging against non-root cron jobs.*
- **Permanent Fix:** Add an automated validation step in the Ansible deployment pipeline to verify cron directory permissions before promoting configuration baselines to production.

---

### Methodology 2: The Ishikawa (Fishbone) Diagram
When an outage involves multifaceted, cross-functional failures across infrastructure, software, and human operations, the **Ishikawa Diagram** categorizes causes into six distinct domains:

```
 TECHNOLOGY / HARDWARE                   SOFTWARE / CODE                  PEOPLE / SKILLS
         \                                      \                                \
          \-- RAID Controller Flap               \-- Unindexed SQL Query          \-- Junior Admin on Call
           \                                      \                                \
            \--------------------------------------\--------------------------------\
                                                                                     |===> [CUSTOMER OUTAGE]
            /--------------------------------------/--------------------------------/
           /                                      /                                /
          /-- Backup Script Ran at Noon          /-- Missing Release Approval     /-- Ambiguous Runbook
         /                                      /                                /
     ENVIRONMENT                            PROCESS                           MEASUREMENT / ALERTS
```

| Fishbone Category | Enterprise IT Focus Area | Sample Investigation Question |
| :--- | :--- | :--- |
| **Software / Code** | Application logic, microservices, libraries, SQL queries. | Was there a memory leak, race condition, or unhandled exception in recent commits? |
| **Technology / Hardware**| Physical servers, hypervisors, SAN storage, switches. | Did a physical NIC experience frame errors or packet drops? |
| **Process** | Change control, release governance, testing protocols. | Was this deployment approved through CAB, and did it pass staging automated regression? |
| **People** | Training, documentation, handoff procedures, cognitive load. | Did the on-call engineer possess the required access keys and runbooks? |
| **Environment** | Cloud regions, power cooling, external third-party APIs. | Did the third-party payment vendor API suffer regional packet loss? |
| **Measurement / Monitoring**| Datadog/Dynatrace alerts, thresholds, log telemetry. | Why did CPU alerts fail to fire before the hypervisor crashed? |

---

### Methodology 3: Kepner-Tregoe Problem Analysis (Is / Is Not)
When an issue is intermittent or affects only a subset of users, the Kepner-Tregoe matrix systematically narrows down variances by comparing what **is** happening against what **could be happening but is not**:

| Dimension | IS (Observed Condition) | IS NOT (Expected but Absent) | Distinguishing Variance |
| :--- | :--- | :--- | :--- |
| **What** | Slow search latency (> 12 sec). | Complete connection drops (0 errors). | CPU is normal, but search queries are blocking. |
| **Where** | London Datacenter (Cluster A). | Dallas Datacenter (Cluster B). | Cluster A runs Elasticsearch v8.2; Cluster B runs v7.17. |
| **When** | Between 08:00 and 10:00 GMT. | Afternoon or weekend hours. | Aligns exactly with European morning market open. |
| **Extent** | Affects only VIP Institutional Accounts. | Standard retail consumer accounts. | VIP accounts query custom 10-year historical portfolio datasets. |

**Immediate Root Cause Deduction:** Elasticsearch v8.2 has an unoptimized index-caching mechanism when querying deep historical partitions during high-concurrency market open times.

---

## 3. Authoring and Communicating Workarounds

A **Workaround** is a documented procedure or alternative path that reduces or eliminates the impact of an incident or problem for which a full root-cause permanent fix is not yet available.

```
       +--------------------------------------------------------------+
       |               PROBLEM IN "ROOT CAUSE ANALYSIS"               |
       |  (Root cause identified, but permanent code patch takes 3w)  |
       +--------------------------------------------------------------+
                                       |
                                       v
       +--------------------------------------------------------------+
       |             ENTER WORKAROUND IN PROBLEM RECORD               |
       |  "Restart container via pod recycle script every 4 hours"    |
       +--------------------------------------------------------------+
                                       |
                                       v
       +--------------------------------------------------------------+
       |               CLICK "COMMUNICATE WORKAROUND"                 |
       +--------------------------------------------------------------+
                 /                                         \
                v                                           v
+-------------------------------+           +-------------------------------+
|  ALL LINKED ACTIVE INCIDENTS  |           |     KNOWLEDGE BASE (KEDB)     |
| - Workaround text copied to   |           | - Known Error article drafted |
|   Work Notes/Customer Comments|           |   for Tier 1 Support Desk     |
| - Service Desk alerts active  |           |   and End-User Portal search  |
+-------------------------------+           +-------------------------------+
```

### Qualities of a High-Quality Workaround:
1. **Actionable & Specific:** Includes exact commands, URLs, or UI paths rather than vague suggestions like *"restart the machine"*.
2. **Safety Warnings:** Discloses side effects (e.g., *"This action terminates active sessions for up to 30 seconds"*).
3. **Target Audience Alignment:** Clear enough for Tier 1 Service Desk technicians or end users to execute independently.

### The OOTB "Communicate Workaround" Engine
In ServiceNow, when a technician enters instructions into the `workaround` field on the `problem` table and clicks the **Communicate Workaround** UI Action:
- A server-side script (`ProblemStateUtils` or associated Business Rules) iterates across all active records in the `incident` table where `problem_id` equals the current Problem sys_id.
- The contents of the `workaround` field are appended to the Incident's **Work notes** (or comments, depending on configuration properties).
- This ensures Service Desk agents handling incoming calls have instant access to mitigate user distress without having to manually inspect the Problem table.

---

## 4. The Known Error Database (KEDB) & Knowledge Integration

In ITIL, a **Known Error** is defined as a problem that has an identified root cause and a documented workaround, but has not yet been permanently fixed.

### ServiceNow KEDB Architecture
In ServiceNow, the Known Error Database is not a separate disconnected tool; it is directly integrated into the core **Knowledge Management** architecture (`kb_knowledge`).

```
                    +--------------------------------+
                    |        problem (PRB)           |
                    | State: Root Cause Analysis     |
                    | Root Cause: Documented         |
                    | Workaround: Documented         |
                    +--------------------------------+
                                   |
                                   v  (Click 'Create Known Error article')
                    +--------------------------------+
                    |    kb_knowledge Table          |
                    | Knowledge Base: IT Knowledge   |
                    | Article Type: Known Error      |
                    | Number: KB0010992              |
                    +--------------------------------+
                               /              \
                              v                v
                 +-------------------+   +--------------------+
                 | Service Desk View |   |   Portal Search    |
                 | (Agent Workspace) |   | (Employee Center)  |
                 +-------------------+   +--------------------+
```

### Key Fields Mapped from Problem to Known Error Article:

| Problem Field (`problem`) | Known Error Field (`kb_knowledge`) | Operational Purpose |
| :--- | :--- | :--- |
| `short_description` | `short_description` | Searchable summary of the known error symptoms. |
| `cmdb_ci` | `configuration_item` | Links the knowledge article to the affected CI in the CMDB. |
| `root_cause_summary` | `cause` | Explains why the system behaves aberrantly. |
| `workaround` | `workaround` | Step-by-step instructions for agents/users to bypass the bug. |
| `number` | `source` | Stores the parent Problem reference (e.g., `PRB0001050`). |

### Publication & Deflection Flow:
1. When the Problem Coordinator clicks **Create Known Error article**, a draft article is created in the Knowledge Base configured in system properties (`glide.knowman.task_kb`).
2. The article enters the standard Knowledge Approval workflow.
3. Once approved and published:
   - **Service Desk Deflection:** When agents type keywords in Incident short descriptions, ServiceNow Contextual Search surfaces the Known Error article, enabling instant workaround application with one click.
   - **Self-Service Deflection:** If marked public/available to end users, employees searching the Employee Center portal can self-mitigate their issue without submitting a ticket!

---

## 5. Step-by-Step Hands-On Guide: From RCA to Known Error Publication

### Step 1: Document RCA and Workaround
1. Open active problem `PRB0002140` in state `Root Cause Analysis`.
2. Scroll to the **Analysis** tab.
3. In **Root Cause Summary**, enter:
   ```text
   A thread deadlock occurs in the PDF Export engine when generating reports 
   containing high-resolution SVG images exceeding 4000x4000 pixels.
   ```
4. In **Workaround**, enter:
   ```text
   WORKAROUND:
   Instruct users to export reports in XLSX format, or compress embedded 
   SVG graphics to PNG format (max 1920x1080) prior to initiating PDF generation.
   ```
5. Click **Save** on the form header.

### Step 2: Broadcast Workaround to Active Incidents
1. Click the **Communicate Workaround** button in the form header.
2. Observe the info message: *"Workaround has been communicated to linked incidents."*
3. Check the **Incidents** related list: All 14 child incidents now reflect the workaround in their activity streams.

### Step 3: Generate the Known Error Article
1. In the Problem form header, click the Related Link: **Create Known Error article**.
2. A new `kb_knowledge` record opens in draft state:
   - Notice that the Problem number, Short Description, CI, Root Cause, and Workaround have pre-populated automatically.
3. Set **Knowledge Base** = `IT Internal Support`.
4. Click **Publish** (or submit for review depending on your governance policy).

---

## 6. Real-World Enterprise Scenario

### Healthcare Portal: The Prescription PDF Generation Deadlock
**Context:** A national telehealth network experienced widespread clinician complaints: Doctors could not download patient prescription summaries between 08:30 and 09:30 on Monday mornings. Over 180 incident tickets flooded the Service Desk.

**RCA Investigation:**
1. A Problem Coordinator gathered the lead software engineer and infrastructure admin.
2. Using the **5 Whys**, the team discovered:
   - Why 1: PDF generation service timed out.
   - Why 2: CPU utilization on microservice pod spiked to 100%.
   - Why 3: 45 clinicians clicked "Download All Patient History" simultaneously.
   - Why 4: The microservice spun up an unconstrained child thread for every single page without thread pooling.
   - Why 5: The open-source PDF rendering library had not been updated since 2021.
3. **The Workaround:**
   - The team set up an automated Kubernetes CronJob to scale the PDF pod replicas from 2 to 12 between 08:00 and 10:00 every Monday.
   - Published Known Error article `KB0032001` instructing clinicians to filter patient histories by current year only.
4. **Permanent Remediation:**
   - Normal Change Request raised to upgrade the rendering library and enforce an asynchronous queue via Apache Kafka.
5. **Result:** Zero Monday morning timeouts recorded for the remainder of the clinical year.

---

## 7. Best Practices & Enterprise Anti-Patterns

### Best Practices
- **Standardize Workaround Formatting:** Enforce consistent structure: (1) Symptoms, (2) User Impact, (3) Exact Step-by-Step Bypass Steps, (4) Warnings/Limitations.
- **Review KEDB Articles upon Problem Closure:** When a Problem record moves to `Closed` (permanent fix deployed), ensure the associated Known Error article is retired or updated to state that the defect has been solved in Release X.Y.Z.
- **Quantify Workaround Overhead:** If a workaround requires manual administrative labor (e.g., manual script execution every morning), calculate the labor cost to justify prioritizing the permanent Change Request.

### Common Anti-Patterns
- ❌ **The "Vague Root Cause" Anti-pattern:** Closing RCA with generic entries such as *"Server rebooted"*, *"Network glitch"*, or *"User error"*. These describe triggers or actions, not systemic root causes.
- ❌ **Stale Known Error Articles:** Leaving hundreds of legacy Known Error articles published in the portal years after the underlying software versions were retired, confusing end users.
- ❌ **Workaround Without Safety Validation:** Publishing workarounds that bypass corporate security controls (e.g., instructing users to *"disable Windows Firewall"* or *"grant Everyone read/write access"*).

---

## 8. Review & Certification Practice Questions

### Question 1 (CIS-ITSM Knowledge Integration)
**What happens when a Problem Coordinator clicks the "Create Known Error article" related link on an active Problem record in baseline ServiceNow?**
- A) A PDF export of the Problem form is emailed to all Incident callers.
- B) A new Knowledge record (`kb_knowledge`) is generated with pre-populated fields mapped from the Problem record (such as Workaround, Cause, and CI).
- C) The Problem record is instantly closed and archived.
- D) The Problem is converted into a Change Request.

*Correct Answer: B*  
*Explanation:* The out-of-the-box ServiceNow Known Error integration creates a new record in `kb_knowledge`, mapping the Problem's technical findings (`workaround`, `root_cause_summary`, `cmdb_ci`, etc.) into structured article fields for approval and search indexing.

---

### Question 2 (RCA Methodology)
**Which Root Cause Analysis technique is most suitable when an engineering team needs to categorize a complex outage across multiple organizational dimensions including Software, Hardware, Process, People, and Environment?**
- A) 5 Whys Analysis
- B) Ishikawa (Fishbone) Diagram
- C) Linear Regression Modeling
- D) Critical Path Method (CPM)

*Correct Answer: B*  
*Explanation:* The Ishikawa (Fishbone) diagram provides a structured visual taxonomy categorizing potential causal factors across major operational branches (People, Process, Technology, Software, Environment, Measurement).

---

### Question 3 (Workaround Governance)
**What is the operational purpose of clicking the "Communicate Workaround" UI Action on a ServiceNow Problem record?**
- A) It sends an SMS blast to executive management.
- B) It copies the workaround text to all active child Incidents linked to the Problem, updating work notes and informing resolving agents.
- C) It triggers a CAB approval workflow in Change Management.
- D) It automatically restarts the impacted Configuration Item in the CMDB.

*Correct Answer: B*  
*Explanation:* The "Communicate Workaround" action allows the Problem Coordinator to immediately push verified workaround details down to all related open incidents, giving Service Desk agents immediate relief instructions for end users.
