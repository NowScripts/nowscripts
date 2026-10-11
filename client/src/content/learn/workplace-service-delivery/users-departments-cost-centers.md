# Users, Departments, and Cost Centers in WSD

A physical corporate facility is more than just concrete, glass, and steel—it is an environment populated by people, organized into business units, and funded by corporate budgets. 

To deliver personalized employee experiences while maintaining financial accountability, ServiceNow Workplace Service Delivery (WSD) integrates tightly with three foundational platform pillars: **Users (`sys_user`)**, **Departments (`cmn_department`)**, and **Cost Centers (`cmn_cost_center`)**.

In this lesson, we will explore how user workplace profiles are managed, how departments govern space allocations, and how cost centers enable financial chargebacks for workplace services.

---

## The Foundational Triad

```
                       Enterprise Organization
                                  |
         +------------------------+------------------------+
         |                                                 |
   The Individual                                    The Organization
  [ sys_user ]                                      [ cmn_department ]
         |                                                 |
         v 1-to-1                                          v
[ sn_wsd_core_workplace_profile ]                 [ Space Allocation & Quotas ]
  * Home Campus & Building                          * Dedicated Floor Wings
  * Assigned Neighborhood                           * Desk-to-People Ratios
  * Ergonomic Needs                                 * Neighborhood Boundaries
         \                                                /
          \                                              /
           v                                            v
                       Financial Accountability
                        [ cmn_cost_center ]
                         * Real Estate Leases
                         * Catering & Hospitality
                         * Specialized AV Setups
```

---

## 1. Users & Workplace Profiles

While the platform `sys_user` table stores baseline enterprise identity (username, email, title, manager), physical workplace interactions require deeper personalization.

This is solved by the **Workplace Profile** (`sn_wsd_core_workplace_profile`), which extends user metadata:

| Profile Field | Impact on Workplace Experience |
| :--- | :--- |
| **Home Building & Floor** | Defaults reservation search filters so employees don't have to choose their building every morning. |
| **Assigned Neighborhood** | Automatically displays their team's collaborative zone in the *ServiceNow Indoors* map. |
| **Seating Classification** | Flags whether the employee is *Hybrid (Flex Desk)*, *Remote (Visitor)*, or *Full-Time Onsite (Dedicated Desk)*. |
| **Accessibility Accommodations**| Filters space searches to only show ADA/wheelchair-compliant desks, step-free navigation routes, and wide doorways. |
| **Emergency Role** | Flags individuals who serve as floor evacuation wardens or certified first aiders during emergency alarms. |

### Employee Self-Service vs. System Provisioning
* **Automated Sync**: During employee onboarding (via HR Service Delivery or Identity Provider sync), a background flow generates the Workplace Profile, assigning the home building and neighborhood based on the user's department and job location.
* **Employee Self-Service**: Employees can update personal preferences (e.g., preferred sit-stand desk height, default monitor setup) directly through Employee Center settings.

---

## 2. Departments & Space Allocations

Real estate directors rarely allocate desks one person at a time; they manage space by **Department** (`cmn_department`).

### Space Quotas & Sharing Ratios
Using **Workplace Central**, space planners assign physical inventory to specific business departments:
* **Department**: Global Customer Support
* **Headcount**: 150 hybrid employees
* **Allocated Desks**: 90 desks (0.6:1 sharing ratio)
* **Designated Location**: Building Alpha, Floor 3, East Wing

```
       Department Space Allocation Model
       
       Total Department Staff: 150
       =========================================================
       [ Desks Allocated: 90 ]          [ Unallocated Headcount: 60 ]
       (In-Office Supply)               (Expected Remote on Any Day)
```

If attendance on peak days begins exceeding the allocated quota (e.g., 95 people attempting to book in a 90-desk zone), WSD's analytics engine flags a **Capacity Warning**, prompting space planners to allocate overflow flex desks or adjust neighborhood boundaries.

---

## 3. Cost Centers & Financial Chargebacks

Physical workplace services carry real financial costs. When an executive team orders a $1,500 hot breakfast buffet for a 40-person client presentation, that expense cannot vanish into an unmonitored facilities black hole.

WSD leverages **Cost Centers** (`cmn_cost_center`) for **Cross-Charging**:

```
[ Reservation Created: Boardroom Apollo ]
                 |
[ Service Added: Executive Continental Catering ($450) ]
                 |
[ Prompt for Cost Center: CC-10492 (Enterprise Sales) ]
                 |
[ Approval Triggered: Cost Center Approver (> $250) ]
                 |
[ Invoice / Internal Journal Entry Generated to ERP ]
```

### Financial Chargeback Dimensions:
1. **Ancillary Hospitality Services**: Catering, baristas, floral arrangements, and after-hours concierge staff.
2. **Specialized Facilities Tasks**: Custom trade setups (e.g., carpentry for stage construction, heavy equipment electrical hookups).
3. **Internal Real Estate Rent Allocation**: Finance teams divide a building’s monthly lease, utilities, and janitorial costs across departments based on the exact percentage of floor square footage each department occupies.

---

## Executive Assistants & Reservation Delegation

Senior executives rarely book their own conference rooms or register their own visitors. Their administrative business partners and executive assistants handle logistics on their behalf.

WSD provides a robust **Delegation Framework**:

* **Delegate Assignment**: An executive assigns one or more assistants as their authorized workplace delegate.
* **Booking On Behalf Of**: The assistant selects *"Book on behalf of: [Executive Name]"* in Employee Center or ServiceNow Indoors.
* **Entitlement Inheritance**: The reservation inherits the executive's elevated security entitlements, VIP room access, and departmental cost center.
* **Notification Routing**: Both the executive and the assistant receive calendar invites, QR visitor arrival notices, and reservation confirmations.

---

## Scripting: Automated Workplace Profile Generation

Below is a business rule script that automatically provisions a Workplace Profile when a new employee record is created:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Check if workplace profile already exists
    var grProfile = new GlideRecord('sn_wsd_core_workplace_profile');
    grProfile.addQuery('user', current.sys_id);
    grProfile.setLimit(1);
    grProfile.query();

    if (!grProfile.hasNext()) {
        grProfile.initialize();
        grProfile.user = current.sys_id;
        
        // Match user's core location to a WSD Building
        if (current.location) {
            var grBuilding = new GlideRecord('sn_wsd_core_building');
            grBuilding.addQuery('location', current.location);
            grBuilding.setLimit(1);
            grBuilding.query();
            if (grBuilding.next()) {
                grProfile.building = grBuilding.sys_id;
            }
        }

        // Set default seating model to Flex
        grProfile.seating_type = 'flex'; // Hot desk default
        grProfile.insert();

        gs.info('Workplace Profile auto-generated for user: ' + current.user_name);
    }
})(current, previous);
```

---

## Summary

By connecting individual **Users**, organizational **Departments**, and financial **Cost Centers**, ServiceNow WSD grounds the physical workplace in enterprise reality. It personalizes daily journeys for employees, enforces balanced space allocations for business units, and provides absolute financial transparency for executive leadership.

In the next lesson, we will dissect the complete **Workplace Data Model**, analyzing table relationships, foreign keys, and Entity-Relationship architecture.
