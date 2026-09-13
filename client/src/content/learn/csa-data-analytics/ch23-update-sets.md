## What is an Update Set?
An **Update Set** is a container that records all the configuration changes and customizations a developer makes in a ServiceNow instance. 

In the real world, you never build new features directly in the live "Production" environment. You build them in a safe "Development" environment. Once everything is tested and working, you use an Update Set to move those changes from Development into Production.

*Think of an Update Set as a moving box. You pack all your new code, forms, and tables into the box, tape it up, and ship it to the next instance.*

---

## What is Captured vs. What is NOT Captured
It is critical to understand what goes into an Update Set and what does not.

### Captured (Configuration/Customization)
Things that change the *structure* or *behavior* of the platform are captured.
* Business Rules, Client Scripts, and UI Policies
* New Tables and Fields
* Form Layouts and List Layouts
* Workflows and Flows
* Roles and ACLs

### NOT Captured (Data)
Actual transactional data or records created by users are **never** captured in an Update Set.
* Incidents, Problems, and Changes
* User and Group records
* CIs (Configuration Items)
* Passwords and Schedules
* *Note: If you need to move data between instances, you use an XML Export/Import, not an Update Set.*

---

## The Lifecycle of an Update Set

1. **In progress:** The developer creates a new Update Set and marks it as their active set. As they build scripts and modify forms, the system automatically records those changes into this active Update Set.
2. **Complete:** Once development is finished, the developer changes the state of the Update Set to "Complete." *No more changes can be recorded in it.*
3. **Retrieve / Export:** The Update Set is pulled from the Dev instance into the Test or Production instance. (You can do this via an instance-to-instance connection, or by downloading it as an XML file).
4. **Preview:** Before applying the changes, the destination instance checks the Update Set against its current configuration to see if there are any conflicts or errors.
5. **Commit:** If the preview is clean (or conflicts are resolved), the admin clicks "Commit." The changes are permanently applied to the new instance.

---

## Best Practices for Update Sets
* **Default Update Set:** Every instance has a "Default" update set. *Never* use this to move code. Always create a named Update Set for your specific project (e.g., "HR Portal V1.2").
* **Naming Convention:** Use clear names and descriptions so other admins know exactly what the Update Set contains.
* **Batching:** If you have a large project with 5 different developers working in 5 different Update Sets, you can group them together into an **Update Set Batch**. This allows you to preview and commit all 5 update sets together at the exact same time, preventing errors caused by committing them in the wrong order.
* **Don't touch completed sets:** Once an Update Set is Complete, never change it back to In Progress. If you forgot a script, create a new Update Set (e.g., "HR Portal V1.2 - Fix") to capture the missing piece.
