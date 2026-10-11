# What is Workplace Case Management?

Have you ever walked into your office on a brisk Monday morning only to discover that the HVAC unit above your desk sounds like a jet engine preparing for takeoff? Or maybe you arrived for a high-stakes presentation with a client, but the digital display in the conference room is flickering wildly and refusing to recognize HDMI or wireless screencast inputs.

What do most employees do in that situation?
* Some send an email to a generic `facilities@company.com` inbox, wondering if anyone will read it before Friday.
* Others post an exasperated message in an unmonitored Slack or Microsoft Teams channel.
* A few write a physical sticky note and slap it on the broken monitor: *"Doesn't work, don't use!"*

This is the chaos of uncoordinated workplace operations. And this is exactly what **ServiceNow Workplace Case Management (WCM)** solves.

---

## Why Workplace Case Management Exists

In modern enterprise environments, physical workspaces are dynamic. Desks are shared, equipment moves, facilities age, and hybrid employees need rapid support when they come on-site. When an issue arises, employees need a single, reliable digital channel to report it, track its progress, and verify its resolution.

At the same time, facilities, corporate real estate, and workplace operations teams need:
* A structured queue to manage incoming work.
* Clear service level agreements (SLAs) so critical issues are prioritized over routine requests.
* Intelligent routing so a plumbing leak is routed to the on-site pipefitter, while an ergonomic chair request routes to Health & Safety.
* Granular data on building maintenance trends to inform capital expenditure and lease renewals.

> [!NOTE]
> **Workplace Case Management (WCM)** is the operational engine of ServiceNow Workplace Service Delivery (WSD). It standardizes, tracks, and fulfills all workplace-related inquiries, service requests, and facility maintenance incidents across your physical sites.

---

## The WSD Architecture: Where Case Management Fits

Workplace Case Management is not an isolated tool; it sits squarely within the scoped **Workplace Service Delivery (WSD)** suite, leveraging the shared foundation data provided by **Workplace Core** (`sn_wsd_core`).

```
+--------------------------------------------------------------------------+
|                       Employee Engagement Layer                          |
|   ServiceNow Indoors Mobile  |  Employee Center Pro  |  Now Assist Chat  |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|                       Workplace Case Management                          |
|                       (Scoped App: sn_wsd_case)                          |
|                                                                          |
|   ┌────────────────────────┐  ┌───────────────────┐  ┌───────────────┐   |
|   │ Workplace Case Types   │  │ Assignment Rules  │  │ Dynamic Tasks │   |
|   │ & Category Taxonomy    │  │ & AWA Routing     │  │ & Approvals   │   |
|   └────────────────────────┘  └───────────────────┘  └───────────────┘   |
+--------------------------------------------------------------------------+
          │                                              │
          ▼                                              ▼
+─────────────────────────────────+    +───────────────────────────────────+
|      Workplace Core Foundation   |    |       Now Platform Services       |
|    Locations, Floors, Spaces    |    |  Flow Designer, SLAs, Otto AI/    |
|   Neighborhoods, Assets, Shifts  |    |  Now Assist, Reporting & Metrics  |
+─────────────────────────────────+    +───────────────────────────────────+
```

### Table Inheritance & Core Tables
Workplace Case Management is built following standard ServiceNow architecture principles. The primary case table extends the base `task` table:

| Table Name | Label | Extends | Description |
| :--- | :--- | :--- | :--- |
| `sn_wsd_case_workplace_case` | Workplace Case | `task` | The primary record storing the workplace issue or request. |
| `sn_wsd_case_workplace_task` | Workplace Task | `task` | Child fulfillment tasks executed by technicians or vendors. |
| `sn_wsd_case_category` | Workplace Case Category | None | High-level categorization (e.g., Cleaning, Maintenance, Ergonomics). |
| `sn_wsd_case_subcategory` | Workplace Case Subcategory | None | Granular subcategories (e.g., Spill, Trash full, Broken chair). |

Because `sn_wsd_case_workplace_case` extends `task`, it automatically inherits proven platform capabilities:
* Work notes and customer-visible comments.
* Assignment groups and assigned technicians.
* Activity streams, SLAs, and metric tracking.
* Role-based access control (ACLs).

---

## WSD Case Management vs. ITSM vs. HRSD

A common architectural question asked by ServiceNow practitioners is: *"Why do we need a separate Workplace Case table? Why not just use Incident or HR Case?"*

Understanding the distinction is vital for a clean, scalable platform architecture:

| Dimension | ITSM Incident (`incident`) | HR Case (`sn_hr_core_case`) | Workplace Case (`sn_wsd_case_workplace_case`) |
| :--- | :--- | :--- | :--- |
| **Primary Domain** | IT infrastructure, software, network, hardware faults. | Employee relations, payroll, benefits, onboarding. | Physical facilities, office spaces, amenities, workplace maintenance. |
| **Location Granularity** | Usually general (Company, Site, City). | User's legal employer, home address, or country. | **Hyper-local**: Building, Floor, Wing, Neighborhood, Space/Desk ID, Room. |
| **Security & Privacy** | General IT visibility. | High confidentiality (PII, salary, health data). | Operational visibility; shareable with external third-party facility vendors. |
| **Fulfillers** | IT Service Desk, SysAdmins, Network Engineers. | HR Specialists, People Ops, Employee Relations. | Facility Managers, Maintenance Technicians, Janitorial Contractors, Workplace Coordinators. |
| **Asset Relationship** | Configuration Items (CIs) in CMDB (Servers, Laptops). | Employee HR Profile. | Workplace Items & Assets (Chairs, Desks, HVAC, Projectors, Meeting Pods). |

> [!IMPORTANT]
> Merging facilities issues into IT Incident creates noise for your Service Desk, distorts IT Mean Time to Resolution (MTTR) metrics, and lacks the native spatial awareness (floor plan integration, desk-level tracking) that WSD provides out of the box.

---

## Omni-Channel Case Submission: Meeting Employees Where They Are

Employees should never have to search for how to report a problem. WSD provides multiple entry points:

1. **Employee Center & Employee Center Pro**: A unified consumer-grade catalog where workplace requests (like *"Request Ergonomic Assessment"* or *"Report a Facility Issue"*) sit right alongside IT and HR requests.
2. **ServiceNow Indoors Mobile App**: While walking through the hallway, an employee spots a leaking water cooler. They open the app, tap **Report Issue**, and the app uses their current indoor location or lets them drop a pin directly onto the 2D floor map.
3. **QR Code Quick-Scan**: Physical QR codes affixed to desks, meeting room doors, or cafeteria appliances. When scanned with a smartphone camera, the system automatically opens a pre-populated case form with the exact room number and asset ID already filled in!
4. **Now Assist & Virtual Agent (2026 GenAI)**: Employees can type naturally in Microsoft Teams or web chat: *"The air conditioner on the 4th floor west wing is blowing freezing air."* Otto AI / Now Assist extracts the intent, location, and urgency, summarizes the problem, and opens a Workplace Case in seconds.

---

## Key Personas in Workplace Case Management

To design an effective WCM workflow, you must understand the four primary personas involved:

```mermaid
flowchart LR
    Employee[1. Workplace Requester\nEmployee/Visitor] -->|Submits Case| System[WSD Case Engine\nAuto-Routing & SLAs]
    System -->|Dispatches Work| Coordinator[2. Workplace Coordinator\nTriage & Dispatcher]
    Coordinator -->|Assigns Tasks| Technician[3. Workplace Agent / Field Tech\nExecution & Remediation]
    System -->|Analytics & Optimization| Manager[4. Workplace Operations Manager\nCapacity & Contract Metrics]
```

1. **The Requester (Employee / Visitor)**: Needs a frictionless submission process, immediate acknowledgment, real-time status updates without sending chasing emails, and a simple way to confirm the fix.
2. **The Workplace Coordinator (Dispatcher)**: Monitors incoming unassigned cases, reviews priority, verifies parts availability, and dispatches cases to internal teams or external facilities vendors.
3. **The Workplace Agent / Field Technician**: Operates primarily from a mobile device or tablet. They receive push notifications, view the exact indoor map location of the issue, update task checklists, attach photos of the completed work, and mark the case resolved.
4. **The Workplace Operations Manager**: Tracks SLA compliance, monitors vendor performance contracts, analyzes heatmaps of recurring facility failures, and optimizes operational budgets.

---

## How Generative AI & Now Assist Transform Case Management (2026 Releases)

With recent platform enhancements in the Washington DC and Xanadu releases, ServiceNow has embedded **Now Assist for WSD** directly into Workplace Case Management:

* **Intelligent Auto-Categorization**: Natural language processing models evaluate free-text descriptions and automatically assign the correct Category, Subcategory, and Priority without forcing users to navigate complex dropdown trees.
* **GenAI Case Summarization**: When a technician opens a complex, multi-week case with dozens of comments and work notes, Now Assist generates a concise 3-bullet summary of what happened, what was tried, and what remains pending.
* **Proactive Similar Case Detection**: If five employees on the 3rd floor submit tickets within 10 minutes saying *"Internet down"*, *"Power surge in West wing"*, and *"Lights flickering"*, Now Assist flags these as related, suggesting a parent-child relationship to avoid duplicate dispatches.
* **Automated Requester Updates**: Rather than cryptic status transitions (e.g., "State changed to 2"), Now Assist drafts friendly, conversational updates: *"Hi Sarah, our electrical contractor has arrived on site at Building B Floor 3 and is currently replacing the circuit breaker."*

---

## Summary Checklist: Workplace Case Management Fundamentals

* [x] **Scoped Architecture**: Operates within `sn_wsd_case`, extending `task` while maintaining clean boundary separation from ITSM and HRSD.
* [x] **Spatial Granularity**: Links tickets directly to the hyper-local workplace hierarchy: Campus -> Building -> Floor -> Area -> Space.
* [x] **Omni-Channel Capture**: Accessible via Employee Center, ServiceNow Indoors, QR codes, and conversational AI.
* [x] **Streamlined Remediation**: Divides work into structured subtasks for internal facilities crew and external facilities management (IFM) vendors.
* [x] **GenAI Acceleration**: Uses Now Assist for case summarization, intelligent classification, and automated communications.

In the next lesson, we will dissect the anatomy of a **Workplace Case record**, examining its key fields, data relationships, and backend lifecycle mechanics.
