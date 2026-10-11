# Workplace Neighborhoods

When organizations shifted to hybrid work, many initially embraced one of two extremes:
1. **Permanent 1:1 Desk Assignments**: Every employee kept their designated desk. As a result, offices sat 60% empty on Mondays and Fridays, wasting millions of dollars in real estate costs.
2. **Total Free-for-All Hot Desking**: Every desk was open to anyone on a first-come, first-served basis. Employees arrived to find their direct teammates scattered across four different floors, creating social isolation, desk hunting anxiety, and cultural erosion.

To strike the perfect balance between real estate efficiency and team cohesion, ServiceNow introduced **Workplace Neighborhoods**.

In this lesson, we will explore the concept of neighborhoods, analyze their data architecture, examine different allocation models, and learn how to configure them in Workplace Core.

---

## What is a Workplace Neighborhood?

A **Workplace Neighborhood** is a designated cluster of spaces (such as desks, phone booths, and huddle areas) allocated to a specific department, cross-functional project team, or work activity.

```
       +-------------------------------------------------------------+
       |                  Floor 3 - Engineering Wing                 |
       +-------------------------------------------------------------+
       |                                                             |
       |   +-----------------------+     +-----------------------+   |
       |   |      NEIGHBORHOOD     |     |      NEIGHBORHOOD     |   |
       |   |   "Cloud Core Team"   |     |  "DevOps & Security"  |   |
       |   |   (24 Flex Desks)     |     |   (18 Flex Desks)     |   |
       |   +-----------------------+     +-----------------------+   |
       |                                                             |
       |   +-----------------------+     +-----------------------+   |
       |   |      NEIGHBORHOOD     |     |      NEIGHBORHOOD     |   |
       |   |  "Frontend UX Squad"  |     |   "Quiet Focus Zone"  |   |
       |   |   (16 Flex Desks)     |     |   (12 Silent Pods)    |   |
       |   +-----------------------+     +-----------------------+   |
       |                                                             |
       +-------------------------------------------------------------+
```

Rather than permanently assigning 24 individual desks to 24 engineers, the department is allocated a **24-desk neighborhood for a 40-person team** (a 0.6:1 ratio). When engineers come into the office, they reserve a desk within their familiar team neighborhood, ensuring they are always surrounded by their collaborators.

---

## Types of Workplace Neighborhoods

Organizations structure neighborhoods based on team dynamics and physical office layouts:

```mermaid
flowchart TD
    N[Workplace Neighborhoods]
    N --> D[1. Departmental / Functional]
    N --> P[2. Agile / Project-Based]
    N --> A[3. Activity-Based Working - ABW]
```

### 1. Departmental / Functional Neighborhoods
* **Target Audience**: Long-standing organizational units (e.g., *Legal*, *Corporate Finance*, *Talent Acquisition*).
* **Characteristics**: Stable headcount, shared file cabinets or physical tools, high requirement for departmental confidentiality.

### 2. Agile / Project-Based Neighborhoods
* **Target Audience**: Cross-functional sprint teams (e.g., *Project Titan Launch*, *SAP Migration Squad*).
* **Characteristics**: Temporary lifespan (3–12 months); brings together product managers, developers, and designers for the duration of a strategic initiative.

### 3. Activity-Based Working (ABW) Neighborhoods
* **Target Audience**: All campus employees based on their mode of work.
* **Characteristics**:
  * **Quiet Focus Zone**: No phone calls, silent typing, noise-dampening booths.
  * **High-Collaboration Hub**: Mobile whiteboards, open lounge seating, team screens.
  * **Media Production / Sound Zone**: Podcasting equipment, acoustic wall baffling.

---

## Data Architecture of Workplace Neighborhoods

In ServiceNow WSD, neighborhoods are governed by the `sn_wsd_core_neighborhood` table and its relational links:

```
               [ sn_wsd_core_neighborhood ]
                             |
         +-------------------+-------------------+
         |                                       |
    1-to-Many                               Many-to-Many
         v                                       v
[ sn_wsd_core_space ]                 [ sys_user_group ] / [ sys_user ]
(Desks linked to Neighborhood)         (Groups Entitled to Reserve Here)
```

### Primary Tables:
* `sn_wsd_core_neighborhood`: The master record defining name, description, floor reference, and color-coding for indoor maps.
* `sn_wsd_core_space`: Contains the `neighborhood` reference field, binding individual desks to the neighborhood.
* `sn_wsd_core_m2m_neighborhood_group`: Maps ServiceNow User Groups (`sys_user_group`) to neighborhoods.
* `sn_wsd_core_m2m_neighborhood_user`: Maps specific individual users (`sys_user`) to neighborhoods.

---

## Allocation & Entitlement Models

How strictly should a neighborhood be locked down? WSD supports multiple operational models:

| Model | How it Works | Best Used For |
| :--- | :--- | :--- |
| **Strictly Exclusive** | Only users belonging to the assigned group(s) can view and book desks in this neighborhood. Other users see the area as restricted. | Legal, Human Resources, Executive Suites, or Secure Defense teams handling classified data. |
| **Preferred with Priority Window** | Entitled group members can book up to 30 days in advance. Any unreserved desks automatically open to all company employees 24 hours prior. | General Engineering, Sales, and Marketing teams maximizing desk utilization. |
| **Open / Flex** | Any employee can reserve a desk, but the neighborhood is visually grouped to signal intended team culture or activity type. | Visiting remote employees, shared collaborative zones, or contractor benches. |

---

## The Employee Experience

When an employee logs into **ServiceNow Indoors** or **Employee Center Pro**:
1. **Interactive Vector Maps**: The floor map highlights neighborhoods in distinctive pastel colors (e.g., Blue for Engineering, Purple for Design, Green for Marketing).
2. **Personalized Filtering**: The search bar automatically defaults to: *"My Neighborhood: Frontend UX Squad"*.
3. **Colleague Location**: Employees can toggle the map to see where their favorite colleagues or managers have reserved desks for that day, making it easy to book a desk right beside them.

---

## Scripting: Verifying Neighborhood Membership

Facilities workflows or custom reservation validation scripts often need to check whether an employee belongs to the neighborhood they are attempting to reserve:

```javascript
/**
 * Evaluates whether a user has reservation rights in a target neighborhood
 * @param {string} userSysId - The sys_id of the user
 * @param {string} neighborhoodSysId - The sys_id of the target neighborhood
 * @return {boolean} True if entitled, false otherwise
 */
function isUserEntitledToNeighborhood(userSysId, neighborhoodSysId) {
    if (!userSysId || !neighborhoodSysId) return false;

    // Check direct user assignment
    var grUserM2M = new GlideRecord('sn_wsd_core_m2m_neighborhood_user');
    grUserM2M.addQuery('user', userSysId);
    grUserM2M.addQuery('neighborhood', neighborhoodSysId);
    grUserM2M.setLimit(1);
    grUserM2M.query();
    if (grUserM2M.hasNext()) {
        return true;
    }

    // Check group-level assignment
    var grGroupM2M = new GlideRecord('sn_wsd_core_m2m_neighborhood_group');
    grGroupM2M.addQuery('neighborhood', neighborhoodSysId);
    grGroupM2M.query();

    while (grGroupM2M.next()) {
        var groupId = grGroupM2M.getValue('group');
        // Check if user is an active member of this group
        var grMember = new GlideRecord('sys_user_grmember');
        grMember.addQuery('user', userSysId);
        grMember.addQuery('group', groupId);
        grMember.setLimit(1);
        grMember.query();
        if (grMember.hasNext()) {
            return true;
        }
    }

    return false;
}
```

---

## Real-World Case Study: Apex Cloud's Hybrid Transformation

**Apex Cloud**, an enterprise software vendor with 3,000 employees at its Silicon Valley headquarters, faced severe employee pushback when transitioning from remote work:
* **The Conflict**: Facilities leadership proposed open hot-desking. Engineering leads threatened to stay home, arguing they needed to sit together for pair programming and code reviews.
* **The Neighborhood Solution**:
  * Floor 2 and Floor 3 were partitioned into **14 Agile Neighborhoods**, each assigned to specific engineering sprint groups.
  * The sharing ratio was set at **0.7:1** (70 desks per 100 team members).
  * Desks within each neighborhood were equipped with identical dual 4K monitors and motorized sit-stand controllers.
* **The Impact**:
  * Engineering attendance rose by **55%**, as engineers knew they would always sit beside their sprint partners.
  * Real estate waste was eliminated, avoiding the need to lease an adjacent building and saving $2.4M annually.

---

## Summary

Workplace Neighborhoods eliminate the cold impersonality of open hot-desking while avoiding the massive financial waste of permanently assigned desks. By grouping desks into purpose-built, collaborative zones linked to ServiceNow groups and user profiles, WSD empowers hybrid teams to thrive.

In the next lesson, we will explore **Workplace Entities**—examining how desks, rooms, lockers, and physical amenities are classified and managed.
