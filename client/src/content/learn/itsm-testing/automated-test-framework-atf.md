---
title: "Automated Test Framework (ATF) in ServiceNow ITSM"
description: "Master ServiceNow ATF architecture: Test Suites, Test Steps, Server vs. UI runners, automated rollback mechanisms, and automated test design for ITSM applications."
lastUpdated: "2026-10-11"
---

# Automated Test Framework (ATF) in ServiceNow ITSM

The **Automated Test Framework (ATF)** is ServiceNow's native, out-of-the-box regression test automation engine. ATF enables developers and quality engineers to design, execute, and report automated tests directly within the Now Platform without third-party tools like Selenium or Cypress, while offering platform-native capabilities like **automatic database rollbacks** and **persona impersonation**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ATF ARCHITECTURE HIERARCHY                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  Test Suite (sys_atf_test_suite)                                            │
│    ├── Child Test Suite: Incident Lifecycle Suite                           │
│    │     ├── Test 1: P1 Incident Escalation & Notification                  │
│    │     │     ├── Step 1: Impersonate (Beth Anglin - Service Desk)         │
│    │     │     ├── Step 2: Open a New Form (incident)                       │
│    │     │     ├── Step 3: Set Field Values (Caller, Urgency, Impact, Short)│
│    │     │     ├── Step 4: Click a UI Action (Submit)                       │
│    │     │     └── Step 5: Record Validation (Verify State & Assignment)    │
│    │     └── Test 2: Incident On-Hold & SLA Pause Validation                │
│    └── Child Test Suite: Change Approval & CAB Suite                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. ATF Architecture & Data Model

ATF stores all configurations, test steps, suites, and results within dedicated system tables (`sys_atf_*`). Understanding this schema is vital for building reusable test frameworks and troubleshooting pipeline failures.

### Key ATF Schema Tables

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sys_atf_test_suite` | Test Suite | Hierarchical groupings of related tests (e.g., "ITSM Core Regression", "Service Catalog Regression"). Can contain sub-suites. |
| `sys_atf_test` | Test | An executable test case consisting of an ordered sequence of test steps. |
| `sys_atf_step` | Test Step | An individual operation within a test (e.g., Impersonate, Set Field Values, Click UI Action). |
| `sys_atf_step_config` | Test Step Config | The foundational definition that defines what an individual step can do, including inputs, outputs, and execution script. |
| `sys_atf_test_result` | Test Result | Stores historical execution telemetry: pass/fail status, execution duration, failure reasons, and screenshots. |
| `sys_atf_suite_result` | Suite Result | Aggregated execution report for all tests and child suites executed during a test run. |

```mermaid
erDiagram
    sys_atf_test_suite ||--o{ sys_atf_test_suite_test : contains
    sys_atf_test ||--o{ sys_atf_test_suite_test : mapped_by
    sys_atf_test ||--|{ sys_atf_step : contains
    sys_atf_step_config ||--|{ sys_atf_step : defines
    sys_atf_test ||--o{ sys_atf_test_result : generates
    sys_atf_test_suite ||--o{ sys_atf_suite_result : generates
```

---

## 2. Server-Side vs. UI-Side Test Steps

ATF organizes test steps into two primary operational categories: **Server-side** steps and **UI (Client-side)** steps.

```
┌───────────────────────────────────────┬───────────────────────────────────────┐
│           SERVER-SIDE TESTS           │             UI-SIDE TESTS             │
├───────────────────────────────────────┼───────────────────────────────────────┤
│ • Headless, ultra-fast execution      │ • Requires Client Test Runner (CTR)   │
│ • Runs directly in the Rhino/Worker   │ • Renders DOM elements in browser     │
│ • Tests Business Rules, Flows, APIs   │ • Tests UI Policies, Client Scripts   │
│ • Validates table records & scripts   │ • Tests form layout, mandatory fields │
│ • Can execute in background schedules │ • Captures full visual screenshots    │
└───────────────────────────────────────┴───────────────────────────────────────┘
```

### Detailed Comparison

| Characteristic | Server-Side Steps | UI Client-Side Steps |
| :--- | :--- | :--- |
| **Execution Speed** | Extremely fast (milliseconds per step). | Slower (seconds per step due to DOM render & animations). |
| **Runner Requirement** | No browser needed; runs completely on the ServiceNow application node. | Requires an active browser session with the **Client Test Runner (CTR)** open. |
| **Primary Step Types** | - `Record Insert`, `Record Update`, `Record Query`<br>- `Run Server Side Script`<br>- `REST Inbound Request` | - `Open a New Form`, `Open an Existing Record`<br>- `Set Field Values`, `Field Values Validation`<br>- `Click a UI Action`, `Click Component (Workspace)` |
| **Rollback Capability** | Automatically rolls back all database modifications. | Automatically rolls back database modifications created via form submissions. |
| **Best Used For** | SLA calculations, business rules, script includes, integration payloads, flow execution. | Visual validation, client scripts, workspace forms, catalog item variable cascades. |

---

## 3. The Client Test Runner (CTR) and Headless Execution

When executing UI-based tests, ATF needs a real browser engine to render HTML, evaluate client scripts, and fire DOM events.

```mermaid
sequenceDiagram
    autonumber
    participant Sched as ATF Scheduler / CI-CD Pipeline
    participant Inst as ServiceNow Node (Server)
    participant CTR as Client Test Runner (Chrome / Edge / Headless)

    Sched->>Inst: Trigger Test Suite (sys_id: abc)
    Inst->>CTR: Dispatch Next UI Step via WebSocket/Poller
    activate CTR
    CTR->>CTR: Render Incident Form DOM
    CTR->>CTR: Evaluate onChange Client Script & UI Policy
    CTR->>CTR: Take Failure Screenshot (if step fails)
    CTR-->>Inst: Report Step Result (Status: PASS, Duration: 1.2s)
    deactivate CTR
    Inst->>Inst: Execute Server-side Record Validation Step
    Inst->>Inst: Trigger Automated DB Rollback
```

### Headless Browser Execution in CI/CD
In modern DevOps pipelines (GitHub Actions, Azure DevOps, GitLab CI), tests cannot wait for an engineer to open a browser manually. ServiceNow supports **Headless Client Test Runners** using Docker:
- Run containerized **Puppeteer** or **Playwright** chromium images.
- Connect the headless container to the ServiceNow instance test runner endpoint:
  ```
  https://<instance-name>.service-now.com/atf_test_runner.do
  ```
- Trigger automated test runs via the **ServiceNow CI/CD REST API** (`/api/sn_cicd/test_suite/run`).

---

## 4. The ATF Automatic Rollback Engine

One of ATF's most powerful enterprise capabilities is **Automated Test Rollback**. Any records created, updated, or deleted during an ATF test run are tracked and automatically reverted when the test completes or aborts.

### How Rollback Works
1. When a test initiates, the platform assigns a unique **Execution Tracker** session ID.
2. Every database write (`sys_audit`, database transactions) associated with the test tracker is logged to temporary rollback buffers.
3. Upon test completion, the rollback engine executes an inverted transaction list, restoring modified fields and deleting inserted records.

### What Rolls Back vs. What Does NOT Roll Back

| Operation | Rolled Back Automatically? | Explanation / Mitigation |
| :--- | :---: | :--- |
| **Incident / Task Records** | **YES** | All table row inserts and updates are purged/reverted. |
| **Related Records (SLAs, Metrics)** | **YES** | `task_sla` and `metric_instance` records generated by business rules are removed. |
| **Outbound Emails (`sys_email`)** | **NO** | Emails generated to the queue are **not** undone. In non-prod instances, **Email Sending must be disabled** (`glide.email.smtp.active = false`). |
| **External REST/SOAP Calls** | **NO** | If a Business Rule calls an external payment gateway or external JIRA endpoint, ServiceNow cannot rollback external databases. Use **Mock Endpoints**. |
| **System Properties (`sys_properties`)** | **NO** | Changes to global system properties persist! Never alter system properties directly within ATF steps. |

---

## 5. Step-by-Step Walkthrough: Building an Incident ATF Test

Let us configure an end-to-end ATF test that validates high-priority incident triage, assignment, and SLA initiation.

### Scenario: High-Priority Network Outage Test
- **Goal:** Verify that when a Service Desk agent creates an Incident with Category = *Network*, Impact = *1*, Urgency = *1*, the Priority calculates to *1 - Critical*, auto-assigns to *Network Infrastructure*, and attaches a P1 SLA.

```mermaid
flowchart TD
    S1["Step 1: Impersonate User<br>(beth.anglin)"] --> S2["Step 2: Open a New Form<br>(Table: incident)"]
    S2 --> S3["Step 3: Set Field Values<br>(Caller, Category, Impact, Urgency, Short Description)"]
    S3 --> S4["Step 4: Field Values Validation<br>(Assert Priority == '1 - Critical')"]
    S4 --> S5["Step 5: Click a UI Action<br>(Submit)"]
    S5 --> S6["Step 6: Record Validation (Server)<br>(Verify Assignment Group == 'Network')"]
    S6 --> S7["Step 7: Record Query (Server)<br>(Query task_sla where task == Step 5 record)"]
```

### Detailed Step Configuration

#### Step 1: Impersonate User
- **Step Config:** `Impersonate (Server)`
- **User:** Select `Beth Anglin` (has `itil` role).
- *Purpose:* Ensures test runs under authentic security context without admin privileges.

#### Step 2: Open a New Form
- **Step Config:** `Open a New Form (UI)`
- **Table:** `Incident [incident]`
- **View:** `Default view` (or `Service Operations Workspace`).

#### Step 3: Set Field Values
- **Step Config:** `Set Field Values (UI)`
- **Table:** `Incident [incident]`
- **Field Values:**
  - `Caller` = `Fred Luddy`
  - `Category` = `Network`
  - `Impact` = `1 - High`
  - `Urgency` = `1 - High`
  - `Short description` = `Core Data Center Switch Failure - ATF Automated Test`

#### Step 4: Validate Field Values (Client-Side Assertion)
- **Step Config:** `Field Values Validation (UI)`
- **Table:** `Incident [incident]`
- **Conditions:**
  - `Priority` = `1 - Critical` *(Validates Priority Lookup Rules matrix without saving yet).*

#### Step 5: Click a UI Action
- **Step Config:** `Click a UI Action (UI)`
- **Table:** `Incident [incident]`
- **UI Action:** `Submit`
- *Outcome:* The browser submits the form. Database record is inserted and captured by rollback tracker.

#### Step 6: Server Record Validation
- **Step Config:** `Record Validation (Server)`
- **Table:** `Incident [incident]`
- **Record:** Reference output from **Step 5: Click a UI Action -> Record**
- **Conditions:**
  - `State` = `In Progress` (or `New` based on organization rules)
  - `Assignment group` = `Network`
  - `Active` = `true`

#### Step 7: Validate SLA Attachment
- **Step Config:** `Record Query (Server)`
- **Table:** `Task SLA [task_sla]`
- **Conditions:**
  - `Task` = `{{Step 5: Click a UI Action.Record}}`
  - `SLA definition` = `Priority 1 Resolution (1 Hour)`
  - `Stage` = `In Progress`
- **Enforce count:** `At least 1`

---

## 6. When to Automate vs. When to Test Manually

Attempting to automate 100% of tests results in bloated maintenance costs. Apply this decision framework:

```
                      Is this workflow tested frequently
                           (every sprint / upgrade)?
                                   │
                   ┌───────────────┴───────────────┐
                  YES                              NO
                   │                               │
       Does it have stable logic         Perform Exploratory /
       and clear assertions?               Manual Testing
                   │
           ┌───────┴───────┐
          YES              NO
           │               │
      AUTOMATE IN ATF    Keep Manual until UI/Rules Stabilize
```

### Automation Feasibility Matrix

| Test Candidate | Recommendation | Justification |
| :--- | :---: | :--- |
| **Core Incident / Change / Problem Lifecycles** | **Automate (ATF)** | Critical business path; executed after every patch and upgrade; highly stable logic. |
| **Catalog Items with complex scripts** | **Automate (ATF)** | High regression risk; variable cascading and pricing rules must remain unbroken. |
| **Brand new prototype UI or Portal widget** | **Manual** | UI changes frequently during design phases; high automation maintenance churn. |
| **Multi-system third-party SSO & SAML handshakes** | **Manual / Hybrid** | External Identity Providers cannot be easily impersonated or rolled back automatically in ATF. |
| **Accessibility (WCAG 2.1) & Visual Design** | **Manual / Specialized** | Requires human perception, screen-readers, and specialized visual audit tools. |

---

## 7. Common ATF Pitfalls & Best Practices

> [!TIP]
> **Best Practice 1: Prefer Server Steps over UI Steps Whenever Possible**
> If your goal is to test that a Business Rule sets `assignment_group` when `category` changes, do **not** open a browser form. Use a **Record Insert (Server)** step. Server steps execute in 50ms versus 6 seconds for a UI step, reducing suite execution times by 90%.

> [!WARNING]
> **Anti-Pattern 2: Hardcoding Dates in Step Conditions**
> Avoid steps asserting: `Planned Start Date = 2026-10-15`. Hardcoded dates inevitably expire, causing test failures. Instead, use relative conditions (e.g., `Planned Start Date is today` or use **Run Server Side Script** to dynamically inject `gs.daysAgo(-1)`).

> [!IMPORTANT]
> **Best Practice 3: Parameterized Testing for Matrices**
> When testing the Priority Lookup matrix (Impact 1-3 × Urgency 1-3 = 9 combinations), use **Parameterized Tests** (`sys_atf_parameter_set`) rather than duplicating 9 separate tests.

---

## 8. Interview & Certification Questions

### Question 1: Why does ATF execute tests in a non-production instance rather than production?
**Answer:** ATF is strictly intended for non-production environments. Even though ATF features an automatic database rollback engine, certain actions cannot be rolled back—such as outbound integration calls, external webhooks, email transmissions, and system transaction logs. Furthermore, the Client Test Runner consumes browser and node resources that could degrade production user experience.

### Question 2: What is the purpose of the `sys_atf_step_config` table? Can a developer create custom step configs?
**Answer:** `sys_atf_step_config` defines the template and execution logic for test steps. ServiceNow provides dozens of OOTB step configs (e.g., Open a Form, Set Field Values). Developers **can** create Custom Step Configurations when standard steps cannot interact with custom Workspace components, custom Service Portal widgets, or specialized third-party client components.

### Question 3: How does ATF handle asynchronous operations like scheduled jobs or Flow Designer flows with delays?
**Answer:** If an action triggers a background Flow or asynchronous business rule, standard synchronous assertions might execute before the database update finishes. ATF provides the step config **Wait for Flow Execution (Server)** and timeout mechanisms to pause step evaluation until the asynchronous worker thread completes its database transaction.
