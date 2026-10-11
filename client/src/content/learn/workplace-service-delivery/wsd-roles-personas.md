# WSD Roles and Personas

In an enterprise environment, thousands of employees, dozens of facilities technicians, reception staff, space planners, and external contractors interact with the physical workplace daily. Ensuring that each person has the exact level of access they need—without compromising physical security or enterprise data privacy—requires a robust **Role-Based Access Control (RBAC)** architecture.

ServiceNow Workplace Service Delivery (WSD) delivers a granular hierarchy of roles aligned with distinct organizational personas. In this lesson, we will explore these personas, map their responsibilities, and analyze the technical roles governing WSD.

---

## The Key Workplace Personas

To understand WSD permissions, let’s first examine the human personas who use the system:

```
+------------------------------------------------------------------------------------+
|                                THE WSD PERSONAS                                    |
+------------------------------------------------------------------------------------+
|                                                                                    |
|  [ End User / Requester ]        --> Reserves desks/rooms, invites visitors, logs  |
|                                      workplace issues via mobile/portal.           |
|                                                                                    |
|  [ Workplace Agent / Tech ]      --> Resolves maintenance cases, sets up meeting   |
|                                      rooms, handles physical cleaning/repairs.     |
|                                                                                    |
|  [ Receptionist / Security ]     --> Manages lobby arrivals, validates guest IDs,   |
|                                      issues physical visitor badges.               |
|                                                                                    |
|  [ Space Planner ]               --> Uploads CAD maps, creates neighborhoods, runs |
|                                      move scenarios in Workplace Central.          |
|                                                                                    |
|  [ Workplace / FM Manager ]      --> Governs building operational hours, reviews   |
|                                      space utilization, approves VIP bookings.     |
|                                                                                    |
|  [ Workplace Administrator ]     --> Configures system properties, catalog items,  |
|                                      integrations (Outlook, IoT, Badging).         |
+------------------------------------------------------------------------------------+
```

---

## Detailed WSD Roles Matrix

Each scoped application within WSD introduces purpose-built roles that govern access to tables, UI modules, and business logic:

### 1. Workplace Core Roles (`sn_wsd_core`)

| Role Name | Contained Roles | Primary Responsibilities |
| :--- | :--- | :--- |
| `sn_wsd_core.admin` | `sn_wsd_core.manager`, `canvas_user` | Full administrative control over Workplace Core. Configures locations, workplace profiles, business hours, and global settings. |
| `sn_wsd_core.manager` | `sn_wsd_core.workplace_agent` | Manages operational configurations, neighborhood assignments, and service definitions for assigned buildings/campuses. |
| `sn_wsd_core.workplace_agent` | Standard platform fulfiller | Frontline facilities staff. Can view, update, and resolve workplace cases, tasks, and service activities. |
| `sn_wsd_core.workplace_user` | None (Implicit for employees) | Base role allowing employees to view locations, spaces, and submit self-service workplace inquiries. |

### 2. Workplace Reservation Roles (`sn_wsd_rsv`)

| Role Name | Contained Roles | Primary Responsibilities |
| :--- | :--- | :--- |
| `sn_wsd_rsv.admin` | `sn_wsd_rsv.reservation_manager` | Configures reservation policies, minimum/maximum notice lead times, auto-cancellation grace periods, and bundled services. |
| `sn_wsd_rsv.reservation_manager`| `sn_wsd_rsv.workplace_reservation_user` | Oversees daily reservations across a site; can override conflicts, cancel blocked bookings, and approve restricted spaces. |
| `sn_wsd_rsv.workplace_reservation_user` | None | Allows employees to search for spaces, reserve desks/rooms/lockers/parking, and manage their own bookings. |

### 3. Workplace Case Roles (`sn_wsd_case`)

| Role Name | Contained Roles | Primary Responsibilities |
| :--- | :--- | :--- |
| `sn_wsd_case.admin` | `sn_wsd_case.manager` | Configures case types, routing assignment rules, SLA triggers, and catalog producer mappings. |
| `sn_wsd_case.manager` | `sn_wsd_case.agent` | Supervises workplace service queues, reassigns overdue work tasks, and reviews team performance analytics. |
| `sn_wsd_case.agent` | `sn_wsd_core.workplace_agent` | Facilities technician or janitorial fulfiller who receives, executes, and closes workplace cases and field tasks. |

### 4. Workplace Visitor Roles (`sn_wsd_visitor`)

| Role Name | Contained Roles | Primary Responsibilities |
| :--- | :--- | :--- |
| `sn_wsd_visitor.admin` | `sn_wsd_visitor.manager` | Configures visitor policies, digital NDA templates, kiosk screens, and badge printing layouts. |
| `sn_wsd_visitor.receptionist`| None | Front desk personnel operating the lobby console. Can check in guests, scan photo IDs, re-print badges, and check out visitors. |
| `sn_wsd_visitor.visitor_host`| None | Standard employees who can pre-register external guests and receive arrival alerts. |

### 5. Workplace Central & Space Management Roles

| Role Name | Contained Roles | Primary Responsibilities |
| :--- | :--- | :--- |
| `sn_wsd_central.central_admin` | `sn_wsd_central.manager` | Administers the Workplace Central workspace, stack plan configurations, and global capacity dashboards. |
| `sn_wsd_space.space_planner` | `sn_wsd_core.manager` | Imports CAD drawings, modifies indoor polygons, creates scenarios, and allocates square footage to departments. |

---

## Role Inheritance Hierarchy

Understanding role inheritance prevents accidental over-privileging while ensuring staff can execute their workflows seamlessly:

```mermaid
flowchart TD
    Admin["sn_wsd_core.admin (Full System Control)"]
    Manager["sn_wsd_core.manager (Operational Supervisor)"]
    Agent["sn_wsd_core.workplace_agent (Frontline Fulfiller)"]
    User["sn_wsd_core.workplace_user (General Employee)"]

    Admin --> Manager
    Manager --> Agent
    Agent --> User
```

When an administrator assigns `sn_wsd_core.admin` to a user, that user automatically inherits the manager, agent, and user roles.

---

## Delegated Administration & Location Restrictions

In global enterprises, a Facilities Manager in London should not be able to reconfigure floor plans or modify reservation hours for an office in Singapore. WSD supports **Delegated Administration**:

* **Location-Based User Criteria**: Using User Criteria and Location entitlements, administrators restrict which spaces employees can see or book.
* **Workplace Groups by Campus**: Fulfillment groups are segregated by geography (e.g., `WSD_Facilities_London`, `WSD_AV_Tokyo`, `WSD_Janitorial_Austin`). Routing rules automatically direct tasks based on the affected space's building hierarchy.

---

## Security, PII, and Legal Compliance

WSD touches physical access and external visitor data, requiring strict data governance:

1. **Visitor PII (GDPR / CCPA Compliance)**:
   * Visitor records (`sn_wsd_visitor_visitor`) contain personally identifiable information (full names, corporate affiliations, email addresses, phone numbers, and photo captures).
   * Only authorized security personnel with the `sn_wsd_visitor.receptionist` or `sn_wsd_visitor.admin` role can view raw visitor logs.
   * Automated Data Archiving rules purge or anonymize visitor history after a defined retention period (e.g., 90 days) to comply with international privacy laws.
2. **Restricted Spaces & Executive Neighborhoods**:
   * C-Suite executive floors or high-security R&D laboratories can be marked as **Restricted**.
   * Only users belonging to approved security groups or holding executive delegate roles are permitted to reserve or view spaces within these zones.

---

## Best Practices for Assigning WSD Roles

Follow these industry best practices during any WSD deployment:

```
                               BEST PRACTICE
                                     
   [ sys_user ] --------> [ sys_user_group ] --------> [ sys_user_role ]
  (John Doe)            (WSD Facilities Austin)        (sn_wsd_case.agent)
  
  * NEVER assign roles directly to individual users!
  * ALWAYS assign roles to functional ServiceNow Groups.
```

1. **Group-Based Assignment Only**: Never assign roles directly to individual `sys_user` records. Always assign roles to groups (e.g., *Workplace Space Planners*, *Lobby Security Team*), and add users to those groups.
2. **Audit Receptionist Credentials**: Ensure reception kiosks operate under dedicated, locked-down kiosk service accounts with the least-privilege `sn_wsd_visitor.receptionist` role, preventing kiosk escape into the wider platform.
3. **Align with ITSM/ITOM Groups**: When cross-dispatching tasks (e.g., AV repairs), establish clear handoffs between IT desktop support groups and facilities maintenance groups.

---

## Summary

WSD’s role hierarchy balances ease-of-use for general employees with granular operational control for facilities managers and ironclad security for visitor and space data.

In the next lesson, we will explore the **Core Platform Capabilities WSD Relies On**, including Virtual Agent, Employee Center Pro, and Now Assist.
