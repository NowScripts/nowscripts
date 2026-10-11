# Workplace Service Delivery (WSD) vs. IT Service Management (ITSM)

When organizations first begin exploring ServiceNow Workplace Service Delivery (WSD), an almost universal question arises from IT directors and platform architects:

> *"We already have ServiceNow IT Service Management (ITSM) and a mature Service Catalog. Can't we just create a few new catalog items for 'Broken Chair' or 'Book a Conference Room' inside ITSM?"*

While it is technically possible to log anything as an IT ticket, treating workplace and facilities operations like IT service desk tickets quickly breaks down. The physical workplace operates on fundamentally different dimensions—such as calendar time slots, geographic floor plans, physical presence, resource bundling, and spatial capacity.

Let’s examine how WSD and ITSM compare, where they diverge, and how they seamlessly collaborate on the Now Platform.

---

## Architectural & Functional Comparison

Both suites run on the same robust platform and share foundational primitives (like `sys_user`, `cmn_location`, and the `task` engine). However, their purpose-built applications address fundamentally different challenges:

| Dimension | IT Service Management (ITSM) | Workplace Service Delivery (WSD) |
| :--- | :--- | :--- |
| **Primary Domain** | Digital infrastructure, hardware, software, network connectivity, and cybersecurity. | Physical built environment, spaces, facilities maintenance, workplace hospitality, and on-site visitors. |
| **Core Entities** | `incident`, `problem`, `change_request`, `sc_req_item` (Requested Item). | `sn_wsd_core_space`, `sn_wsd_rsv_reservation`, `sn_wsd_case_workplace_request`, `sn_wsd_visitor_registration`. |
| **Resource Allocation** | **Consumption/Ownership Model**: Assets are assigned to an individual user for months or years (e.g., a corporate laptop). | **Reservation/Inventory Model**: Spaces and amenities are scheduled for minutes, hours, or days with strict calendar time boundaries. |
| **Fulfillment Dynamics** | Queued asynchronously; fulfilled via remote access, depot shipping, or IT walk-up desks. | Synchronously tied to time and physical location; requires on-site fulfillment (e.g., delivering catering at 12:15 PM sharp). |
| **Spatial Awareness** | Minimal; typically requires only a coarse location (e.g., "Austin Office"). | Granular; requires precise spatial coordinates, interactive CAD maps, floor polygons, and indoor wayfinding. |
| **Bundled Services** | Requesting multiple items into a shopping cart (e.g., keyboard + mouse + monitor). | Requesting an interdependent service bundle (e.g., reserving Room 302 + ordering 15 box lunches + requesting a U-shaped table setup + booking an EV parking spot). |
| **Visitor Integration** | None natively; handled outside the IT realm. | End-to-end guest pre-registration, automated check-in kiosks, digital NDA capture, and instant host alerts. |

---

## Incident vs. Workplace Case: What is the Difference?

Why can't a broken desk or a burned-out lightbulb simply be an `incident`?

```
             ServiceNow Request & Issue Routing
                              |
        +---------------------+---------------------+
        |                                           |
   IT Request                                 Physical Issue
(Virtual / Tech)                          (Physical Built Environment)
        |                                           |
   Table: [incident]                       Table: [sn_wsd_case_workplace_request]
  * Affects digital productivity              * Affects physical environment / safety
  * Triaged by IT Service Desk                * Triaged by Facilities / Maintenance
  * Routed by CI / Service Offering           * Routed by Campus / Building / Floor / Zone
  * Remote resolution possible                * Requires physical dispatch on-site
```

### 1. Context and Routing
* An **IT Incident** is routed based on Configuration Items (CIs), business services, or service offerings (e.g., *SAP Financials*, *VPN Access*, *MacBook Pro*).
* A **Workplace Case** (`sn_wsd_case_workplace_request`) is routed based on physical building hierarchy, trade disciplines (HVAC, plumbing, electrical, janitorial), and geographic vendor contracts. Dispatching requires knowing that an issue is on *Floor 3, East Wing, Restroom B*, not just that it belongs to the "Austin Site".

### 2. Time-Critical Environmental SLAs
In ITSM, a P3 incident (e.g., software glitch) might have an 8-hour response SLA. In a physical facility, a water pipe burst, a gas odor, or an elevator entrapment requires immediate emergency dispatch protocols, building evacuation procedures, and automated emergency notifications.

### 3. Spatial Dependencies
A workplace issue is attached directly to a physical `sn_wsd_core_space`. If a conference room projector has an active Workplace Case marked "Out of Service", WSD's reservation engine immediately suppresses that room from the reservation search pool so employees cannot book a malfunctioning room. ITSM has no native mechanism to adjust room booking availability.

---

## Where WSD and ITSM Converge

WSD does not replace ITSM; they complement each other. In high-performing enterprises, workplace and IT teams work hand-in-glove across three major intersection points:

### 1. Smart Conference Room & AV Failures
Consider a meeting room equipped with dual 85-inch displays, a Cisco Webex/Zoom Rooms codec, table microphones, motorized shades, and specialized LED lighting:
* If the digital video codec crashes or firmware fails, that is an **IT Incident**.
* If the physical mounting bracket loosens, the room air conditioner fails, or the automated table motor jams, that is a **Workplace Case**.
* Through ServiceNow's unified architecture, a facilities technician working a Workplace Case can spawn an IT incident task (or vice-versa) with a single click, keeping both teams aligned.

### 2. Enterprise Onboarding & Lifecycle Events
When a new employee joins the company, ServiceNow **Lifecycle Events** coordinates multiple departmental fulfillers:

```mermaid
flowchart LR
    A[New Employee Onboarded] --> B[HR: Profile & Benefits]
    A --> C[ITSM: Laptop, Email, VPN]
    A --> D[WSD: Workplace Profile, Badge, Neighborhood Desk]
```

Without WSD, IT provisions a laptop, but the employee arrives on day one with no designated desk, no security badge, and no idea where their team sits.

### 3. Departmental Moves & Reorganizations
Relocating a 50-person engineering team to another floor requires tight synchronicity:
* **WSD Move Management** coordinates scenario planning, physical crate delivery, ergonomic chair adjustments, and space re-allocations.
* **ITSM & ITOM** orchestrate physical PC moves, network switch port re-patching, IP phone re-registration, and localized Wi-Fi heatmapping.

---

## Code in Action: Dynamic Service Routing

In the unified **Employee Center**, employees don't know (or care) whether an issue belongs to IT or Workplace Services. ServiceNow catalog routing automatically determines the target table:

```javascript
// Server-side script in a Record Producer or Flow Designer Action
// Evaluates catalog submission and routes to Workplace Case or ITSM Incident

(function routeWorkplaceOrIT(producer, current) {
    var category = producer.issue_category.toString();
    var spaceId  = producer.affected_space.toString();
    
    if (category === 'facilities_maintenance' || category === 'ergonomics' || category === 'hvac') {
        // Instantiate a Workplace Request Case
        var grWsdCase = new GlideRecord('sn_wsd_case_workplace_request');
        grWsdCase.initialize();
        grWsdCase.short_description = producer.short_description;
        grWsdCase.description       = producer.description;
        grWsdCase.opened_by         = gs.getUserID();
        grWsdCase.space             = spaceId; // Links directly to WSD Space table
        grWsdCase.priority          = producer.urgency;
        var caseSysId = grWsdCase.insert();
        
        // Log telemetry
        gs.info('Workplace Case generated: ' + grWsdCase.number + ' for Space: ' + spaceId);
    } else if (category === 'it_av_hardware' || category === 'wifi_connectivity') {
        // Instantiate standard IT Incident
        var grIncident = new GlideRecord('incident');
        grIncident.initialize();
        grIncident.short_description = producer.short_description;
        grIncident.description       = producer.description;
        grIncident.caller_id         = gs.getUserID();
        grIncident.category          = 'Hardware';
        grIncident.subcategory       = 'Conference Room AV';
        grIncident.location          = producer.building_location;
        var incSysId = grIncident.insert();
        
        gs.info('IT Incident generated: ' + grIncident.number);
    }
})(producer, current);
```

---

## Real-World Scenario: The Executive All-Hands

Imagine an enterprise hosting a hybrid quarterly All-Hands meeting in the main auditorium for 250 in-person attendees and 3,000 remote viewers:

1. **WSD Execution**:
   * The event planner books the Auditorium via **Workplace Reservation Management**.
   * Bundled service items are attached: 200 extra chairs, a reception stage setup, and catering (coffee, pastries, lunch buffet).
   * External keynote speakers are pre-registered via **Workplace Visitor Management**, receiving QR codes and VIP parking passes.
2. **ITSM Execution**:
   * A linked **Change Request** or IT Service Request is automatically triggered for dedicated on-site broadcast engineers.
   * IT tests the Zoom Rooms live-streaming broadcast, provisions temporary high-density Wi-Fi for attendees, and sets up wireless roving microphones.
3. **The Outcome**:
   Both departments work from their respective task consoles, but the event organizer tracks the entire event lifecycle through a single dashboard in Employee Center.

---

## Summary

* **ITSM** manages digital services, software, devices, and operational incidents.
* **WSD** manages the physical workplace, spatial configurations, time-bounded reservations, visitors, and facilities infrastructure.
* Organizations succeed when they stop trying to force physical facility requests into IT ticketing boxes, and instead leverage WSD’s purpose-built spatial and reservation engine alongside ITSM on the unified Now Platform.

Next, we will explore **WSD vs. Traditional Facilities Management (Legacy FM & IWMS)** to understand how WSD elevates modern facilities operations.
