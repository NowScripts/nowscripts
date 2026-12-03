# Incident & Problem Management

### Introduction

It is 9:05 on a Friday morning. Customers are trying to check out on an online store, but the payment page keeps failing. The service desk receives 40 calls in ten minutes.

The first job is obvious: **get checkout working again**. That is incident management.

But once checkout is back, a second question appears: **why did it fail, and how do we stop it from happening again?** That is problem management.

These two practices are close cousins. One restores service. The other removes the cause of repeated failures. Teams that confuse them either fix the same issue forever or spend so long investigating that customers stay locked out.

In this lesson, you will learn how incidents and problems work, how priority is decided, and how the two processes hand off to each other.

---

### Lesson overview

This lesson covers:

- The purpose of incident management
- The incident lifecycle
- How impact and urgency create priority
- The purpose of problem management
- Reactive and proactive problem management
- How incidents and problems connect

---

### What is an incident?

An **incident** is an unplanned interruption to a service, or a reduction in service quality.

Examples:

- A user cannot log in
- The payroll site is slow
- A printer is offline
- The checkout page returns an error
- Email is down for the sales team

An incident is about **restoration**. The service desk does not always need to know the root cause before it acts. If restarting a failed service safely brings checkout back in five minutes, that is a valid incident resolution. Finding the cause can happen later through problem management.

> [!NOTE]
> An incident is not the same as a request. "My laptop is broken" is an incident. "I need a new laptop" is a request. If something that should work is not working, think incident.

---

### The incident lifecycle

Most incident processes follow the same basic path.

```mermaid
flowchart LR
    A["Identify"] --> B["Log"]
    B --> C["Categorize"]
    C --> D["Prioritize"]
    D --> E["Assign"]
    E --> F["Investigate & fix"]
    F --> G["Resolve"]
    G --> H["Close"]
```

Here is what happens at each step:

1. **Identify.** Someone notices a problem. It might come from a user, a monitoring alert, or a phone call.
2. **Log.** The incident is recorded with a description, caller, service, and time.
3. **Categorize.** The team decides what kind of issue it is, such as hardware, software, network, or access.
4. **Prioritize.** The team decides how urgent and how impactful the issue is.
5. **Assign.** The incident goes to the right support group or person.
6. **Investigate and fix.** The agent diagnoses the issue and restores service.
7. **Resolve.** The agent confirms the fix with the user and records the resolution.
8. **Close.** The record is finalized, usually after a short waiting period or user confirmation.

Real processes may add steps such as major incident review or customer satisfaction surveys, but this is the core.

---

### Impact, urgency, and priority

Not every incident deserves the same response. A broken printer in one office is not the same as a payment outage affecting every customer.

ServiceNow typically calculates priority from two inputs:

- **Impact:** how many people or how much of the business is affected
- **Urgency:** how quickly the issue needs attention

A simple priority matrix looks like this:

| | **Low urgency** | **Medium urgency** | **High urgency** |
| --- | --- | --- | --- |
| **High impact** | 2 - High | 1 - Critical | 1 - Critical |
| **Medium impact** | 3 - Moderate | 3 - Moderate | 2 - High |
| **Low impact** | 4 - Low | 4 - Low | 3 - Moderate |

The exact values depend on company policy, but the idea is always the same: priority should reflect business impact, not the loudest person on the phone.

> [!TIP]
> When you set priority, ask two questions: *How much of the business is affected?* and *How fast does this need action?* Do not start with "Who reported it?"

Priority drives:

- Response and resolution targets
- Assignment rules
- Escalation paths
- Communication requirements

That is why a wrong priority can cause a real service failure even when the technical fix was correct.

---

### What is a problem?

A **problem** is the underlying cause of one or more incidents.

If five users report the same login failure every Monday, the incidents are the symptoms. The problem is the reason the failure keeps returning. It might be an expiring certificate, a scheduled job that locks accounts, or a broken integration.

The goal of problem management is to:

- Find the root cause
- Reduce the number and impact of future incidents
- Document a workaround while the permanent fix is being prepared
- Prevent repeat failures

A **workaround** is a temporary way to restore service without fixing the cause. For example, restarting an authentication service every Monday is a workaround. Replacing the expired certificate is the permanent fix.

A **known error** is a problem with a documented cause and workaround, but no permanent fix yet. Service desks use known errors to solve incidents faster.

---

### Reactive and proactive problem management

Problem management usually comes in two flavors.

| Type | When it starts | Example |
| --- | --- | --- |
| **Reactive** | After incidents have already happened | Investigate why the payment service failed three times this month |
| **Proactive** | Before users report a major issue | Notice a disk usage trend and replace the server before it fills up |

Reactive problem management is the more common starting point. Proactive problem management is a sign of a mature team. It uses monitoring, trends, and reporting to find risks before they become outages.

---

### The problem workflow

A typical problem workflow looks like this:

1. **Identify.** Notice a pattern of incidents or a risk.
2. **Log.** Create a problem record and link the related incidents.
3. **Investigate.** Gather evidence, logs, timelines, and input from technical teams.
4. **Find the root cause.** Use techniques such as the "5 Whys" or a fishbone diagram.
5. **Document a workaround.** Help the service desk restore service while the fix is pending.
6. **Plan the permanent fix.** This often becomes a change request.
7. **Verify and close.** Confirm the fix worked and the incidents have stopped.

The "5 Whys" technique is simple. Ask "Why?" five times, going deeper each time.

- Why did checkout fail? The payment service ran out of memory.
- Why did it run out of memory? A scheduled report loaded too many records.
- Why did the report load too many records? A filter was removed during the last release.
- Why was the filter removed? The change was not tested with production-sized data.
- Why was it not tested? The test plan had no performance scenario.

The final answer points to a process gap, not just a technical bug. That is what good problem management looks like.

---

### How incidents and problems work together

The relationship is simple:

- **Incident:** "Checkout is down. Restore it now."
- **Problem:** "Checkout keeps going down. Find out why."

```mermaid
flowchart LR
    I1["Incident 1<br/>Checkout down"] --> P["Problem<br/>Memory leak in payment service"]
    I2["Incident 2<br/>Checkout down again"] --> P
    I3["Incident 3<br/>Checkout slow"] --> P
    P --> W["Workaround<br/>Restart service"]
    P --> C["Change<br/>Fix the memory leak"]
    C --> R["Fewer future incidents"]
```

A good handoff includes:

- Links to the related incidents
- A clear description of the pattern
- Evidence such as logs or timestamps
- The business impact
- Any workaround already in use

Without that information, the problem team starts from zero and the service desk keeps repeating the same workaround.

---

### A complete example

A payroll application fails every Monday at 8:00 a.m.

**Incident management:**

1. Employees report that payroll is unavailable.
2. The incident is logged and categorized as payroll.
3. Impact is high because payday is approaching. Urgency is high. Priority is critical.
4. The incident is assigned to the payroll support group.
5. An agent restarts the payroll service and confirms that users can log in.
6. The incident is resolved and closed.

**Problem management:**

1. The team notices the same incident has occurred for three Mondays.
2. A problem record is created and linked to all three incidents.
3. Logs show that a weekly batch job holds a database lock longer than expected.
4. The root cause is a missing index on a large table.
5. A workaround is documented: restart the service and clear the lock.
6. A change is raised to add the index and adjust the batch schedule.
7. After the change, the team monitors for two weeks and closes the problem.

The incident restored service. The problem prevented the next outage.

---

### Try it yourself

Think of a repetitive problem in your own life or workplace, such as a printer that jams every week or a website that is slow every Monday.

Write down:

1. What the "incident" is
2. What the likely "problem" is
3. One temporary workaround
4. One permanent fix
5. One piece of evidence you would collect

This is the same thinking an ITSM team uses, just without the ticket numbers.

---

### Knowledge check

<details>
<summary>1. What is the main goal of incident management?</summary>

To restore normal service as quickly and safely as possible. Incident management focuses on restoration, even if the root cause is not yet known.

</details>

<details>
<summary>2. What two factors usually determine priority?</summary>

**Impact** and **urgency**. Impact describes how much of the business is affected. Urgency describes how quickly the issue needs attention.

</details>

<details>
<summary>3. How is a problem different from an incident?</summary>

An incident is a single disruption. A problem is the underlying cause of one or more incidents. Incidents restore service; problems remove the cause so the incidents stop repeating.

</details>

<details>
<summary>4. What is a workaround?</summary>

A temporary way to restore service without fixing the root cause. For example, restarting a service every Monday is a workaround until the real cause is fixed.

</details>

<details>
<summary>5. Why should a problem record link to related incidents?</summary>

The links provide evidence, show the size of the pattern, and help the problem team understand the business impact. They also prevent duplicate investigation and make reporting more accurate.

</details>

---

### Key takeaways

- Incidents restore service. Problems remove the cause.
- Priority comes from impact and urgency, not from who complained loudest.
- A workaround buys time; a permanent fix removes the cause.
- Reactive problem management responds to incidents. Proactive problem management finds risks before they cause outages.
- Good handoffs between incidents and problems are what turn firefighting into continuous improvement.

---

### What's next

In the next lesson, you will learn how changes and releases are planned, reviewed, and delivered safely. You will see how a permanent fix moves from an idea into production without creating a new outage.

---

### Additional resources

- [ServiceNow documentation: Incident Management](https://docs.servicenow.com/)
- [ServiceNow documentation: Problem Management](https://docs.servicenow.com/)
- [ITIL 4: Incident and Problem Management practices](https://www.axelos.com/certifications/itil-service-management)
