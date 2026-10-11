# Mapping Integrations (CAD-Based and External Systems)

Enterprise real estate is never static. Walls are removed to create open collaboration zones, cubicles are swapped for hot-desks, conference rooms are split into huddle pods, and whole buildings undergo seasonal restacking.

If updating an indoor map requires a ServiceNow administrator to manually trace blueprints, redraw room boundaries, and re-link database records, the digital twin will quickly fall out of sync with physical reality.

In ServiceNow Workplace Service Delivery (WSD), **Mapping Integrations** create an automated, continuous synchronization pipeline between architectural CAD/BIM software, IoT sensor networks, building management systems (BMS), and public spatial standards.

---

## The Automated CAD/BIM Ingestion Pipeline

Modern enterprises treat spatial data like software code: changes are version-controlled, reviewed, and deployed automatically through continuous integration pipelines.

```
┌─────────────────────────────────┐
│     ARCHITECTURAL TEAM /        │
│   FACILITIES CAD DESIGNERS      │
│  (AutoCAD, Autodesk Revit, BIM) │
└────────────────┬────────────────┘
                 │ Commit new .DWG / .DXF
                 ▼
┌─────────────────────────────────┐
│   ENTERPRISE REPOSITORY / EDMS  │
│  (Autodesk BIM 360, SharePoint) │
└────────────────┬────────────────┘
                 │ Webhook / Scheduled Ingestion
                 ▼
┌─────────────────────────────────┐
│   SERVICENOW INTEGRATIONHUB     │
│   (CAD & Spatial Import Spoke)  │
└────────────────┬────────────────┘
                 │
                 ▼ Automated Parsing
┌─────────────────────────────────┐
│     INDOOR MAPPING STUDIO       │
│ • Detects Geometry Deltas       │
│ • Preserves Existing Space IDs  │
│ • Updates Wayfinding Mesh       │
│ • Re-compiles Vector Tiles      │
└─────────────────────────────────┘
```

---

## Handling CAD Revisions: The Delta Reconciliation Engine

The most critical challenge in automated CAD integration is **delta reconciliation**.

If an architect submits an updated AutoCAD DWG for Floor 3:
- 80% of the floor remains unchanged.
- 20% of the floor (West Wing) has been reconfigured from 40 cubicles to 60 agile desks.

### The Naive Mistake: Dropping and Recreating Spaces
If an integration simply deletes old spaces and inserts new ones:
- Historical reservation analytics are severed.
- Open maintenance work orders lose their target locations.
- Active employee favorite bookmarks are broken.

### The ServiceNow Solution: Spatial Reconciliation
ServiceNow's CAD integration engine compares incoming CAD entities against existing records in `sn_wsd_core_space`:
1. **Unchanged Spaces**: Geometry is refreshed; sys_ids and historical links remain intact.
2. **Modified Spaces**: Boundaries are adjusted without altering space metadata.
3. **Retired Spaces**: Marked as `Inactive` or `Decommissioned` rather than hard deleted.
4. **New Spaces**: New records are automatically inserted into `sn_wsd_core_space` and linked to the new vector polygon.

---

## Exporting to Industry Standards: IMDF & Apple Indoor Maps

Large corporate headquarters, hospitals, and universities frequently want their indoor maps accessible not just within ServiceNow, but directly inside public mapping applications for visitors and prospective employees.

ServiceNow Workplace Indoor Mapping supports export to **IMDF (Indoor Mapping Data Format)**:

> [!NOTE]
> **What is IMDF?** IMDF is an open, global standard created by Apple and adopted by the Open Geospatial Consortium (OGC) to represent interior spaces. 
> 
> By exporting ServiceNow indoor maps to IMDF, organizations can publish their campus floor plans directly to **Apple Maps**. When an employee or visitor arrives at your campus, Apple Maps on their iPhone or Apple Watch automatically transitions from street navigation to interior floor-by-floor wayfinding!

---

## Integrating with Smart Building IoT & BMS Telemetry

Indoor maps serve as the visual single pane of glass for all smart building infrastructure. ServiceNow integrates bidirectionally with Building Management Systems (BMS) via standard protocols:

```
┌────────────────────────────────────────────────────────┐
│             SMART BUILDING TELEMETRY MAPPING           │
├─────────────────────────┬──────────────────────────────┤
│ PROTOCOL / PLATFORM     │ DATA STREAM & VISUAL OVERLAY │
├─────────────────────────┼──────────────────────────────┤
│ **BACnet / Modbus**     │ HVAC temperatures, airflow, │
│                         │ chiller status per room zone │
├─────────────────────────┼──────────────────────────────┤
│ **MQTT / LoRaWAN**      │ Ambient sound decibel levels,│
│                         │ CO2 air quality, light lux   │
├─────────────────────────┼──────────────────────────────┤
│ **Cisco Spaces /        │ Live foot-traffic density,   │
│   Aruba Meridian**      │ anonymous human heatmaps     │
├─────────────────────────┼──────────────────────────────┤
│ **Physical Access**     │ Active badge swipe counts,   │
│   (Lenel, Honeywell)    │ emergency evacuation tallies │
└─────────────────────────┴──────────────────────────────┘
```

When an IoT sensor detects that air quality in Boardroom 4 has exceeded 1,200 ppm CO2, ServiceNow can automatically shade the room amber on the indoor map and generate a Workplace Case for facilities to increase HVAC fresh air circulation.

---

## Backend Configuration: IntegrationHub CAD Webhook

Below is an architectural conceptual example of a ServiceNow Scripted REST API endpoint receiving an automated CAD compilation payload from an external BIM pipeline:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var requestBody = request.body.data;
    var buildingCode = requestBody.building_code;
    var floorNumber = requestBody.floor_number;
    var geoJsonPayload = requestBody.geojson_layers;

    gs.info('Received CAD update webhook for Building: ' + buildingCode + ', Floor: ' + floorNumber);

    try {
        // Look up corresponding floor record in ServiceNow Workplace Core
        var grFloor = new GlideRecord('sn_wsd_core_floor');
        grFloor.addQuery('building.code', buildingCode);
        grFloor.addQuery('floor_number', floorNumber);
        grFloor.query();

        if (!grFloor.next()) {
            response.setStatus(404);
            return { error: 'Floor record not found in ServiceNow.' };
        }

        // Trigger Indoor Mapping Studio delta reconciliation engine
        var syncEngine = new sn_wsd_map_studio.CADReconciliationEngine();
        var syncResult = syncEngine.ingestGeoJSON(grFloor.getUniqueValue(), geoJsonPayload, {
            auto_publish: true,
            preserve_existing_space_ids: true
        });

        response.setStatus(200);
        return {
            success: true,
            spaces_updated: syncResult.updated_count,
            spaces_created: syncResult.created_count,
            spaces_decommissioned: syncResult.decommissioned_count
        };

    } catch (ex) {
        gs.error('Failed to process CAD webhook: ' + ex.getMessage());
        response.setStatus(500);
        return { error: ex.getMessage() };
    }
})(request, response);
```

---

## Real-World Implementation Scenario

**The Customer:** Apex Aerospace & Technology, a global defense conglomerate with 38 campus facilities across North America, Europe, and Asia.

**The Challenge:**
- The company's architectural team in Denver produced hundreds of CAD revisions each year as project teams expanded and contracted.
- Floor maps in ServiceNow were updated manually by administrative staff, resulting in an average lag of **6 to 8 weeks** between physical furniture reconfigurations and map accuracy.
- Employees frequently booked desks that no longer physically existed, arriving on Monday morning to find empty walls where desks were supposed to be.

**The Solution:**
1. Built a **Continuous CAD Integration Pipeline**:
   - Architects commit finished DWG blueprints to **Autodesk Construction Cloud (BIM 360)**.
   - An automated webhook notifies ServiceNow IntegrationHub.
2. Indoor Mapping Studio parses incoming layers, performs delta reconciliation, and updates the spatial database in **under 15 minutes**.
3. Deployed automated export to **IMDF**, keeping internal mobile apps and campus security systems synchronized with identical spatial data.

**The Results:**
- Floor plan update latency plummeted from **7 weeks to 15 minutes**.
- 100% elimination of "ghost desk" bookings caused by outdated blueprints.
- Facilities management saved an estimated **$340,000 annually** in manual administrative CAD conversion labor.

---

## Key Takeaways

1. Automated **CAD/BIM integrations** eliminate manual map drafting and prevent the digital twin from drifting out of date.
2. The **Delta Reconciliation Engine** updates geometric layouts while preserving historical reservation IDs and maintenance tickets.
3. Support for **IMDF** allows organizations to publish their indoor maps directly to platforms like Apple Maps.
4. Integrating maps with **IoT, BMS, and network telemetry (Cisco Spaces)** creates a living, responsive dashboard of indoor environmental health and occupancy.
