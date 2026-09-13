## What is Reporting?
A **Report** in ServiceNow is a visual representation of data. Reports allow managers, agents, and executives to analyze trends, track performance, and make data-driven decisions based on the records in the database.

ServiceNow provides a powerful, built-in **Report Designer** that lets you create reports without writing any code.

---

## The Report Designer (4 Steps)
When you create a new report, the interface guides you through four distinct tabs:

### 1. Data
Where is the data coming from?
* **Table:** Select a specific table (e.g., `Incident` or `sys_user`).
* **Data Source:** Select a predefined complex query if a simple table selection isn't enough.

### 2. Type
How do you want the data to look?
* You select the visualization type here. 
* *Common Types:* List, Pie Chart, Bar Chart, Donut, Time Series (Trend lines), Pivot Table, and Single Score (just a giant number).

### 3. Configure
How should the data be grouped and calculated?
* **Group by:** Group the slices of the pie by the `State` or `Priority` field.
* **Stack by:** Break a bar chart down into smaller colored blocks.
* **Aggregation:** Do you want to *Count* the number of tickets, or calculate the *Average* duration?

### 4. Style
How should the report be presented?
* Change the colors, add titles, adjust the chart size, and determine if data labels (the actual numbers) should display on the chart.

---

## Report Visibility and Sharing
By default, when you create a report, it is saved under "My Reports" and is only visible to you. 

To allow others to see it, you must **Share** the report. You can share a report with:
* **Everyone:** All users in the system.
* **Groups and Users:** Specific named individuals or teams (e.g., the Service Desk group).
* **Roles:** Anyone who holds a specific role (e.g., all users with the `itil` role).

*(Note: Even if you share a report with someone, they can only see the data if they pass the ACLs for that table! If an HR agent views an IT Incident report, the chart might say "0 records" because they don't have access to view IT data).*

---

## What is a Dashboard?
A **Dashboard** is a customizable canvas that allows you to display multiple reports, lists, and interactive widgets on a single screen.

Instead of a manager opening 10 different reports one by one every morning, they can open one "Morning Dashboard" that displays all 10 reports side-by-side in real-time.

### Interactive Filters
The most powerful feature of a Dashboard is **Interactive Filters**. 
An interactive filter is a drop-down menu at the top of the dashboard. If a manager selects "Priority 1" from the filter, *every single report* on the dashboard will instantly update to only show Priority 1 data. This prevents you from having to build hundreds of separate reports for every possible scenario.

### Performance Analytics (PA)
Standard Reports show the *current* state of the data (e.g., "How many open tickets do we have *right now*?").
**Performance Analytics (PA)** is a premium ServiceNow feature that takes snapshots of data every day. This allows you to track historical trends (e.g., "How many open tickets did we have *last month* compared to *this month*?"). PA is often visualized on Dashboards alongside standard reports.
