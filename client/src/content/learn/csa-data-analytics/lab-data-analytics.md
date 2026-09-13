## Hands-On Lab: Data Management & Analytics

Welcome to the Data Management & Analytics lab! You will practice migrating configurations using Update Sets and visualizing data using Reports.

---

### 🛠️ Scenario 1: Creating an Update Set
**Real-World Context:** You are about to build a new feature for the HR team. Before you make any changes to the system, you must create a "moving box" (Update Set) to capture your work.
**Step-by-Step Instructions:**
1. Navigate to **System Update Sets > Local Update Sets**.
2. Click **New**.
3. Set **Name** to `HR Enhancements v1.0`.
4. Click **Submit and Make Current**.
5. **Verify:** Look at the globe/settings icon in your top right header. Your current Update Set should now say `HR Enhancements v1.0` instead of `Default`.

---

### 🛠️ Scenario 2: Capturing a Change in an Update Set
**Real-World Context:** With your new Update Set active, you will make a configuration change and verify that it was recorded.
**Step-by-Step Instructions:**
1. Ensure `HR Enhancements v1.0` is your active update set.
2. Navigate to **Incident > Create New**.
3. Right-click the form header and select **Configure > Form Layout**.
4. Move any unused field (like `Impact`) off the form and click **Save**.
5. Navigate back to **System Update Sets > Local Update Sets** and open your `HR Enhancements` record.
6. **Verify:** Scroll down to the **Customer Updates** related list. You should see a record detailing the exact Form Layout change you just made! Your change is captured and ready to be moved to Production.

---

### 🛠️ Scenario 3: Creating a Pie Chart Report
**Real-World Context:** The Helpdesk Manager wants a visual breakdown of all active incidents grouped by their Priority.
**Step-by-Step Instructions:**
1. Navigate to **Reports > Create New**.
2. Under the **Data** tab, set **Report name** to `Active Incidents by Priority`. 
3. Set **Source type** to `Table` and select `Incident`. Click Next.
4. Under the **Type** tab, select the **Pie** chart icon. Click Next.
5. Under the **Configure** tab, set **Group by** to `Priority`.
6. Click the **Filter funnel** icon and add a condition: `[Active] [is] [true]`. Click **Run** to preview the chart.
7. Click **Save** in the top right.

---

### 🛠️ Scenario 4: Sharing a Report
**Real-World Context:** You built the beautiful Pie chart, but the Helpdesk Manager just messaged you saying they can't see it. You forgot to share it!
**Step-by-Step Instructions:**
1. Open your `Active Incidents by Priority` report.
2. In the top right corner, click the **Share** icon (it looks like three connected nodes).
3. Select **Share**.
4. In the pop-up, select **Groups and Users**.
5. In the Groups field, select `Service Desk`. 
6. Click **OK**, then click **Save**.
7. **Verify:** Any member of the Service Desk group will now see this report in their "Group" tab in the Reports module!

---

### 🛠️ Scenario 5: Creating a Dashboard
**Real-World Context:** A manager wants the Pie Chart you just built, alongside a list of unassigned tickets, displayed on a single screen they can monitor all day.
**Step-by-Step Instructions:**
1. Navigate to **Self-Service > Dashboards**.
2. Click **Create a Dashboard** (or the New button).
3. Set **Name** to `Helpdesk Morning Monitor`. Click **Submit**.
4. On the blank dashboard, click the **Add Widgets** icon (plus sign) in the top right.
5. Under Reports, search for your `Active Incidents by Priority` report and click **Add**.
6. **Verify:** The pie chart is now pinned to the dashboard! You can drag it, resize it, and add more widgets to build a comprehensive view.
