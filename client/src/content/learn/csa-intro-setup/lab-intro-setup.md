## Hands-On Lab: ServiceNow Introduction & Setup

Welcome to your first Real-World Practice Lab! The best way to learn ServiceNow is by doing it. Open your Personal Developer Instance (PDI) and complete the following scenarios just like a real ServiceNow Administrator would.

---

### 🛠️ Scenario 1: Tailoring the Workspace for Efficiency
**Real-World Context:** You just joined a new company as an admin. You will be checking Incidents and User records dozens of times a day. You need to make these modules easy to access.
**Step-by-Step Instructions:**
1. In the **Filter Navigator** (left-hand menu), type `incident`.
2. Hover over the **All** module under the Incident application and click the **Star** icon to favorite it.
3. Next, type `users` in the Filter Navigator.
4. Under the **User Administration** application, click the Star icon next to **Users**.
5. **Verify:** Click the **Favorites (Star)** tab at the top of the navigator. You should now see both modules saved for quick access!

---

### 🛠️ Scenario 2: Investigating a User Issue
**Real-World Context:** The Helpdesk manager calls you and says, "One of our employees, David Loo, says his ServiceNow instance is showing up in Spanish. Can you check his account?"
**Step-by-Step Instructions:**
1. Click your **Profile Picture** in the top right corner and select **Impersonate User**.
2. Search for `David Loo` and select his name.
3. You are now looking at ServiceNow exactly as David sees it! Check his language settings (gear icon).
4. **Verify:** Once you've confirmed the issue, click the Profile Picture again and select **End Impersonation** to return to your Admin account.

---

### 🛠️ Scenario 3: Finding a Lost Record
**Real-World Context:** A developer mentions they are working on a ticket starting with `INC0009002` but they forgot the exact number and don't know where it is.
**Step-by-Step Instructions:**
1. Click the **Global Search** magnifying glass icon in the top right header of the screen.
2. Type `INC0009` and hit **Enter**.
3. **Verify:** The system will search across all tables and display the exact Incident record (or records) matching that prefix.

---

### 🛠️ Scenario 4: Customizing Your Developer Environment
**Real-World Context:** You are going to be staring at this screen for 8 hours a day. You want to change the visual theme to match your preferences and enable the Developer tab.
**Step-by-Step Instructions:**
1. Click the **Gear Icon** (Settings) in the top right corner.
2. Under the **Theme** tab, select a dark or high-contrast theme.
3. Go to the **Developer** tab inside the settings menu.
4. Turn ON the toggle for **Show application picker in header**.
5. **Verify:** You should now see the theme updated, and a new drop-down in your top header showing your current Application scope (usually "Global").

---

### 🛠️ Scenario 5: Managing the List View Limit
**Real-World Context:** Your network is slow today, and loading lists of 100 incidents is taking too much time. You want to reduce the default number of rows shown on a screen to 20.
**Step-by-Step Instructions:**
1. Click the **Gear Icon** (Settings) in the top right corner.
2. Select the **Lists** tab.
3. Change the **Rows per page** drop-down to `20`.
4. **Verify:** Go back to your Favorites and click **Incident > All**. Scroll to the bottom of the list and verify it only shows 20 records per page!
