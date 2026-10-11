# Lease Services

When a business occupies leased office space, the physical walls and square footage are only half the equation. The day-to-day viability of the workplace depends on a complex web of ongoing building services: heating, ventilation, air conditioning (HVAC), janitorial sanitation, security turnstiles, elevator maintenance, pest control, and utilities.

In ServiceNow Workplace Service Delivery (WSD), **Lease Services** (`sn_wsd_lease_service`) track, monitor, and govern all operational and utility services tied to a commercial lease. By modeling lease services directly inside ServiceNow, facilities and real estate managers gain complete visibility into service level agreements (SLAs), operational responsibilities, vendor performance, and billing reconciliations.

---

## What is a Lease Service?

A **Lease Service** represents an agreed operational service or utility provided either directly by the property landlord or contracted through third-party vendors under the terms of a real estate agreement.

Without structured lease service management, organizations suffer from severe operational friction:
- Employees complain about freezing conference rooms or broken elevators, but workplace teams do not know whether repairs fall under the landlord's responsibility or internal facilities.
- The company pays high monthly Common Area Maintenance (CAM) fees for window cleaning or security patrols that are never actually performed.
- Emergency outages (e.g., burst pipes or power flickers) result in finger-pointing between tenant facilities managers and property engineering teams.

```mermaid
flowchart TD
    A[Workplace Incident / Case<br/>e.g., Chiller Water Leak] --> B{Service Responsibility Matrix}
    B -->|Base Building Service| C[Landlord Lease Service<br/>sn_wsd_lease_service]
    B -->|Tenant Fit-out Service| D[Internal IFM / Facilities<br/>sn_wsd_maint_task]
    
    C --> E[Automated External Landlord Notification]
    C --> F[SLA Breach Tracking]
    F --> G[Year-End CAM Reconciliation Credit]
```

---

## Categories of Workplace Lease Services

ServiceNow categorizes lease services into three primary functional domains:

### 1. Landlord Base Building Services
These services are mandatory, building-wide operations provided by the property management company. Costs are usually bundled into base rent or billed as part of Common Area Maintenance (CAM):
- **Central HVAC Operation:** Heating and cooling supplied during standard business hours (e.g., 7:00 AM to 6:00 PM, Monday through Friday).
- **Vertical Transportation:** Maintenance, safety certification, and 24/7 emergency dispatch for passenger and freight elevators.
- **Base Building Life Safety:** Fire alarm testing, wet/dry sprinkler inspection, and smoke evacuation systems.
- **Public & Exterior Maintenance:** Landscaping, snow removal, exterior facade window washing, and parking structure sweeping.
- **Perimeter Security:** Lobby security guards, loading dock gatekeepers, and turnstile badge verification.

### 2. Tenant-Contracted Private Services
Services performed exclusively inside the tenant's demised premises. The tenant can choose to hire their own third-party contractors or purchase supplemental services through the building owner:
- **Suite Janitorial & Nightly Cleaning:** Vacuuming, desk wiping, trash/recycle bin emptying, and kitchen disinfection.
- **Supplemental IT Cooling:** 24/7 dedicated maintenance for server rooms and MDF/IDF telecom closets.
- **Interior Landscaping (Biophilia):** Routine watering, pruning, and health monitoring of decorative indoor plants.
- **Confidential Document Destruction:** Secure locked console collection and on-site document shredding services.

### 3. Utilities & Energy Metering
Tracks primary infrastructure consumption and billing methods:
- **Direct Metered Utilities:** The tenant holds an individual utility account (electricity, natural gas, municipal water) and pays according to exact consumption.
- **Sub-Metered Utilities:** The landlord owns the master meter, and pulses/check-meters measure the tenant's individual suite consumption.
- **Pro-Rata Allocated Utilities:** Utility costs are split among all tenants based on their Rentable Square Footage (RSF) ratio.

---

## Service Level Agreements (SLAs) & Vendor Tracking

A lease agreement is not just an authorization to receive services—it sets legally enforceable performance standards known as **Landlord Service Level Agreements**.

ServiceNow Lease Administration allows administrators to configure automated SLAs on lease service records:

| Service Type | Typical Landlord SLA Standard | SLA Breach Consequence |
| :--- | :--- | :--- |
| **Passenger Elevator Outage** | 30-minute response for entrapped passengers; 4-hour response for non-entrapped outages. | Direct rent abatement or financial penalty deducted from monthly dues. |
| **HVAC Failure During Business Hours** | Indoor temperatures must be restored to between 68°F and 74°F within 2 hours. | After-hours cooling credits or authorized tenant-hired emergency repair offset. |
| **Lobby Turnstile Badge Failure** | Immediate security guard posted within 15 minutes; technician on site within 2 hours. | Landlord covers costs of temporary guard staffing. |
| **Domestic Water Outage** | Potable water restored within 4 hours; temporary restroom provisions provided if exceeded. | Pro-rata daily rent abatement for uninhabitable space. |

> 💡 **Best Practice:** When configuring a lease service in ServiceNow, always attach the specific contract clause section number (e.g., *Section 14.3: Landlord Repair Obligations*) and record the maximum allowable response and resolution times.

---

## Connecting Lease Services to Everyday Operations

The true power of ServiceNow Workplace Service Delivery lies in connecting backend lease services to the front-end employee experience:

### 1. Seamless Service Routing in Employee Center
When an employee submits a ticket through the **Now Mobile app** or **Workplace Service Portal** stating *"Water dripping from ceiling in Room 402"*:
- The system checks the location hierarchy (`sn_wsd_core_space`).
- It looks up the associated `sn_wsd_lease_space` and finds the governing `sn_wsd_lease_service`.
- Because ceiling piping above the acoustical tile is a **Landlord Base Building Service**, ServiceNow automatically flags the ticket as a Landlord Case.
- Instead of dispatching an internal IT or maintenance worker, the system triggers an automated API dispatch or outbound notification to the property management portal.

### 2. After-Hours HVAC Requests (Overtime HVAC)
In commercial offices, cooling is shut off on weekends and after 6:00 PM. If an engineering team needs to work late on Saturday:
- The employee submits an **Overtime HVAC Request** in Workplace Central.
- ServiceNow validates the lease service rate (e.g., *$85.00 per hour per zone*).
- An approval is routed to the department cost center manager.
- Once approved, ServiceNow notifies building engineering and logs the hourly charge for month-end accounting reconciliation.

---

## Real-World Scenario: Chiller Outages & Year-End CAM Audit

### Background
A major insurance company leases 180,000 RSF across four floors of a commercial high-rise in Atlanta. During July and August, the building's central chiller plant suffered five separate multi-day failures, causing interior office temperatures to exceed 84°F and forcing 600 employees to evacuate and work remotely.

### The Problem
At year-end, the landlord sent an annual Common Area Maintenance (CAM) reconciliation invoice requesting an additional $115,000 for HVAC repairs and overtime technician labor.

### The ServiceNow Resolution:
1. **Incident Audit Trail:** The Real Estate Director pulled the **Lease Services Performance Report** in Workplace Central.
2. **Documented SLA Breaches:** ServiceNow proved:
   - 5 major chiller failures resulting in 118 hours of business downtime.
   - 12 missed response SLAs exceeding the lease contract's 2-hour cure period.
   - Formal notifications dispatched on each occasion via automated ServiceNow emails to the property manager.
3. **Outcome:** Armed with timestamped ServiceNow records, the legal team rejected the $115,000 repair invoice and secured a **$48,500 rent abatement credit** under the lease contract's HVAC failure remedy clause.

---

## Configuration Guide: Setting Up a Lease Service Record

Follow these steps to configure a new Lease Service in ServiceNow:

1. **Navigate to:** `Workplace Lease Administration > Lease Services > Create New`.
2. **Define Service Details:**
   - **Name:** `Base Building HVAC & Climate Control`
   - **Lease Contract:** Select target lease (e.g., `LSE0001042 - Atlanta HQ`)
   - **Service Category:** `HVAC & Mechanical`
   - **Service Provider:** Select Landlord Company (e.g., `Highwoods Properties LLC`)
   - **Service Type:** `Landlord Provided`
3. **Configure Operating Hours & Response SLA:**
   - **Standard Hours:** `07:00 to 18:00 Mon-Fri`
   - **Target Response Time:** `02:00:00 (2 Hours)`
   - **Overtime Rate:** `$95.00 / Hour / Zone`
4. **Link Spaces:** In the **Covered Spaces** related list, associate the building floors covered by this service.
5. **Activate Automated Notifications:** Check **Enable Landlord Escalation Flow** to automatically notify the landlord contact upon high-priority case creation.

---

## Developer Code Snippet: Logging Landlord SLA Breaches

The following Business Rule script runs on `sn_wsd_maint_task` to detect when a landlord-responsible maintenance ticket breaches its contracted resolution window:

```javascript
// Business Rule: Flag Landlord SLA Breaches for CAM Audit Tracking
(function executeRule(current, previous /*null when async*/) {
    // Check if task is associated with a landlord lease service
    if (current.lease_service.nil()) return;

    var leaseServiceGr = current.lease_service.getRefRecord();
    if (!leaseServiceGr.isValidRecord() || leaseServiceGr.getValue('service_type') != 'landlord_provided') {
        return;
    }

    var agreedResolutionHours = parseFloat(leaseServiceGr.getValue('sla_resolution_hours') || 4);
    var openedTime = new GlideDateTime(current.getValue('sys_created_on'));
    var resolvedTime = new GlideDateTime(current.getValue('closed_at') || new GlideDateTime().getValue());

    var durationHours = (resolvedTime.getNumericValue() - openedTime.getNumericValue()) / (1000 * 60 * 60);

    if (durationHours > agreedResolutionHours) {
        current.setValue('sla_breached', true);
        current.setValue('breach_duration_hours', (durationHours - agreedResolutionHours).toFixed(2));
        
        // Log in audit table for year-end CAM reconciliation
        var auditGr = new GlideRecord('sn_wsd_lease_cam_audit');
        auditGr.initialize();
        auditGr.setValue('lease', leaseServiceGr.getValue('lease'));
        auditGr.setValue('lease_service', leaseServiceGr.getUniqueValue());
        auditGr.setValue('maintenance_task', current.getUniqueValue());
        auditGr.setValue('disputed_amount_est', (durationHours * 150)); // Estimated financial impact
        auditGr.setValue('reason', 'Landlord exceeded agreed cure period by ' + (durationHours - agreedResolutionHours).toFixed(1) + ' hrs.');
        auditGr.insert();

        gs.warn('[Lease SLA Breach] Task {0} breached Landlord SLA on Lease {1}. Logged to CAM Audit.', 
            current.getValue('number'), leaseServiceGr.lease.getDisplayValue());
    }
})(current, previous);
```

---

## Summary and Next Steps

Lease Services ensure that an organization receives the operational quality, responsiveness, and utility management it pays for under commercial lease agreements. By integrating service boundaries with workplace incident management, ServiceNow protects corporate funds and maintains high-performing workplaces.

In the next lesson, we will examine the complete **Lease Lifecycle**, detailing how real estate teams manage leases from site planning and negotiation to active management, option exercise, and surrender.
