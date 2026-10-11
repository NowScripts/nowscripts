# Points of Interest (POIs)

When employees describe their workplace, they rarely say, *"Meet me at Latitude 37.7749."* They say, *"Meet me by the espresso bar near the Floor 3 elevators,"* or *"Grab the first-aid kit next to the copy center."*

A facility is defined by its amenities, services, and safety equipment. 

In ServiceNow Workplace Service Delivery (WSD), **Points of Interest (POIs)** transform a bare floor map into a rich, interactive directory. POIs represent discrete functional fixtures, services, and equipment that employees and visitors can search for, navigate to, and interact with.

---

## What is a Point of Interest (POI)?

In Indoor Mapping Studio, it is important to distinguish between **Spaces** and **POIs**:

```
┌──────────────────────────────────────┬──────────────────────────────────────┐
│           WORKPLACE SPACES           │       POINTS OF INTEREST (POIs)      │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ • Defined by geometric POLYGONS      │ • Defined by discrete X/Y PINPOINTS  │
│ • Bounded, enclosed floor areas      │ • Specific functional equipment/amenity│
│ • Primary use: RESERVATIONS          │ • Primary use: WAYFINDING & CASES    │
│ • Examples: Desks, Conference Rooms, │ • Examples: AEDs, Printers, Coffee   │
│   Huddle Pods, Private Offices       │   Bars, Restrooms, Tech Lockers      │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

---

## Core Categories of Workplace POIs

ServiceNow organizes POIs into structured categories to enable rapid filtering and intuitive map rendering:

```
┌─────────────────────────────────────────────────────────────────┐
│                    WORKPLACE POI TAXONOMY                       │
└─────────────────────────────────────────────────────────────────┘
         │                               │
   DAILY AMENITIES &               HEALTH, SAFETY &
   PRODUCTIVITY                    IT INFRASTRUCTURE
         │                               │
 ┌───────┴───────┐               ┌───────┴───────┐
 ▼               ▼               ▼               ▼
Wellness &      Food &          Emergency &     IT Support &
Sanitation      Beverage        Life Safety     Hardware Assets
• Restrooms     • Cafeterias    • AEDs          • Network Printers
• Mother's Rms  • Coffee Bars   • First Aid     • IT Walk-Up Bars
• Quiet Pods    • Water Coolers • Fire Exits    • Tech Lockers
```

### 1. Daily Amenities & Restrooms
- **Restrooms**: Gender-neutral, accessible, and standard restrooms clearly differentiated.
- **Wellness & Mother's Rooms**: Private spaces equipped with refrigerators and nursing amenities.
- **Refreshments**: Kitchens, micro-markets, filtered water dispensers, and espresso lounges.

### 2. Emergency & Life Safety (Crucial for OSHA/EHS)
- **Defibrillators (AEDs)**: High-visibility red markers with instant navigation routing.
- **First Aid Stations & Eye Wash Kits**: Positioned in lab and manufacturing wings.
- **Emergency Exits & Fire Extinguishers**: Critical for safety inspections and evacuation plans.

### 3. IT & Office Productivity
- **Multi-Function Printers / Copiers**: Displays printer name and current status.
- **IT Walk-Up Experience Desks**: Where employees drop in for hardware replacements.
- **Smart Tech Lockers**: Where employees pick up provisioned laptops and peripherals.

---

## Configuring POIs in Indoor Mapping Studio

Setting up POIs involves defining visual styling, search metadata, and zoom behavior:

### 1. Iconography and Visual Styling
Each POI type is assigned a recognizable SVG icon and color palette (e.g., green for first aid, blue for restrooms, amber for IT).

### 2. Search Keywords & Aliases
Employees search using conversational synonyms. A robust POI configuration includes rich metadata aliases:
- **POI Name**: *Barista Lounge 3B*
- **Search Aliases**: `coffee`, `latte`, `caffeine`, `espresso`, `tea`, `breakfast`, `snacks`
- When a user types *"I need coffee"* into the map search bar or asks Otto AI, the map pins Barista Lounge 3B instantly.

### 3. Level of Detail (LoD) & Zoom Visibility
If every printer, fire extinguisher, and trash bin were visible at the full building zoom level, the map would become an unreadable cluster of pins.
- **Macro Zoom (Building View)**: Only major destinations appear (Cafeteria, Restrooms, Lobby).
- **Micro Zoom (Floor/Room View)**: Detailed assets appear (Printers, Water Fountains, Fire Extinguishers).

---

## Interactive POIs: Linking to Case Management

POIs in ServiceNow are not static pushpins—they are fully integrated into **Workplace Case Management**:

```
[Employee at Floor 4 Copy Center]
                │
                ▼
[Taps Multi-Function Printer POI on Map]
                │
                ▼
┌─────────────────────────────────────────┐
│        POI DETAIL ACTION DRAWER         │
├─────────────────────────────────────────┤
│ 🖨️ Printer: HP LaserJet Enterprise X-402 │
│ 📍 Location: HQ Tower East, Floor 4     │
│ 📊 Status: Paper Jam Detected           │
│                                         │
│ [ 🗺️ Get Directions ]                   │
│ [ ⚠️ Report Issue (Workplace Case) ]    │
└─────────────────────────────────────────┘
                │
                ▼ Click "Report Issue"
[Pre-populated Workplace Case Created]
• Asset: HP LaserJet Enterprise X-402
• Location: Floor 4, East Copy Bay
• Coordinates: X: 420.4, Y: 188.2
```

When an employee taps **"Report Issue"**, ServiceNow automatically creates a Workplace Case with the exact asset tag, room location, and coordinates pre-filled. Facilities technicians know exactly where to go without back-and-forth emails.

---

## Real-World Implementation Scenario

**The Customer:** Pacific Rim Technology Campus, a 2.5-million-square-foot software engineering headquarters in Seattle.

**The Challenge:**
- Employees submitted hundreds of vague facilities tickets each month (e.g., *"The printer on the 5th floor is broken"*), forcing IT technicians to search across 12 identical copy stations on that floor.
- Environmental Health & Safety (EHS) audits required proof that all employees could locate an AED within a 90-second walking radius from any desk.

**The Solution:**
1. Mapped over **850 POIs** across 6 buildings in **ServiceNow Indoor Mapping Studio**.
2. Placed high-priority pins and direct navigation routes for all **48 campus AEDs and First Aid stations**.
3. Enabled **Map-Triggered Case Creation** for all networked printers and coffee machines.

**The Results:**
- IT printer repair resolution times dropped from **4.2 hours to 45 minutes** due to exact spatial asset tagging.
- EHS safety audit passed with 100% compliance; AED search and navigation confirmed under 60 seconds from any campus coordinate.
- 94% of employees reported feeling more productive and confident navigating amenities.

---

## Key Takeaways

1. **Points of Interest (POIs)** represent discrete amenities, safety assets, and services placed on the indoor floor map.
2. Rich **search aliases** allow users to discover POIs using natural keywords (e.g., searching "caffeine" finds the espresso lounge).
3. **Level of Detail (LoD)** controls icon density, preventing visual clutter at higher zoom levels.
4. Integrating POIs with **Workplace Case Management** allows one-tap maintenance reporting with pre-filled spatial coordinates.
