# Check-In and Check-Out: Combating Ghost Bookings

Walk into almost any corporate office at 11:00 AM on a Wednesday, and you will witness a frustrating paradox:
* Employees are wandering the hallways looking for a quiet place to take an urgent client call.
* Nearly half of the meeting rooms have signs reading *"Reserved"*, yet peering through the glass reveals empty chairs and dark screens.

Industry research consistently reveals that **between 25% and 35% of all corporate room reservations are "ghost bookings"**—reservations made with good intentions where the organizer gets sick, the meeting moves to Microsoft Teams, or priorities change, and no one remembers to cancel the room.

In ServiceNow Workplace Reservation Management, **Check-In and Check-Out workflows** are the antidote to ghost bookings.

In this lesson, we will explore the various technical methods used to verify physical presence, configure auto-cancellation policies, enable early check-out, and examine the scheduled background jobs that automatically return unused space to the company.

---

## The Check-In Ecosystem

ServiceNow WSD provides five distinct methods for employees to verify their arrival, ranging from zero-touch automated sensors to explicit mobile scans:

```
+--------------------------------------------------------------------------+
|                       WSD Check-In Verification Methods                  |
+--------------------------------------------------------------------------+
|  1. QR Code Scan              2. ServiceNow Indoors App                  |
|     Point camera at desk or      One-tap notification or                 |
|     door sticker                 geofenced arrival detection             |
+--------------------------------------------------------------------------+
|  3. Digital Room Panels       4. Physical Badge Swipe                    |
|     Touchscreen outside room     Integrated turnstile / door             |
|     (Crestron, Neat, iPad)       access control system (PACS)            |
+--------------------------------------------------------------------------+
|  5. IoT Occupancy Sensors                                                |
|     PIR motion or optical ceiling presence sensors                      |
+--------------------------------------------------------------------------+
```

---

## Deep Dive into the 5 Verification Methods

### 1. Physical QR Code Quick-Scan
* **Where it is used**: Hot desks, hoteling desks, and meeting room door jambs.
* **How it works**: A vinyl sticker displaying an encrypted QR code is permanently adhered to the desk. When an employee scans it using their mobile camera or the ServiceNow Indoors app:
  * The app sends an authenticated HTTPS request containing the space's unique hash.
  * The system verifies that the scanning user is indeed the person with the active reservation.
  * The reservation transitions from **Confirmed** to **In Progress** in under two seconds.
* **Walk-In Booking**: If the desk is currently unreserved, scanning the QR code prompts: *"This desk is currently free. Would you like to reserve it for the next 2 hours?"*

### 2. ServiceNow Indoors Mobile App (Geo-fencing)
* **How it works**: When the employee physically walks into the campus building, the app detects their arrival via GPS geofencing or micro-location Bluetooth Low Energy (BLE) beacons.
* **The Interaction**: A push notification appears on the employee’s lock screen: *"Welcome to Building 3! Tap here to check in to Desk 304."* A single swipe confirms their arrival.

### 3. Dedicated Touchscreen Room Panels
* **Where it is used**: Mounted outside conference rooms and boardrooms.
* **The Display**: Displays the current meeting title, host name, and countdown timer.
* **The Interaction**: When the meeting attendees arrive, the host taps a prominent green **Check In / Start Meeting** button on the touchscreen.

### 4. Physical Badge Swipe / Turnstile Integration
* **How it works**: The enterprise Physical Access Control System (PACS)—such as Lenel, Software House, or Gallagher—is integrated with ServiceNow.
* **The Trigger**: When an employee taps their corporate RFID badge at the lobby security turnstile at 8:45 AM, an event is sent to ServiceNow via the PACS Spoke.
* **Automated Action**: ServiceNow inspects the employee's schedule for that day and automatically marks their 9:00 AM desk reservation as **Checked In** before they even step into the elevator!

### 5. Smart IoT Occupancy Sensors
* **How it works**: Passive Infrared (PIR) or anonymous optical sensors mounted beneath desks or on conference room ceilings.
* **Zero-Touch Check-In**: If the sensor detects human body heat or movement inside Room 102 between 10:00 AM and 10:05 AM, it triggers an event via MQTT / REST, automatically marking the meeting checked in.
* **Zero-Touch Check-Out**: If the meeting ends early and no motion is detected for 10 consecutive minutes, the sensor notifies ServiceNow to release the room.

---

## The Auto-Cancellation / "Bump" Policy

What happens when an employee reserves a space and fails to show up? 

This is where the **Auto-Cancellation Engine** protects company resources:

```mermaid
sequenceDiagram
    autonumber
    participant Host as Meeting Host
    participant WSD as WSD Reservation Engine
    participant Room as Meeting Room 204
    actor WalkIn as Colleague Looking for Room

    Note over WSD: 10:00 AM: Meeting Scheduled Start Time
    WSD->>Host: 10:00 AM: Sends Mobile Check-in Reminder
    Note over Host: Host is stuck in traffic or working from home
    Note over WSD: 10:10 AM (10 min elapsed): Warning Alert
    WSD->>Host: "5 minutes remaining to check in or room will be released"
    Note over WSD: 10:15 AM (15 min elapsed): Grace Period Expires!
    WSD->>WSD: Transitions State: Confirmed -> Cancelled (No-Show)
    WSD->>Room: Digital Room Display turns from RED to GREEN ("Available")
    WSD->>Host: Email: "Your reservation was auto-cancelled due to no check-in."
    WalkIn->>Room: Sees green room panel, taps "Reserve Now", walks in!
```

### Configuring Auto-Cancellation Rules:
In the Reservable Item configuration (`sn_wsd_rsv_reservable_item`):
* **Enable Auto-Cancellation**: `true`.
* **Grace Period Minutes**: 
  * Desks: 30 minutes (flexible for morning commutes).
  * Meeting Rooms: 10–15 minutes (strict to prevent hallway bottlenecks).
* **Release Attached Services**: Optional flag to cancel attached coffee or catering orders if preparation hasn't already begun.

---

## Scheduled Job Mechanics: The Auto-Release Engine

Behind the scenes, ServiceNow runs an out-of-the-box scheduled job that evaluates unconfirmed reservations.

Here is the operational logic of the auto-release script:

```javascript
/**
 * Auto-Release Unchecked Reservations Engine
 * Runs every 5 minutes in background
 */
(function autoReleaseGhostBookings() {
    var grReservable = new GlideRecord('sn_wsd_rsv_reservable_item');
    grReservable.addQuery('auto_cancellation_enabled', true);
    grReservable.query();

    while (grReservable.next()) {
        var graceMinutes = parseInt(grReservable.getValue('auto_cancellation_window_minutes')) || 15;
        var reservableSysId = grReservable.getUniqueValue();

        // Calculate cutoff threshold: Current Time - Grace Window
        var gdtCutoff = new GlideDateTime();
        gdtCutoff.addSeconds(-1 * graceMinutes * 60);

        var grRsv = new GlideRecord('sn_wsd_rsv_reservation');
        grRsv.addQuery('reservable_item', reservableSysId);
        grRsv.addQuery('state', '2'); // Confirmed (Not yet checked in)
        grRsv.addQuery('start_time', '<=', gdtCutoff);
        grRsv.query();

        while (grRsv.next()) {
            gs.info('Auto-releasing ghost booking: ' + grRsv.getValue('number') + 
                    ' for space: ' + grRsv.space.getDisplayValue());

            grRsv.setValue('state', '8'); // Cancelled
            grRsv.setValue('cancellation_reason', 'Auto-cancelled: No check-in within grace period.');
            grRsv.update();

            // Trigger notification subflow
            gs.eventQueue('sn_wsd_rsv.reservation_auto_released', grRsv, grRsv.getValue('reserved_for'));
        }
    }
})();
```

---

## Early Check-Out: Being a Good Workplace Citizen

What happens when an hour-long brainstorming session achieves its goal in 35 minutes?

In traditional offices, the team packs up their laptops, leaves the room, and the room sits vacant for the remaining 25 minutes.

With WSD **Early Check-Out**:
1. When leaving, the host taps **End Early** on the room display panel or mobile app.
2. The system calculates the remaining time:
   * If more than 15 minutes remain in the booking, the reservation end time is updated to the current timestamp.
   * The state is updated to **Completed**.
   * The space immediately turns green across all floor maps, allowing colleagues walking past to immediately claim the space!

---

## Best Practices for Check-In Implementation

> [!TIP]
> **Use the 5-Minute Warning**: Never cancel a reservation abruptly without sending a warning. A simple push alert 5 minutes before the cutoff gives the employee a chance to tap *"I'm on my way!"* if they were momentarily delayed in an elevator.

1. **Keep Mobile Check-In to 1 Tap**: Do not require employees to enter authentication codes or navigate deep menus. Check-in should happen within 3 seconds of unlocking their phone.
2. **Track Ghost Booking Trends in Workplace Central**: Monitor which departments have the highest auto-cancellation rates. Often, a high rate in one division indicates training gaps or outdated recurring meeting series that should be pruned.
3. **Display Real-Time QR Status**: On desk QR stickers, include clear instructions: *"Scan with your smartphone camera to check in or reserve."*

---

## Next Steps

What happens when plans change days or weeks in advance, or when an employee needs the exact same desk every Tuesday and Thursday for the entire quarter? In the next lesson, we will explore **Cancellations & Recurring Reservations**.
