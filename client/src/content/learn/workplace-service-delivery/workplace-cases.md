# Workplace Cases: The Foundation of Service Execution

At the heart of every workplace operational interaction in ServiceNow lies the **Workplace Case**. Whether someone reports a broken height-adjustable desk, orders extra recycling bins for an upcoming event, or requests an ergonomic keyboard tray, that demand is captured, processed, and tracked inside a single structured record: `sn_wsd_case_workplace_case`.

In this lesson, we will explore the internal architecture of a Workplace Case, examine its core fields and relationships to the physical workplace, review the various ways cases are created, and explore code examples for backend automation.

---

## The Anatomy of a Workplace Case Record

The Workplace Case table (`sn_wsd_case_workplace_case`) extends the base ServiceNow `task` table. This inheritance model gives it access to standard task attributes—like numbers, assignments, timers, and journal entries—while adding specialized spatial fields specific to physical facility management.

```
+--------------------------------------------------------------------------+
|                  Workplace Case Record Architecture                      |
+--------------------------------------------------------------------------+
|  IDENTIFICATION & REQUESTER                                              |
|  - Number (e.g., WPC0010482)           - Opened by / Opened for          |
|  - Contact / Phone                     - Company / Cost Center           |
+--------------------------------------------------------------------------+
|  SPATIAL HIERARCHY (sn_wsd_core References)                             |
|  - Workplace Location (Site/Campus)    - Building                        |
|  - Floor                               - Workplace Space / Room / Desk   |
+--------------------------------------------------------------------------+
|  CLASSIFICATION & PRIORITIZATION                                         |
|  - Category (sn_wsd_case_category)     - Subcategory                     |
|  - Impact (1-High, 2-Med, 3-Low)       - Urgency (1-High, 2-Med, 3-Low)  |
|  - Priority (Calculated 1-Critical to 5-Planning)                        |
+--------------------------------------------------------------------------+
|  EXECUTION & SLA TRACKING                                                |
|  - State (Draft, Submitted, WIP, Awaiting Info, Resolved, Closed)        |
|  - Assignment Group                    - Assigned To                     |
|  - Due Date / Target Date              - Active SLAs & Task Counters     |
+--------------------------------------------------------------------------+
```

### Essential Fields Breakdown

1. **`opened_for` vs. `opened_by`**:
   * `opened_for`: The employee experiencing the issue or receiving the service.
   * `opened_by`: The user who entered the ticket (e.g., an executive assistant submitting a case on behalf of their VP, or a workplace host reporting a broken monitor for a visiting guest).
2. **Spatial References (The Location Hierarchy)**:
   * Unlike an IT incident which often points to a generic `cmn_location`, a Workplace Case links directly to the granular **Workplace Core** entities:
     * `workplace_location` (`sn_wsd_core_location`)
     * `building` (`sn_wsd_core_building`)
     * `floor` (`sn_wsd_core_floor`)
     * `space` (`sn_wsd_core_space`)
   * This multi-level reference allows dispatchers to filter cases by specific floors or buildings instantly.
3. **Category and Subcategory**:
   * Governed by `sn_wsd_case_category` and `sn_wsd_case_subcategory` reference tables.
   * Prevents inconsistent free-text labeling and drives automated assignment rules and SLA durations.
4. **State Management**:
   * Dictates the progress of the work and triggers notifications or workflow branches.

---

## How Workplace Cases Are Created

Cases enter the ServiceNow platform through four primary mechanisms:

```mermaid
flowchart TD
    A1[Self-Service Portal\nEmployee Center Pro] -->|Record Producer| Case[sn_wsd_case_workplace_case]
    A2[ServiceNow Indoors Mobile\nQR Code Floor Scan] -->|Mobile REST API| Case
    A3[IoT Sensors / BMS\nTemperature, Leaks, Air Quality] -->|Inbound Webhook / REST| Case
    A4[Now Assist / Virtual Agent\nConversational AI Chat] -->|NLU / GenAI Prompt| Case
```

### 1. Employee Center Record Producers
The most common method is through catalog items built on **Record Producers**. When an employee clicks "Report Temperature Issue" in the Employee Center:
* The user's default building and floor are auto-populated from their user profile or desk reservation.
* Mandatory fields ensure the employee specifies whether it is *too hot* or *too cold*.
* Upon submission, the record producer creates a clean record directly in `sn_wsd_case_workplace_case`.

### 2. QR Code Scans on Physical Assets
Modern offices place dynamic QR codes on desks, meeting room table hubs, and restroom doors.
* When an employee points their smartphone camera at the QR code, it opens the ServiceNow Indoors app or a mobile web link.
* The URL carries context parameters: `?building=bld_04&floor=fl_02&space=conf_room_204`.
* The resulting case is instantly pinned to the exact physical space without the user having to guess which room they are in!

### 3. Automated Triggers from IoT & Smart Buildings
In modern smart offices (integrated with Building Management Systems - BMS):
* An environmental IoT sensor detects ambient temperature exceeding 28°C (82°F) in a server room or conference area.
* A REST API call triggers ServiceNow, creating a high-priority Workplace Case with no human intervention needed.

### 4. Conversational AI / Now Assist
Employees interact with a Virtual Agent bot embedded in Slack or Microsoft Teams:
* *"My desk light is buzzing and flickering."*
* The GenAI engine identifies the intent as **Lighting Maintenance**, asks the user to confirm their location, and generates the case.

---

## Parent-Child Cases & Mass Workplace Incidents

What happens when an entire water main breaks on Floor 2, affecting twelve conference rooms and fifty desks?

If thirty employees submit individual cases reporting *"Water on the floor near room 201"*, *"Flooding in corridor"*, and *"Bathroom overflowing"*, workplace coordinators should not work thirty isolated tickets.

```
               [ Parent Workplace Case: WPC0012000 ]
             "Main Pipe Burst - Building 3, Floor 2"
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
 [ Child: WPC0012001 ]   [ Child: WPC0012002 ]   [ Child: WPC0012003 ]
 "Water near Desk 204"   "Flooded Conf Room B"   "Restroom overflow"
```

### Benefits of the Parent-Child Relationship:
* **Synchronized Updates**: Adding a work note or customer communication to the parent case can automatically cascade down to all child cases via Flow Designer.
* **Bulk Resolution**: When the plumbing contractor repairs the main valve and vacuums the floor, resolving the parent case automatically resolves all thirty child cases, sending resolution notices to each requester simultaneously.
* **Accurate Metrics**: Facilities leadership sees that there was *one* major event, rather than thirty separate random failures.

---

## Working with Workplace Cases in Server-Side Scripting

As a ServiceNow developer or technical consultant, you will frequently interact with `sn_wsd_case_workplace_case` in Business Rules, Script Includes, and Scheduled Jobs.

Here is a practical GlideRecord script demonstrating how to create, query, and update a Workplace Case programmatically:

```javascript
// Example: Creating a high-priority emergency spill case programmatically
(function createEmergencyCase() {
    var grCase = new GlideRecord('sn_wsd_case_workplace_case');
    grCase.initialize();
    
    // Requester Information
    grCase.setValue('opened_for', 'a8f98bb0a9fe198100a43286214ea71f'); // Sys_id of user
    grCase.setValue('short_description', 'Chemical cleaning solution spill in 3rd Floor Lab');
    grCase.setValue('description', 'A gallon of solvent was accidentally dropped near fume hood 3. Room evacuated.');
    
    // Spatial Hierarchy References (sn_wsd_core)
    grCase.setValue('workplace_location', 'd8c43900b1e1011003ba7f29ac012345'); // HQ Campus
    grCase.setValue('building', 'b8c43900b1e1011003ba7f29ac012399');           // Building A
    grCase.setValue('floor', 'f8c43900b1e1011003ba7f29ac012388');              // Floor 3
    grCase.setValue('space', 's8c43900b1e1011003ba7f29ac012377');              // Lab 302
    
    // Priority & Urgency (1 = High)
    grCase.setValue('urgency', '1');
    grCase.setValue('impact', '1'); // Calculates Priority 1 (Critical)
    
    // Category mapping
    grCase.setValue('category', 'facilities_maintenance');
    grCase.setValue('subcategory', 'chemical_spill');
    
    // Initial State: 1 = Submitted
    grCase.setValue('state', '1');
    
    var caseSysId = grCase.insert();
    
    if (caseSysId) {
        gs.info('Emergency Workplace Case created successfully: ' + grCase.getValue('number'));
    } else {
        gs.error('Failed to create emergency workplace case.');
    }
})();
```

### Querying Open Cases by Building

```javascript
// Querying all active facilities cases in Building B
var caseGR = new GlideRecord('sn_wsd_case_workplace_case');
caseGR.addActiveQuery();
caseGR.addQuery('building.name', 'Building B');
caseGR.addQuery('state', 'IN', '1,2,3'); // Submitted, In Progress, On Hold
caseGR.orderByDesc('priority');
caseGR.query();

while (caseGR.next()) {
    gs.info('Case: ' + caseGR.getValue('number') + 
            ' | Priority: ' + caseGR.getDisplayValue('priority') + 
            ' | Space: ' + caseGR.space.getDisplayValue());
}
```

> [!TIP]
> **Best Practice**: Whenever possible, avoid hardcoding `sys_id` values in your production scripts. Utilize System Properties (`gs.getProperty()`) or script includes with dynamic lookups to maintain portability across Dev, Test, and Production instances.

---

## Best Practices for Workplace Case Configuration

1. **Keep Forms Concise**: Employees reporting an issue from a mobile phone in a noisy hallway will abandon forms with fifteen mandatory fields. Require only: *What is the problem? Where is it? What is the impact?*
2. **Leverage User Context**: If an employee has a current active desk reservation in `sn_wsd_rsv_reservation`, auto-fill the location fields on the case form so they don't have to re-enter their floor and desk number!
3. **Use Scoped APIs**: Always respect the `sn_wsd_case` application scope. Avoid writing direct queries against global tables from within WSD without proper Cross-Scope Access Privileges.
4. **Enforce Work Notes vs. Additional Comments**: Train facilities technicians that internal contractor costs and vendor phone numbers belong strictly in **Work Notes** (private), while schedule updates belong in **Additional Comments** (visible to the employee).

---

## Next Steps

Now that you understand the structure and data relationships of a Workplace Case, how do we classify work across diverse operational teams? In the next lesson, we will dive into **Case Types and Categories**.
