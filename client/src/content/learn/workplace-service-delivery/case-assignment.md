# Case Assignment and Dispatching in WSD

A high-priority workplace case is only as good as the speed at which it reaches someone capable of fixing it. If an employee logs a case for an overflowing water pipe in the executive boardroom, every minute that ticket sits idle in a generic triage inbox increases the physical damage to property and enterprise equipment.

In Workplace Service Delivery, **Case Assignment and Dispatching** is the intelligent routing mechanism that evaluates the location, category, urgency, and required technical skills of a case and directs it to the optimal technician, workplace coordinator, or external facilities vendor.

In this lesson, we will explore the three primary assignment architectures in ServiceNow WSD, dive into location-based dispatching, review Advanced Work Assignment (AWA), and see how external contractors are integrated into fulfillment workflows.

---

## The Assignment Engine Hierarchy

ServiceNow provides multiple tiers of assignment automation. Depending on your organization's scale and operational sophistication, you can utilize one or more of these methods:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Advanced Work Assignment (AWA) & Skills Engine           │
│    - Real-time omnichannel push to logged-in field agents   │
│    - Evaluates live capacity, current shift, and certs      │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Falls back to)
┌──────────────────────────────▼──────────────────────────────┐
│ 2. Flow Designer & Automated Decision Tables                │
│    - Dynamic multi-condition matrix evaluation              │
│    - Direct API integration with external vendor systems    │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Falls back to)
┌──────────────────────────────▼──────────────────────────────┐
│ 3. Standard Assignment Rules (sys_rule_assignment)          │
│    - Deterministic: Category + Building = Assignment Group  │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. Location-Based Assignment Rules

In IT service management, tickets often route based on technical software stacks (e.g., SAP Team vs. Active Directory Team) regardless of where the server resides. In Workplace Service Delivery, **physical geography is paramount**. 

A plumber based in the London office cannot unclog a drain in the Singapore office. Therefore, WSD assignment rules almost always rely on a combination of **Location Hierarchy** and **Category**:

```
[ Incoming Case ]
  Category: 'plumbing'
  Building: 'Austin Building 2'
        │
        ▼
[ Assignment Rule Lookup ]
  Rule Match: (Category == 'plumbing') AND (Building == 'Austin Building 2')
        │
        ▼
[ Assigned Group: 'WSD - Facilities - Austin Campus' ]
```

### Implementing an Assignment Rule
In ServiceNow, an assignment rule on `sn_wsd_case_workplace_case` evaluates conditions sequentially:

| Rule Name | Applies To (Table) | Conditions | Assigned Group |
| :--- | :--- | :--- | :--- |
| **WSD - NY HVAC** | `sn_wsd_case_workplace_case` | `building = New York HQ` AND `category = facilities` AND `subcategory = hvac` | *Facilities Maintenance - NYC HVAC* |
| **WSD - London Cleaning** | `sn_wsd_case_workplace_case` | `workplace_location.country = UK` AND `category = cleaning` | *Janitorial Services - UK Vendor* |
| **WSD - Global Ergonomics** | `sn_wsd_case_workplace_case` | `category = ergonomics` | *EHS & Ergonomics Specialists* |

> [!TIP]
> **Use Workplace Locations, Not Free Text**: Always configure your assignment rules against reference fields (`building`, `workplace_location`) rather than string fields. This ensures that any rename of a building in Workplace Core foundation data will not break your assignment rules.

---

## 2. Advanced Work Assignment (AWA) for Workplace Operations

While traditional assignment rules drop a case into a group queue where technicians manually "cherry-pick" tickets, modern workplace operations use **Advanced Work Assignment (AWA)** to actively push work to available technicians in real time.

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee / Sensor
    participant WSD as WSD Case Engine
    participant AWA as Advanced Work Assignment
    actor Agent as Field Technician (Mobile App)

    Employee->>WSD: Submits High-Urgency Case (Spill in Cafeteria)
    WSD->>AWA: Evaluates Service Channel & Routing Queue
    AWA->>AWA: Checks Agent Presence (Online), Shift, & Capacity
    AWA->>Agent: Sends Push Notification / Pop-up Card to Mobile
    alt Technician Accepts
        Agent->>AWA: Accepts within 30 seconds
        AWA->>WSD: Sets Assigned To = Technician, State = In Progress
    else Technician Rejects or Times Out
        AWA->>AWA: Re-routes to next available technician in Building
    end
```

### How AWA Operates in WSD:
1. **Service Channel**: A dedicated channel (`Workplace Cases`) defines case capacity (e.g., a technician can handle up to 4 active concurrent cases).
2. **Work Item Queues**: Cases are routed to specific queues based on priority and location.
3. **Agent Presence & Availability**: A technician logs into the ServiceNow Agent mobile app and marks themselves as **Available**. If they go on break or clock out, AWA stops routing cases to them.
4. **Skills Matching**: AWA checks whether the technician holds specific required skills (e.g., *Certified Electrician*, *High-Voltage Clearance*, or *First Aid Certified*) before pushing the work item.

---

## 3. Skills Management Integration

Not all facilities personnel perform the same tasks. Asking an acoustic AV specialist to fix a high-pressure commercial water boiler is a recipe for disaster.

ServiceNow's **Skills Management** integrates seamlessly with WSD:

```
[ Workplace Case: High-Voltage Panel Tripped ]
  Required Skill: "High Voltage Electrical Level 2"
  Required Certification: "OSHA Electrical Safety"
        │
        ▼
   [ Skill Filter ]
  Agent 1 (John): Carpentry, Painting           --> (Ineligible)
  Agent 2 (Maria): General Facilities, HVAC     --> (Ineligible)
  Agent 3 (Devon): High Voltage Electrical L2   --> (MATCH & ASSIGNED)
```

In Flow Designer or AWA, the system inspects the `sn_wsd_case_workplace_case` subcategory, retrieves the corresponding skill definition, and restricts the `assigned_to` field to agents who belong to the group AND possess the verified skill in `sys_user_has_skill`.

---

## 4. Routing to External Facilities Vendors (IFM Integration)

Many enterprises do not employ on-staff plumbers, locksmiths, or HVAC engineers. Instead, they contract with **Integrated Facilities Management (IFM)** partners such as JLL, CBRE, Cushman & Wakefield, or local service providers.

WSD supports three standard vendor dispatching models:

```
                                  [ Case Created in WSD ]
                                             │
               ┌─────────────────────────────┼─────────────────────────────┐
               ▼                             ▼                             ▼
       [ Model A: B2B API ]         [ Model B: Vendor Portal ]    [ Model C: Automated Email/PDF ]
   REST / Spoke Integration        Vendor logs into ServiceNow    Outbound email with work order
   to Vendor's Work Order System    External Vendor Workspace      details to dispatch contractor
```

### Model A: Automated B2B Integration via Flow Designer
When a case with category *Elevator Maintenance* is submitted:
1. Flow Designer triggers an outbound REST call via an IFM Spoke (e.g., JLL REST API or generic Work Order API).
2. The external system returns a third-party work order confirmation ID (e.g., `WO-994821`).
3. The Flow stores this reference ID in the WSD case's `external_ticket_id` field and updates the state to **Awaiting Vendor**.
4. When the vendor's technician marks the job complete in their system, a webhook notifies ServiceNow, moving the WSD case to **Resolved**.

### Model B: The External Vendor Workspace
* Third-party contractors are granted restricted ServiceNow logins with the `sn_wsd_case.vendor_agent` role.
* Through Access Control Lists (ACLs), vendor technicians can only see cases explicitly assigned to their vendor company.
* They view schedules, update work notes, and upload photos of repaired equipment directly into ServiceNow from their mobile browsers.

---

## Code Example: Flow Designer Custom Action Script for Dynamic Routing

Sometimes complex routing logic requires a custom Scripted Flow Action. Here is an example of an assignment script that evaluates dynamic shift rosters:

```javascript
(function execute(inputs, outputs) {
    var buildingId = inputs.building_sys_id;
    var subcategory = inputs.subcategory;
    var assignedGroupId = '';
    
    // Query custom routing matrix: u_wsd_routing_matrix
    var grMatrix = new GlideRecord('u_wsd_routing_matrix');
    grMatrix.addQuery('u_building', buildingId);
    grMatrix.addQuery('u_subcategory', subcategory);
    grMatrix.addQuery('u_active', true);
    grMatrix.setLimit(1);
    grMatrix.query();
    
    if (grMatrix.next()) {
        assignedGroupId = grMatrix.getValue('u_assignment_group');
    } else {
        // Fallback to Campus Default Facility Triage Group
        var grBuilding = new GlideRecord('sn_wsd_core_building');
        if (grBuilding.get(buildingId)) {
            assignedGroupId = grBuilding.getValue('default_facilities_group');
        }
    }
    
    outputs.assigned_group = assignedGroupId;
})(inputs, outputs);
```

---

## Key Metrics to Monitor Assignment Efficiency

Once assignment logic is deployed, track these Key Performance Indicators (KPIs) in **Workplace Central**:

* **Mean Time to Assign (MTTA)**: Time elapsed from case submission to when `assigned_to` is populated. A high MTTA indicates dispatch bottlenecks.
* **First-Hop Accuracy**: The percentage of cases resolved by the first team they were assigned to without being reassigned. Reassignment churn frustrates employees.
* **AWA Acceptance Rate**: The percentage of work items accepted by field technicians vs. rejected or timed out.
* **Vendor Response Times**: Tracking how quickly external IFM partners acknowledge dispatched cases against contracted SLAs.

---

## Next Steps

Now that the case is in the hands of the right technician, what journey does it take from initiation to final sign-off? In the next lesson, we will explore **The Workplace Case Lifecycle**.
