# Stack Plans & Interactive Floor Plans

When a Corporate Real Estate (CRE) executive or facility planner manages a 500,000-square-foot office building across 20 floors, examining lists of rows and numbers in a spreadsheet is ineffective. Physical space is inherently visual and spatial.

In ServiceNow Workplace Service Delivery (WSD), **Stack Plans** and **Interactive Floor Plans** provide the macro and micro visual interfaces needed to understand, reorganize, and navigate enterprise real estate.

---

## 1. What is a Stack Plan? (The Vertical View)

A **Stack Plan** (or Stacking Diagram) is a vertical cross-section of a multi-story building that visually presents departmental distribution, vacancy rates, and square footage across all floors in one glance.

```mermaid
graph TD
    subgraph Tower_A[Tower A - 12 Floors Stack Plan]
        F12["Floor 12: Executive Suite (85% Allocated | 12,000 sq ft)"]
        F11["Floor 11: Legal & Compliance (95% Allocated | 15,000 sq ft)"]
        F10["Floor 10: Human Resources & People (60% Allocated | 15,000 sq ft)"]
        F09["Floor 09: VACANT / Sublease Potential (0% Allocated | 18,000 sq ft)"]
        F08["Floor 08: Global Sales & Marketing (90% Allocated | 18,000 sq ft)"]
        F07["Floor 07: Global Sales & Marketing (85% Allocated | 18,000 sq ft)"]
        F06["Floor 06: Cloud Engineering Pods (98% Allocated | 18,000 sq ft)"]
        F05["Floor 05: Cloud Engineering Pods (95% Allocated | 18,000 sq ft)"]
    end
```

### Strategic Use Cases for Stack Plans:
1. **Vertical Adjacency Optimization:** Departments that work closely together (e.g., Hardware Engineering and Firmware Development) should be stacked on adjacent floors (e.g., Floors 5 and 6) to encourage stair usage rather than elevator bottlenecks.
2. **Floor Consolidation & Mothballing:** Instantly spot underutilized floors (like Floor 9 above) to consolidate teams and release entire floor plates from active leases.
3. **Lease Expiration Tracking:** Color-coding floors by lease end date to visually prepare for upcoming renewals or expirations.

---

## 2. Interactive Floor Plans: The Micro View

While Stack Plans provide the 10,000-foot macro view, **Interactive Floor Plans** represent the micro-level map where daily work happens.

In ServiceNow WSD, floor plans are powered by the **Workplace Indoor Mapping** engine (integrating advanced architectural mapping standards).

### Multi-Layer Architectural Visualization

```mermaid
flowchart TD
    L1[Layer 1: Structural Architectural CAD - Walls, Doors, Fire Exits] --> L2[Layer 2: WSD Workplace Spaces - Hot Desks, Boardrooms, Pods]
    L2 --> L3[Layer 3: Departmental Neighborhoods - Color-Coded Polygons]
    L3 --> L4[Layer 4: Real-Time Dynamic Telemetry - Live Green/Red Occupancy]
```

- **Layer 1: Architectural Shell:** Imported from AutoCAD (`.dwg`, `.dxf`) or Revit BIM (`.ifc`). Shows physical structures, staircases, restrooms, and emergency routes.
- **Layer 2: Operational Spaces:** Interactive polylines representing desks, meeting rooms, lockers, and pantries linked to `sn_wsd_core_space`.
- **Layer 3: Department Allocations:** Color-coded neighborhood overlays (e.g., Blue for Product Management, Green for Engineering, Orange for Finance).
- **Layer 4: Live Telemetry & Wayfinding:** Dynamic status indicators showing real-time sensor occupancy (Green = Available, Red = Occupied, Yellow = Cleaning Required) and turn-by-turn wayfinding directions on Now Mobile.

---

## 3. Floor Plan Data Models & Coordinate System

ServiceNow stores floor plan boundary definitions and spatial geometry using GeoJSON-compliant structures within the Indoor Mapping engine.

### GeoJSON Spatial Record Snippet

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [-121.921345, 37.382101],
        [-121.921345, 37.382215],
        [-121.921190, 37.382215],
        [-121.921190, 37.382101],
        [-121.921345, 37.382101]
      ]
    ]
  },
  "properties": {
    "space_sys_id": "7a9b8c0d1e2f3a4b5c6d7e8f9a0b1c2d",
    "space_name": "Executive Boardroom 402",
    "floor_sys_id": "3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f",
    "capacity": 16,
    "reservable": true,
    "department": "Corporate Operations",
    "amenities": ["Dual 85-inch 4K Displays", "Cisco Webex Bar", "Whiteboard"]
  }
}
```

---

## 4. How Space Planners Restack a Building

Restacking a multi-floor facility involves a seamless transition between Stack Plans and Floor Plans:

```mermaid
sequenceDiagram
    autonumber
    actor Planner as Space Planner
    participant Stack as Stack Plan Studio
    participant FloorMap as Floor Plan Studio
    participant DB as WSD Space DB

    Planner->>Stack: Review Multi-Floor Utilization Across Tower
    Note over Stack: Floor 10 at 45% occupancy; Floor 11 at 50%
    Planner->>Stack: Drag & Drop HR from Floor 10 to Floor 11
    Stack->>DB: Recalculate Combined Density (Floor 11 now 88%)
    Planner->>FloorMap: Open Floor 11 Floor Plan to adjust desk pods
    FloorMap->>DB: Update Space Allocations & Neighborhood Polygons
    Planner->>Stack: Mark Floor 10 as "Vacant / Available for Lease Release"
```

---

## 5. Real-World Scenario: Consolidating a 12-Story Tower

### The Problem
**AeroTech Aerospace** occupied a 12-story high-rise. Post-pandemic flexible work left occupancy scattered: every floor was roughly 40% full, but the company was paying full utility, cleaning, and security costs for all 12 floors.

### The Solution with WSD Stack & Floor Plans:
1. **Visualizing the Stack:** Using the **Stack Plan Studio**, the planning team saw that 1,800 active employees were spread across 3,600 desks on 12 floors.
2. **Adjacency Optimization:**
   - Consolidated Software & Firmware teams onto Floors 3, 4, and 5.
   - Grouped Finance, HR, and Legal onto Floors 6 and 7.
   - Dedicated Floors 1 and 2 to Customer Experience, Town Hall auditoriums, and Cafeteria services.
3. **Floor Plan Reconfiguration:** Within **Indoor Mapping**, planners converted private cubicle rows on Floor 4 into open collaboration neighborhoods with sit-stand desks.
4. **Decommissioning Floors 8–12:** The top 5 floors were completely vacated, conditioned air was ramped down to preservation mode, and the sub-lease was listed.
5. **Impact:** AeroTech slashed annual facilities operational costs by **$4.1M** while dramatically boosting in-office team collaboration.

---

## Summary Checklist

| Tool | Scope | Key Capabilities |
| :--- | :--- | :--- |
| **Stack Plan** | Macro / Vertical Tower | Department distribution, vertical adjacency, floor-level density, lease tracking. |
| **Floor Plan** | Micro / Horizontal Floor | Desks, rooms, amenities, GeoJSON boundaries, live occupancy, wayfinding. |
| **Indoor Mapping** | Platform Engine | CAD/BIM import, polyline recognition, 3D interactive employee navigation. |
| **2026 Tech** | Xanadu / Otto AI | Visual heat mapping from IoT telemetry and automated restacking suggestions. |
