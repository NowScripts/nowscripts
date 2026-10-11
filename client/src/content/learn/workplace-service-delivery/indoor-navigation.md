# Indoor Navigation and Wayfinding

Navigating an airport terminal, a hospital pavilion, or a multi-building corporate campus can be an intimidating, stressful experience. Signage is often ambiguous, elevators only stop at specific floors, and floor layouts differ from tower to tower.

In ServiceNow Workplace Service Delivery (WSD), **Indoor Navigation and Wayfinding** provides intuitive, turn-by-turn routing across rooms, floors, and interconnected buildings directly inside **Employee Center** and the **Now Mobile App**.

---

## The Wayfinding Graph: How Indoor Routing Works

GPS signals cannot penetrate steel and reinforced concrete. Therefore, indoor navigation does not rely on satellites; instead, it uses a mathematical **wayfinding graph** generated within **Indoor Mapping Studio**:

```
                       MULTI-FLOOR WAYFINDING GRAPH
                                 FLOOR 2
                 [Desk 201]───(Node A)───(Node B)───[Conf 2B]
                                 │
                         ┌───────┴───────┐
                         ▼               ▼
                   [ELEVATOR 1]      [STAIRWELL A]
                   (Accessible)      (Steps Only)
                         ▲               ▲
                         └───────┬───────┘
                                 │
                 [Desk 101]───(Node C)───(Node D)───[Lobby Entry]
                                 FLOOR 1
```

### 1. Nodes (Vertices)
Points plotted along walkable spaces—hallways, room entryways, intersections, and corridor bends.

### 2. Edges (Paths)
Bi-directional vectors connecting nodes that represent physical walking paths. Edges are weighted by distance, walking speed, and path width.

### 3. Portals (Vertical Connectors)
Special transition nodes that connect different vertical elevations:
- **Elevators**: Accessible to all users; preferred for multi-floor transit.
- **Stairwells**: Fast for able-bodied users; excluded for mobility-impaired routes.
- **Escalators & Skywalks**: Directional or horizontal connectors linking adjacent buildings.

### Pathfinding Algorithm (A* Engine)
When a user selects a destination, ServiceNow's routing engine runs an optimized **A* (A-Star) search algorithm** across the graph. It calculates the fastest, safest, and most logical route, generating visual breadcrumb paths and step-by-step instructions.

---

## Accessible Routing (ADA & Universal Design)

Enterprise workplaces must be inclusive of all employees, including individuals using wheelchairs, crutches, or service animals.

Indoor Navigation features a dedicated **"Accessible Route"** toggle:

```
┌────────────────────────────────────────────────────────┐
│               NAVIGATION ROUTE COMPARISON              │
├────────────────────────────┬───────────────────────────┤
│    STANDARD FAST ROUTE     │     ACCESSIBLE ROUTE      │
│     (Distance: 120m)       │     (Distance: 155m)      │
├────────────────────────────┼───────────────────────────┤
│ • Crosses Floor 1 Lobby    │ • Crosses Floor 1 Lobby   │
│ • Climbs Stairwell B       │ • Routes to Elevator Bank │
│ • Pushes Heavy Fire Door   │ • Uses Power-Assist Door  │
│ • Arrives at Room 204      │ • Arrives at Room 204     │
└────────────────────────────┴───────────────────────────┘
```

When **Accessible Route** is enabled:
- The routing engine automatically assigns infinite cost/penalty to all stairwells, escalators, and revolving doors.
- Routes prioritize wide main corridors, access ramps, automated push-button doors, and elevators.
- Turn-by-turn prompts warn users of gentle inclines or carpeted transitions.

---

## "You Are Here": Positioning Technologies

To guide an employee, the system must know where they are starting from. ServiceNow supports three primary positioning mechanisms:

```
┌─────────────────────────────────────────────────────────────────┐
│               INDOOR POSITIONING METHODOLOGIES                  │
└─────────────────────────────────────────────────────────────────┘
         │                               │
STATIC QR CODE WAYPOINTS         ACTIVE RF / WI-FI TELEMETRY
("Scan to Navigate")            ("Blue Dot" Live GPS-style Tracking)
         │                               │
 ┌───────┴───────┐               ┌───────┴───────┐
 ▼               ▼               ▼               ▼
Lobby Kiosk     Wall Plaques     Cisco Spaces /  Bluetooth Low
Touchscreen     at Elevator      Aruba Meridian  Energy (BLE)
Fixed Location  Lobbies          Wi-Fi Triang.   Beacons
```

### 1. "Scan to Navigate" QR Points (Zero Infrastructure Cost)
The simplest and most cost-effective positioning method:
- Facilities posts small aesthetic acrylic signs at elevator bays and building entrances: *"Scan for directions from this spot."*
- The employee scans the QR code with their phone camera.
- The Now Mobile app opens the indoor map with the starting point pre-set to that exact node, ready for destination entry.

### 2. Live "Blue Dot" Tracking via Network Telemetry
In smart buildings equipped with advanced wireless infrastructure:
- ServiceNow integrates via REST webhooks with **Cisco Spaces**, **Aruba Meridian**, or **Mist AI**.
- As the user's smartphone connects to building Wi-Fi, access points measure signal strength (RSSI) and Fine Timing Measurement (FTM) to calculate real-time X/Y coordinates.
- An animated "blue dot" moves across the ServiceNow map as the employee walks down the corridor.

---

## Dynamic Obstacle Avoidance & Maintenance Rerouting

Offices are not static. Corridors get blocked for floor buffing, elevator banks undergo maintenance, and areas get cordoned off during executive visits.

ServiceNow natively connects **Indoor Navigation** with **Workplace Case Management**:
- When a facilities technician logs a high-severity case for *"Floor 3 East Wing Water Leak"*, the system can automatically mark that corridor's edges as `Blocked`.
- The wayfinding engine immediately reroutes all employee navigation through the West Wing, preventing users from walking into active maintenance zones.

---

## Real-World Implementation Scenario

**The Customer:** St. Jude Medical Innovation Center, a 1.1-million-square-foot healthcare and medical research campus.

**The Challenge:**
- The complex features 4 historical towers interconnected by second-floor skywalks and underground utility tunnels.
- Visiting physicians, patients, and research fellows frequently arrived late to operating room observations due to getting lost in basement labyrinths.
- Strict compliance required that patients never wander into sterile surgical prep corridors.

**The Solution:**
1. Built a comprehensive multi-building wayfinding graph in **Indoor Mapping Studio**.
2. Placed over 120 **"Scan to Navigate" QR signs** at every elevator bank, skywalk entrance, and parking garage foyer.
3. Created **Role-Based Routing**:
   - General visitors and patients are routed exclusively through public atriums and skywalks.
   - Authorized clinical staff logged into Now Mobile unlock restricted staff corridors and surgical transit elevators.
4. Enabled universal **Accessible Routing** as the default option for all public wayfinding.

**The Results:**
- Late arrivals to surgical briefings dropped by **91%**.
- Zero instances of patients inadvertently entering restricted sterile zones.
- Campus hospitality ratings reached an all-time high of **4.9 out of 5 stars**.

---

## Key Takeaways

1. Indoor navigation relies on an **A* wayfinding graph** composed of walkable nodes, edges, and multi-floor portals (elevators, stairs).
2. **Accessible Routing** is a built-in compliance requirement that guarantees step-free, wheelchair-friendly navigation paths.
3. Positioning ranges from zero-hardware **QR waypoints** to real-time **Cisco Spaces / Aruba Wi-Fi "blue dot" telemetry**.
4. Integration with **Workplace Case Management** allows the routing engine to dynamically navigate around active maintenance closures.
