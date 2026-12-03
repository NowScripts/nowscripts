# Notification Architecture and Triggers

## Introduction & Executive Overview

In the ServiceNow enterprise ecosystem, **Notifications** represent the critical communication bridge between automated platform workflows and human stakeholders. Whether alerting a major incident manager about a Priority 1 outage, notifying an end-user that their laptop order has shipped, or prompting an executive for change request approval, notifications must be reliable, timely, and contextual.

A naive implementation of notifications often leads to two major operational failures:
1. **Notification Blasts and Email Storms:** Thousands of redundant messages flood inboxes, causing notification fatigue and ignored critical alerts.
2. **Performance Degradation:** Synchronous, unthrottled notification evaluation blocks transaction threads and slows down database writes.

Understanding the internal **Notification Architecture and Trigger Pipeline** is essential for any ServiceNow administrator or ITSM technical architect.

---

## The End-to-End Notification Processing Pipeline

The ServiceNow notification subsystem operates as an asynchronous, event-driven engine designed to decouple user transactions from email rendering and SMTP dispatching.

```mermaid
flowchart TD
    subgraph TriggerLayer ["1. Trigger Layer"]
        A1[Record Insert / Update] -->|Condition Met| B1{Trigger Type}
        A2[Flow Designer / Workflow] -->|Fire Event Action| B2[Event Queue Engine]
        A3[Business Rule / Script] -->|gs.eventQueue| B2
        B1 -->|Record Triggered| C1[Notification Engine Evaluator]
        B1 -->|Event Triggered| B2
        B2 -->|Insert Record| D1[(sysevent Table)]
    end

    subgraph EvaluationLayer ["2. Evaluation & Recipient Layer"]
        D1 -->|Event Processor Job| E1[sysevent_email_action]
        C1 --> E1
        E1 --> F1{Condition & Weight Evaluation}
        F1 -->|Dropped by Weight| G1[Suppressed Log]
        F1 -->|Evaluates True| H1[Recipient Resolution]
        H1 --> I1[(cmn_notif_device & cmn_notif_preference)]
        I1 -->|Active Subscriptions| J1[Resolved Recipient List]
    end

    subgraph RenderingLayer ["3. Content & Rendering Layer"]
        J1 --> K1[Email Template / Mail Scripts]
        K1 --> L1[Variable Expansion ${URI_REF}, ${number}]
        L1 --> M1[Watermark Generator sys_watermark]
        M1 --> N1[(sys_email Table: type='send-ready')]
    end

    subgraph DispatchLayer ["4. Dispatch & Transport Layer"]
        N1 --> O1[SMTP Sender Scheduled Job]
        O1 --> P1[Outbound SMTP Server]
        P1 --> Q1[Target Inboxes: Microsoft 365 / Google Workspace]
        O1 -->|Status Update| R1[(sys_email Table: type='sent')]
    end
```

### Detailed Pipeline Stages

1. **Trigger Initiation:**
   - **Direct Record Operations:** The engine monitors table actions (`insert`, `update`, `delete`).
   - **Event-Driven Operations:** Server scripts or flows call `gs.eventQueue()`, writing an event record into `sysevent`.
2. **Event Queue Processing:**
   - Dedicated ServiceNow background worker processes (Event Processors) poll the `sysevent` table.
   - When an event matches an entry in the Event Registry (`sysevent_register`), the engine triggers associated Notification Rules (`sysevent_email_action`).
3. **Condition & Weight Filtering:**
   - The notification rule verifies `When to send` conditions, active status, and the `Weight` value against previously queued messages for the same record.
4. **Recipient Resolution & Preferences:**
   - Recipients are identified from fields (`caller_id`, `assigned_to`), user sys_ids, or event parameters (`parm1`, `parm2`).
   - The engine queries `cmn_notif_preference` and `cmn_notif_device` to determine if recipients have disabled this notification or redirected alerts to alternate channels (SMS, primary email, push).
5. **Content Rendering & Watermarking:**
   - The message body is composed using email templates (`sys_template`), email script engines (`sys_script_email`), and record variable substitutions.
   - A unique identifier watermark (e.g., `Ref:MSG10002345`) is appended to enable Inbound Email Actions to correlate replies with the exact source record.
6. **Queueing to `sys_email`:**
   - The final rendered HTML and plain-text body are inserted into the `sys_email` table with `type = 'send-ready'`.
7. **SMTP Transmission:**
   - The `SMTP Sender` scheduler picks up `send-ready` records and delivers them to the outbound mail transfer agent (MTA). Once acknowledged, the email state changes to `sent`.

---

## Record-Based Triggers vs. Event-Driven Triggers

When designing an ITSM notification, choosing between a **Record Trigger** and an **Event-Driven Trigger** is the most consequential architectural decision.

```mermaid
graph LR
    subgraph RecordTrigger ["Record-Based Trigger"]
        R_Rec[Incident Updated] --> R_Eval[Immediate Condition Check]
        R_Eval --> R_Queue[Queues to sys_email]
    end

    subgraph EventTrigger ["Event-Driven Trigger (Recommended)"]
        E_Rec[Incident Updated] --> E_Script[Business Rule / Flow]
        E_Script --> E_Queue[gs.eventQueue]
        E_Queue --> E_Table[(sysevent)]
        E_Table --> E_Async[Event Processor Scheduler]
        E_Async --> E_Notif[sysevent_email_action]
        E_Notif --> E_Outbox[(sys_email)]
    end
```

### Technical Comparison Matrix

| Architectural Dimension | Record-Based Trigger | Event-Driven Trigger | Flow Designer Trigger |
| :--- | :--- | :--- | :--- |
| **Configuration Mode** | `Send when: Record is inserted or updated` | `Send when: Event is fired` | Flow action `Send Email` or `Send Notification` |
| **Execution Context** | Synchronous with database commit | Fully Asynchronous (queued in `sysevent`) | Asynchronous Flow engine execution |
| **Parameter Passing** | Limited to record fields (`current`, `previous`) | Supports dynamic parameters `parm1`, `parm2` (e.g., custom recipients, ad-hoc URLs) | Flow data pills, complex objects, execution context |
| **Transaction Impact** | Adds overhead directly to the user's interactive session | Negligible; rapid `INSERT` into `sysevent` | Decoupled background task execution |
| **Scheduling Capability** | Immediate only | Delayable via 5th parameter: `gs.eventQueue(name, rec, p1, p2, targetTime)` | Built-in wait conditions, duration timers, SLA pauses |
| **Reusability** | Restricted to the single defined table | An event can trigger notifications, script actions, and metric logs simultaneously | Reusable subflows and action components |
| **Recommended Use Case** | Basic notifications for small instances (e.g., task assigned) | Enterprise ITSM, VIP alerts, major incidents, complex logic | Modern ServiceNow platform implementations (Utah, Vancouver, Washington, Xanadu+) |

---

## Core Tables, Fields, and Security Roles

### Key Platform Tables

```mermaid
erDiagram
    SYSEVENT_REGISTER ||--o{ SYSEVENT : "defines"
    SYSEVENT_REGISTER ||--o{ SYSEVENT_EMAIL_ACTION : "triggers"
    SYSEVENT_EMAIL_ACTION ||--o{ SYS_EMAIL : "generates"
    SYS_WATERMARK ||--|| SYS_EMAIL : "identifies"
    SYS_EMAIL_TEMPLATE ||--o{ SYSEVENT_EMAIL_ACTION : "formats"

    SYSEVENT_REGISTER {
        string event_name PK
        string table
        string description
        boolean fired_by
    }
    SYSEVENT {
        sys_id sys_id PK
        string name
        string table
        string instance
        string parm1
        string parm2
        string state
        datetime process_on
    }
    SYSEVENT_EMAIL_ACTION {
        sys_id sys_id PK
        string name
        string collection
        string generation_type
        int weight
        boolean send_self
        string event_name
    }
    SYS_EMAIL {
        sys_id sys_id PK
        string type
        string recipients
        string subject
        string body
        string target_table
        string instance
    }
```

### Table Reference

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `sysevent_email_action` | Notification | Defines rules, conditions, recipients, and content for outbound messages. | `name`, `collection` (table), `generation_type`, `event_name`, `weight`, `send_self`, `recipient_fields`, `template` |
| `sysevent_register` | Event Registry | Central registry of all known system events used by developers. | `event_name`, `table`, `description`, `fired_by` |
| `sysevent` | Event Log | Real-time queue storing fired events pending background processing. | `name`, `instance` (record sys_id), `parm1`, `parm2`, `state` (`ready`, `processed`, `error`), `process_on` |
| `sys_email` | Email | Stores all inbound, outbox (`send-ready`), sent, and received messages. | `type` (`send-ready`, `sent`, `received`, `send-ignored`), `subject`, `recipients`, `body`, `headers`, `error_string` |
| `sys_watermark` | Watermark | Unique opaque tokens linking incoming email replies back to originating records. | `watermark` (e.g., `MSG001234`), `source_id`, `source_table` |
| `cmn_notif_preference` | Notification Preferences | User-specific opt-in/opt-out preferences and subscription channel routes. | `user`, `notification`, `device`, `status` (`0` = disabled, `1` = enabled) |

### Role-Based Access Control (RBAC)

- **`admin`**: Full access to configure notifications, event registries, system properties, and mail servers.
- **`email_admin`**: Can view email logs, resend failed emails, clear the outbox, and configure email accounts.
- **`itil`**: Read-only access to view email history in the record activity formatter; cannot modify notification rules or templates.

---

## Step-by-Step Configuration Guide: Event-Driven VIP Escalation

In this enterprise walkthrough, we configure an event-driven notification that alerts an Escalation Manager when a **VIP Caller** opens a **Priority 1 or 2 Incident**.

### Step 1: Register the Event in the Event Registry

1. Navigate to **System Policy > Events > Registry** (`sysevent_register.list`).
2. Click **New** and fill in the fields:
   - **Event Name:** `incident.vip.escalated`
   - **Table:** `Incident [incident]`
   - **Fired By:** `Business Rule: Incident VIP Escalation Watcher`
   - **Description:** `Triggered when an incident is submitted or elevated for a VIP caller with Priority 1 or 2.`
3. Click **Submit**.

> [!IMPORTANT]
> Always register events in the Event Registry before referencing them in code or notifications. Unregistered events will fire into `sysevent`, but will not appear in the Notification form picklists and will fail platform health checks.

### Step 2: Create the Triggering Business Rule

1. Navigate to **System Definition > Business Rules** (`sys_script.list`).
2. Click **New** and configure:
   - **Name:** `Incident VIP Escalation Watcher`
   - **Table:** `Incident [incident]`
   - **Active:** `true`
   - **Advanced:** `true`
   - **When:** `after`
   - **Insert:** `true`
   - **Update:** `true`
3. Under **Filter Conditions**, specify:
   - `Caller.VIP` **is** `true` **AND**
   - `Priority` **is one of** `1 - Critical, 2 - High` **AND**
   - `State` **is not one of** `Resolved, Closed, Canceled`
4. Under **Advanced Script**, paste the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Determine condition: new record or priority escalated to P1/P2
    var isNew = current.isNewRecord();
    var priorityEscalated = current.priority.changes() && (current.priority == 1 || current.priority == 2);
    
    if (isNew || priorityEscalated) {
        // Resolve on-call escalation manager email or group
        var escalationManagerEmail = "";
        if (current.assignment_group && current.assignment_group.manager) {
            escalationManagerEmail = current.assignment_group.manager.email.toString();
        } else {
            escalationManagerEmail = gs.getProperty('itil.vip.default_escalation_recipient', 'it-director@acme.corp');
        }

        // Context payload for parm2: caller name and incident urgency
        var eventContext = JSON.stringify({
            caller_name: current.caller_id.getDisplayValue(),
            priority_display: current.priority.getDisplayValue(),
            urgency_score: current.urgency.toString()
        });

        // Fire event:
        // parm1: Dynamic recipient email
        // parm2: JSON context payload
        gs.eventQueue(
            'incident.vip.escalated', 
            current, 
            escalationManagerEmail, 
            eventContext
        );
        
        gs.info('[VIP Escalation] Fired event incident.vip.escalated for {0} (Priority: {1})', 
            current.number, current.priority.getDisplayValue());
    }
})(current, previous);
```

### Step 3: Configure the Notification Rule

1. Navigate to **System Notification > Email > Notifications** (`sysevent_email_action.list`).
2. Click **New** and fill in the details across the three core tabs:

#### Tab 1: When to send
- **Send when:** `Event is fired`
- **Event name:** `incident.vip.escalated`
- **Weight:** `50` *(Higher weight ensures this outranks standard assignment notifications)*
- **Send to event creator:** `true` *(Crucial if an admin or support tech creates the incident on behalf of the VIP)*

#### Tab 2: Who will receive
- **Event parm 1 contains recipient:** Checked (`true`)
- **Users/Groups in fields:** Select `Assignment group -> Manager`
- **Send to event creator:** `true`

#### Tab 3: What it will contain
- **Content Type:** `HTML and Plain Text`
- **Subject:** `CRITICAL: VIP Escalation - ${number} - ${short_description}`
- **Message HTML:**

```html
<p>Dear Management Team,</p>
<p>A critical priority incident has been logged for a designated <strong>Executive / VIP User</strong>.</p>

<table style="border-collapse: collapse; width: 100%; border: 1px solid #ddd; font-family: Arial, sans-serif;">
  <tr style="background-color: #d9534f; color: white;">
    <th style="padding: 8px; text-align: left;" colspan="2">VIP Incident Details</th>
  </tr>
  <tr>
    <td style="padding: 8px; border: 1px solid #ddd; width: 30%;"><strong>Incident Number:</strong></td>
    <td style="padding: 8px; border: 1px solid #ddd;">${URI_REF}</td>
  </tr>
  <tr>
    <td style="padding: 8px; border: 1px solid #ddd;"><strong>VIP Caller:</strong></td>
    <td style="padding: 8px; border: 1px solid #ddd;">${caller_id} (${caller_id.title})</td>
  </tr>
  <tr>
    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Priority:</strong></td>
    <td style="padding: 8px; border: 1px solid #ddd; color: #d9534f; font-weight: bold;">${priority}</td>
  </tr>
  <tr>
    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Assigned Group:</strong></td>
    <td style="padding: 8px; border: 1px solid #ddd;">${assignment_group}</td>
  </tr>
  <tr>
    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Assigned Engineer:</strong></td>
    <td style="padding: 8px; border: 1px solid #ddd;">${assigned_to}</td>
  </tr>
</table>

<p style="margin-top: 15px;">
  <strong>Summary:</strong><br />
  ${short_description}
</p>

<p>Click here to access and coordinate: ${URI_REF}</p>
<p><em>This is an automated priority dispatch from ServiceNow ITSM.</em></p>
```

3. Click **Save / Submit**.

---

## Verifying and Troubleshooting Notification Delivery

To diagnose why a notification did not reach a user, systematically trace the pipeline using these diagnostic steps:

```mermaid
flowchart TD
    Q1[Email Not Received?] --> Q2{Check sysevent Log}
    Q2 -->|Event Missing| A2[Check Business Rule / Filter Conditions]
    Q2 -->|State = Error| B2[Check Event Handler Script]
    Q2 -->|State = Processed| Q3{Check sys_email Outbox}
    
    Q3 -->|No sys_email Record| C3{Check Notification Rule}
    C3 --> C3a[Check Conditions & Weight Suppression]
    C3 --> C3b[Check 'Send to event creator' flag]
    C3 --> C3c[Check User Notification Preferences]
    
    Q3 -->|Record type = send-ready| D3[Check SMTP Sender Scheduler]
    Q3 -->|Record type = send-ignored| D4[Check Email Filter / Excluded Recipient]
    Q3 -->|Record type = sent| D5[Inspect Mail Server Logs & Spam Filters]
```

### Essential Diagnostic Queries

1. **Verify Event Firing:**
   Navigate to `sysevent.list` and search for:
   `Name = incident.vip.escalated` AND `Instance = <sys_id_of_incident>`
2. **Review Email Engine Logs:**
   Navigate to `sys_email_log.list` and query by `Email.Instance = <incident_sys_id>`. Look for log messages indicating weight suppression:
   `"Email notification '<Name>' skipped due to lower weight"`
3. **Inspect the `sys_email` Outbox Record:**
   Navigate to `sys_email.list` and search for `Target table = incident` AND `Instance = <sys_id_of_incident>`. Inspect the **Recipients**, **Error string**, and **Headers** fields.

---

## Real-World Enterprise Scenario: High-Volume CI Maintenance Outage Storm

### The Challenge
During scheduled database maintenance, automated discovery and monitoring tools update 1,500 server CIs simultaneously, triggering child incident status updates. If configured naively, ServiceNow attempts to fire 1,500 individual incident assignment notifications within 45 seconds, crashing the outbound SMTP buffer and flooding support teams.

### The Solution: Event Throttling and Weight Hierarchy

1. **Implement Notification Weights:**
   - Standard Assignment Notification: `Weight = 0` (Always sends if conditions met, unless overridden by weight logic).
   - Escalation Notification: `Weight = 50`.
   - Outage / Bulk Update Notification: `Weight = 100`.
   ServiceNow evaluates pending messages in the queue for the same target record. If multiple notifications target the same record, messages with a lower weight (`< 100`) are discarded in favor of higher-weight notifications.

2. **Leverage Future-Dated Events (`process_on`):**
   Instead of firing immediate notifications during bulk batch updates, schedule an aggregated event:

```javascript
// Schedule an aggregated summary event 5 minutes into the future
var processTime = new GlideDateTime();
processTime.addSeconds(300); // 5-minute buffer

gs.eventQueueScheduled(
    'cmdb.ci.bulk_maintenance.notify',
    current,
    affectedCIsCount.toString(),
    changeRequestNumber,
    processTime
);
```

---

## Anti-Patterns and Common Mistakes

### 1. The "Send to Event Creator" Blind Spot
- **Symptom:** The IT administrator tests an incident notification by updating the record themselves, but no email ever arrives.
- **Root Cause:** By default, ServiceNow disables **Send to event creator** (`send_self = false`) to prevent users from receiving notifications for their own actions.
- **Resolution:** In test environments and for administrative workflows, ensure `send_self = true` is explicitly configured.

### 2. Performing Heavy GlideRecord Queries in Record-Triggered Notification Conditions
- **Symptom:** Form saves freeze for 4–8 seconds when an incident is assigned.
- **Root Cause:** Condition scripts inside `sysevent_email_action` run synchronously during record transactions.
- **Resolution:** Migrate complex condition checks to an Asynchronous (`async`) Business Rule that calls `gs.eventQueue()`.

### 3. Missing Watermarks on High-Volume Alerts
- **Symptom:** User replies to an email create new orphaned incidents rather than appending work notes to the existing incident.
- **Root Cause:** The notification layout omitted the `${watermark}` variable or custom email scripts stripped out headers.

---

## Architect-Level Interview Questions & Answers

### Q1: Explain how ServiceNow handles race conditions when multiple events are fired simultaneously for the same record.
**Answer:** ServiceNow processes events through multiple background cluster nodes using scheduled worker jobs (`glide.event.processor`). When events target the same record instance, the Notification Engine compares the **Weight** parameter on matching `sysevent_email_action` records. If multiple notifications are evaluated for the same recipient and record within the same processing batch, the one with the highest weight wins; notifications with a weight of `0` fire unconditionally regardless of other notifications.

### Q2: How does ServiceNow determine whether a recipient receives an email notification versus an SMS or Mobile Push Notification?
**Answer:** Recipient resolution evaluates three tiers:
1. The notification definition (`sysevent_email_action`) specifies target channels (Email, Push, SMS).
2. The user's device configurations in `cmn_notif_device` define active destinations (e.g., primary email, mobile number for SMS, registered Now Mobile app instance).
3. The user's personal preferences in `cmn_notif_preference` dictate opt-in/opt-out status and subscription schedules for that notification category. If a user unsubscribes from a category, the engine suppresses the generation of the `sys_email` record for that specific user while delivering to remaining recipients.

### Q3: What is the exact difference between `gs.eventQueue()` and `gs.eventQueueScheduled()`?
**Answer:** `gs.eventQueue(name, instance, parm1, parm2, queue)` inserts a record into `sysevent` with the `process_on` field set to the current timestamp, making it immediately eligible for consumption by the next available event processor worker. `gs.eventQueueScheduled(name, instance, parm1, parm2, targetDateTime)` accepts a `GlideDateTime` object as its fifth argument, which populates `process_on` with a future timestamp. The event processor ignores the record until system time meets or exceeds `process_on`, enabling native delayed workflows without thread-sleeping or polling jobs.
