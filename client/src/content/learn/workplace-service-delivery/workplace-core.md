# Workplace Core (`sn_wsd_core`)

Every skyscraper needs a solid foundation, and every enterprise software suite needs a master data engine. In ServiceNow Workplace Service Delivery (WSD), that foundational engine is **Workplace Core** (application scope: `sn_wsd_core`).

Whether an employee is booking a desk on the 14th floor, an external guest is signing an NDA at a lobby iPad, or a technician is replacing a ceiling air filter, every single transaction relies on the data structures, profiles, and operational parameters established in Workplace Core.

In this lesson, we will dissect the architecture of Workplace Core, explore its critical tables, examine how employee profiles function, and learn how to configure baseline workplace operational settings.

---

## Why Workplace Core Exists

Before Workplace Core was introduced, ServiceNow stored geographic data in the generic Platform Location table (`cmn_location`). While `cmn_location` works well for simple postal addresses (e.g., *"100 Main Street, Austin, TX"*), it lacks the spatial attributes required to operate an agile workplace. 

A modern workplace system needs to know:
* Is this room reservable or non-reservable?
* What is the maximum occupant capacity under local fire code?
* What are the specific operational opening and closing hours?
* Does this space belong to a collaborative neighborhood?
* What digital amenities (video codecs, USB-C docks, sit-stand motors) are present?
* Who is the default facilities manager responsible for this physical zone?

Workplace Core solves this by introducing a rich, hierarchical workplace data layer that extends platform capabilities while remaining fully compatible with core ServiceNow tables.

```
       +--------------------------------------------------------------+
       |                 Workplace Core (sn_wsd_core)                 |
       +--------------------------------------------------------------+
                                      |
         +----------------------------+----------------------------+
         |                                                         |
  Location Infrastructure                                 Employee & Operations
  * 6-Level Location Hierarchy                            * Workplace Profiles
  * Polygons & Coordinates                                * Operational Schedules
  * Schedulable Status Models                             * Workplace Services
  * Neighborhood Boundaries                               * Assignment Rules
```

---

## Critical Tables in Workplace Core

Workplace Core provides the master schema for all other WSD applications:

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sn_wsd_core_workplace_location` | Workplace Location | Base abstract table extending or referencing `cmn_location` with workplace-specific attributes. |
| `sn_wsd_core_building` | Building | Represents physical building structures; captures street address, campus parent, time zone, and building managers. |
| `sn_wsd_core_floor` | Floor | Represents vertical levels within a building; holds CAD floor plan attachments and vertical ordering. |
| `sn_wsd_core_space` | Space | The fundamental schedulable entity (desks, conference rooms, phone booths, lockers, parking spots). |
| `sn_wsd_core_space_type` | Space Type | Classifies spaces (e.g., *Standard Desk*, *Executive Office*, *Boardroom*, *Huddle Room*, *Parking Stall*). |
| `sn_wsd_core_neighborhood` | Neighborhood | Defines collaborative team zones on a floor to group desks without permanently assigning them. |
| `sn_wsd_core_workplace_profile` | Workplace Profile | Extends the `sys_user` record to store personalized workplace preferences, home campus, and accommodations. |
| `sn_wsd_core_workplace_service` | Workplace Service | Defines the catalog of physical services offered (e.g., *Catering*, *Deep Cleaning*, *AV Setup*). |

---

## Workplace Profiles: Personalizing the Employee Experience

One of the most powerful features introduced in Workplace Core is the **Workplace Profile** (`sn_wsd_core_workplace_profile`). 

In standard ServiceNow, the `sys_user` table tracks an employee's name, email, department, and manager. The Workplace Profile links directly to `sys_user` to store workplace-specific preferences and logistical constraints:

```
               [ sys_user ] (John Doe)
                     |
                     | 1-to-1 Relationship
                     v
   [ sn_wsd_core_workplace_profile ]
   * Home Building: Austin Tower Alpha
   * Home Floor: Floor 3
   * Assigned Neighborhood: Cloud Engineering
   * Default Space Type: Sit-Stand Desk
   * Primary Desk: Flex / Hot Desk
   * Accessibility Needs: Wheelchair Accessible Path
   * Emergency Evacuation Marshal: No
```

### Why Workplace Profiles Matter:
1. **Frictionless Defaults**: When an employee opens the *ServiceNow Indoors* app or Employee Center, the system automatically defaults reservation searches to their Home Building, Floor, and Neighborhood.
2. **Special Accommodations**: If an employee requires an ergonomic motorized desk, special monitor magnification, or wheelchair-accessible clearances, WSD filters reservable inventory to show only compliant spaces.
3. **Automated Onboarding**: During employee onboarding via HR Lifecycle Events, a Workplace Profile is automatically generated, populating their assigned neighborhood based on their department or team.

---

## Operating Schedules & Business Hours

A conference room or flex desk cannot be reserved 24/7 if the building is locked, heated, or staffed only during standard business hours. Workplace Core integrates with ServiceNow’s **Schedule Engine** (`cmn_schedule`) to establish operating hours:

```
      BUILDING SCHEDULE: "Standard Corporate 8AM - 6PM Mon-Fri"
                             |
             Inherited by Floors 1 through 10
                             |
        Overridden on Floor 2: "24/7 Global NOC Shift"
```

* **Schedule Inheritance**: Operating schedules set at the Building level automatically cascade down to all child Floors and Spaces.
* **Granular Overrides**: Specific spaces (such as a 24-hour server room or an executive crisis room) can override building schedules with dedicated 24/7 availability rules.
* **Cleaning & Maintenance Buffers**: Operating schedules define mandatory buffer times between reservations (e.g., a mandatory 15-minute gap after every meeting for janitorial reset).

---

## Code in Action: Querying Workplace Profiles

Developers frequently use GlideRecord scripts to personalize portal experiences or validate reservation requests based on an employee's Workplace Profile:

```javascript
/**
 * Script Include helper to retrieve an employee's default workplace context
 * @param {string} userSysId - The sys_id of the target user
 * @return {object} Workplace context details
 */
var WorkplaceUserUtil = Class.create();
WorkplaceUserUtil.prototype = {
    initialize: function() {},

    getUserWorkplaceContext: function(userSysId) {
        var context = {
            hasProfile: false,
            homeBuilding: '',
            homeFloor: '',
            neighborhood: '',
            requiresAccessibleSpace: false
        };

        var grProfile = new GlideRecord('sn_wsd_core_workplace_profile');
        grProfile.addQuery('user', userSysId);
        grProfile.setLimit(1);
        grProfile.query();

        if (grProfile.next()) {
            context.hasProfile = true;
            context.homeBuilding = grProfile.getDisplayValue('building');
            context.homeFloor = grProfile.getDisplayValue('floor');
            context.neighborhood = grProfile.getDisplayValue('neighborhood');
            context.requiresAccessibleSpace = grProfile.getValue('wheelchair_accessible') === '1';
        }

        return context;
    },

    type: 'WorkplaceUserUtil'
};
```

---

## Step-by-Step: Initializing Workplace Core

When configuring a brand-new WSD instance, follow this sequence to avoid relational dependency errors:

```mermaid
flowchart TD
    S1[1. Load Regions & Sites] --> S2[2. Define Campuses & Buildings]
    S2 --> S3[3. Attach Operating Schedules & Timezones]
    S3 --> S4[4. Create Floors & Upload CAD Maps]
    S4 --> S5[5. Define Space Types & Spaces]
    S5 --> S6[6. Create Collaborative Neighborhoods]
    S6 --> S7[7. Generate Workplace Profiles for Employees]
```

> [!WARNING]
> **Implementation Trap**: Always verify that the **Time Zone** field on the Building record (`sn_wsd_core_building`) is populated accurately. If the building time zone is left blank or mismatched with the physical geographic location, reservation start and end times will cause severe scheduling conflicts and phantom no-show cancellations!

---

## Summary

Workplace Core (`sn_wsd_core`) is the architectural backbone of the entire WSD family. It provides the structured location hierarchy, establishes employee workplace profiles, governs operating hours, and standardizes physical service definitions.

In the next lesson, we will dive deep into the **WSD Location Hierarchy: Region -> Site -> Campus -> Building -> Floor -> Space**.
