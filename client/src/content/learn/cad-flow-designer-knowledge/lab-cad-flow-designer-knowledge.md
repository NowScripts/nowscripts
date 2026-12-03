## Hands-On Lab: Flow Designer & Knowledge Management

**Module:** Flow Designer, Flow Interviews, Knowledge Management · **Time:** 120–150 minutes · **Level:** Beginner–Intermediate
**What you need:** A ServiceNow PDI with admin access, Flow Designer enabled, and the completed Flow Designer, interview, and Knowledge Management lessons.

This lab builds two kinds of automation: record-driven flows that react to incidents, and a knowledge lifecycle that publishes an article to the right audience. You will finish with a reusable approval subflow and an error-handling path.

> [!TIP]
> Flow Designer labels vary slightly by release. If an action is not where you expect, use the **Actions** search or the filter navigator. Save and test each flow before adding the next branch; debugging a large flow is harder than debugging a small one.

---

### How each scenario works

Every scenario has the same six parts:

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why a developer would build this |
| **Steps** | What to configure, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |
| **Challenge** | A small extension to try on your own |

---

### Scenario map

| # | Scenario | Tool | Time |
| --- | --- | --- | --- |
| 1 | Notify on a new P1 incident | Record-triggered flow | 20 min |
| 2 | Create a task only when unassigned | Flow logic (If) | 15 min |
| 3 | Daily P1/P2 backlog email | Scheduled flow | 25 min |
| 4 | Reusable approval subflow | Subflow | 25 min |
| 5 | Handle a failed integration step | Error handling | 20 min |
| 6 | Publish a knowledge article with user criteria | Knowledge Management | 25 min |

---

### Scenario 1: Notify on a new P1 incident

**Goal:** Build a record-triggered flow with a clear trigger condition and one action.

**Real-world context:** The major incident manager should receive an email whenever a new P1 incident is created. The flow should not run for any other priority.

**Steps**

1. Navigate to **Process Automation > Flow Designer** and click **New > Flow**.
2. Name the flow `CAD Lab - P1 New Incident Notification`.
3. Add a trigger:
   - **Trigger:** Record Created
   - **Table:** Incident
   - **Condition:** `Priority is 1 - Critical`
4. Add the **Send Email** action.
5. Configure:
   - **To:** your test email address
   - **Subject:** `New P1 incident: ` + the trigger record's **Number** data pill
   - **Body:** include **Short description**, **Caller**, and **Assignment group** data pills.
6. Save and click **Test** with a new P1 incident.

**Expected result:** The test run shows the trigger and the email action completing. A new P1 incident produces an email; a P3 incident does not start the flow.

**If it doesn't work:** If the flow does not trigger, confirm the condition and the table. If the email does not arrive, check the action's To address and the outbound email configuration; in a PDI, email may be limited, so use the execution details as proof.

**Challenge:** Add the incident's `sys_id` to the email body and explain why a data pill is safer than retyping the field name.

---

### Scenario 2: Create a task only when unassigned

**Goal:** Add branching logic based on record data.

**Real-world context:** A new P1 needs a triage task only when it has no assignee. If an agent already assigned it, the task is noise.

**Steps**

1. Open the flow from Scenario 1.
2. Add an **If** flow logic step after the trigger and before or alongside the email action.
3. Condition: `Trigger – Record Created → Assigned to` **is empty**.
4. Inside the If branch, add **Create Record**:
   - **Table:** Incident Task
   - **Parent:** the trigger record's `sys_id`
   - **Short description:** `Triage unassigned P1 ` + the incident **Number**
   - **Assignment group:** the incident's **Assignment group**
5. Save and test with two incidents: one assigned, one unassigned.

**Expected result:** The unassigned P1 creates an Incident Task; the assigned P1 does not. The email still sends for both if it is outside the If branch.

**If it doesn't work:** If the task is created for both, the If condition is not applied or the assigned field is empty when you think it is not. Check the execution details for the condition result.

**Challenge:** Add an **Else** branch that adds a work note to the assigned incident, and explain why a flow that updates its own trigger record can loop.

---

### Scenario 3: Daily P1/P2 backlog email

**Goal:** Build a scheduled flow with a lookup and a summary.

**Real-world context:** The service desk lead wants a daily email listing active P1/P2 incidents that are still unassigned. The flow runs before the morning shift.

**Steps**

1. Create a new flow named `CAD Lab - Daily Critical Backlog`.
2. Add a **Scheduled** trigger:
   - **Run:** Daily
   - **Time:** 06:00
   - **Time zone:** UTC
3. Add **Look Up Records**:
   - **Table:** Incident
   - **Conditions:** `Active is true`, `Priority is 1 OR Priority is 2`, `Assigned to is empty`
   - **Max rows:** 50
4. Add a **Script** action or a **For Each** loop to build a summary string. A simple Script action can return a text summary:

```javascript
var lines = [];
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.addQuery('priority', '<=', 2);
gr.addQuery('assigned_to', '');
gr.setLimit(50);
gr.query();

while (gr.next()) {
    lines.push(gr.getValue('number') + ' | P' + gr.getValue('priority') + ' | ' + gr.getValue('short_description'));
}

return lines.length ? lines.join('\n') : 'No unassigned critical incidents.';
```

5. Add **Send Email** and include the script output in the body.
6. Save and **Test**.

**Expected result:** The test run produces an email with the current backlog. The scheduled trigger shows the next run time. The lookup is bounded to 50 rows.

**If it doesn't work:** If the email is empty, check whether the lookup or the script returns data. If the script uses `GlideRecord` while the flow already looked up records, you are querying twice; that is acceptable for a lab but worth simplifying later.

**Challenge:** Replace the Script action with a **For Each** loop over the lookup results and build the summary with data pills.

---

### Scenario 4: Reusable approval subflow

**Goal:** Build a subflow with defined inputs and outputs.

**Real-world context:** Several flows need a duty-manager approval. Duplicating the approval logic creates inconsistent notifications and audit behavior. A subflow makes it reusable.

**Steps**

1. In Flow Designer, click **New > Subflow**.
2. Name it `CAD Lab - Duty Manager Approval`.
3. Add inputs:
   - `record_sys_id` (string)
   - `approval_message` (string)
4. Add **Ask for Approval**:
   - **Record:** the `record_sys_id` input
   - **Approval field:** the appropriate approval field for your table
   - **Message:** the `approval_message` input
5. Add an output:
   - `approval_state` (string), mapped from the approval result.
6. Save and publish the subflow.
7. Create a parent flow with a record trigger on Incident (for example, Priority changes to 1) and add **Call Subflow**. Pass the incident `sys_id` and a message.
8. In the parent, add **If** logic on `approval_state`.

**Expected result:** The parent flow calls the subflow, the approval is created, and the parent branches on the returned state. The same subflow can be called from another flow without duplicating actions.

**If it doesn't work:** If the subflow is not available, confirm it is published and the inputs are defined. If the approval fails, check the record's approval table and the user's approval permissions.

**Challenge:** Add a `rejection_reason` output and use it to update the parent record when the approval is rejected.

---

### Scenario 5: Handle a failed integration step

**Goal:** Design a failure path instead of assuming the happy path.

**Real-world context:** A flow calls an external ticketing API. If the API is down, the flow must not silently lose the request. It should record the failure and notify the integration owner.

**Steps**

1. Create a flow with a record trigger on a test table (or use an existing flow).
2. Add a **REST** step:
   - **Method:** POST
   - **Endpoint:** `https://example.invalid/api/tickets` (intentionally unreachable for the lab)
   - **Body:** a small JSON payload with the record number.
3. Configure the step's **error handling**:
   - On error, run a custom error path.
4. In the error path:
   - **Create Record:** a failure log record, or add a work note to the source record.
   - **Send Email:** notify the integration owner.
   - **End Flow:** mark the run as failed.
5. Test the flow.

**Expected result:** The REST step fails, the error path runs, the failure is recorded, and the owner is notified. The flow does not silently report success.

**If it doesn't work:** If the error path does not run, confirm the step's error behavior is set to the custom path, not "continue." If the failure record is not created, check the table and required fields.

**Challenge:** Add a retry with a maximum of two attempts and explain why unbounded retries are dangerous.

---

### Scenario 6: Publish a knowledge article with user criteria

**Goal:** Create a knowledge base, an article, and an audience rule.

**Real-world context:** The service desk wants a "VPN troubleshooting" article visible to internal employees but not to contractors. The article must go through review before publication.

**Steps**

1. Navigate to **Knowledge > Knowledge Bases** (or search the filter navigator for **Knowledge Bases**) and click **New**.
2. Create a base:
   - **Name:** `CAD Lab IT Knowledge`
   - **Publishing workflow:** `Knowledge - Approval Publish` (or the approval workflow available in your instance)
   - **Owner:** your test user
3. Save.
4. Create a category under the base:
   - **Name:** `Network`
5. Create an article:
   - **Knowledge base:** `CAD Lab IT Knowledge`
   - **Category:** `Network`
   - **Short description:** `VPN troubleshooting`
   - **Article type:** `text` (or the default)
   - **Body:** steps to reconnect the VPN.
6. Submit the article for review and approve it (as the owner/approver) until it is **Published**.
7. Open **User Criteria** (search the filter navigator) and create:
   - **Name:** `CAD Lab - Internal Employees Can Read`
   - **Can Read:** a group containing internal employees (or your test user)
   - **Cannot Read:** a contractor test user or group
8. Attach the criteria to the knowledge base or category as appropriate.
9. Open an incident and configure **Contextual Search** from the form context menu (right-click the header > **Configure > Contextual Search**). Attach `CAD Lab IT Knowledge`.
10. Type a short description containing `VPN` and observe the suggestions.

**Expected result:** The article is published after approval. An internal user can find it; the contractor cannot. The incident form shows the article as a contextual suggestion.

**If it doesn't work:** If the article stays in Draft, check the base's publishing workflow and your approval. If the contractor can still read it, confirm the Cannot Read criterion is attached at the same or a higher level and that "Cannot" overrides "Can." If contextual search shows nothing, confirm the knowledge base is attached to Incident and the article is indexed.

**Challenge:** Add a `valid_to` date 90 days from now and build a scheduled flow that flags expired articles for review.

---

### Final checklist

- [ ] I built a record-triggered flow with a precise condition.
- [ ] I added an If branch that creates a task only when needed.
- [ ] I built a scheduled flow with a bounded lookup.
- [ ] I created a subflow with inputs and outputs.
- [ ] I added a custom error path to a failing step.
- [ ] I created a knowledge base, category, and article.
- [ ] I published through an approval workflow.
- [ ] I tested Can Read and Cannot Read with two users.
- [ ] I configured contextual search on Incident.

---

### Extra practice

1. **Trigger guard.** Add a condition to Scenario 1 that prevents the flow from running when the incident was created by an integration user.
2. **Wait step.** Add a Wait for the incident to be assigned, with a one-day timeout. Explain why Wait is not a scheduled job.
3. **Subflow reuse.** Call the approval subflow from a Change flow and compare the inputs.
4. **Feedback loop.** Create a flow that creates a review task when an article receives three negative feedback ratings.
5. **Retirement.** Build a scheduled flow that sets articles with an expired `valid_to` to Pending Retirement.

---

### What to review next

You have completed the CAD track. Review the exam essentials in each lesson, rebuild the labs without instructions, and practice explaining the trade-offs: Before vs. After, After vs. Async, Client Script vs. UI Policy, Business Rule vs. Flow, and `g_scratchpad` vs. `GlideAjax`.
