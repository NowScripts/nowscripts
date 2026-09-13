## Hands-On Lab: Database & Architecture

Welcome to the Database & Architecture practice lab! Let's get under the hood of ServiceNow. You will be acting as a platform architect, building new tables and extending existing ones.

---

### 🛠️ Scenario 1: Creating a Custom Table
**Real-World Context:** HR wants a brand new application to track "Company Vehicles." They need a table built from scratch to store this data.
**Step-by-Step Instructions:**
1. Navigate to **System Definition > Tables**.
2. Click **New**.
3. Set the **Label** to `Company Vehicle`. (Notice the Name auto-populates with `u_company_vehicle`).
4. Keep **Extends table** blank (this is a standalone table).
5. Check the box for **Create module** and **Create mobile module** so we have a way to access it in the navigation menu.
6. Click **Submit**.
7. **Verify:** Type `Company Vehicle` in your Filter Navigator. You should see your new custom application and module!

---

### 🛠️ Scenario 2: Adding Custom Fields via Form Designer
**Real-World Context:** The "Company Vehicle" table is useless without fields. HR wants to track the License Plate (String) and Purchase Date (Date).
**Step-by-Step Instructions:**
1. Open your new **Company Vehicle** module and click **New** to open a blank form.
2. Right-click the form header and select **Configure > Form Design**.
3. In the left panel (Field Types tab), find **String** and drag it onto your form canvas.
4. Click the **Gear Icon** on the new String field. Change the Label to `License Plate` and close the gear menu.
5. Drag a **Date** field type onto the canvas.
6. Click the Gear Icon on it, change the Label to `Purchase Date`.
7. Click **Save** in the top right corner.
8. **Verify:** Go back to your Company Vehicle form and refresh. The two new fields are now there and ready to store data in the database!

---

### 🛠️ Scenario 3: Extending an Existing Table
**Real-World Context:** Facilities Management wants a ticketing system to track broken chairs and AC issues. Instead of building a table from scratch, we will extend the `Task` table so we inherit fields like Assigned To, State, and Priority for free.
**Step-by-Step Instructions:**
1. Navigate to **System Definition > Tables**.
2. Click **New**.
3. Set the **Label** to `Facilities Request`.
4. In the **Extends table** field, type `Task` and select it from the list.
5. Click **Submit**.
6. **Verify:** Open the new `Facilities Request` form. Notice that it already has all the standard ticketing fields (Number, Priority, State) because it inherited them from the Task table!

---

### 🛠️ Scenario 4: Exploring the Schema Map
**Real-World Context:** A developer is confused about how the `Incident` table connects to the `Task` table and asks you for a visual relationship map.
**Step-by-Step Instructions:**
1. Navigate to **System Definition > Tables**.
2. Search for and open the `Incident` table record.
3. Scroll down to the Related Links section and click **Show Schema Map**.
4. **Verify:** A visual map opens! 
5. Look at the colors. Yellow lines show tables that extend Incident. Red lines show tables that Incident extends (you should see it pointing to Task).

---

### 🛠️ Scenario 5: Viewing the Dictionary
**Real-World Context:** You need to know the exact database name and maximum character length for the "Short Description" field on the Incident table before writing a script.
**Step-by-Step Instructions:**
1. Open an existing **Incident** record.
2. Right-click the label of the **Short description** field.
3. Select **Show - 'short_description'**. A pop-up will appear with quick info.
4. Close the pop-up, right-click the label again, and select **Configure Dictionary**.
5. **Verify:** You are now looking at the exact database definition for this field! You can see its Type is `String` and its Max length is `160`.
