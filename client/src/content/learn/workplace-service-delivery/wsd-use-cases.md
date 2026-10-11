# High-Impact Workplace Service Delivery Use Cases

ServiceNow Workplace Service Delivery (WSD) is not a single-purpose utility—it is an enterprise workflow platform that touches every aspect of how people interact with physical workplaces. 

Organizations across the globe implement WSD to solve complex business problems ranging from daily desk scheduling to multi-million-dollar real estate consolidation. 

In this lesson, we will explore the most impactful WSD use cases, examine how they operate in practice, and analyze the measurable return on investment (ROI) they generate.

---

## 1. Hybrid Work & Flexible Desk Scheduling

The transition from permanently assigned cubicles to flexible hybrid seating is the most common entry point for WSD.

```
       Employee Opens Mobile App
                  |
        Selects Target Date & Campus
                  |
     Chooses Collaborative Neighborhood
                  |
      Filters Desks by Amenities (Dual Monitors, Sit-Stand)
                  |
       Instant Confirmation & Calendar Sync
                  |
     On Arrival: 1-Tap QR Code Check-In
```

### Key Capabilities in Action:
* **Neighborhood Booking**: Employees reserve desks located within designated departmental or project zones, ensuring they sit near colleagues with whom they need to collaborate.
* **Smart Amenities Filtering**: Users can filter inventory by specific physical requirements: *Sit-Stand Motorized Desk*, *Dual 4K Monitors*, *USB-C Docking*, or *Wheelchair Accessible*.
* **Lockers and Parking Reservation**: Employees can bundle day lockers for storing personal belongings and reserved EV charging parking stalls along with their desk reservation.
* **Auto-Release for No-Shows**: If an employee books a desk but fails to check in within 15 minutes of the reservation start time, WSD automatically cancels the booking and makes the desk available to others.

---

## 2. Multi-Service Meeting & Event Orchestration

Reserving a room for a critical customer presentation involves much more than finding four walls and a table. It requires coordinating multiple physical services across separate vendor and departmental teams.

### The Multi-Resource Bundling Journey:
When an organizer books an executive board room in WSD:
1. **Space Reservation**: Selects the boardroom with Microsoft Teams Rooms AV equipment.
2. **Catering Request**: Orders coffee service at 9:00 AM and a catered buffet lunch at 12:30 PM, billed to the department's cost center.
3. **Room Layout Configuration**: Selects "U-Shape Seating for 20" from a visual dropdown menu, which automatically generates a setup task for the facilities janitorial crew 45 minutes prior to the meeting.
4. **AV Tech Standby**: Requests a dedicated AV technician to assist with hybrid video connectivity during the first 10 minutes.
5. **Bidirectional Calendar Sync**: The reservation syncs natively with Microsoft Exchange/Outlook and Google Calendar. If the organizer reschedules the meeting in Outlook, WSD automatically shifts the room booking, catering delivery time, and facilities setup tasks.

---

## 3. Seamless & Secure Visitor Management

Traditional visitor registration involving handwritten paper logbooks poses severe security risks, violates privacy laws (such as GDPR), and creates a sluggish, unprofessional first impression.

```mermaid
sequenceDiagram
    autonumber
    actor Host as Employee Host
    actor Guest as External Guest
    participant WSD as ServiceNow WSD
    participant Kiosk as Lobby iPad Kiosk
    participant Security as Front Desk Security

    Host->>WSD: Pre-registers Guest (Name, Company, Date)
    WSD->>Guest: Sends Confirmation Email with QR Pass & Parking Info
    Guest->>Kiosk: Scans QR Pass upon arrival
    Kiosk->>Guest: Prompts for Digital NDA & Safety Signature
    Kiosk->>Security: Prints Visitor Badge with Photo
    WSD->>Host: Sends Instant Notification (Teams/SMS/Push)
    Host->>Guest: Greets Guest in Lobby
```

### Strategic Benefits:
* **Security & Compliance**: Maintains a real-time, tamper-proof digital audit log of every non-employee on the premises, essential for SOC2, ISO 27001, and ITAR compliance.
* **Emergency Preparedness**: If a fire alarm sounds, the live visitor roster is immediately available on mobile devices for roll-call at emergency muster stations.
* **Executive Experience**: VIP guests bypass long security lines by scanning their personal QR code directly at self-service kiosks.

---

## 4. Reactive & Planned Facilities Maintenance

Building maintenance traditionally suffered from slow reporting and lost tickets. WSD streamlines both reactive fixes and planned maintenance routines.

### Reactive Maintenance via QR Codes:
* Ruggedized QR code stickers are affixed to assets across the building (e.g., conference room touchscreens, coffee espresso machines, restroom paper towel dispensers).
* When an employee encounters an issue, they scan the QR code with their smartphone camera.
* WSD instantly opens a pre-populated form with the exact room, asset tag, and building coordinates. The user selects the issue (e.g., *"Out of Beans/Milk"*, *"Screen Frozen"*), attaches a photo, and submits.
* The ticket routes directly to the assigned facilities queue with an automated SLA.

### Planned Preventive Maintenance (PPM):
* Facilities managers define maintenance schedules in **Workplace Maintenance Management**:
  * Monthly emergency eyewash station inspections.
  * Quarterly HVAC filter replacements.
  * Annual elevator cable certifications.
* The system automatically generates work orders, assigns them to internal technicians or third-party contractors, and monitors SLA completion rates.

---

## 5. Office Moves & Space Reconfigurations

Corporate reorganizations and departmental expansions occur constantly. Managing moves via disconnected spreadsheets inevitably leads to missing equipment, lost boxes, and employee frustration.

### WSD Move Management Capabilities:
* **Individual Moves**: An employee requests an ergonomic desk relocation due to a medical requirement; WSD routes the request for manager approval and facilities execution.
* **Bulk Departmental Moves**: A 150-person customer support team relocates from Floor 2 to Floor 5:
  1. The space planner models the move using **Workplace Scenario Planning** in Workplace Central.
  2. Desks are designated and validated against team headcount.
  3. WSD generates individualized move tickets, distributes digital packing instructions, coordinates IT disconnect/reconnect tasks, and updates employee location profiles upon completion.

---

## 6. ESG, Energy Efficiency & Smart Building Automation

Buildings consume enormous amounts of energy. WSD bridges real estate operations with corporate environmental, social, and governance (ESG) goals:

* **Demand-Controlled HVAC & Lighting**: By integrating WSD reservation schedules with Building Management Systems (BMS) via IoT spokes, unoccupied conference rooms and entire unused floor wings can enter energy-saving "eco-modes" (dimming lights and setting back thermostats).
* **Consolidation Days**: Organizations analyze occupancy patterns and designate low-occupancy days (e.g., Fridays) as "Green Days," closing upper floors and consolidating all on-site employees onto lower floors, saving thousands of kilowatt-hours in lighting, cooling, and cleaning costs.

---

## Detailed Scenario: Hosting an Executive Customer Summit

To see how these use cases harmonize, let’s follow an enterprise hosting an Executive Customer Summit for 80 attendees:

```
        3 WEEKS PRIOR                      DAY OF SUMMIT                        POST-EVENT
+----------------------------+      +----------------------------+      +----------------------------+
| * Event Planner books      |      | * 80 Guests scan QR codes  |      | * Automated survey sent    |
|   Auditorium + 4 breakouts |      |   at Lobby Kiosks; NDAs    |      |   to organizer for rating  |
| * Pre-registers 80 external|      |   signed in under 30 secs  | * Facilities receives auto |
|   client attendees in WSD  |      | * Catering team receives   |   cleaning task to reset   |
| * Orders breakfast, lunch, |      |   automated delivery alert |   auditorium for tomorrow  |
|   and afternoon cocktails  |      | * AV tech team monitors    | * Space analytics records  |
| * Custom room setup task   |      |   presentation displays    |   94% peak room capacity   |
|   dispatched to Facilities |      | * Push alerts notify hosts |   for real estate reports  |
+----------------------------+      +----------------------------+      +----------------------------+
```

---

## Business Value & ROI Summary

Organizations deploying ServiceNow WSD across these primary use cases achieve measurable, high-impact results:

| Business Area | Operational Metric | Measurable Enterprise ROI |
| :--- | :--- | :--- |
| **Real Estate Footprint** | Square footage utilization | **15% – 30% reduction** in commercial lease and operating expenses through space rationalization. |
| **Meeting Efficiency** | Meeting room "ghost" bookings | **30% – 45% recovery** of previously locked, unused meeting capacity via automated no-show release. |
| **Visitor Processing** | Lobby check-in wait time | **80% decrease** in guest check-in duration (from 5–10 minutes down to under 45 seconds). |
| **Maintenance Speed** | Mean Time to Resolution (MTTR) | **40% faster resolution** of physical facility tickets via QR-driven automated routing. |
| **Employee Experience** | Hybrid workplace friction | **35% – 50% increase** in hybrid employee workplace satisfaction and office attendance confidence. |

---

## Summary

From daily desk reservations and visitor hospitality to complex corporate moves and sustainability-driven building management, ServiceNow WSD provides a unified operational backbone for the physical workplace.

In the next lesson, we will dissect the **WSD Architecture & Key Applications**, exploring the tables, plugins, and scopes that make this power possible.
