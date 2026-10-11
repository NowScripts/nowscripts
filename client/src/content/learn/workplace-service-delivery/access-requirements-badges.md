# Access Requirements and Badge Printing

Once a visitor passes identity verification, how do you visually and electronically distinguish them from permanent employees, contractors, and unauthorized trespassers?

A visitor badge is much more than a sticker with a name on it. In enterprise environments, it functions as a **visual clearance certificate**, a **compliance record**, and—when integrated with building security—an **active electronic keycard**.

In ServiceNow Workplace Service Delivery (WSD), **Access Requirements and Badge Printing** bridges software workflows with the physical hardware of badge printers, turnstiles, and Physical Access Control Systems (PACS).

---

## Physical Badge Technologies & Form Factors

Organizations deploy different badging methods depending on their physical security posture and budget:

```
┌─────────────────────────────────────────────────────────────────┐
│                     VISITOR BADGE TAXONOMY                      │
└─────────────────────────────────────────────────────────────────┘
         │                               │
THERMAL / ADHESIVE BADGES        RFID / NFC SMART CARDS & WALLETS
(Disposable / Cost-effective)   (High-Security / Electronic Gates)
         │                               │
 ┌───────┴───────┐               ┌───────┴───────┐
 ▼               ▼               ▼               ▼
Standard       Expiring        Physical        Digital Apple /
Thermal Label  "Time-Badge"    RFID Smart      Google Wallet
(Zebra/Brother)(Turns Red 24h) Badge Card      NFC Pass
```

### 1. Thermal & Adhesive Label Badges
- **How it works**: Networked thermal printers (such as Zebra, Brother, or Epson) print crisp, black-and-white or color-bordered stickers instantly upon kiosk check-in.
- **Self-Expiring Technology ("Time Badges")**: Highly popular in corporate offices. These chemical-treated labels develop a visible red "VOID" or crosshatch pattern after 8 or 12 hours of ambient light exposure, preventing visitors from reusing yesterday's badge.

### 2. RFID & Proximity Smart Cards
- **How it works**: Reusable plastic cards containing Mifare, HID, or Desfire NFC chips.
- **Workflow**: The receptionist hands the visitor a reusable badge. ServiceNow assigns the RFID badge ID (`sn_wsd_visitor_badge`) to the visitor's invitation record, immediately provisioning access to specific elevator banks and doors.

### 3. Digital Mobile Wallet Badges
- **How it works**: A virtual pass downloaded into Apple Wallet or Google Wallet.
- **Capabilities**: Using NFC or dynamic rolling QR codes, visitors tap their iPhone or Apple Watch at turnstiles just like an employee pass.

---

## Visual Classification: Color-Coding & Badge Design

A secure facility relies on "visual policing"—employees should immediately recognize whether a stranger has permission to be in an unescorted hallway:

```
┌────────────────────────────────────────────────────────┐
│               ENTERPRISE VISITOR BADGE                 │
├────────────────────────────────────────────────────────┤
│  ████████████████████████████████████████████████████  │ ◄── RED: ESCORT REQUIRED
│                     ACME SYSTEMS                       │     (Yellow: Contractor)
│                                                        │     (Green: General Client)
│     ┌─────────┐                                        │
│     │  PHOTO  │    VISITOR: Marcus Brody               │
│     │ (Kiosk  │    COMPANY: Cyberdyne Industries       │
│     │  Snap)  │    DATE: 2026-10-24                    │
│     └─────────┘    HOST: Sarah Connor (Dept 402)       │
│                                                        │
│     [BARCODE]      ACCESS: Floor 4 Only                │
│     WSD-90182      CLEARANCE: Level 2 (Public Areas)   │
└────────────────────────────────────────────────────────┘
```

- **Red Border**: Escort Required at all times.
- **Yellow Border**: Technical Contractor (Access to designated mechanical/IT rooms).
- **Green Border**: Standard Business Guest (Access to public conference center).
- **Blue Border**: Interview Candidate (Access to HR interview suites).

---

## Integration with Physical Access Control Systems (PACS)

In high-security enterprises, physical badges must actively unlock turnstiles, elevator dispatch systems, and perimeter doors.

ServiceNow acts as the **identity and workflow orchestration engine**, integrating directly with market-leading PACS providers:

```
┌─────────────────┐       REST / Spoke        ┌─────────────────┐
│ ServiceNow WSD  │ ────────────────────────► │   PACS Engine   │
│ (Invitation &   │                           │ (Lenel, Brivo,  │
│  Check-In)      │ ◄──────────────────────── │  Johnson Ctrl)  │
└─────────────────┘      Webhook / Events     └────────┬────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │ Physical Doors, │
                                              │ Turnstiles,     │
                                              │ Elevators       │
                                              └─────────────────┘
```

### The Provisioning Lifecycle:
1. **Trigger on Check-In**: When the visitor status transitions to `Checked In`, Flow Designer triggers an outbound REST call via the **LenelS2 OnGuard Spoke** or **Johnson Controls Spoke**.
2. **Access Profile Assignment**: The PACS creates a temporary badge record with the visitor's RFID card serial number and assigns an access profile (e.g., *Access Group: HQ-Floor-4-Only* from *09:00 to 17:00*).
3. **Automatic De-provisioning on Checkout**: The moment checkout occurs (or when the automated overstay job runs), ServiceNow signals the PACS to instantly revoke door credentials.

---

## Technical Configuration: Badge Printer Management

In ServiceNow WSD, badge printers are configured as hardware assets associated with specific locations and kiosks:

- **Printer Setup Table**: `sn_wsd_core_workplace_printer`
- **Badge Template Designer**: Administrators define the layout, dynamic variables, and dimensions (e.g., 4" x 3" continuous roll).

### Badge Template Variables:
- `${visitor.first_name} ${visitor.last_name}`
- `${visitor.company}`
- `${invitation.host.name}`
- `${invitation.expected_start_time}`
- `${invitation.badge_barcode}`
- `${visitor.photo}`

### Example: Triggering a Badge Print via Script Include
```javascript
var WorkplaceBadgePrintUtil = Class.create();
WorkplaceBadgePrintUtil.prototype = {
    initialize: function() {},

    /**
     * Dispatches print payload to network badge printer assigned to kiosk
     * @param {string} invitationId - sys_id of sn_wsd_visitor_invitation
     * @param {string} kioskId - sys_id of the lobby kiosk device
     */
    printVisitorBadge: function(invitationId, kioskId) {
        var grInvite = new GlideRecord('sn_wsd_visitor_invitation');
        if (!grInvite.get(invitationId)) {
            gs.error('Invalid invitation ID provided for badge printing.');
            return false;
        }

        // Identify the networked printer mapped to this kiosk location
        var grKiosk = new GlideRecord('sn_wsd_visitor_kiosk');
        grKiosk.get(kioskId);
        var targetPrinterIp = grKiosk.default_badge_printer.ip_address;

        // Construct raw ZPL (Zebra Programming Language) or ESC/POS payload
        var zplPayload = "^XA" +
            "^FO50,50^ADN,36,20^FD" + grInvite.visitor.name + "^FS" +
            "^FO50,100^ADN,24,15^FDCompany: " + grInvite.visitor.company + "^FS" +
            "^FO50,140^ADN,24,15^FDHost: " + grInvite.host.name + "^FS" +
            "^FO50,180^BY2^BCN,70,Y,N,N^FD" + grInvite.number + "^FS" +
            "^XZ";

        // Dispatch via IntegrationHub Network Socket or Cloud Print Spoke
        var printStatus = sn_wsd_core.NetworkPrintDispatcher.sendPayload(targetPrinterIp, zplPayload);
        
        grInvite.badge_printed = true;
        grInvite.update();
        return printStatus;
    },

    type: 'WorkplaceBadgePrintUtil'
};
```

---

## Real-World Implementation Scenario

**The Customer:** Apex Semiconductor Fab 6, a microchip fabrication plant with cleanroom facilities.

**The Challenge:**
- Cleanrooms hold billions in proprietary intellectual property and require strict environmental controls.
- Visiting tool engineers from equipment suppliers needed access to specific sub-fab bays without having access to adjacent proprietary lithography bays.
- Front desk had 3 separate legacy software systems for printing badges, assigning turnstile fobs, and logging NDAs.

**The Solution:**
1. Consolidated all visitor credentialing into **ServiceNow Workplace Visitor Management**.
2. Deployed **Zebra ZD620 RFID printers** connected directly to the ServiceNow check-in kiosk:
   - When a tool vendor scans their QR code, the printer prints an adhesive badge *and* simultaneously encodes an embedded passive UHF RFID chip inside the label.
3. Integrated ServiceNow with the facility's **Honeywell Pro-Watch PACS**:
   - The embedded RFID label automatically grants access only to the specific cleanroom airlock doors associated with the vendor's maintenance work order.
4. When the vendor leaves, they scan out at the turnstile, which automatically invalidates the RFID label in Honeywell Pro-Watch.

**The Results:**
- Eliminated all separate badge encoding hardware at reception.
- Total check-in and access provisioning time dropped from **8 minutes to 40 seconds**.
- 100% auditable record of every airlock door accessed by external vendors.

---

## Key Takeaways

1. Visitor badges serve as **visual clearance indicators** and **electronic access keys**.
2. ServiceNow supports a range of credential form factors: **thermal self-expiring labels**, **RFID smart cards**, and **mobile wallet NFC passes**.
3. Direct integration with **Physical Access Control Systems (PACS)** automates the provisioning and immediate revocation of door and turnstile access.
4. Centralized printer mapping and dynamic badge templates allow seamless hardware management across multiple global campuses.
