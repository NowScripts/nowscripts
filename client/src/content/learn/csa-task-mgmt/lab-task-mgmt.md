## Hands-On Lab: Task Management

Welcome to the Task Management lab! Your focus here is learning how to route work automatically and measure how long it takes to complete.

---

### 🛠️ Scenario 1: Creating an Assignment Rule
**Real-World Context:** The Helpdesk is wasting time manually assigning every server-related ticket to the Server Team. They want ServiceNow to do this automatically.
**Step-by-Step Instructions:**
1. Navigate to **System Policy > Rules > Assignment**.
2. Click **New**.
3. Set **Name** to `Route Server Issues`.
4. Set **Table** to `Incident`.
5. Under the **Conditions** tab, set: `[Category] [is] [Hardware]` AND `[Configuration Item] [contains] [Server]`.
6. Under the **Assign To** tab, set the **Group** to `Hardware` (or any existing server/hardware group in your PDI).
7. Click **Submit**.
8. **Verify:** Create a new Incident, set Category to Hardware, pick a CI with "Server" in the name, and save it. Watch the Assignment Group field automatically fill in!

---

### 🛠️ Scenario 2: Configuring a Related List
**Real-World Context:** When a Problem manager is looking at a Problem ticket, they need to quickly see all the Incidents that are caused by that problem. 
**Step-by-Step Instructions:**
1. Navigate to **Problem > All** and open an existing Problem record.
2. Right-click the form header and select **Configure > Related Lists**.
3. In the "Available" bucket, look for `Incident -> Problem` (this means Incident table, Problem field).
4. Move it to the "Selected" bucket.
5. Click **Save**.
6. **Verify:** Scroll to the bottom of the Problem form. You will now see a new tab showing all related Incidents!

---

### 🛠️ Scenario 3: Creating a Metric Definition
**Real-World Context:** Management wants to know exactly how long an Incident sits in the "Awaiting Caller" state before it gets moved back to "In Progress."
**Step-by-Step Instructions:**
1. Navigate to **Metrics > Definitions**.
2. Click **New**.
3. Set **Name** to `Time spent Awaiting Caller`.
4. Set **Table** to `Incident`.
5. Set **Field** to `State`.
6. Set **Type** to `Field value duration`.
7. Click **Submit**.
8. **Verify:** The system will now automatically track the duration every time a ticket state changes. You can view these logs in the `metric_instance` table.

---

### 🛠️ Scenario 4: Creating an SLA Definition (Priority 1)
**Real-World Context:** Your company signed a contract promising that all Priority 1 (Critical) Incidents will be resolved within 4 hours. You need to build this SLA.
**Step-by-Step Instructions:**
1. Navigate to **Service Level Management > SLA > SLA Definitions**.
2. Click **New**.
3. Set **Name** to `P1 Resolution - 4 Hours`. Set **Table** to `Incident`. Set **Target** to `Resolution`.
4. Set **Duration** to `4 Hours 0 Minutes 0 Seconds`.
5. Under **Start Condition**, set: `[Active] [is] [true]` AND `[Priority] [is] [1 - Critical]`.
6. Under **Pause Condition**, set: `[State] [is] [On Hold]`.
7. Under **Stop Condition**, set: `[State] [is] [Resolved]`.
8. Click **Submit**.

---

### 🛠️ Scenario 5: Testing the SLA
**Real-World Context:** You built the P1 SLA, but before deploying it to Production, you need to prove it attaches correctly to a ticket.
**Step-by-Step Instructions:**
1. Navigate to **Incident > Create New**.
2. Set the **Caller** to any user.
3. Set **Impact** to `1 - High` and **Urgency** to `1 - High` (This automatically sets Priority to 1 - Critical).
4. Save the record.
5. **Verify:** Scroll to the bottom of the Incident form and look at the **Task SLAs** related list. You should see your `P1 Resolution - 4 Hours` SLA attached and the timer ticking!
