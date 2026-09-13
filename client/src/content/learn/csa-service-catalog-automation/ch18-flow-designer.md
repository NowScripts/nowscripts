## What is Flow Designer?
**Flow Designer** is the modern, intuitive interface for automating business processes in ServiceNow. It replaces the legacy Workflow Editor. 

Unlike the old Workflow Editor, which uses a drag-and-drop canvas with connected boxes, Flow Designer uses a natural-language, top-down approach. It allows process owners (not just developers) to build automations without needing to write complex code.

---

## Core Components of a Flow
Every Flow consists of three primary components: **Trigger**, **Actions**, and **Data (Data Pills)**.

### 1. Triggers
The **Trigger** determines *when* the flow should start running. 
* **Record-based Triggers:** The flow starts when a record is Created, Updated, or Deleted (e.g., when an Incident is created with Priority 1).
* **Schedule-based Triggers:** The flow starts at a specific date and time (e.g., run every Friday at 5 PM).
* **Application-based Triggers:** The flow starts based on an external event, like an incoming email or a REST API call.

### 2. Actions
**Actions** define *what* the flow actually does once it is triggered.
* **Common Actions include:** Create Record, Update Record, Delete Record, Send Email, Ask for Approval, Log Message.
* ServiceNow provides hundreds of pre-built actions, but developers can also create Custom Actions if a specific integration is needed.

### 3. Data Pills (The Data Panel)
As the flow executes, each trigger and action generates data. For example, the Trigger generates data about the exact record that was created.
This data is stored in the **Data Panel** (on the right side of the screen) as visual objects called **Data Pills**.

You can drag and drop Data Pills from previous steps into the inputs of future steps. 
* *Example:* If Step 1 creates a new User record, you can drag the Data Pill containing that User's Email Address into Step 2's "Send Email" action.

---

## Flow Logic
Sometimes you need your flow to make decisions, loop through records, or wait for something to happen. This is handled using **Flow Logic**.

* **If / Else If:** Executes a set of actions only if certain conditions are met.
* **For Each:** Takes a list of records and runs the same actions on every single record in the list.
* **Do the following in Parallel:** Executes multiple branches of actions at the exact same time, rather than sequentially.
* **Wait for Condition:** Pauses the flow completely until a specific record updates to meet a condition (e.g., Wait for Incident State to become Resolved).

---

## Subflows
A **Subflow** is a reusable sequence of actions that does not have a trigger. 
Instead of triggering automatically, a Subflow must be called by another Flow, a script, or an action.

* **Why use them?** If you have a complex sequence of 10 steps (like setting up a new user's Active Directory account), you don't want to rebuild those 10 steps in every single Flow. Instead, you build it once as a Subflow, and then any Flow can simply trigger the Subflow when needed.

---

## Benefits of Flow Designer
1. **No-Code/Low-Code:** Easier for non-developers to understand and build logic.
2. **Natural Language:** Steps are written in plain English, making them self-documenting.
3. **Upgrade Safe:** Built-in actions are maintained by ServiceNow and won't break during platform upgrades.
4. **Integration Hub:** Flow Designer seamlessly connects to external tools (like Slack, Jira, or Microsoft Teams) via Integration Hub spokes.
