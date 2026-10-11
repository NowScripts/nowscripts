# What is Workplace Indoor Mapping?

Outside the office, GPS, Google Maps, and Apple Maps guide us effortlessly across cities, highways, and neighborhoods. But the moment you step through the revolving doors of an 800,000-square-foot corporate headquarters, a multi-tower medical center, or a university research complex, that digital guidance vanishes.

Traditionally, organizations relied on framed paper blueprints hung by elevators, clunky PDF attachments sent via email, or awkward cardboard signs taped to hallway pillars. In a dynamic hybrid workplace where desks are unassigned, conference rooms change names, and teams relocate every quarter, static floor plans are obsolete before the ink is dry.

**ServiceNow Workplace Indoor Mapping (WIM)**—a core application within **Workplace Service Delivery (WSD)**—delivers an interactive, intelligent digital twin of your physical real estate. It transforms architectural CAD blueprints into living, searchable, 2D and 3D floor plans accessible on desktop, mobile, and lobby touchscreens.

---

## The Strategic Value of Indoor Mapping

Workplace Indoor Mapping is not merely a digital floor plan; it is the spatial operating system of the modern enterprise:

```
                  ┌─────────────────────────────────────────┐
                  │    SERVICENOW INDOOR MAPPING ENGINE     │
                  │        (sn_wsd_indoormap Studio)        │
                  └────────────────────┬────────────────────┘
                                       │
     ┌──────────────────┬──────────────┴─────┬──────────────────┐
     ▼                  ▼                    ▼                  ▼
Workplace          Workplace            Workplace          Workplace
Reservations       Case Management      Space Management   Central & Analytics
(Click-to-Book     (Click-to-Report     (Neighborhoods     (Live Occupancy
 Desks & Rooms)     Maintenance)         & Allocations)     Heatmaps & Safety)
```

### 1. Spatial Context for Hybrid Work
Booking a desk from a dropdown list labeled *"Desk 04-W-108"* provides zero useful context. Is that desk next to a noisy kitchen? Is it directly under an air conditioning vent? Is it near your engineering teammates? Indoor Mapping lets employees browse seats visually, ensuring they book spaces tailored to their workday.

### 2. Time Savings and Stress Reduction
Studies show that employees and visitors in large corporate facilities waste an average of **12 to 15 minutes per day** searching for meeting rooms, amenities, or colleagues. Indoor Mapping provides turn-by-turn navigation with estimated walking times and accessible elevator routes.

### 3. Precision Facilities & Case Management
When a sink leaks or a conference room video screen fails, an employee doesn't need to describe the room in a text paragraph. They simply tap the exact fixture on the interactive map and click **"Report an Issue."** Facilities technicians receive the exact XYZ spatial coordinates.

### 4. Space Utilization & Real Estate Optimization
Corporate real estate planners can view live occupancy heatmaps layered on top of floor plans. This visual analytics capability instantly reveals which zones are overcrowded and which floors are underutilized ghost towns.

---

## Core Architecture & Store Applications

Workplace Indoor Mapping is delivered as a modular scoped application from the ServiceNow Store:

| Component / Plugin | Scope / Plugin ID | Description |
| :--- | :--- | :--- |
| **Workplace Indoor Mapping** | `sn_wsd_indoormap` | The core runtime engine rendering interactive maps in Employee Center, Now Mobile, and kiosks. |
| **Indoor Mapping Studio** | `sn_wsd_map_studio` | The administrative design environment used to import CAD/DWG files, define layers, draw routes, and configure Points of Interest (POIs). |
| **Workplace Core Integration** | `sn_wsd_core` | Maps indoor spaces, desks, and rooms directly to ServiceNow CMDB and Location tables (`cmn_location`, `sn_wsd_core_space`). |
| **Now Assist for WSD (Otto AI)** | `sn_wsd_gen_ai` | Powers conversational wayfinding and natural-language space discovery. |

---

## How It Works: From Blueprint to Interactive Map

Creating a digital indoor map in ServiceNow follows a streamlined workflow:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 1. CAD Ingest   │ ────► │ 2. Vectorize    │ ────► │ 3. Entity Link  │
│ (DWG, DXF, SVG) │       │ & Georeference  │       │ (Spaces & POIs) │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                                             │
                                                             ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 6. Omnichannel  │ ◄──── │ 5. Publish to   │ ◄──── │ 4. Routing Mesh │
│ Experience      │       │ ServiceNow WSD  │       │ (Wayfinding)    │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

1. **CAD Blueprints Ingest**: Facilities teams import architectural CAD drawings (AutoCAD `.dwg`, `.dxf`, or `.geojson` format) into Indoor Mapping Studio.
2. **Georeferencing**: The system pins the building's outline to real-world GPS coordinates (latitude, longitude, and bearing), enabling smooth transitions from outdoor GPS maps to indoor maps.
3. **Space & Asset Association**: Desks, conference rooms, printers, and restrooms are linked to ServiceNow records in `sn_wsd_core_space`.
4. **Wayfinding Mesh Creation**: The system generates navigable routes through hallways, doorways, elevators, and stairs.
5. **Publish & Render**: The map is compiled into ultra-fast vector tiles rendered in WebGL for browser and mobile apps.

---

## 2026 Capabilities: Otto AI & Conversational Wayfinding

In current releases, ServiceNow incorporates **Otto AI** (Now Assist for WSD) into the mapping experience:

> [!NOTE]
> **Conversational Spatial Discovery**: Instead of manually filtering through multiple map layers, users can simply ask Otto:
> *"Find me a reservable desk near Sarah's team that has dual monitors and a standing desk on Floor 3."*
> Otto immediately queries the spatial graph, filters matching spaces, zooms the map to the optimal cluster, and offers a single-click reservation button.

- **Natural Language Navigation Prompts**: *"Head past the café on your left, take Elevator B to Floor 4, and Room 402 will be the second door on your right."*
- **Predictive Space Suggestions**: Otto recommends spaces based on historical habits, upcoming calendar meetings, and team proximity.

---

## Real-World Implementation Scenario

**The Customer:** Global BioHealth Sciences, an international pharmaceutical campus in Basel, Switzerland, comprising 7 interconnected buildings and over 9,000 employees.

**The Challenge:**
- Employees lost an estimated 4,200 collective hours each month navigating the sprawling complex.
- Visiting scientists and external auditors frequently arrived late to critical research presentations.
- Meeting rooms were booked blindly; employees frequently reserved rooms on wrong floors or in wings undergoing scheduled renovations.

**The Solution:**
1. Ingested over 45 floor blueprints into **ServiceNow Indoor Mapping Studio**.
2. Deployed interactive maps across the **Employee Center Portal**, the **Now Mobile App**, and 14 **touchscreen lobby kiosks**.
3. Enabled **Map-Based Reservations**: Employees can see live color-coded space status (Green = Available, Red = Booked, Yellow = Reserved) and click directly on a desk or room to book.
4. Linked **Points of Interest (POIs)**: Added search markers for emergency eye-wash stations, AEDs, cafeteria menus, and IT walk-up desks.

**The Results:**
- Meeting room punctuality improved by **24%** across campus.
- Lobby wayfinding inquiries dropped by **82%**, freeing security staff for facility protection.
- Employee satisfaction with workplace navigation surged from **41% to 94%** within 90 days.

---

## Key Takeaways

1. **Workplace Indoor Mapping** delivers a dynamic, interactive digital twin of enterprise real estate, eliminating outdated static PDFs.
2. The mapping engine links directly with **Reservation Management**, **Case Management**, and **Space Management**.
3. Built on modern vector technology, maps render fluidly across desktop, mobile, and physical lobby kiosks.
4. With **Otto AI**, spatial navigation becomes conversational, allowing users to discover ideal workspaces using plain English.
