# Automation & Orchestration

### Introduction

An operations team receives a disk-space alert on a production server every few weeks. Each time, an engineer logs in, checks which files are large, clears temporary files, verifies that the service is healthy, and closes the alert. The task takes twenty minutes and is almost always the same.

Now imagine that the same task runs automatically. The alert triggers a workflow, the workflow checks that the server is in a safe state, clears only approved temporary files, verifies disk space, and records the result. The engineer is notified only if something goes wrong.

That is the difference between **automation** and manual operations. Automation reduces repetitive work, improves consistency, and frees people to handle problems that need judgment.

In this lesson, you will learn how Flow Designer, IntegrationHub, MID Servers, approvals, and error handling combine to automate ITOM work safely.

---

### Lesson overview

This lesson covers:

- What automation and orchestration mean
- Flow Designer basics
- IntegrationHub and spokes
- Running actions through a MID Server
- PowerShell, SSH, and REST actions
- Approval gates and guardrails
- Error handling, logging, and rollback
- A complete disk-cleanup example

---

### Automation versus orchestration

The terms are related but not identical.

| Term | What it means | Example |
| --- | --- | --- |
| **Automation** | Replacing a manual step with a system action | Automatically creating an incident from an alert |
| **Orchestration** | Coordinating multiple actions across systems to complete a process | Checking a server, clearing files, verifying health, and updating the record |

Orchestration is automation with a sequence and a goal. It often spans several systems and needs decision points, approvals, and error handling.

> [!NOTE]
> A useful test: if the task has more than one step and more than one system, you are probably orchestrating, not just automating.

---

### Flow Designer basics

**Flow Designer** is ServiceNow's low-code tool for building automated workflows.

A flow has three main parts:

1. **Trigger:** what starts the flow.
2. **Actions:** what the flow does.
3. **Flow logic:** conditions, branches, approvals, and error handling.

Common triggers include:

- A record is created or updated
- A schedule runs
- An alert is created
- A user submits a request
- Another flow calls it as a subflow

Common actions include:

- Create or update a record
- Send a notification
- Ask for approval
- Call an API
- Run a script
- Execute a command on a MID Server

A simple flow might look like this:

```text
Trigger: Critical disk alert created
        ↓
Action: Look up the affected CI
        ↓
Condition: Is the CI a production server?
        ↓
Action: Run approved cleanup script through MID Server
        ↓
Action: Verify disk space
        ↓
Action: Update alert with result
```

Flow Designer is popular because it makes automation visible. A reviewer can read the flow and understand what it does without reading a large script.

---

### IntegrationHub and spokes

**IntegrationHub** extends Flow Designer with prebuilt integrations called **spokes**.

A spoke provides actions for a specific system, such as:

- AWS
- Microsoft Azure
- Slack
- Jira
- ServiceNow Discovery
- A monitoring platform

Instead of writing custom code for every API, you can use a spoke action to perform a common task.

Spokes are useful, but they still need configuration and testing. An integration that works in a lab may fail in production because of permissions, network access, rate limits, or data differences.

---

### Running actions through a MID Server

Many operational actions must run inside the private network. A cloud workflow cannot directly SSH into an internal server.

The MID Server provides the execution path:

```text
Flow Designer
        ↓
Orchestration action
        ↓
ECC queue
        ↓
MID Server
        ↓
Target system (SSH, PowerShell, REST)
```

Common action types include:

- **SSH:** run a command on a Linux or Unix host
- **PowerShell:** run a command on a Windows host
- **REST:** call an internal API
- **SNMP:** query or configure a network device

The MID Server must have the right capability, network access, and credentials for the target.

> [!WARNING]
> Automation runs with real privileges against real systems. A mistake in a script can cause an outage. Test in a non-production environment and use the least-privileged account that can complete the task.

---

### Approval gates and guardrails

Not every action should run automatically. Some changes need human approval, especially when they affect production, security, or customer-facing services.

A good automation design includes **guardrails**:

- **Scope limits:** only act on approved CIs or groups.
- **Pre-checks:** verify the target is in the expected state.
- **Approval gates:** require a person to approve high-risk actions.
- **Rate limits:** prevent runaway loops or mass changes.
- **Dry-run mode:** show what would happen without making the change.
- **Audit logging:** record who or what triggered each action.
- **Rollback plans:** define how to undo the change if it fails.

A useful rule is: **automate the decision only when the decision is safe and well understood.** If the situation is ambiguous, automate the investigation and let a person decide.

---

### Error handling

Automation must expect failure. Networks time out, credentials expire, APIs return errors, and targets behave unexpectedly.

Good flows handle errors explicitly:

1. **Set a timeout.** Do not let an action hang forever.
2. **Check the result.** Do not assume a command succeeded because it ran.
3. **Retry carefully.** Retry transient failures, but do not retry an action that may have already changed the system.
4. **Log the details.** Record the target, command, output, and error.
5. **Notify the right team.** Escalate when automatic recovery fails.
6. **Leave the system in a safe state.** Clean up partial changes where possible.
7. **Update the record.** Mark the alert or task with the outcome.

A flow that silently fails is worse than no automation, because people may believe the problem was handled.

---

### Idempotency and safe design

**Idempotency** means running the same action twice has the same result as running it once.

For example:

- "Set the service to running" is idempotent.
- "Add 10 GB of disk space" is not idempotent if run repeatedly.

Idempotent actions are safer because retries and duplicate triggers do not cause unintended changes.

Other safe-design practices:

- Check the current state before changing it.
- Use unique identifiers, not display names.
- Avoid hard-coded hostnames and credentials.
- Keep scripts small and version-controlled.
- Test with realistic data.
- Document the intended behavior and the rollback path.

---

### A complete example: disk cleanup

Here is a complete automation design for a disk-space alert.

**Trigger:** A critical disk alert is created for a production Linux server.

**Step 1: Validate the alert**

- Confirm the alert is not already linked to an open incident.
- Confirm the CI is in the approved production group.
- Confirm the alert is not suppressed by a maintenance window.

**Step 2: Check the current state**

- Run a read-only command through the MID Server to confirm disk usage.
- Verify that the filesystem is the expected one.
- Check that the server is not already in a change window.

**Step 3: Run the approved cleanup**

- Clear files from an approved temporary directory.
- Do not delete application data, logs required for audit, or files owned by another team.
- Log every file path and size.

**Step 4: Verify the result**

- Check disk usage again.
- Confirm that the critical application service is still healthy.
- If disk usage is still above the threshold, stop and escalate.

**Step 5: Record the outcome**

- Update the alert with the result.
- Create a work note or incident comment.
- If the cleanup failed, assign the incident to the platform team.
- Add a problem task if the same server keeps filling its disk.

This design is safe because it validates, limits scope, verifies, and records. It does not blindly delete files or assume success.

---

### When not to automate

Automation is not always the right answer. Avoid automating when:

- The process is not understood or documented.
- The action is high-risk and cannot be reversed.
- The decision requires context that is not available in data.
- The target environment is unstable.
- The team cannot maintain or monitor the automation.
- The volume is too low to justify the effort.

Start with a repetitive, low-risk, well-understood task. Prove the design, measure the result, and expand gradually.

---

### Try it yourself

Choose a repetitive task from your work or studies, such as renaming files, checking a website, or sending a reminder.

Write a flow design with:

1. The trigger
2. Three actions
3. One condition
4. One approval or guardrail
5. One error-handling step
6. How you would verify success

Then identify one reason the task might not be safe to automate fully.

---

### Knowledge check

<details>
<summary>1. What is the difference between automation and orchestration?</summary>

**Automation** replaces a manual step with a system action. **Orchestration** coordinates multiple actions across systems to complete a process, including decisions, approvals, and error handling.

</details>

<details>
<summary>2. What are the three main parts of a Flow Designer flow?</summary>

A trigger, actions, and flow logic. The trigger starts the flow, actions perform the work, and flow logic controls conditions, branches, approvals, and error handling.

</details>

<details>
<summary>3. Why do many ITOM actions run through a MID Server?</summary>

The MID Server runs inside the private network and can reach internal systems. ServiceNow uses it to execute SSH, PowerShell, REST, and other actions that cannot be run directly from the cloud.

</details>

<details>
<summary>4. Why is error handling important in automation?</summary>

Automation can fail because of network problems, expired credentials, API errors, or unexpected target behavior. Without error handling, a flow may silently fail, leave the system in a bad state, or mislead people into thinking the problem was resolved.

</details>

<details>
<summary>5. What does idempotency mean, and why does it matter?</summary>

Idempotency means running an action twice has the same result as running it once. It matters because retries and duplicate triggers are common in automation. Idempotent actions are safer and less likely to cause unintended changes.

</details>

---

### Key takeaways

- Automation replaces manual steps; orchestration coordinates multiple steps across systems.
- Flow Designer uses triggers, actions, and flow logic to build readable workflows.
- IntegrationHub spokes provide prebuilt integrations, but still require testing.
- MID Servers execute actions inside the private network.
- Guardrails such as scope limits, approvals, dry runs, and audit logs make automation safer.
- Handle errors explicitly and verify success; do not assume a command worked.
- Start with repetitive, low-risk, well-understood tasks.

---

### What's next

In the final lesson, you will bring everything together. You will learn how service health and impact analysis use the CMDB, Discovery, Service Mapping, and Event Management, then work through common ITOM problems and a real-world project plan.

---

### Additional resources

- [ServiceNow documentation: Flow Designer](https://docs.servicenow.com/)
- [ServiceNow documentation: IntegrationHub](https://docs.servicenow.com/)
- [ServiceNow Community: Automation and orchestration](https://www.servicenow.com/community/)
