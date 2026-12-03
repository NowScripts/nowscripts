# Automation & Notifications

### Introduction

A service desk agent spends the first hour of every shift doing the same things:

- Assigning new password reset tickets to the access team
- Sending the same "we received your request" email
- Reminding managers about approvals that are waiting
- Escalating priority 1 incidents to the on-call group

None of this work requires human judgment. It is repetitive, predictable, and easy to forget when the queue gets busy.

Automation and notifications exist to remove that repetitive work and make sure important events do not get missed.

In this lesson, you will learn how automation fits into ITSM, how Flow Designer works, how notifications are triggered, and how to avoid turning every small event into an email storm.

---

### Lesson overview

This lesson covers:

- The purpose of automation in ITSM
- Basic Flow Designer concepts
- How notifications are triggered
- The role of scheduled jobs and workflows
- A simple introduction to scripting for notifications

---

### Why automate?

Automation helps teams:

- **Save time:** routine steps happen without an agent
- **Reduce errors:** the same process runs the same way every time
- **Respond faster:** events are handled immediately, even outside business hours
- **Improve consistency:** everyone follows the same rules
- **Free people for harder work:** agents focus on judgment, not copy-paste

Good automation candidates are:

- Repetitive
- Rule-based
- Well understood
- Stable
- Measurable

Poor automation candidates are:

- Rare
- Highly judgment-based
- Poorly documented
- Changing every week

> [!NOTE]
> Automate a process after you understand it. Automating a broken process just makes the broken process faster.

---

### Flow Designer basics

**Flow Designer** is ServiceNow's tool for building automated processes without writing a full application.

A flow has three main parts:

| Part | What it does | Example |
| --- | --- | --- |
| **Trigger** | Starts the flow | A new incident is created |
| **Condition** | Decides whether the flow should continue | The priority is 1 - Critical |
| **Action** | Does the work | Send an email, create a task, update a record |

A flow can also call a **subflow**, which is a reusable set of steps. Subflows help you avoid rebuilding the same logic in many flows.

```mermaid
flowchart LR
    A["Trigger<br/>Incident created"] --> B{"Priority 1?"}
    B -->|Yes| C["Notify on-call group"]
    B -->|No| D["End"]
    C --> E["Create major incident task"]
```

A simple flow for a critical incident might:

1. Trigger when an incident is created.
2. Check whether the priority is critical.
3. Send a notification to the on-call group.
4. Create a task for the major incident manager.
5. Post a work note to the incident.

Flow Designer is popular because it is visual, reusable, and easier to maintain than a collection of one-off scripts.

---

### Notification concepts

A **notification** is a message sent to a person or group when something happens.

Notifications can be sent by:

- Email
- SMS
- Push notification
- In-platform alerts
- Chat tools, through integrations

Most notifications follow a pipeline:

```mermaid
flowchart LR
    A["Event occurs"] --> B["Notification rule"]
    B --> C["Recipients"]
    C --> D["Template"]
    D --> E["Message sent"]
```

**1. Event**

An event is something that happened, such as an incident being assigned or a change being approved.

**2. Notification rule**

The rule decides whether a notification should be sent. It includes conditions, such as:

- The record is an incident
- The priority is 1
- The state changed to resolved
- The assignment group is Network Support

**3. Recipients**

The rule defines who receives the message. Recipients can be:

- The caller
- The assigned to person
- The assignment group
- A manager
- A custom list

**4. Template**

The template is the message itself. It usually includes:

- A subject line
- The body text
- Record details such as number, priority, and short description
- A link back to the record

**5. Delivery**

The platform sends the message through the configured channel.

> [!TIP]
> Before creating a notification, ask: **What action should the recipient take?** If the answer is "none," the notification may be noise.

---

### A simple notification rule

Imagine a rule for critical incidents.

**When:** an incident is created or updated
**Condition:** priority is 1 - Critical
**Who:** the on-call manager and the major incident group
**Subject:** `[P1] {{number}} - {{short_description}}`
**Body:**

```text
A priority 1 incident has been raised.

Number: {{number}}
Service: {{business_service}}
Short description: {{short_description}}
Assigned group: {{assignment_group}}

Please review the incident and begin the major incident process.
```

The placeholders in double braces are filled with record values when the notification is sent.

---

### Scripting concepts for notifications

Most notifications can be built with conditions and templates. Scripting is useful when the message needs logic that a simple template cannot express.

For example, an email script might add a different message for critical incidents:

```javascript
(function() {
  if (current.priority == 1) {
    template.print("This is a critical incident. Please respond immediately.");
  } else {
    template.print("Please review this incident during normal business hours.");
  }
})();
```

You do not need to memorize this syntax as a beginner. The important ideas are:

- `current` refers to the record being processed.
- `template.print()` adds text to the notification.
- Scripts should be small, readable, and tested.

Notifications can also use **mail scripts** to build dynamic content, but a common mistake is to put too much logic into them. If the logic is complex, move it into a reusable script include or a flow.

> [!WARNING]
> Never put passwords, personal data, or sensitive security details in a notification template or script. Notifications can be forwarded and stored outside the platform.

---

### Scheduled jobs and workflows

Not everything happens because a record changes. Some work needs to run on a schedule.

A **scheduled job** runs automatically at a set time or interval. Examples:

- Every morning, send a summary of open critical incidents
- Every hour, check for approvals that have been waiting too long
- Every night, update a report or clean up old records
- Every Monday, assign a weekly review task

A **workflow** is a sequence of steps that moves a record through a process. Older ServiceNow versions used the Workflow Editor heavily. Newer implementations often use Flow Designer, but you may still see workflows in existing systems.

Both scheduled jobs and workflows share the same principle: define the trigger, the conditions, and the actions clearly. Then monitor them. Automation that fails silently is worse than no automation.

---

### Avoiding notification noise

Too many notifications create a different problem. People stop reading them.

Signs of notification noise:

- Users receive several emails for one update
- The same message goes to people who cannot act on it
- Low-priority changes generate high-priority alerts
- Reminders are sent even after the action is complete
- Distribution lists are used instead of specific recipients

Ways to reduce noise:

1. **Notify only when action is needed.**
2. **Use clear conditions.** Do not send a "resolved" email before the record is actually resolved.
3. **Combine related updates.** Send one summary instead of five separate messages.
4. **Target the right audience.** Do not copy the whole company on a single ticket.
5. **Review templates regularly.** Remove outdated links and confusing wording.
6. **Measure engagement.** If nobody opens a notification, question whether it should exist.

---

### A complete example

A company wants to improve its major incident response.

**The flow:**

1. Trigger when an incident is created.
2. Check whether the priority is 1 - Critical.
3. If yes, add the incident to the major incident process.
4. Create a war room task for the incident commander.
5. Send a notification to the on-call manager.

**The notification:**

- Goes only to the on-call manager and the major incident group
- Includes the incident number, affected service, and a link
- States the action required: "Join the war room and provide an initial assessment"

**The scheduled job:**

- Every 30 minutes, checks for critical incidents without an update in the last hour
- Sends a reminder to the incident commander if one is found

The result is faster response, fewer missed updates, and less manual chasing.

---

### Try it yourself

Think of a repetitive task you do at work or school.

Write down:

1. What starts the task
2. One condition that must be true
3. The action that should happen
4. Who should be notified
5. How you would know the automation worked

If you can answer all five, you have the outline of a flow.

---

### Knowledge check

<details>
<summary>1. What are the three main parts of a flow?</summary>

A **trigger** starts the flow, a **condition** decides whether it should continue, and an **action** does the work. Flows can also call reusable subflows.

</details>

<details>
<summary>2. What is the purpose of a notification rule?</summary>

A notification rule decides when to send a message, who should receive it, and which template to use. It connects an event to the right audience and content.

</details>

<details>
<summary>3. When should you use a scheduled job instead of a record-triggered flow?</summary>

Use a scheduled job when the work needs to run at a specific time or interval, such as a daily summary or an hourly check. Use a record-triggered flow when the work should happen immediately after a record changes.

</details>

<details>
<summary>4. Why is notification noise a problem?</summary>

Too many notifications train people to ignore them. Important alerts get lost, response slows down, and users become frustrated. Notifications should be targeted, relevant, and actionable.

</details>

<details>
<summary>5. What does `current` refer to in a notification script?</summary>

`current` refers to the record being processed when the script runs. For example, in an incident notification, it refers to the current incident record.

</details>

---

### Key takeaways

- Automate repetitive, rule-based work after the process is understood.
- Flow Designer uses triggers, conditions, actions, and subflows.
- Notifications follow a pipeline: event, rule, recipient, template, delivery.
- Scheduled jobs handle time-based work.
- Scripts should be small, readable, and tested.
- The best notification is the one that reaches the right person with a clear action.

---

### What's next

In the final lesson, you will learn how governance, security, compliance, and continuous improvement keep an ITSM practice healthy over time.

---

### Additional resources

- [ServiceNow documentation: Flow Designer](https://docs.servicenow.com/)
- [ServiceNow documentation: Notifications](https://docs.servicenow.com/)
- [ServiceNow documentation: Scheduled jobs](https://docs.servicenow.com/)
