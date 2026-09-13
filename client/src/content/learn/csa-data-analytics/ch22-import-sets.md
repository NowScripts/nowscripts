## What are Import Sets?
An **Import Set** is a tool used to import data from various external data sources, and then map that data into ServiceNow tables. 

If your company just bought ServiceNow and needs to load 10,000 user accounts from an Excel spreadsheet into the `sys_user` table, you use an Import Set. 

---

## The Import Process (4 Steps)
Data does not go straight from your Excel file into the final ServiceNow table. That would be dangerous because the data might be messy or improperly formatted. Instead, it goes through a staged process.

### Step 1: Data Source
You define where the data is coming from.
* ServiceNow supports multiple formats: **Excel, CSV, XML, JDBC** (direct database connection), and **REST/SOAP** network protocols.

### Step 2: Import Set Table (The Staging Area)
When you load the data, ServiceNow automatically creates a temporary table called the **Import Set Table** (also known as a Staging Table). 
* All 10,000 rows of your Excel sheet are dumped here exactly as they appear in the file.
* This acts as a safe waiting room. No live data has been touched yet.

### Step 3: Transform Map
The **Transform Map** is the "translator" or the bridge. It provides a set of field maps that determine the relationships between fields in the temporary Import Set Table and fields in the final Target Table.
* *Example:* The Excel sheet has a column called `First Name`. The Transform Map tells ServiceNow to take the data in `First Name` and place it into the `first_name` field on the ServiceNow `sys_user` table.

### Step 4: Target Table
This is the final destination for your data (e.g., `sys_user`, `incident`, or `cmdb_ci`). 
When you click **Run Transform**, the system uses the Transform Map to move data from the Staging Area into the Target Table.

---

## Coalescing (Preventing Duplicates)
If you run an import of 10,000 users today, and then run it again tomorrow, how does ServiceNow know not to create 10,000 duplicate users? 
The answer is **Coalesce**.

When you configure the Transform Map, you choose a specific field (like `Email Address` or `Employee ID`) and mark it as the **Coalesce field**. This acts as a unique identifier.

* **If a match is found:** The existing record in the Target Table is *Updated*.
* **If NO match is found:** A new record is *Inserted* into the Target Table.

You can also do a **Multi-field Coalesce** (e.g., matching on both First Name AND Last Name) if one field isn't unique enough.

---

## Transform Scripts
Sometimes, simple field mapping isn't enough. You might need to change the data as it moves from the staging table to the target table. 
* *Example:* The Excel file has names in all lowercase ("john doe"), but you want them capitalized ("John Doe") in ServiceNow.
* You can write **Transform Scripts** (JavaScript) that run on the data while it is passing through the Transform Map to manipulate, clean, or format the text automatically before it reaches the Target Table.
