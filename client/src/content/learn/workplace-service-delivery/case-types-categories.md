# Case Types and Categories in Workplace Service Delivery

Imagine walking into an office operations department where every incoming request arrives with the generic subject line: *"Need Help"*. One employee wants an ergonomic monitor arm; another is reporting a broken urinal that is overflowing into the corridor; a third is asking for 50 folding chairs for an investor presentation at 2 PM.

Without a well-defined taxonomy of **Case Types and Categories**, chaos ensues. High-severity facility hazards get buried beneath routine stationery orders, dispatchers spend half their day reading paragraphs to figure out who should fix what, and leadership cannot answer basic questions like: *"How much did we spend on plumbing repairs across the Austin campus this quarter?"*

In this lesson, we will explore how ServiceNow Workplace Service Delivery structures **Case Types, Categories, and Subcategories** to streamline triage, drive automated routing, and power insightful analytics.

---

## The WSD Taxonomy Architecture

ServiceNow WSD organizes workplace requests in a three-tier hierarchical structure:

```
[ Case Type / High-Level Discipline ]
        │
        ├── Facilities & Maintenance
        │       ├── Subcategory: HVAC / Temperature
        │       ├── Subcategory: Electrical & Lighting
        │       ├── Subcategory: Plumbing & Restrooms
        │       └── Subcategory: Structural / Doors & Locks
        │
        ├── Workplace Services & Amenities
        │       ├── Subcategory: Ergonomics & Seating
        │       ├── Subcategory: Mail & Courier Services
        │       └── Subcategory: Office Supplies & Stationery
        │
        ├── Event & Meeting Support
        │       ├── Subcategory: Audio/Visual (AV) Assistance
        │       └── Subcategory: Furniture Layout & Extra Chairs
        │
        └── Physical Security & Badging
                ├── Subcategory: Lost Badge Replacement
                └── Subcategory: Special Area Access Permissions
```

### Core Configuration Tables

In WSD, taxonomy is maintained in reference tables within the `sn_wsd_case` scope:

| Table Name | Display Label | Purpose | Example Records |
| :--- | :--- | :--- | :--- |
| `sn_wsd_case_category` | Workplace Case Category | Defines the overarching service domain. | *Facilities Maintenance*, *Office Services*, *Workplace Health & Safety*. |
| `sn_wsd_case_subcategory` | Workplace Case Subcategory | Provides specific problem classifications dependent on Category. | *HVAC Cold*, *Lighting Failure*, *Ergonomic Assessment*. |
| `sn_wsd_case_model` | Workplace Case Model | Defines specialized behavior, states, and form layouts for specific types of cases. | *Standard Workplace Case*, *Restricted Facility Maintenance*. |

> [!NOTE]
> Subcategories use standard ServiceNow **dependent choice lists** or reference qualifiers linked to the parent `category` field. When a user or agent selects a Category, the Subcategory dropdown dynamically filters to show only valid choices for that domain.

---

## Detailed Breakdown of Standard Workplace Categories

Let's examine the five core categories that exist in nearly every enterprise WSD deployment:

### 1. Facilities & Physical Maintenance
This is the operational backbone of physical building management. Work in this category typically triggers field technicians or external facility maintenance contractors.
* **HVAC / Climate Control**: Too hot, too cold, strange airflow noises, thermostat calibration.
* **Electrical & Lighting**: Blown bulbs, flickering ballast, dead floor power receptacles, emergency exit lights.
* **Plumbing & Restrooms**: Clogged drains, leaking faucets, overflowing toilets, missing soap/paper supplies.
* **Carpentry & Structural**: Jammed doors, broken ceiling tiles, carpet trip hazards, cracked windows.

### 2. Workplace Services & Amenities
Day-to-day employee comfort and administrative workplace requests.
* **Ergonomics**: Requesting an ergonomic chair evaluation, sit-to-stand desk riser, or wrist rest.
* **Mail & Package Delivery**: Inbound courier tracking, special international freight shipments.
* **Office Supplies**: Whiteboard markers, specialized sticky notes, shredding bins.

### 3. Space Changes & Move Requests
* **Single Desk Reassignment**: Moving an employee to an alternate neighborhood.
* **Team Re-shuffling**: Moving 10 analysts from Building 1 to Building 2.
* **Furniture Configuration**: Re-arranging an open collaboration zone into individual quiet pods.

### 4. Meeting & Event Support
High-visibility requests with rigid time constraints.
* **VIP Meeting Setup**: Preparing executive boardrooms with bottled water and custom layout.
* **Town Hall Audio/Visual**: Microphones, stage lighting, and hybrid broadcast bridging.
* **Extra Furniture Logistics**: Deploying 100 extra chairs to the auditorium.

### 5. Physical Security, Access & Badging
* **Badge Activation**: Granting perimeter turnstile access or data center access.
* **Locker Assignment**: Provisioning or unlocking smart digital day-lockers.
* **Key Duplication**: Physical brass keys for locked storage rooms.

---

## Connecting Categories to the Service Catalog & Record Producers

Employees rarely navigate to a raw form and manually pick Category and Subcategory dropdowns. Instead, they interact with clean, user-friendly **Catalog Items** or **Record Producers** in the Employee Center.

```mermaid
flowchart LR
    User[Employee in Portal] -->|Clicks Card| RP[Record Producer:\n'Report Temperature Issue']
    RP -->|Hidden Script Sets Values| Script[Set Category = 'facilities'\nSet Subcategory = 'hvac'\nSet Urgency = 2]
    Script -->|Generates Record| Case[sn_wsd_case_workplace_case]
```

### Record Producer Script Example
When creating a specialized Record Producer for HVAC complaints, you pre-set the taxonomy in the record producer script:

```javascript
// Record Producer Script on 'Report Temperature Issue'
current.opened_for = gs.getUserID();
current.category = 'facilities_maintenance';
current.subcategory = 'hvac';

// Map producer variables to Case fields
current.short_description = 'HVAC issue in ' + producer.building.getDisplayValue() + ' Floor ' + producer.floor.getDisplayValue();
current.description = 'User reports room is ' + producer.temperature_feel + '. Details: ' + producer.additional_details;
current.building = producer.building;
current.floor = producer.floor;
current.space = producer.space;

// Dynamic Urgency based on temperature extreme
if (producer.temperature_feel == 'freezing' || producer.temperature_feel == 'extremely_hot') {
    current.urgency = 2; // Medium urgency
} else {
    current.urgency = 3; // Low urgency
}
```

---

## Dynamic Form Views and UI Policies

Different categories require different pieces of information:
* A **Plumbing Leak** needs immediate spatial data: *Is water actively flowing? Is it near electrical outlets?*
* An **Ergonomic Request** requires personal health information: *Doctor's prescription attachment, height, current symptoms.*
* A **Town Hall AV Setup** needs timing data: *Rehearsal start time, number of handheld microphones, presentation screen aspect ratio.*

### Implementing Category-Driven Forms:
1. **Catalog UI Policies**: In the Employee Center, use Catalog UI Policies to dynamically show or hide fields based on the selected subcategory.
2. **Workspace Form Views**: In the Workplace Agent Workspace, configure form views so that when `category == 'ergonomics'`, an **Ergonomic Details** section appears containing assessment dates and equipment recommendations.

---

## AI-Powered Categorization with Now Assist (2026 Releases)

In modern ServiceNow deployments (Xanadu release and beyond), **Now Assist for Workplace Service Delivery** drastically reduces manual triage errors.

```
Employee Enters in Portal / Chat:
"Water is gushing out of the second-floor men's restroom sink and puddling in the hallway."
                                │
                                ▼
         [ Now Assist GenAI / Intent Classifier ]
                                │
    ┌───────────────────────────┴───────────────────────────┐
    ▼                                                       ▼
Predicted Category: 'facilities_maintenance'     Calculated Urgency: 1 (High)
Predicted Subcategory: 'plumbing'                Auto-Tag: Safety Hazard
```

* **Zero-Touch Triage**: The GenAI model analyzes the unstructured sentence, matches it against trained historical workplace cases, and assigns the category and subcategory with over 95% accuracy.
* **Hazard Flagging**: If keywords indicating safety threats (e.g., *sparking, fire, gushing water, chemical smell, slippery floor*) are detected, Now Assist immediately escalates the urgency to **1 - High**, alerting the on-duty emergency facilities team within seconds.

---

## Best Practices for Category Governance

> [!WARNING]
> **Category Sprawl**: Avoid creating hundreds of hyper-specific categories like *"Broken Black Ballpoint Pen"* or *"Chair Armrest Wobble"*. Too many categories confuse users, lead to misclassifications, and make reporting unmanageable.

Follow these proven guidelines:
1. **The Rule of 7±2**: Keep top-level categories between 5 and 9 options.
2. **Use Subcategories for Dispatch**: Only create a subcategory if it routes to a **different fulfillment team** or has a **different SLA**. If "Broken Wooden Desk" and "Broken Metal Desk" both route to the same carpenter with the same 48-hour SLA, combine them into *"Furniture Repair"*.
3. **Audit 'Other / Miscellaneous' Monthly**: If 40% of cases are filed under *"General Facilities > Other"*, your taxonomy has gaps. Review these tickets to discover new emerging patterns (e.g., EV Charging station issues).
4. **Align with Contractor Statements of Work (SOW)**: If your external janitorial partner is contracted specifically for *"Waste, Restrooms, and Spill Cleaning"*, make sure your subcategory taxonomy directly mirrors those contract service definitions.

---

## Next Steps

Once a case has been classified into the proper Category and Subcategory, how does it reach the right field technician or maintenance vendor? In the next lesson, we will explore **Case Assignment and Dispatching**.
