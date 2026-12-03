## Hands-On Lab: Task Management

**Module:** Task Management · **Time:** 80–100 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and at least one Incident and Problem record.

Task Management is about two questions: **Who should do this work?** and **How long should it take?** In this lab you will route work automatically, show related records on a form, measure time in a state, and build SLAs that start, pause, and stop at the right moment.

> [!NOTE]
> ServiceNow labels vary slightly by release. If a menu path looks different, type the feature name in the filter navigator — for example `assignment rules`, `SLA definitions`, or `metric definitions`.

---

### How each scenario works

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why the configuration matters |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Route server incidents with an assignment rule | Automatic routing | 10 min |
| 2 | Show related incidents on a Problem form | Related lists | 8 min |
| 3 | Measure time in a state with a metric | Metrics | 10 min |
| 4 | Build a Priority 1 resolution SLA | SLA design | 15 min |
| 5 | Test the SLA on a live incident | SLA verification | 8 min |
| 6 | Add a business-hours schedule to an SLA | Schedules | 15 min |
| 7 | Test pause and stop conditions | SLA lifecycle | 12 min |
| 8 | Add a second assignment rule and check precedence | Rule order | 12 min |

---

### Scenario 1: Route server incidents with an assignment rule

**Goal:** Assign new server-related incidents to the right group without human help.

**Real-world context:** The help desk manually assigns every server ticket to the Server Team. Tickets sit unassigned for hours, and the team finds out too late.

**Steps**

1. Navigate to **System Policy > Rules > Assignment**.
2. Click **New**.
3. Set **Name** to `Route Server Issues`.
4. Set **Table** to `Incident`.
5. Open the **Conditions** tab and add:
   - `[Category] [is] [Hardware]`
   - `[Configuration Item.Name] [contains] [Server]`
6. Open the **Assign To** tab and set **Group** to a hardware or server group that exists in your PDI.
7. Click **Submit**.
8. Create a new Incident with **Category = Hardware** and a Configuration Item whose name contains `Server`.

**Expected result:** When the incident is saved, **Assignment group** fills in automatically with the group from the rule.

**If it doesn't work:** Confirm the rule is active and the table is Incident. Check that the CI name really contains `Server`. If another rule also matches, the rule with the lowest **Order** value wins; open the rule list and compare orders.

> [!TIP]
> Always test assignment rules with a brand-new record. Changing an existing record may not re-run every rule the way you expect.

---

### Scenario 2: Show related incidents on a Problem form

**Goal:** Let a problem manager see every incident linked to a problem without leaving the form.

**Real-world context:** A problem record explains the root cause of many incidents. The manager currently opens a separate list and filters by problem number, which is slow during a major outage review.

**Steps**

1. Open **Problem > All** and open any Problem record.
2. Right-click the form header and choose **Configure > Related Lists**.
3. In **Available**, find the Incident related list that joins on the Problem field. Depending on your release it may appear as `Incident -> Problem` or **Incidents**.
4. Move it to **Selected**.
5. Click **Save** and refresh the form.
6. Scroll to the related lists area.

**Expected result:** The Problem form shows an **Incidents** related list, with a way to add an incident.

**If it doesn't work:** If the related list is absent from **Available**, the Incident table may already show it through a different relationship. Look for an existing related list tab before adding a duplicate. If the form does not change, confirm you edited the correct view.

---

### Scenario 3: Measure time in a state with a metric

**Goal:** Track exactly how long incidents spend in **Awaiting Caller**.

**Real-world context:** Management suspects that incidents wait too long on the customer. Before changing the process, they want data.

**Steps**

1. Navigate to **Metrics > Definitions**.
2. Click **New**.
3. Set **Name** to `Time spent Awaiting Caller`.
4. Set **Table** to `Incident`.
5. Set **Field** to `State`.
6. Set **Type** to `Field value duration`.
7. Click **Submit**.
8. Open an incident, move it to **Awaiting Caller**, wait a moment, then move it back to **In Progress**.

**Expected result:** ServiceNow records a metric instance each time the state changes. You can inspect the results in the `metric_instance` table or through the metric definition's related lists.

**If it doesn't work:** Metrics collect data going forward; they do not backfill history. Confirm the metric definition is active and that the state values you used are valid choices on Incident. If you cannot see the `metric_instance` table, navigate to it directly by name with an admin account.

> [!NOTE]
> A metric answers "how long did this state last?" An SLA answers "did we meet the promise?" They are related, but they are not the same tool.

---

### Scenario 4: Build a Priority 1 resolution SLA

**Goal:** Create a four-hour resolution promise for critical incidents.

**Real-world context:** Your company signed a contract: every Priority 1 incident must be resolved within four hours. The service desk needs the timer to start automatically and pause when the customer is unavailable.

**Steps**

1. Navigate to **Service Level Management > SLA > SLA Definitions**.
2. Click **New**.
3. Set **Name** to `P1 Resolution - 4 Hours`.
4. Set **Table** to `Incident` and **Target** to `Resolution`.
5. Set **Duration** to `4 Hours 0 Minutes 0 Seconds`.
6. Under **Start Condition**, set `[Active] [is] [true]` **AND** `[Priority] [is] [1 - Critical]`.
7. Under **Pause Condition**, set `[State] [is] [On Hold]`.
8. Under **Stop Condition**, set `[State] [is] [Resolved]`.
9. Click **Submit**.

**Expected result:** The SLA definition is active. New Priority 1 incidents that are active will attach a task SLA and start counting down.

**If it doesn't work:** If the SLA never attaches, check that the start condition matches the record and that the definition is active. If the timer starts at the wrong time, review your pause condition — a condition that is already true at creation can pause the SLA immediately.

> [!WARNING]
> In many ServiceNow releases, a Target of Resolution requires a **Resolution** field or stop condition that actually sets the resolved state. If your form uses custom states, adapt the conditions rather than copying them blindly.

---

### Scenario 5: Test the SLA on a live incident

**Goal:** Prove the SLA attaches and the timer runs before anyone depends on it.

**Real-world context:** An SLA that looks correct in the definition form can still fail on a real ticket. Testing now is cheaper than explaining a missed contract later.

**Steps**

1. Navigate to **Incident > Create New**.
2. Set **Caller** to any user.
3. Set **Impact** to `1 - High` and **Urgency** to `1 - High`. Priority should become `1 - Critical`.
4. Save the record.
5. Scroll to the **Task SLAs** related list.
6. Open the attached SLA task and review the **Stage**, **Business time left**, and **Start time** fields.

**Expected result:** `P1 Resolution - 4 Hours` appears in Task SLAs with an active stage and a decreasing time left.

**If it doesn't work:** Confirm the incident is active and Priority is exactly `1 - Critical`. If another SLA already attached, check whether multiple SLA definitions match and whether that is intended. Refresh the form after saving.

---

### Scenario 6: Add a business-hours schedule to an SLA

**Goal:** Make an SLA count only during working hours.

**Real-world context:** The service desk works 08:00–18:00, Monday to Friday. A ticket opened at 17:30 should not burn through the whole night. You will create a schedule and attach it to a second SLA.

**Steps**

1. Navigate to **Service Level Management > SLA > Schedules** (or **System Schedule > Schedules**).
2. Click **New**.
3. Set **Name** to `Service Desk Hours`.
4. Set **Time zone** to your team's time zone.
5. Set the schedule to Monday–Friday, `08:00` to `18:00`.
6. Save the schedule.
7. Return to **SLA Definitions** and open your P1 SLA, or create a second definition called `P1 Resolution - 8 Business Hours`.
8. Set the **Schedule** field to `Service Desk Hours` and adjust the duration to `8 Hours`.
9. Save the definition.

**Expected result:** The SLA uses the schedule. Time outside working hours does not reduce the time left.

**If it doesn't work:** If the schedule does not appear, check that it was saved and that its time zone is correct. A common mistake is creating a 24×7 schedule by leaving all days selected and all hours filled.

> [!NOTE]
> Duration and schedule are different controls. Duration says **how much time** the team gets. The schedule says **which time counts**. Use both when the promise is written in business hours.

---

### Scenario 7: Test pause and stop conditions

**Goal:** Confirm that the SLA stops counting while the ticket waits on the customer and stops for good when resolved.

**Real-world context:** The contract says time spent waiting for the customer does not count against the team. You need proof before the first audit.

**Steps**

1. Open the Priority 1 incident from Scenario 5.
2. Note the **Business time left** value.
3. Change **State** to **On Hold** and save.
4. Wait at least one minute, then refresh the SLA task.
5. Change **State** back to **In Progress** and save.
6. Change **State** to **Resolved**, fill in any required fields, and save.
7. Open the Task SLA again and review its stage and end time.

**Expected result:** While On Hold, the SLA pauses and time left stops decreasing. After resolution, the SLA moves to a completed or stopped stage and no longer counts.

**If it doesn't work:** If the SLA does not pause, compare the state value on the record with the pause condition. If it does not stop, check the stop condition and whether another field must be set to resolve the incident. Clear the form cache and refresh if the related list looks stale.

**Challenge:** Reopen the incident and confirm the SLA does not restart. Explain why in one sentence.

---

### Scenario 8: Add a second assignment rule and check precedence

**Goal:** Understand what happens when two assignment rules match the same ticket.

**Real-world context:** The Server Team handles hardware incidents, but software incidents mentioning a server should go to the Platform Team. Without an order, the wrong rule may win.

**Steps**

1. Return to **System Policy > Rules > Assignment**.
2. Open your `Route Server Issues` rule and note its **Order** value.
3. Create a new rule called `Route Software Issues`.
4. Set **Table** to `Incident`.
5. Set the condition `[Category] [is] [Software]`.
6. Set **Group** to a software or platform group in your PDI.
7. Give the new rule a lower **Order** number than `Route Server Issues` if you want it to win.
8. Save both rules.
9. Create an incident with **Category = Software** and a CI name containing `Server`.

**Expected result:** Only one assignment rule sets the group. The rule with the lowest order among matching rules wins.

**If it doesn't work:** If both seem to apply, open the incident and check which group was set. Review the order values and make sure the conditions are mutually exclusive where possible. Assignment rules can also run on update, so test with a new record.

> [!TIP]
> Good routing rules are specific and few. If you need many rules, group the logic with a decision table or a flow instead of stacking dozens of overlapping conditions.

---

### Final checklist

- [ ] I routed hardware incidents automatically.
- [ ] I added a related list to a Problem form.
- [ ] I created a metric for time in a state.
- [ ] I built a Priority 1 resolution SLA.
- [ ] I tested that the SLA attaches to a live incident.
- [ ] I attached a business-hours schedule to an SLA.
- [ ] I tested pause and stop conditions.
- [ ] I created a second assignment rule and checked precedence.

---

### Extra practice

Try these without step-by-step instructions.

1. **Build a VIP routing rule.** Route incidents where the caller is a VIP to a senior support group. Test with a VIP and a non-VIP caller.
2. **Measure reassignment pain.** Create a metric that counts how many times the Assignment group changes on an incident. Explain how you would use the result.
3. **Design a P2 SLA.** Create an eight-business-hour SLA for Priority 2 incidents. Decide whether it should pause On Hold and justify your choice.
4. **Audit a form.** Pick one form and list the related lists an agent would need during a major incident. Add the most useful one.
5. **Write an SLA test plan.** List five cases you would test before production: start, pause, resume, stop, and a record that should not match.

---

### What to review next

In the next module, you will build the employee-facing side of this work in **Service Catalog & Automation**: catalog items, variables, flows, and the RITM and SCTASK records that fulfillment teams actually use.
