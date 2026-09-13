## Hands-On Lab: Forms & Lists

Welcome to the Forms & Lists practice lab! As an Admin, customizing how users view and interact with data is 50% of your job. Let's practice making the system easier to use.

---

### 🛠️ Scenario 1: Personalizing a List View
**Real-World Context:** You are an IT Manager. When you look at the list of all Incidents, you don't care about the "Category" field. You want to replace it with the "Assigned to" field so you can see who is working on what.
**Step-by-Step Instructions:**
1. Navigate to **Incident > All**.
2. Click the **Gear Icon** (Personalize List) in the top-left header of the list (next to the column names).
3. In the "Selected" column, click on `Category` and use the left arrow (`<`) to remove it.
4. In the "Available" column, find `Assigned to`, click it, and use the right arrow (`>`) to add it to the Selected column.
5. Move `Assigned to` up or down to place it where you want, then click **OK**.
6. **Verify:** Look at the columns in your Incident list. Category is gone, and Assigned To is visible! *(Note: This only affects YOUR view, not other users).*

---

### 🛠️ Scenario 2: Configuring a Form Layout (For Everyone)
**Real-World Context:** The Helpdesk team requested that the "Configuration Item" (CI) field be moved directly below the "Caller" field on the Incident form so they don't miss it.
**Step-by-Step Instructions:**
1. Open any existing **Incident** record.
2. Right-click the grey form header (top bar) and select **Configure > Form Layout**.
3. In the "Selected" bucket, find `Configuration Item`.
4. Use the **Up/Down arrows** to move it so it sits immediately below `Caller`.
5. Click **Save**.
6. **Verify:** The Configuration Item field is now globally repositioned on the Incident form for all users.

---

### 🛠️ Scenario 3: Creating a Custom List Filter
**Real-World Context:** You are tired of clicking the filter funnel and manually searching for "Active Incidents assigned to the Network team" every single morning. You want to save this search.
**Step-by-Step Instructions:**
1. Navigate to **Incident > All**.
2. Click the **Filter Funnel** icon next to the breadcrumbs.
3. Build this condition: `[Active] [is] [true]` AND `[Assignment Group] [is] [Network]`.
4. Click **Run** to see the results.
5. Click the **Filter Funnel** again, and click **Save**.
6. Name it: `Active Network Incidents` and save it for yourself.
7. **Verify:** Click the hamburger menu (three lines) in the top-left of the list, go to **Filters**, and you will see your new custom filter permanently saved!

---

### 🛠️ Scenario 4: Adding a Form Section (Tab)
**Real-World Context:** The Problem Management team wants a dedicated tab on the Problem form specifically for "Root Cause Analysis" fields so it doesn't clutter the main screen.
**Step-by-Step Instructions:**
1. Navigate to **Problem > All** and open any Problem record.
2. Right-click the form header and select **Configure > Form Layout**.
3. In the "Form view and section" area, look at the **Section** drop-down. Click **New**.
4. Name the new section `Root Cause Analysis` and click OK.
5. From the "Available" bucket, move `Workaround` and `Cause notes` into this new section.
6. Click **Save**.
7. **Verify:** Scroll down on the Problem form. You should now see a new tab called "Root Cause Analysis" containing those fields.

---

### 🛠️ Scenario 5: Applying a Formatter
**Real-World Context:** Users want to see a visual timeline of the stages of a Request Item (RITM) at the top of the form.
**Step-by-Step Instructions:**
1. Navigate to **Requested Items** (`sc_req_item.list` in the filter navigator) and open a record.
2. Right-click the form header and select **Configure > Form Layout**.
3. In the "Available" bucket, look for `Stage` (it might have a special icon indicating it's a formatter).
4. Move it to the very top of the "Selected" bucket.
5. Click **Save**.
6. **Verify:** You should now see a visual progress bar (formatter) at the top of the RITM form showing its current stage!
