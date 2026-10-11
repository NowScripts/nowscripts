# WSD vs. Traditional Facilities Management (Legacy FM & IWMS)

If you have worked in enterprise IT or facilities for several years, you may have encountered tools like IBM TRIRIGA, ARCHIBUS, Planon, or ServiceNow’s original legacy **Facilities Service Management** plugin (`com.snc.facilities_service_automation`). 

These legacy tools were known as **IWMS** (Integrated Workplace Management Systems) or **CAFM** (Computer-Aided Facility Management). While they excelled at lease accounting and tracking architectural blueprints, they suffered from a fatal flaw: **they were built exclusively for back-office facilities administrators and ignored the employee experience.**

With the arrival of **ServiceNow Workplace Service Delivery (WSD)** and modern **Integrated Facilities Management (IFM)**, the paradigm shifted permanently. Let's unpack the historical evolution, architectural differences, and why enterprises are rapidly migrating from legacy FM tools to modern WSD.

---

## The Historical Context: The Monolith Era

Traditional IWMS tools were built in the 1990s and early 2000s around three primary pillars:
1. Real estate lease accounting and FASB/IFRS compliance.
2. Static Computer-Aided Design (CAD) floor plan archiving.
3. Long-cycle physical asset tracking (boilers, air conditioning plants, roof membranes).

Because these systems were complex, expensive, and difficult to navigate, employees were rarely given direct access. If an employee needed to book a conference room or report a temperature issue, they had to call an administrative assistant or send an email to a shared facilities inbox.

Similarly, ServiceNow’s early legacy *Facilities Service Management* application was simply a basic extension of the core platform `task` table, offering basic ticket routing without spatial intelligence, native indoor mapping, or flexible desk reservation capabilities.

---

## Detailed Comparison: Legacy IWMS / FM vs. Modern WSD

| Capability Dimension | Traditional FM / Legacy IWMS | ServiceNow Workplace Service Delivery (WSD) |
| :--- | :--- | :--- |
| **Primary Design Focus** | Back-office asset tracking, lease depreciation, and facilities work-order logs. | **Employee Experience First** + seamless operational fulfillment and intelligent space analytics. |
| **User Interface & Access** | Complex desktop client or clunky web portals; virtually zero mobile usability for employees. | Consumer-grade native mobile (**ServiceNow Indoors**), responsive **Employee Center Pro**, MS Teams/Slack bots. |
| **Desk & Space Booking** | Static, permanent 1:1 desk assignments; manual room scheduling disconnected from daily operations. | Dynamic hybrid hot-desking, collaborative neighborhoods, lockers, parking stalls, and automatic no-show release. |
| **Indoor Mapping** | Static 2D architectural CAD files; updated quarterly or annually by specialized draftsmen. | Interactive, zoomable indoor digital maps with real-time occupancy status, wayfinding, and self-service CAD/BIM sync. |
| **Visitor Management** | Paper logbooks at security desks, manual badge stickers, disconnected phone calls to hosts. | Automated guest pre-registration, self-service kiosk check-in, digital NDA capture, and instant push notifications. |
| **Release & Upgrade Cycle** | Monolithic on-premise or slow-moving SaaS upgrades requiring months of regression testing. | **Modular Scoped Store Applications** updated continuously with quarterly feature releases from the ServiceNow Store. |
| **Enterprise Platform Integration** | Disconnected data island requiring complex, brittle point-to-point ETL integrations to HR and IT. | Built natively on the Now Platform; seamlessly shares users, locations, CMDB, Virtual Agent, and Flow Designer. |

---

## The Evolution to Integrated Facilities Management (IFM)

A common misconception is that WSD is *only* a reservation tool for hot desks, while organizations still need a separate legacy IWMS for heavy facilities maintenance.

In modern ServiceNow releases (including Xanadu and beyond), ServiceNow has bridged this gap with **Integrated Facilities Management (IFM)**. WSD now handles both ends of the facilities spectrum:

```
+------------------------------------------------------------------------+
|                     ServiceNow Workplace Ecosystem                     |
+------------------------------------------------------------------------+
|                                                                        |
|    EMPLOYEE-FACING (Workplace Experience)                              |
|    * Hot desking, meeting rooms, lockers, and parking reservations     |
|    * Interactive wayfinding and colleague location search              |
|    * Frictionless visitor pre-registration and kiosk check-in         |
|    * Micro-moment feedback and rapid workplace issue logging          |
|                                                                        |
|    ----------------------------------------------------------------    |
|                                                                        |
|    OPERATIONS-FACING (Integrated Facilities Management - IFM)          |
|    * Preventive Maintenance Plans (recurring HVAC, elevator safety)   |
|    * Dynamic technician dispatch and work order queues                 |
|    * Third-party contractor SLAs and mobile work execution             |
|    * Space scenario planning, CAD floor plan sync, and lease tracking  |
|                                                                        |
+------------------------------------------------------------------------+
```

By unifying front-end employee experience with back-end facilities maintenance on a single platform, enterprises eliminate the exorbitant licensing and maintenance costs of legacy IWMS systems.

---

## Why Enterprises Migrate to WSD

The business drivers compelling Fortune 500 enterprises to replace legacy IWMS with WSD include:

### 1. Eliminating "Ghost" Bookings & Phantom Space
In traditional calendar systems, employees frequently book conference rooms as recurring holds "just in case." When plans change, the room sits empty while others struggle to find a meeting space. 
* WSD uses **Check-In Verification** via QR code scans, mobile geofencing, or IoT door sensors. If the host doesn't check in within 10-15 minutes, the reservation is automatically released back into the pool.

### 2. Massive Real Estate Cost Reduction
Real estate costs range between $40 to $150+ per square foot annually. By analyzing WSD's real-time space utilization data, organizations discover that peak office occupancy is rarely 100%, often hovering around 45–65% in hybrid setups. 
* This allows companies to consolidate floors, sublease excess space, or downsize physical footprints, saving millions of dollars annually.

### 3. Unified Workplace Experience
Employees should not need one portal for a broken chair, another portal for a broken laptop, and a separate third-party website to book a visitor into the lobby. With WSD on **Employee Center Pro**, all workplace, IT, and HR services reside under one unified roof.

---

## Architectural Comparison: Under the Hood

To understand the structural difference, let’s look at how legacy ServiceNow Facilities compared to modern Workplace Service Delivery:

```
Legacy Facilities (Obsolete)             Modern WSD (Scoped Architecture)
----------------------------             --------------------------------
Global Scope                             Scoped Applications (sn_wsd_core, sn_wsd_rsv, etc.)
Table: [facilities_request]              Table: [sn_wsd_case_workplace_request]
Table: [facilities_room]                 Table: [sn_wsd_core_space]
Table: [cmn_location] (Flat)             Hierarchy: Region -> Site -> Campus -> Building -> Floor -> Space
Basic UI16 forms                         Next Experience, Employee Center Pro, ServiceNow Indoors Native Mobile
Manual ticket routing                    Flow Designer, AI Skills, Dynamic Auto-Assignment
```

### Scripting Example: Querying Legacy vs. Modern Space Records

In legacy facilities, a room was a simple string or a flat location record. In modern WSD, a space is a rich entity with capacity, reservability, coordinates, and neighborhood affiliations:

```javascript
// Modern WSD: Querying reservable spaces within a specific neighborhood
var grSpace = new GlideRecord('sn_wsd_core_space');
grSpace.addQuery('floor.building.name', 'Austin Innovation Tower');
grSpace.addQuery('floor.name', 'Floor 4');
grSpace.addQuery('reservable', true);
grSpace.addQuery('space_type.name', 'Desk');
grSpace.addQuery('neighborhood.name', 'Data Engineering');
grSpace.query();

while (grSpace.next()) {
    gs.info('Available Desk: ' + grSpace.getDisplayValue('name') + 
            ' | Max Capacity: ' + grSpace.getValue('capacity') +
            ' | Schedulable Status: ' + grSpace.getDisplayValue('status'));
}
```

---

## Real-World Case Study: Meridian Financial

**Meridian Financial** operated an estate of 42 buildings globally, utilizing a legacy IWMS tool that had been heavily customized over 12 years.
* **The Challenge**: The legacy system cost $1.8M annually in licenses and maintenance. When the company moved to a hybrid work policy (3 days in office, 2 days remote), the legacy tool could not handle hot-desking, desk neighborhoods, or mobile reservations. Frustrated employees began hoarding desks by leaving sticky notes and personal items on them overnight.
* **The Solution**: Meridian migrated to ServiceNow WSD and integrated their CAD floor plans using the WSD AutoCAD converter. They deployed **ServiceNow Indoors** to 18,000 employees and configured desk neighborhoods for business units.
* **The Outcome**:
  * Decommissioned the legacy IWMS, generating $1.8M in annual software savings.
  * Identified that 3 entire floors in their London and New York offices were operating under 28% capacity, allowing them to consolidate and sublease space for an additional $4.2M in annual real estate savings.
  * Employee satisfaction with office logistics rose from 48% to 91% within 6 months.

---

## Summary

Legacy Facilities Management and IWMS tools were built for buildings, not people. ServiceNow Workplace Service Delivery flips the script by prioritizing the human experience while giving facilities leaders modern, automated operational capabilities.

In our next lesson, we will explore **Workplace Experience & Workplace Management**, examining how physical space and digital tools converge to drive employee collaboration and productivity.
