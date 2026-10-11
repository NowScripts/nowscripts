# Workplace Service Delivery: Administrator & Configuration Scenarios

Workplace administrators sit at the center of facilities management, corporate security, and employee experience. Configuring ServiceNow Workplace Service Delivery (WSD) requires deep understanding of security roles, neighborhood access models, blackout booking calendars, and service fulfillment catalogs.

This guide provides practical administrative walkthroughs for the most critical WSD configuration scenarios.

---

## 1. Role Hierarchy & Security Governance

WSD implements a strict role hierarchy across its scoped applications. Following the **principle of least privilege**, never assign global `admin` to workplace coordinators or facilities dispatchers.

```mermaid
flowchart TD
    A["sn_wsd_core.admin\n(Master WSD System Administrator)"] --> B["sn_wsd_central.manager\n(Workplace Central & Space Planner)"]
    A --> C["sn_wsd_rsv.manager\n(Reservation Policy & Space Approver)"]
    A --> D["sn_wsd_oper.workplace_agent\n(Facilities Technician / Maintenance)"]
    A --> E["sn_wsd_visitor.receptionist\n(Lobby Staff & Visitor Processing)"]
    
    B --> U["sn_wsd_core.workplace_user\n(Standard Employee / Requester)"]
    C --> U
    D --> U
    E --> U
```

### Essential WSD Roles Matrix
| Role Name | Scope | Capabilities | Typical Persona |
| :--- | :--- | :--- | :--- |
| **`sn_wsd_core.admin`** | All WSD Scopes | Master setup: locations, space types, global properties, integrations | ServiceNow System Admin / Lead Consultant |
| **`sn_wsd_central.manager`** | Workplace Central | Scenario planning, stack plans, neighborhood creation, executive views | Corporate Real Estate (CRE) Space Planner |
| **`sn_wsd_rsv.manager`** | Reservation Management | Configures reservation rules, approves VIP spaces, manages room panels | Workplace Operations Manager |
| **`sn_wsd_oper.workplace_agent`**| Case & Maintenance | Fulfills facilities work orders, updates task statuses, closes cases | Maintenance Tech, Custodian, HVAC Tech |
| **`sn_wsd_visitor.receptionist`**| Visitor Management | Checks in walk-ins, prints visitor badges, views emergency rosters | Lobby Security, Front Desk Receptionist |
| **`sn_wsd_core.workplace_user`** | Platform Core | Reserve desks, book rooms, pre-register visitors, submit facility cases | All Standard Employees |

---

## 2. Configuring Neighborhoods & Department Quotas

**Neighborhoods** prevent chaos by grouping desks into designated departmental zones (e.g., Engineering, Human Resources, Field Sales), preventing teams from encroaching on each other's spaces.

```mermaid
flowchart LR
    subgraph Floor 3 Layout
        N1["Neighborhood: Engineering Bullpen\n(Desks 301-350)\nAllowed: IT & Dev Groups"]
        N2["Neighborhood: Sales Pitch Pod\n(Desks 351-380)\nAllowed: Global Sales Group"]
        N3["Neighborhood: Open Flex Zone\n(Desks 381-400)\nAllowed: All Employees"]
    end
```

### Administrative Setup Steps:
1. Navigate to **Workplace Service Delivery > Workplace Central > Neighborhoods**.
2. Click **New** and define:
   - **Name:** `EMEA Software Engineering Hub`
   - **Parent Location:** `Building A - Floor 03`
   - **Target Group / User Criteria:** Select `Engineering - All`
   - **Enforce Strict Access:** Set to `true` (Hides or disables booking for non-engineering users).
3. Under the **Spaces** related list, click **Edit** and select desks `BLDA-FL03-D01` through `BLDA-FL03-D50`.
4. Configure **Dynamic Spillover:** If Engineering desks are less than 30% booked by 09:00 AM on the day of reservation, a Flow Designer action can toggle `strict_access = false`, opening unreserved desks to all campus employees.

---

## 3. Setting Up Space Blackout Windows & Renovation Freezes

Facilities teams regularly need to take wings, floors, or conference rooms offline for carpet replacement, painting, HVAC overhaul, or executive private events.

### Step-by-Step Configuration:
1. Navigate to **Workplace Reservation Management > Administration > Space Out of Service**.
2. Click **New**:
   - **Space / Location:** Select `Innovation Boardroom 4A` (or choose an entire Floor to cascade).
   - **Reason:** `Scheduled Audio/Visual Infrastructure Upgrade`
   - **Start Time:** `2026-11-10 08:00:00`
   - **End Time:** `2026-11-14 18:00:00`
   - **Action for Existing Reservations:** Select `Cancel and Notify Organizers`.
3. Upon saving:
   - The reservation engine automatically blocks any new booking attempts during this window.
   - Flow Designer identifies existing overlapping reservations, cancels them with reason *"Space Out of Service"*, and pushes an interactive email prompting organizers to select an alternate room.

---

## 4. User Profile Synchronization & Workplace Profiles

WSD maintains a dedicated profile table, **`sn_wsd_core_workplace_profile`**, extending `sys_user` with workplace-specific attributes:

```mermaid
erDiagram
    sys_user ||--|| sn_wsd_core_workplace_profile : "extends / references"
    sn_wsd_core_workplace_profile {
        reference primary_location "Assigned Campus"
        reference primary_neighborhood "Assigned Team Zone"
        string mobility_status "Assigned | Hybrid | Remote"
        reference assigned_desk "Permanent Seat (if any)"
        boolean requires_accessible_space "ADA Accessibility"
    }
```

### Automated User Profile Synchronization Script
This scheduled script updates workplace profiles when employee departments or locations change in core HR tables:
```javascript
(function syncWorkplaceProfiles() {
    var userGR = new GlideRecord('sys_user');
    userGR.addQuery('active', true);
    userGR.addQuery('location', '!=', '');
    userGR.query();

    while (userGR.next()) {
        var profileGR = new GlideRecord('sn_wsd_core_workplace_profile');
        if (!profileGR.get('user', userGR.getUniqueValue())) {
            profileGR.initialize();
            profileGR.setValue('user', userGR.getUniqueValue());
        }

        // Map location hierarchy
        profileGR.setValue('primary_location', userGR.location.toString());
        
        // Default hybrid status based on title
        if (userGR.title.toLowerCase().indexOf('remote') > -1) {
            profileGR.setValue('mobility_status', 'remote');
        } else {
            profileGR.setValue('mobility_status', 'hybrid');
        }

        profileGR.update();
    }
})();
```

---

## 5. Configuring Workplace Service Catalogs & Approvals

To build an intuitive request catalog in Employee Center (e.g., "Request Office Cleaning", "Report Broken Chair"):

1. **Create Workplace Service:** Navigate to **Workplace Safety Management > Administration > Workplace Services**.
2. **Define Service Activities:**
   - Activity 1: **Manager Approval** (Required if estimated repair > $500).
   - Activity 2: **Workplace Task Generation** (Dispatched to Facilities Team).
   - Activity 3: **Customer Satisfaction Survey** (Triggered upon closure).
3. **Map to Service Catalog:** Under **Service Catalog > Maintain Items**, link the catalog item record producer to the Workplace Service definition so submissions generate both an operational case (`sn_wsd_oper_workplace_case`) and downstream fulfillment tasks.
