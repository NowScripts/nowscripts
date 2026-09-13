## What is a Workflow?
A **Workflow** in ServiceNow is a sequence of automated steps (activities) that process a record. Workflows are commonly used for Service Catalog items (RITMs) to automate the approval routing and task creation.

When a user requests an item, the Workflow runs in the background to ensure the correct manager approves it and the correct IT teams receive tasks to fulfill it.

*(Note: ServiceNow is slowly phasing out the legacy Workflow Editor in favor of **Flow Designer**, but Workflows are still heavily used in existing environments and are required knowledge for the CSA exam.)*

---

## The Workflow Editor
The **Workflow Editor** is a drag-and-drop interface used to create and modify workflows. 

### Key Concepts:
1. **Canvas:** The main workspace where you drag and drop activities and connect them with transition lines.
2. **Palette:** The menu on the right side containing all the available activities (e.g., Approvals, Tasks, Timers) that you can drag onto the canvas.
3. **Activities:** The individual blocks representing a specific action. Every workflow must have at least a **Begin** and an **End** activity.
4. **Transitions:** The lines connecting activities. They determine the path the workflow takes. For example, an Approval activity has two transitions exiting it: "Approved" and "Rejected."

---

## Common Workflow Activities

* **Approval - User:** Pauses the workflow and sends an approval request to specific users.
* **Approval - Group:** Pauses the workflow and sends an approval request to an entire group (e.g., the CAB group).
* **Catalog Task:** Creates a Catalog Task (SCTASK) for a team to complete work. The workflow pauses until the task is closed.
* **Timer:** Pauses the workflow for a specific duration (e.g., wait 3 days).
* **Notification:** Sends an email to a specified user or group.
* **Set Values:** Automatically updates fields on the current record (e.g., changing the State field to "Work in Progress").

---

## Workflow States
A workflow goes through different states during its lifecycle:

1. **Checked Out:** The workflow is currently being edited by a developer. Changes made here only apply to the developer testing it. It does not affect live users.
2. **Published:** The workflow is active and available to all users. When a user submits a request, this is the version that runs.
3. **Unpublished:** The workflow is no longer active and will not trigger for new requests.

### Important Rule: Check Out vs Publish
If you need to make changes to a live workflow, you must **Check Out** the workflow first. This creates a safe draft version for you to edit. 
Once your changes are ready, you must click **Publish** to make your new version the active one. If you forget to publish, no one else will see your changes!

---

## Workflow Contexts
A **Workflow Context** is a real-time, running instance of a workflow attached to a specific record. 

If three different users order a laptop, the same Workflow definition is used, but it generates three separate **Workflow Contexts** (one for each RITM). You can view the Workflow Context to visually see exactly where the process is currently paused (highlighted in blue or green on the canvas) to help troubleshoot why a request is stuck.
