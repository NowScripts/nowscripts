# Workplace Service Delivery: Implementation Scenarios & Architecture

Implementing ServiceNow Workplace Service Delivery (WSD) at enterprise scale requires navigating complex technical architectures, legacy system migrations, global data privacy regulations, and multi-phased deployment methodologies. 

This guide examines core implementation scenarios, architectural decision frameworks, and best practices for technical leads and solution architects.

---

## 1. Greenfield Implementation Architecture

A **greenfield deployment** occurs when an organization has no legacy integrated workplace management system (IWMS) and manages offices using spreadsheets, basic Outlook calendars, and fragmented third-party visitor logbooks.

```mermaid
flowchart TD
    subgraph Phase 1: Spatial Foundations (Weeks 1-4)
        A1["Establish Location Hierarchy\n(Campus -> Building -> Floor)"]
        A2["Import CAD Floorplans\n(Workplace Indoor Mapping)"]
        A3["Define Spaces & Amenities\n(sn_wsd_core_space)"]
    end
    
    subgraph Phase 2: Core Reservations (Weeks 5-8)
        B1["Configure Reservation Rules"]
        B2["Deploy QR Code Printing"]
        B3["Integrate M365 Exchange Calendar"]
    end
    
    subgraph Phase 3: Workplace Operations (Weeks 9-12)
        C1["Visitor Management & Kiosks"]
        C2["Workplace Services & Maintenance"]
        C3["Workplace Central & Analytics"]
    end

    A1 --> A2 --> A3
    A3 --> B1 --> B2 --> B3
    B3 --> C1 --> C2 --> C3
```

### Greenfield Implementation Principles
1. **Standardize Naming Conventions Early:** Define a strict naming syntax before importing spaces:
   `[Country]-[City]-[Campus]-[Building]-[Floor]-[SpaceID]` (e.g., `US-AUS-HQ-BLDA-FL02-D104`).
2. **Phase Functionality Incrementally:** Do not roll out all six WSD scoped applications on Day 1. Launch **Reservation Management** first to establish employee familiarity, followed by **Visitor Management**, and then **Facilities Maintenance**.

---

## 2. Migrating from Legacy IWMS/CAFM Platforms

Many enterprise clients migrate to ServiceNow WSD from legacy Computer-Aided Facility Management (CAFM) and IWMS platforms such as **IBM TRIRIGA**, **Planon**, **FM:Systems**, or **Archibus**.

```mermaid
flowchart LR
    A["Legacy IWMS\n(TRIRIGA / Planon / Archibus)"] --> B["ETL & Cleansing Pipeline\n(Integration Hub / Data Stream)"]
    B --> C["Transformation & Reconciliation"]
    C --> D1["sn_wsd_core_workplace_location\n(Buildings & Floors)"]
    C --> D2["sn_wsd_core_space\n(Desks & Rooms)"]
    C --> D3["alm_asset\n(Facilities Hardware & Furniture)"]
```

### Data Migration Mapping Matrix
| Legacy IWMS Entity | ServiceNow WSD Target Table | Transformation Considerations |
| :--- | :--- | :--- |
| **Site / Property** | `sn_wsd_core_workplace_location` (Type: Campus) | Map parent geographic references to `cmn_location` |
| **Building & Floor** | `sn_wsd_core_workplace_location` (Type: Building/Floor) | Preserve legacy external ID in `correlation_id` |
| **Room / Workstation** | `sn_wsd_core_space` | Map architectural CAD handles to `map_element_id` |
| **Asset / HVAC Unit** | `cmdb_ci_facility_hardware` / `alm_asset` | Reconcile serial numbers and maintenance contracts |
| **Active Contracts / Leases**| `sn_wsd_lease_contract` | Map financial terms, renewal dates, and square footage |

### Migration Pitfalls & Mitigations
- **Dirty CAD Polygons:** Legacy systems often harbor overlapping room polygons. Run geometry cleanup scripts in AutoCAD or QGIS before importing into Workplace Indoor Mapping.
- **Historic Booking Data:** Avoid migrating millions of historical past reservations. Only migrate active recurring meetings into `sn_wsd_rsv_reservation`.

---

## 3. Global Multi-Region Rollout Strategy

When rolling out WSD for global enterprises with 50+ offices across North America, EMEA, and APAC, a "Big Bang" deployment carries high operational risk. A phased regional cohort model is standard:

```mermaid
gantt
    title Enterprise WSD Global Phased Deployment
    dateFormat YYYY-MM
    section Americas (Cohort 1)
    Foundation & Mapping    :2026-01, 1M
    Desk & Room Reservations:2026-02, 1M
    Go-Live & Hypercare     :2026-03, 1M
    section EMEA (Cohort 2)
    Works Council Review    :2026-02, 1M
    Mapping & Localizations :2026-03, 1M
    Go-Live & Hypercare     :2026-04, 1M
    section APAC (Cohort 3)
    Language Localizations  :2026-04, 1M
    Mapping & Hardware Kiosks:2026-05, 1M
    Go-Live & Hypercare     :2026-06, 1M
```

---

## 4. Privacy, Compliance, and Security Architecture (GDPR & Works Councils)

Tracking human presence in physical buildings triggers severe data privacy scrutiny, particularly in the European Union (under GDPR) and jurisdictions with active labor unions (German Betriebsrat / European Works Councils).

```mermaid
flowchart TD
    subgraph Data Sources
        B1["Turnstile Badge Events"]
        B2["IoT Thermal Sensors"]
        B3["WSD Reservations"]
    end
    
    subgraph Data Privacy Firewall
        P1["Personal Identifier Scrubbing (Hashed SysID)"]
        P2["Aggregation Layer (Minimum N=5 Rule)"]
        P3["Role-Based Privacy Scoping"]
    end
    
    subgraph Analytics Delivery
        A1["Aggregated Floor Heatmaps (Anonymous)"]
        A2["Department Utilization Percentage"]
    end

    B1 --> P1
    B2 --> P2
    B3 --> P1
    P1 --> P2
    P2 --> P3
    P3 --> A1
    P3 --> A2
```

### Architectural Privacy Guardrails
1. **The $N \ge 5$ Anonymization Rule:** Workplace dashboards must never show space utilization for teams or zones containing fewer than 5 individuals, preventing individual monitoring.
2. **Automated Data Retention & Scrubbing:** Configure a scheduled archival engine to purge or anonymize reservation and badge records after 90 days.
3. **No Exact Real-Time Pinpointing:** For European locations, restrict the Workplace Mobile "Find Colleague" feature so it displays the *neighborhood or floor* where a colleague is seated rather than their exact desk coordinate.

---

## 5. Integration Architecture Overview

An enterprise WSD deployment sits at the intersection of enterprise IT, facilities engineering, and building automation:

```mermaid
flowchart LR
    subgraph Cloud Collaboration
        O365["Microsoft 365 / Graph API\n(Room Mailboxes & Teams)"]
    end
    
    subgraph Physical Security
        PACS["Lenel / Software House\n(Badging Access Control)"]
    end
    
    subgraph Building Management
        BMS["BACnet / Johnson Controls\n(HVAC & IoT Telemetry)"]
    end
    
    subgraph ServiceNow Platform
        WSD["Workplace Service Delivery\n(Integration Hub + WSD Spokes)"]
    end

    O365 <-->|REST Webhooks| WSD
    PACS -->|Kafka / REST Stream| WSD
    BMS -->|MQTT / REST Gateway| WSD
```

### Key Integration Points
- **Microsoft Graph API Spoke:** Handles bidirectional meeting room updates, attendee synchronization, and automated Teams notifications.
- **Physical Access Control System (PACS):** Streams badge swipe logs into ServiceNow using an asynchronous MID Server or webhook gateway to verify presence without impacting instance performance.
- **Building Management System (BMS):** Emits sensor and failure events (BACnet over IP) to trigger predictive and usage-based maintenance work orders.
