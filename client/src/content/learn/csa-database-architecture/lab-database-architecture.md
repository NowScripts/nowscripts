## Hands-On Lab: Database & Architecture

**Module:** Database & Architecture · **Time:** 80–100 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and the ability to create tables and fields.

This lab goes under the hood. You will create a custom table, add fields, extend an existing table, inspect relationships, and read the dictionary. These are the skills behind almost every ServiceNow application.

> [!WARNING]
> Table and column changes affect the database schema. Work in your PDI. Do not create, rename, or delete tables in a production instance while practicing.

---

### How each scenario works

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why the change matters |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Create a custom table | Table design | 12 min |
| 2 | Add fields with Form Designer | Field creation | 12 min |
| 3 | Extend an existing table | Inheritance | 10 min |
| 4 | Explore the schema map | Relationships | 8 min |
| 5 | Read the dictionary | Field definitions | 8 min |
| 6 | Add a reference field | Relating tables | 12 min |
| 7 | Add a choice field with a default | Controlled values | 12 min |
| 8 | Make a field mandatory at the dictionary level | Data integrity | 10 min |

---

### Scenario 1: Create a custom table

**Goal:** Build a standalone table with its own records and navigation module.

**Real-world context:** HR wants to track company vehicles. There is no standard table for this, so you need to create one.

**Steps**

1. Navigate to **System Definition > Tables**.
2. Click **New**.
3. Set **Label** to `Company Vehicle`. The **Name** should auto-populate as `u_company_vehicle`.
4. Leave **Extends table** blank. This is a standalone table.
5. Check **Create module** and **Create mobile module** so users can open it from the navigator.
6. Click **Submit**.
7. In the filter navigator, type `Company Vehicle`.

**Expected result:** A new **Company Vehicle** module opens a list with no records. The table name starts with `u_` because it is a custom table.

**If it doesn't work:** If the table name does not start with `u_`, check that you are creating a custom table, not modifying a system table. If the module is missing, open the table record and confirm **Create module** was checked.

---

### Scenario 2: Add fields with Form Designer

**Goal:** Add fields to a form and let ServiceNow create the underlying columns.

**Real-world context:** The Company Vehicle table is empty. HR wants to track a license plate and a purchase date.

**Steps**

1. Open your **Company Vehicle** module and click **New** to open a blank form.
2. Right-click the form header and choose **Configure > Form Design**.
3. In the **Field Types** panel, drag **String** onto the form canvas.
4. Click the gear icon on the new field. Change the label to `License Plate` and close the settings.
5. Drag **Date** onto the canvas and label it `Purchase Date`.
6. Click **Save** in the top-right corner.
7. Return to the Company Vehicle form and refresh.

**Expected result:** The form shows **License Plate** and **Purchase Date**. Both fields are stored as columns on the `u_company_vehicle` table.

**If it doesn't work:** If the fields do not appear after refresh, confirm you saved the form design and are viewing the correct table. If a field name conflicts with an existing column, choose a different label.

---

### Scenario 3: Extend an existing table

**Goal:** Reuse standard task fields by creating a table that extends Task.

**Real-world context:** Facilities wants to track broken chairs and air-conditioning issues. Instead of rebuilding number, state, priority, and assignment fields, you extend the Task table.

**Steps**

1. Navigate to **System Definition > Tables** and click **New**.
2. Set **Label** to `Facilities Request`.
3. In **Extends table**, type `Task` and select it.
4. Click **Submit**.
5. Open a new **Facilities Request** record.

**Expected result:** The Facilities Request form already has standard task fields such as **Number**, **Priority**, **State**, and **Assigned to** because it inherits them from Task.

**If it doesn't work:** If the form is empty, check the **Extends table** value. If you selected the wrong table, create a new table rather than changing the schema of a table that already has records.

---

### Scenario 4: Explore the schema map

**Goal:** Visualize how a table relates to the tables it extends and the tables that extend it.

**Real-world context:** A developer asks how Incident connects to Task and which tables inherit from Incident. You need a visual answer.

**Steps**

1. Navigate to **System Definition > Tables**.
2. Search for and open the `Incident` table record.
3. Scroll to **Related Links** and click **Show Schema Map**.
4. Use the legend and hover over the connections.
5. Find the link between Incident and Task, then find at least one table that extends Incident.

**Expected result:** A visual map opens showing the table hierarchy and relationships. You can identify both the parent table and child tables.

**If it doesn't work:** If **Show Schema Map** is missing, your release may place it under a different related link or menu. You can still inspect the **Extends table** field on each table record.

> [!NOTE]
> The schema map shows the data model, not the physical database. It is a quick way to understand inheritance and references before writing a query or building a report.

---

### Scenario 5: Read the dictionary

**Goal:** Find the exact database name, type, and length of a field.

**Real-world context:** You are about to write a script and need to know the database name and maximum length of the Incident **Short description** field.

**Steps**

1. Open any **Incident** record.
2. Right-click the **Short description** label and choose **Show - 'short_description'**.
3. Review the quick information, then close it.
4. Right-click the label again and choose **Configure Dictionary**.
5. Find the **Type**, **Max length**, and **Column name** fields.

**Expected result:** The dictionary shows that the column is `short_description`, its type is String, and its maximum length is 160.

**If it doesn't work:** If **Configure Dictionary** is missing, your account lacks the required role. Use the admin account from your PDI. If the field label is different, open the table's **Columns** related list and inspect the column record directly.

---

### Scenario 6: Add a reference field

**Goal:** Link a record in one table to a record in another table.

**Real-world context:** HR wants to assign each company vehicle to a specific employee. The field should search the User table, not store a free-text name.

**Steps**

1. Open **System Definition > Tables** and open `Company Vehicle`.
2. Scroll to the **Columns** related list and click **New**.
3. Set **Column label** to `Assigned To`.
4. Set **Type** to `Reference`.
5. Set **Reference table** to `User [sys_user]`.
6. Click **Submit**.
7. Add the field to the Company Vehicle form using **Configure > Form Layout** if it is not already visible.
8. Open a Company Vehicle record and click the **Assigned To** lookup.

**Expected result:** The lookup opens the User table, and selecting a user stores a reference to that user record.

**If it doesn't work:** If the lookup is empty, check the reference table. If the field is missing from the form, add it through Form Layout. Reference fields store a sys_id, not the display name.

**Challenge:** Add a second reference field called `Support Group` that points to the Group table.

---

### Scenario 7: Add a choice field with a default

**Goal:** Limit a field to approved values and give new records a sensible starting value.

**Real-world context:** HR wants every vehicle to have a status: Available, In Use, or Maintenance. New vehicles should start as Available.

**Steps**

1. Open the `Company Vehicle` table record.
2. In the **Columns** related list, click **New**.
3. Set **Column label** to `Vehicle Status`.
4. Set **Type** to `Choice`.
5. Set **Default value** to `Available`.
6. Click **Submit**.
7. Open the new column record and use the **Choices** related list to add:
   - `Available`
   - `In Use`
   - `Maintenance`
8. Add the field to the form, then create a new Company Vehicle record.

**Expected result:** The form shows a drop-down with the three choices, and a new record defaults to **Available**.

**If it doesn't work:** If the default is blank, confirm the default value exactly matches a choice value. If the drop-down shows numbers, check the choice labels and values. Refresh the form after changing choices.

---

### Scenario 8: Make a field mandatory at the dictionary level

**Goal:** Enforce a required value for every record, not just on one form.

**Real-world context:** HR says a vehicle cannot exist without a license plate. A form-level requirement can be bypassed by imports or APIs, so you enforce it in the dictionary.

**Steps**

1. Open the `Company Vehicle` table and inspect the `License Plate` column.
2. Open the dictionary record for `License Plate`.
3. Set **Mandatory** to `true`.
4. Save the dictionary record.
5. Open **Company Vehicle > New** and try to save without filling in the license plate.

**Expected result:** ServiceNow blocks the save and marks **License Plate** as required, regardless of how the record is created.

**If it doesn't work:** If the form still saves, check that you changed the dictionary for the correct table and column. Clear the form cache and refresh. Remember that dictionary changes can affect existing integrations, so test carefully.

> [!NOTE]
> **Form Layout** controls where a field appears. **Dictionary** controls what the field is and how it behaves. A mandatory dictionary setting is stronger than a form-only requirement.

---

### Final checklist

- [ ] I created a standalone custom table.
- [ ] I added String and Date fields.
- [ ] I created a table that extends Task.
- [ ] I explored the schema map.
- [ ] I read a field's dictionary entry.
- [ ] I added a reference field to User.
- [ ] I added a choice field with a default.
- [ ] I enforced a mandatory field at the dictionary level.

---

### Extra practice

Try these without step-by-step instructions.

1. **Model a vehicle assignment history.** Create a table called `Vehicle Assignment` with a reference to Company Vehicle and a reference to User. Add a start date and an end date.
2. **Add a maintenance table.** Create `Vehicle Maintenance` that extends Task and references Company Vehicle. Add a related list of maintenance records to the Company Vehicle form.
3. **Compare standalone and extended tables.** Write down two advantages of extending Task and one reason you might choose a standalone table instead.
4. **Audit your new fields.** Use the dictionary to check the type, max length, and mandatory setting of every field you created.
5. **Test data integrity.** Try to save a Company Vehicle without a license plate, then try to enter a status that is not in the choice list. Explain why each result happened.

---

### What to review next

In the next module, you will practice **Administration & Policies**: creating groups, assigning roles through groups, and controlling form behavior with UI Policies and Data Policies.
