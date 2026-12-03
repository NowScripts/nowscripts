## Hands-On Lab: Service Catalog & Automation

**Module:** Service Catalog & Automation · **Time:** 90–110 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and access to Flow Designer.

The Service Catalog is the employee-facing storefront. Behind each item is a fulfillment process: variables collect the details, a flow creates tasks, approvals protect the company, and the RITM tracks the request. In this lab you will build the whole path for one catalog item.

> [!NOTE]
> A **Request (REQ)** contains one or more **Requested Items (RITM)**. Each RITM can create **Catalog Tasks (SCTASK)** for the teams that do the work. Knowing these three records makes the rest of the lab much easier.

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
| 1 | Create a Standing Desk catalog item | Catalog basics | 10 min |
| 2 | Add a color choice variable | Variables and choices | 12 min |
| 3 | Build a fulfillment flow | Flow Designer | 18 min |
| 4 | Attach the flow to the item | Process engine | 8 min |
| 5 | Hide a field until it is needed | Catalog UI Policies | 12 min |
| 6 | Reuse questions with a variable set | Variable sets | 12 min |
| 7 | Add an approval to the flow | Approvals | 15 min |
| 8 | Run the full request end to end | End-to-end testing | 15 min |

---

### Scenario 1: Create a Standing Desk catalog item

**Goal:** Publish a new item that employees can order from the Service Catalog.

**Real-world context:** HR wants employees to request an ergonomic standing desk through the portal instead of emailing facilities.

**Steps**

1. Navigate to **Service Catalog > Catalog Definitions > Maintain Items**.
2. Click **New**.
3. Set **Name** to `Standing Desk`.
4. Set **Catalogs** to `Service Catalog`.
5. Set **Category** to `Hardware` (or another category that exists in your PDI).
6. Add a short description such as `Request an ergonomic standing desk.`
7. Set **Price** to a value your PDI can display, for example `450`.
8. Click **Submit**.
9. Navigate to **Service Catalog > Hardware** (or the category you chose).

**Expected result:** The **Standing Desk** item appears in the catalog and can be opened by an end user.

**If it doesn't work:** If the item is missing, confirm it is active and that the catalog and category were set. Items can also be hidden by visibility rules or by the portal's catalog configuration.

---

### Scenario 2: Add a color choice variable

**Goal:** Collect the desk color in a controlled drop-down instead of free text.

**Real-world context:** Facilities needs to know whether to order a black or white desk. Free-text answers create typos and rework.

**Steps**

1. Open the `Standing Desk` catalog item.
2. In the **Variables** related list, click **New**.
3. Set **Type** to `Multiple Choice` or `Select Box`.
4. Set **Question** to `What color desk do you want?`
5. Set **Name** to `desk_color`.
6. Make the variable **Mandatory**.
7. Click **Submit**.
8. Open the variable and use the **Question Choices** related list to add `Black` and `White`.
9. Return to the catalog item and click **Try It**.

**Expected result:** The order form shows a color question with exactly two choices, and the form cannot be submitted without an answer.

**If it doesn't work:** If the choices do not appear, confirm they are attached to the variable and have an order value. If the question is missing from **Try It**, check that the variable is active and linked to the correct item.

---

### Scenario 3: Build a fulfillment flow

**Goal:** Create a task automatically when a desk is ordered.

**Real-world context:** Facilities currently learns about orders from a shared inbox. The task should appear in their queue with the request details already attached.

**Steps**

1. Navigate to **Flow Designer > Designer**.
2. Click **New > Flow** and name it `Standing Desk Fulfillment`.
3. In the trigger area, choose **Service Catalog**.
4. Set the trigger to run when a requested item is created for the **Standing Desk** item. If your release asks for a catalog item condition, select **Standing Desk**.
5. Click **Add an Action** and choose **ServiceNow Core > Create Catalog Task**.
6. Map the **Requested Item** data pill from the trigger into the action's requested item field.
7. Set **Short description** to `Deliver Standing Desk`.
8. Set **Assignment group** to `Facilities` or another group in your PDI.
9. Click **Done**, then **Save**, then **Activate** the flow.

**Expected result:** The flow is active and ready to create a catalog task for each new desk request.

**If it doesn't work:** If the trigger does not offer Service Catalog, confirm Flow Designer is installed and that you are editing a flow, not a subflow. If the action cannot find the Requested Item field, check that you mapped from the trigger and not from an earlier action.

> [!TIP]
> Name actions and steps in plain language. A future administrator should be able to read the flow from top to bottom and understand it without opening every step.

---

### Scenario 4: Attach the flow to the item

**Goal:** Tell the catalog item which fulfillment process to use.

**Real-world context:** The flow exists, but the Standing Desk item still does not know about it. Without this link, orders create a RITM and then sit with no task.

**Steps**

1. Return to **Service Catalog > Maintain Items** and open `Standing Desk`.
2. Open the **Process Engine** tab.
3. In the **Flow** field, use the lookup to select `Standing Desk Fulfillment`.
4. Click **Update**.

**Expected result:** The catalog item points to the flow. New orders should launch the fulfillment process.

**If it doesn't work:** If the flow is not selectable, confirm it is active and published. If the **Process Engine** tab is missing, your release may place the flow field in a different section of the item form; search the form for "Flow".

---

### Scenario 5: Hide a field until it is needed

**Goal:** Ask for a justification only when the employee picks the more expensive white desk.

**Real-world context:** White desks cost more, so finance wants a written reason before the order is approved. For black desks the question is irrelevant.

**Steps**

1. Open the `Standing Desk` item.
2. Add a new **Single Line Text** variable with the question `Justification for White Desk` and the name `white_justification`.
3. In the **Catalog UI Policies** related list, click **New**.
4. Set **Short description** to `Show justification if White`.
5. Set the condition `[What color desk do you want?] [is] [White]`.
6. Save the policy.
7. In **Catalog UI Policy Actions**, click **New**.
8. Select the `white_justification` variable and set **Visible** to `true` and **Mandatory** to `true`.
9. Click **Submit** and open **Try It**.

**Expected result:** The justification field is hidden when Black is selected and appears, required, when White is selected.

**If it doesn't work:** If the field never appears, confirm the policy condition references the exact choice value `White`. If it appears but is not mandatory, check the action record rather than the policy header. Clear the form cache or reload **Try It** after changes.

---

### Scenario 6: Reuse questions with a variable set

**Goal:** Group shared delivery questions so other catalog items can reuse them.

**Real-world context:** Facilities asks every hardware order for a building, floor, and delivery contact. Copying those questions into every item creates inconsistent forms.

**Steps**

1. Navigate to **Service Catalog > Catalog Variables > Variable Sets**.
2. Click **New**.
3. Set **Title** to `Delivery Details`.
4. Add three variables:
   - `Building` — Single Line Text, mandatory
   - `Floor` — Single Line Text, mandatory
   - `Delivery Contact` — Reference to User, mandatory
5. Click **Submit**.
6. Return to the `Standing Desk` item and find the **Variable Sets** related list.
7. Click **Edit**, add `Delivery Details`, and save.
8. Open **Try It** again.

**Expected result:** The delivery questions appear on the Standing Desk order form without being recreated on the item itself.

**If it doesn't work:** If the set does not appear, check that it is active and saved before opening the item. Variable sets can also be included through the catalog item's form layout or the portal; confirm the related list was updated.

**Challenge:** Create a second catalog item and attach the same variable set. Change one question in the set and confirm both items receive the update.

---

### Scenario 7: Add an approval to the flow

**Goal:** Require manager approval before facilities buys an expensive desk.

**Real-world context:** A standing desk is a capital expense. Orders above a threshold need approval, but small orders should still move quickly.

**Steps**

1. Open `Standing Desk Fulfillment` in **Flow Designer**.
2. Add an action after the trigger and before the catalog task: **ServiceNow Core > Ask for Approval**.
3. Map the **Requested Item** record to the approval action.
4. Set the approval rule to require the requester's manager. If your PDI does not have manager data, use a specific user such as `Fred Luddy` for testing.
5. Add a condition so approval is only required when the desk price is above your threshold, or keep it unconditional for this exercise.
6. Save and publish the flow.
7. Open **Try It**, submit an order, and open the generated RITM.

**Expected result:** The RITM shows an approval record in the **Approvers** related list. The catalog task is not created until the approval is approved.

**If it doesn't work:** If no approval appears, check that the flow was published after the change and that the trigger fired. If the task appears before approval, confirm the approval action is placed before the task in the flow order.

> [!WARNING]
> Approval logic is business logic. Test with real approval groups and edge cases — no manager, inactive manager, and a requester who is also the approver — before using it in production.

---

### Scenario 8: Run the full request end to end

**Goal:** Prove the whole path works: order, approval, task, and closure.

**Real-world context:** Each piece worked in isolation. Now you are the administrator who must confirm the employee experience end to end.

**Steps**

1. Open the Service Catalog and order a **Standing Desk** with color **White**.
2. Fill in the delivery details and the justification, then submit.
3. Open **Service Catalog > Requests > All** and find your request.
4. Open the REQ, then the RITM, and confirm the variables were copied.
5. Approve the approval as the approver.
6. Confirm the **Catalog Tasks** related list now contains `Deliver Standing Desk`.
7. Close the catalog task as **Closed Complete**.
8. Return to the RITM and confirm its state reflects the completed work.

**Expected result:** One request produces a RITM, an approval, and a catalog task, all linked together. The task assignment group is Facilities.

**If it doesn't work:** If the task is missing, check the flow execution details for an error. If the RITM has no variables, confirm the variable set and item variables are active. If the approval is stuck, impersonate the approver and approve it from **My Approvals**.

---

### Final checklist

- [ ] I created and published a catalog item.
- [ ] I added a mandatory choice variable.
- [ ] I built a flow that creates a catalog task.
- [ ] I attached the flow through the process engine.
- [ ] I used a catalog UI policy to show a conditional field.
- [ ] I reused questions with a variable set.
- [ ] I added an approval step.
- [ ] I completed one request end to end.

---

### Extra practice

Try these without step-by-step instructions.

1. **Add a second category.** Create a `Monitor Stand` item in the same category and reuse the delivery variable set. Give it its own flow or a shared flow with a condition.
2. **Build a "try it" test script.** Write five checks an administrator should perform on every new catalog item before publishing.
3. **Improve the approval.** Require approval only when the price is over 500. Test one order below and one above the threshold.
4. **Design for support.** Add a short description and an attachment field to the RITM so the fulfillment team can see the order context without opening variables.
5. **Break it on purpose.** Deactivate the flow and place an order. Record what the employee sees and what the fulfillers see. Reactivate the flow afterward.

---

### What to review next

In the next module, you will secure the platform and control communication in **Communications & Security**: notifications, inbound email actions, role elevation, and ACLs. Those skills decide who can see and change the records your catalog creates.
