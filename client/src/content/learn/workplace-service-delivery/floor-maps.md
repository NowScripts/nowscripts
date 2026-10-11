# Floor Maps and CAD Conversion

At the heart of every indoor mapping initiative lies the **floor map**. Before you can offer turn-by-turn navigation or map-based desk booking, you must convert architectural blueprints into an interactive, machine-readable digital floor plan.

In ServiceNow Workplace Service Delivery (WSD), **Floor Maps and CAD Conversion** bridge the gap between heavy computer-aided design (CAD) blueprints created by architects and the responsive, lightweight vector graphics required by modern web and mobile applications.

---

## The CAD Ingestion Pipeline

Architects and facilities designers work in specialized software such as **AutoCAD** or **Autodesk Revit**. These files contain dozens of dense technical layers (HVAC ducting, electrical wiring, plumbing, structural rebar) that are unnecessary and overwhelming for everyday employees.

ServiceNow's **Indoor Mapping Studio** ingests raw blueprints and strips away non-essential data through a structured conversion pipeline:

```
┌─────────────────────────────────┐
│     ARCHITECTURAL CAD FILE      │
│          (.DWG / .DXF)          │
└────────────────┬────────────────┘
                 │
                 ▼ Indoor Mapping Studio
┌─────────────────────────────────┐
│       LAYER FILTERING &         │
│     POLYGON EXTRACTION          │
│ • Walls (A-WALL)                │
│ • Doors (A-DOOR)                │
│ • Furniture & Desks (A-FURN)    │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│    GEOREFERENCING & SCALING     │
│ (Align with GPS Lat/Long & WGS84│
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│     SERVICENOW SPACE LINKING    │
│  (Connect to sn_wsd_core_space) │
└─────────────────────────────────┘
```

---

## Architectural Layer Mapping

When importing a DWG or DXF file, Indoor Mapping Studio parses the CAD layers. Administrators map standard architectural layer naming conventions (such as AIA CAD standards) to ServiceNow spatial entity types:

| Standard CAD Layer | ServiceNow Entity Type | Visual Styling & Function |
| :--- | :--- | :--- |
| `A-WALL` / `A-WALL-FULL` | **Exterior / Interior Walls** | Solid lines; extruded to 3D vertical boundaries. Blocks wayfinding routing. |
| `A-DOOR` | **Doors & Openings** | Door swings; acts as passable transit portals in the wayfinding graph. |
| `A-GLAZ` / `A-WALL-GLAZ` | **Glass Partitions** | Semi-transparent vector fills; visual enclosure without blocking line-of-sight. |
| `A-FURN` / `A-FURN-DESK` | **Workstations / Desks** | Clickable space polygons linked to individual desk reservations. |
| `A-AREA` / `A-ROOM` | **Rooms & Suites** | Clickable enclosed zones (conference rooms, phone booths, offices). |
| `A-COLS` | **Structural Columns** | Solid obstructions; navigation graph routes around them. |

---

## Georeferencing: Connecting Indoors to Outdoors

Why does an indoor map need GPS coordinates? 

If your floor plan is floating in an arbitrary pixel coordinate grid, mobile devices cannot transition from outdoor GPS navigation to indoor wayfinding. 

**Georeferencing** anchors the CAD blueprint to real-world coordinates on the Earth's surface (WGS84 coordinate reference system):

```
                       REAL-WORLD SATELLITE / GIS LAYER
                 ┌───────────────────────────────────────────┐
                 │ Latitude: 37.774929 | Longitude: -122.419416│
                 │ Bearing / Rotation: 42.5°                 │
                 └─────────────────────┬─────────────────────┘
                                       │
                                       ▼ Anchor Points
                 ┌───────────────────────────────────────────┐
                 │       INDOOR CAD BLUEPRINT (FLOOR 3)      │
                 │                                           │
                 │   [Point A]──────────────────[Point B]    │
                 │       │                          │        │
                 │       │       Desk Zones &       │        │
                 │       │       Conference Rooms   │        │
                 │       │                          │        │
                 │   [Point C]──────────────────[Point D]    │
                 └───────────────────────────────────────────┘
```

1. **Anchor Points (Ground Control Points)**: The administrator picks 2 or 3 distinct architectural corners on the CAD map (e.g., exterior building corners or elevator shafts) and pins them to corresponding satellite coordinates.
2. **Scale & Bearing**: The system automatically calculates the exact scale (meters per pixel) and true north rotation (bearing).
3. **Multi-Floor Vertical Alignment**: Once the ground floor is georeferenced, upper and lower floors inherit identical spatial anchors, ensuring multi-floor elevator shafts stack with millimeter precision.

---

## Spatial Data Model & GeoJSON Architecture

ServiceNow stores spatial geometry internally using **GeoJSON**—the open industry-standard format for encoding spatial data structures.

Each desk, meeting room, and hallway is stored as a geometric feature with associated properties:

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [-122.419416, 37.774929],
        [-122.419380, 37.774950],
        [-122.419350, 37.774910],
        [-122.419386, 37.774889],
        [-122.419416, 37.774929]
      ]
    ]
  },
  "properties": {
    "space_id": "spc_04_w_108",
    "name": "Workstation 108",
    "type": "desk",
    "floor_sys_id": "b182904f1b821110a23456789abcdef0",
    "wsd_core_space": "c492b04f1b821110a23456789abcdef1",
    "reservable": true,
    "capacity": 1,
    "has_standing_desk": true,
    "dual_monitors": true
  }
}
```

> [!IMPORTANT]
> **Preserving Historical Data During Remodels**: When an office undergoes an interior redesign, never delete and recreate spaces in bulk! Doing so breaks historical reservation analytics and open maintenance tickets. Indoor Mapping Studio allows administrators to update the spatial geometry of a floor while preserving existing `sn_wsd_core_space` sys_ids.

---

## 2D vs. 2.5D / 3D Vector Rendering

Indoor Mapping Studio allows administrators to configure visual rendering depth based on company preference and device capability:

- **Clean 2D Vector**: Fast, minimalist, high contrast. Ideal for mobile devices and high-density desk areas.
- **2.5D Perspective**: Isometric view with extruded walls, furniture shading, and lighting gradients. Gives employees intuitive spatial recognition.
- **3D Extrusion**: Wall polygons extrude vertically according to configured ceiling heights (e.g., 3.2 meters), with transparent glass styling for conference rooms and architectural fixtures.

---

## Real-World Implementation Scenario

**The Customer:** TransGlobal Financial Center, an iconic 52-story skyscraper in Manhattan covering 1.4 million square feet.

**The Challenge:**
- The organization possessed legacy AutoCAD files dating back 20 years, with inconsistent layer naming and outdated tenant layouts.
- Desk restructuring was frequent; every quarter, departments shifted, rendering static PDF maps useless.
- Facilities spent weeks manually adjusting spreadsheets and re-drawing room boundaries whenever a department expanded.

**The Solution:**
1. Leveraged **ServiceNow Indoor Mapping Studio** automated layer ingestion to batch-convert 52 DWG floor blueprints.
2. Established standard CAD ingestion rules: CAD architects export an updated `A-FURN` layer whenever desk reconfigurations occur, which ServiceNow automatically ingests and aligns.
3. Automatically linked 4,800 workstations to corresponding records in `sn_wsd_core_space`.

**The Results:**
- Reduced floor plan publishing time from **3 weeks to 2 hours**.
- Eliminated 100% of spatial discrepancies between real-world seating charts and the ServiceNow reservation catalog.
- Zero broken reservation histories across 4 quarterly office reconfigurations.

---

## Key Takeaways

1. **Floor Maps** convert raw architectural CAD files (`.dwg`, `.dxf`) into lightweight, interactive WebGL vector maps.
2. Layer mapping separates structural elements (walls, columns) from passable paths (doors) and interactive spaces (rooms, desks).
3. **Georeferencing** pins the indoor blueprint to global WGS84 GPS coordinates, enabling seamless outdoor-to-indoor wayfinding.
4. Maps are stored as **GeoJSON** features natively bound to `sn_wsd_core_space`, preserving audit records through architectural renovations.
