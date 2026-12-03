## Hands-On Lab: Data Management & Analytics

**Module:** Data Management & Analytics · **Time:** 80–100 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and a few incidents to report on.

Two skills keep a ServiceNow instance healthy: moving configuration safely between instances, and turning records into information people can act on. In this lab you will capture work in an update set, build and share reports, assemble a dashboard, schedule delivery, and export an update set the way a real promotion works.

> [!NOTE]
> ServiceNow has a classic Reports interface and newer analytics tools. Menu labels vary by release. If a path differs, search the filter navigator for `reports`, `dashboards`, or `update sets`.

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
| 1 | Create and activate an update set | Change capture | 8 min |
| 2 | Capture a form change in the set | Update set contents | 10 min |
| 3 | Build a pie chart of active incidents | Reporting | 15 min |
| 4 | Share the report with a group | Report sharing | 8 min |
| 5 | Build a morning dashboard | Dashboards | 12 min |
| 6 | Schedule the report by email | Scheduled delivery | 12 min |
| 7 | Add a filtered list widget | Dashboard filters | 12 min |
| 8 | Export and preview the update set | Promotion | 15 min |

---

### Scenario 1: Create and activate an update set

**Goal:** Capture every configuration change you make in one container.

**Real-world context:** You are about to build an HR enhancement. If you do not record the changes, you cannot move them to test or production reliably.

**Steps**

1. Navigate to **System Update Sets > Local Update Sets**.
2. Click **New**.
3. Set **Name** to `HR Enhancements v1.0`.
4. Add a short description such as `Form layout and report changes for HR`.
5. Click **Submit and Make Current**.
6. Look at the configuration indicator in the top-right header, near your profile.

**Expected result:** The header shows `HR Enhancements v1.0` as the current update set instead of `Default`.

**If it doesn't work:** If the set is not current, open it and choose **Set as Current**. If the header does not show update set information, enable it in your user preferences or hover the configuration icon.

> [!WARNING]
> Check your current update set before every change. Work accidentally captured in **Default** is much harder to find and promote later.

---

### Scenario 2: Capture a form change in the set

**Goal:** Prove that a configuration change is recorded in the update set.

**Real-world context:** You moved a field on the Incident form. Before promoting it, you need to see the exact customer update that will travel with the set.

**Steps**

1. Confirm `HR Enhancements v1.0` is current.
2. Open any **Incident** record.
3. Right-click the form header and choose **Configure > Form Layout**.
4. Move a field that is safe to reposition, such as **Impact**, to a new position.
5. Click **Save**.
6. Return to **System Update Sets > Local Update Sets** and open `HR Enhancements v1.0`.
7. Open the **Customer Updates** related list.

**Expected result:** A customer update record describes the form layout change, including the table and the configuration record it modified.

**If it doesn't work:** If the list is empty, the change may have been made while a different update set was current. Check the update set on the form header and repeat the change. Some changes create multiple customer updates; open the newest one.

> [!NOTE]
> An update set stores configuration records, not business data. It can move a form layout or a business rule. It does not move the incidents those rules act on.

---

### Scenario 3: Build a pie chart of active incidents

**Goal:** Show the help desk manager how active incidents are distributed by priority.

**Real-world context:** The manager suspects most open work is low priority, but the team feels buried in critical tickets. A chart settles the argument quickly.

**Steps**

1. Navigate to **Reports > Create New** (or **Reports > All > New**).
2. On the **Data** tab, set **Report name** to `Active Incidents by Priority`.
3. Set **Source type** to `Table` and choose `Incident`. Click **Next**.
4. On the **Type** tab, choose the **Pie** chart. Click **Next**.
5. On the **Configure** tab, set **Group by** to `Priority`.
6. Open the filter and add `[Active] [is] [true]`.
7. Click **Run** to preview the chart.
8. Click **Save**.

**Expected result:** The report displays a pie chart with one slice per priority, counting only active incidents.

**If it doesn't work:** If the chart is empty, remove the filter and run it again to confirm data exists. If priorities show as numbers instead of labels, check the field's choice configuration. Some releases put **Group by** under a different step; look for "Configure" or "Chart".

---

### Scenario 4: Share the report with a group

**Goal:** Let the Service Desk team see the report without sending screenshots.

**Real-world context:** You built the chart, but the manager cannot find it. Reports are private until you share them with users or groups.

**Steps**

1. Open `Active Incidents by Priority`.
2. Click the **Share** icon in the top-right corner.
3. Choose **Share**.
4. Select **Groups and Users**.
5. Add the `Service Desk` group.
6. Choose whether members can view or edit. For this lab, grant view access.
7. Click **OK**, then **Save**.

**Expected result:** Members of the Service Desk group can open the report from their Reports area, usually under a shared or group tab.

**If it doesn't work:** If the group cannot see it, confirm the share was saved and that the users have access to the Incident table. Sharing a report does not grant access to the underlying records; ACLs still apply.

---

### Scenario 5: Build a morning dashboard

**Goal:** Put the chart and a work list on one screen for daily monitoring.

**Real-world context:** The manager wants one page to open each morning: priority mix, unassigned work, and recent critical incidents.

**Steps**

1. Navigate to **Self-Service > Dashboards** (or **Dashboards > All**).
2. Click **Create a Dashboard** or **New**.
3. Set **Name** to `Helpdesk Morning Monitor`.
4. Click **Submit**.
5. On the empty dashboard, click **Add Widgets** or the plus icon.
6. Find `Active Incidents by Priority` under reports and add it.
7. Drag and resize the widget so the chart is readable.
8. Save the dashboard.

**Expected result:** The dashboard contains the pie chart and is available to users who have permission to view it.

**If it doesn't work:** If the report is missing from the widget list, confirm it is saved and shared with you. If the dashboard is blank after saving, refresh the page and check that the widget was added to the correct dashboard tab.

> [!TIP]
> A dashboard should answer a question, not display every report you own. Three to five widgets is usually enough for a daily view.

---

### Scenario 6: Schedule the report by email

**Goal:** Deliver the priority chart to the manager every weekday morning without manual work.

**Real-world context:** The manager checks the chart at 08:00. You should not have to open ServiceNow and send it.

**Steps**

1. Open `Active Incidents by Priority`.
2. Open the report menu and choose **Schedule** (or **Scheduled Exports**).
3. Set the schedule to weekdays at `08:00`.
4. Set the format to PDF or PNG.
5. Set the recipient to your test user or the manager account.
6. Set the subject to `Daily Active Incidents by Priority`.
7. Save the schedule.
8. Use **Run now** if your release provides it, then check **System Logs > Emails** or the scheduled export records.

**Expected result:** A scheduled job exists with the correct time, format, and recipient. A manual run produces an email record or export.

**If it doesn't work:** If no schedule appears, your release may call it **Scheduled Exports** under **Reports**. If the email is not delivered, remember that a PDI may not send external mail; check the email record and the scheduled job log instead.

---

### Scenario 7: Add a filtered list widget

**Goal:** Show unassigned incidents next to the chart so the manager can act immediately.

**Real-world context:** A chart shows the shape of the backlog. A list shows the actual tickets that need an owner today.

**Steps**

1. Open the `Helpdesk Morning Monitor` dashboard and choose **Edit**.
2. Click **Add Widgets** and choose a **List** widget.
3. Set the title to `Unassigned Active Incidents`.
4. Set the table to `Incident` and add the filter:
   - `[Active] [is] [true]`
   - `[Assigned to] [is empty]`
5. Choose columns such as **Number**, **Priority**, **Short description**, and **Created**.
6. Add the widget and save the dashboard.
7. Click a row in the list to confirm it opens the incident.

**Expected result:** The dashboard shows a live list of unassigned active incidents, and the rows link to the records.

**If it doesn't work:** If the list is empty but you know unassigned incidents exist, check the **Active** and **Assigned to** conditions. If rows do not open, confirm you have read access to Incident.

**Challenge:** Add a second list for incidents assigned to your group and sort it by **Priority** ascending so Priority 1 appears first.

---

### Scenario 8: Export and preview the update set

**Goal:** Move your captured changes out of the instance the way a real promotion does.

**Real-world context:** The changes are ready for test. You need an XML file and a preview that shows exactly what will be applied.

**Steps**

1. Return to **System Update Sets > Local Update Sets** and open `HR Enhancements v1.0`.
2. Confirm **Customer Updates** contains your form change.
3. Click **Export** (or **Export to XML**) and save the file.
4. Open **System Update Sets > Retrieved Update Sets**.
5. Click **Import Update Set from XML** and upload the file you exported.
6. Open the retrieved set and click **Preview Update Set**.
7. Review the preview results, including any conflicts or skipped records.
8. Do **not** commit the set in this exercise. You are practicing the review step.

**Expected result:** The retrieved update set previews successfully and lists the form layout change. You can explain what would be committed.

**If it doesn't work:** If the preview reports conflicts, they usually mean the target instance already has a different version of the same record. That is expected in a shared instance. If the export is empty, your changes were not captured in this set.

> [!WARNING]
> Preview before commit, and never commit an untested update set directly to production. Real promotions also need a backup plan for conflicts and a rollback path.

---

### Final checklist

- [ ] I created and activated an update set.
- [ ] I captured a form change as a customer update.
- [ ] I built a pie chart of active incidents.
- [ ] I shared the report with a group.
- [ ] I built a dashboard with the report.
- [ ] I scheduled the report for weekday delivery.
- [ ] I added a filtered list widget.
- [ ] I exported and previewed an update set.

---

### Extra practice

Try these without step-by-step instructions.

1. **Build a trend report.** Create a line or bar chart of incidents created per week for the last month. Explain what a manager should look for.
2. **Design for action.** Add a dashboard widget that shows incidents breaching their SLA. Decide whether it should be a report or a list and justify the choice.
3. **Share safely.** Share a report with a group, then test it as a user who lacks access to the source table. Record what happens and why.
4. **Plan a promotion.** Write the steps you would follow to move an update set from dev to test to production, including who approves each step.
5. **Audit your update set.** Open the customer updates and identify one record you expected and one you did not. Investigate the unexpected one.

---

### What to review next

You have finished the ServiceNow Fundamentals practice labs. Review the final checklist for each module, return to any scenario that felt slow, and try the extra practice until the clicks become familiar. The next step is to apply these skills to a full workflow: request, approval, fulfillment, reporting, and security.
