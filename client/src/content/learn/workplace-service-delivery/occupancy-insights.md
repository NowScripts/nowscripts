# Occupancy Insights & Badging Integration

In the modern hybrid workplace, understanding how spaces are actually utilized is the single most critical challenge facing Corporate Real Estate (CRE) and Workplace executives. Prior to data-driven tools, organizations relied on reservation counts or manual visual walk-through audits using clipboards.

However, reservation data alone is notoriously misleading:
- **Ghost Bookings:** Employees reserve desks or meeting rooms in advance "just in case," but end up staying home or working off-site. The space shows 100% booked in the system, but sits physically vacant.
- **Unreserved Walk-Ins:** Employees walk into the office, find an empty desk, and work there all day without ever creating a reservation. The space shows 0% booked, but is physically occupied.

Inside **Workplace Central**, the **Occupancy Insights Engine** solves this problem by synthesizing three distinct data streams: **Reservation Records**, **Physical Access Control System (PACS) Badge Swipes**, and **Passive IoT Environmental Sensors**. By ingesting and correlating these signals, ServiceNow establishes an accurate source of truth for physical building attendance.

---

## The Triangulated Occupancy Architecture

ServiceNow achieves true occupancy fidelity by triangulating three independent data layers:

```mermaid
flowchart TD
    subgraph Data Capture Layers
        Rsv[1. Workplace Reservations<br/>Intent / Planned Occupancy]
        Badge[2. PACS Badge Swipes<br/>Building & Turnstile Entry]
        IoT[3. IoT Passive Sensors<br/>PIR, Radar & Vision Heatmaps]
    end

    Rsv --> Ingestion[Workplace Central Occupancy Engine]
    Badge --> Ingestion
    IoT --> Ingestion

    Ingestion --> Analytics[True Physical Utilization<br/>Planned vs Actual Variance]
    Analytics --> Actions[Automated Workplace Actions]
    
    Actions --> Act1[Auto-Release Ghosted Desks]
    Actions --> Act2[Close Underutilized Floors]
    Actions --> Act3[Rightsizing Lease Renewals]
```

| Occupancy Layer | What It Measures | Strength | Blind Spot |
| :--- | :--- | :--- | :--- |
| **Reservations (`sn_wsd_rsv`)** | Intent / Planned usage | Captures employee schedule intentions. | High ghosting rate (no-shows). |
| **Badge Swipes (`sn_wsd_badge`)** | Physical entry through turnstiles/doors | Verifiable physical presence in the building. | "Tailgating" and inability to know which specific desk a user sat at. |
| **IoT Sensors (`sn_wsd_iot`)** | Real-time presence (PIR / Optical / Chair sensors) | Pinpoints exact minutes a specific chair or room is occupied. | Higher hardware and battery maintenance cost. |

---

## Badging Integration: Ingesting PACS Data

ServiceNow integrates seamlessly with leading enterprise **Physical Access Control Systems (PACS)**—including **LenelS2 OnGuard**, **Johnson Controls (C•CURE 9000)**, **Honeywell Pro-Watch**, **Gallagher Command Centre**, and **AMAG Symmetry**.

Badge events are ingested through ServiceNow **Workplace Connectors** or **IntegrationHub REST APIs** directly into the staging table: `sn_wsd_badge_badging_transaction`.

```mermaid
sequenceDiagram
    autonumber
    participant Turnstile as PACS Reader / Turnstile
    participant PACS as PACS Server (e.g. LenelS2)
    participant REST as IntegrationHub Ingestion Webhook
    participant WSD as sn_wsd_badge_badging_transaction
    participant Engine as Occupancy Insights Engine

    Turnstile->>PACS: Employee swipes badge at Lobby Entry
    PACS->>REST: POST JSON Webhook: Badge ID, Reader, Timestamp
    REST->>WSD: Insert raw badging transaction record
    WSD->>Engine: Match Badge ID to sys_user & building location
    Engine->>Engine: Correlate with active reservation
    Engine->>Engine: Mark reservation as "Confirmed Checked-In"
```

---

## Privacy, GDPR, and Anonymization Governance

Ingesting employee access events requires rigorous adherence to global privacy regulations (such as the European Union **GDPR**, California **CCPA**, and local works council agreements). Employees frequently express concern that badging integration represents workplace surveillance.

ServiceNow addresses this through strict **Privacy-by-Design Governance**:
1. **Aggregated Reporting by Default:** Workplace Central displays occupancy analytics aggregated at the floor, neighborhood, and department level (e.g., *"Floor 3 is at 74% capacity"*), rather than tracking individual employee movements.
2. **Automated PII Obfuscation:** The system can be configured to hash or strip individual employee identifiers (`sys_user`) after validating daily check-ins, retaining only the timestamp, department, and location coordinates for long-term real estate analytics.
3. **Role-Based Visibility:** Only authorized personnel with the `sn_wsd_badge.admin` role can inspect raw badge transaction logs, which are completely inaccessible to general employees and front-line managers.

---

## Day-of-Week Attendance Curves: The Hybrid Pattern

Across thousands of enterprise buildings worldwide, badging data has revealed the universal rhythm of hybrid work:

```mermaid
xychart-beta
    title "Typical Enterprise Office Occupancy by Day of Week"
    x-axis ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    y-axis "Physical In-Office Occupancy (%)" 0 --> 100
    bar [42, 84, 88, 79, 21]
```

### Strategic Real Estate Implications:
- **Mid-Week Anchoring (Tuesday through Thursday):** Utilization reaches 80% to 90%, causing parking pinches and meeting room shortages.
- **Monday & Friday Lows:** Occupancy plummets below 40% on Mondays and under 25% on Fridays.
- **The Friday Opportunity:** Keeping entire 20-story towers fully air-conditioned, lit, and cleaned on Fridays when 80% of staff work remotely is an enormous waste of corporate capital and carbon emissions.

---

## Real-World Scenario: $1.2M Friday Consolidation in Chicago

### Context
A global strategy consulting firm occupies a 300,000 RSF office tower across 8 floors in downtown Chicago, employing 1,400 professionals.

### The Badging Insight in Workplace Central:
1. The CRE Director reviewed the **Occupancy Insights Dashboard** over a 6-month period.
2. **The Discovery:**
   - Tuesday and Wednesday badge counts averaged 1,120 unique employees (80% capacity).
   - Friday badge counts consistently averaged only 280 unique employees (**20% capacity**), with staff scattered across all 8 floors.
3. **Operational Inefficiency:** The building was conditioning, lighting, and cleaning all 8 floors on Fridays to support just 280 people.

### The Strategy & Execution:
1. **Friday Floor Consolidation Policy:** Leadership designated Floors 2 and 3 as the official **"Friday Collaborative Hub"**.
2. **System Rule in Workplace Central:** In the space configuration table, Floors 4 through 8 were set to `Reservable: False` specifically on Fridays.
3. **Facilities Automation:** On Thursday evening at 10:00 PM, Building Management Systems (BMS) automatically set HVAC setback temperatures (shutting off chillers) and locked turnstile access for Floors 4 through 8.
4. **The Financial Result:**
   - Annual energy reduction: **$440,000**
   - Janitorial service reduction: **$280,000**
   - Maintenance wear reduction: **$120,000**
   - By consolidating permanently when the lease expired, the firm surrendered two full floors, unlocking an additional **$1.8 million in annual lease savings**.

---

## Technical Example: PACS Badging Ingestion REST Webhook

The following Scripted REST API endpoint receives real-time badging transactions from an on-premise access control system (e.g., LenelS2 or C•CURE), verifies the payload, and triggers automatic reservation confirmation:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var requestBody = request.body.data;

    // Validate inbound payload structure
    if (!requestBody || !requestBody.badge_id || !requestBody.reader_id || !requestBody.timestamp) {
        return new sn_wsd_core.WSDResponseUtil().buildErrorResponse(400, 'Invalid PACS payload. Missing required fields.');
    }

    var badgeId = requestBody.badge_id;
    var readerId = requestBody.reader_id;
    var eventTime = new GlideDateTime(requestBody.timestamp);

    // 1. Insert into raw badge transactions staging table
    var badgeTxGr = new GlideRecord('sn_wsd_badge_badging_transaction');
    badgeTxGr.initialize();
    badgeTxGr.setValue('badge_id', badgeId);
    badgeTxGr.setValue('reader_id', readerId);
    badgeTxGr.setValue('event_time', eventTime);
    badgeTxGr.setValue('status', 'received');
    var txSysId = badgeTxGr.insert();

    // 2. Resolve badge ID to ServiceNow user
    var userGr = new GlideRecord('sys_user');
    userGr.addQuery('u_pacs_badge_number', badgeId);
    userGr.query();

    if (userGr.next()) {
        var userSysId = userGr.getUniqueValue();
        badgeTxGr.setValue('user', userSysId);
        badgeTxGr.update();

        // 3. Find and auto-checkin today's active reservation for this user
        var today = eventTime.getDate();
        var rsvGr = new GlideRecord('sn_wsd_rsv_reservation');
        rsvGr.addQuery('user', userSysId);
        rsvGr.addQuery('date', today);
        rsvGr.addQuery('state', 'confirmed'); // Pending check-in
        rsvGr.query();

        if (rsvGr.next()) {
            rsvGr.setValue('state', 'checked_in');
            rsvGr.setValue('check_in_time', eventTime);
            rsvGr.setValue('check_in_source', 'badge_swipe');
            rsvGr.update();

            gs.info('[PACS Ingestion] User {0} checked into reservation {1} via badge reader {2}',
                userGr.getValue('user_name'), rsvGr.getValue('number'), readerId
            );
        }
    }

    return {
        status: 'success',
        transaction_id: txSysId,
        message: 'Badge transaction processed successfully.'
    };
})(request, response);
```

---

## Summary and Next Steps

Occupancy Insights and Badging Integration uncover the true pulse of enterprise real estate. By contrasting planned reservation schedules with physical badge swipes and sensor telemetry, organizations eliminate ghost bookings, optimize facility operating hours, and make strategic real estate rightsizing decisions backed by verifiable data.

In the final lesson of Module 12, we will explore **Workplace Analytics**, delving into advanced Platform Analytics indicators, ESG carbon metrics, and Otto AI predictive workplace modeling.
