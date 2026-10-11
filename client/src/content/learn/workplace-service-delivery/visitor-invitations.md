# Visitor Invitations

When an external guest visits your company, their experience doesn't begin at the front revolving doors—it begins the moment they receive their **digital visitor invitation**.

A standard Outlook calendar invite with a Zoom link is insufficient for physical office visits. Guests need to know where to park, which tower lobby to enter, what security credentials to bring, how to sign the company's Non-Disclosure Agreement (NDA), and how to connect to guest Wi-Fi.

In ServiceNow Workplace Service Delivery (WSD), **Visitor Invitations** serve as an intelligent, automated bridge connecting the host's schedule to the guest's physical journey.

---

## Anatomy of an Intelligent Visitor Invitation

A modern ServiceNow visitor invitation is a multi-channel digital package designed to eliminate guesswork:

```
┌────────────────────────────────────────────────────────┐
│             SERVICENOW DIGITAL VISITOR PASS            │
├────────────────────────────────────────────────────────┤
│  🏢 Company: ACME Global Technologies                   │
│  📍 Location: HQ Tower East — Floor 14, Boardroom B    │
│  👤 Host: Sarah Connor (VP, Engineering)               │
│  📅 Date & Time: Oct 24, 2026 | 10:00 AM – 3:00 PM     │
│                                                        │
│                    ┌─────────────┐                     │
│                    │  [QR CODE]  │  ◄── Scan at Kiosk  │
│                    │  (Encrypted │      or Speed Gate  │
│                    │    Token)   │                     │
│                    └─────────────┘                     │
│                                                        │
│  🔑 FastPass Code: WSD-89241                           │
│  📶 Guest Wi-Fi: ACME-Guest (PIN: 4892)                │
│  🚗 Parking: Garage B, Reserved Bay #18                │
│  🗺️ Wayfinding: [Click for Interactive Campus Map]     │
│  ✍️ Pre-Arrival: [Sign Visitor NDA on Mobile]          │
└────────────────────────────────────────────────────────┘
```

### Essential Elements Delivered to the Guest:
1. **Encrypted QR Code**: Used for instantaneous self-check-in at lobby kiosks or optical turnstiles.
2. **Wayfinding & Directions**: Deep links directly into **ServiceNow Indoor Mapping**, providing turn-by-turn driving, parking, and walking directions.
3. **Pre-Arrival Digital NDA**: Guests review and sign legal waivers on their phone *before* leaving their hotel or home.
4. **Guest Wi-Fi Credentials**: Seamless network access provisioned ahead of time via enterprise network integrations (e.g., Cisco ISE or Aruba ClearPass).
5. **Apple Wallet / Google Wallet Pass**: A single-tap download that puts the digital badge into the guest's mobile wallet, complete with geofenced lock-screen notifications as they approach the building.

---

## The Automated Invitation Lifecycle

Using **Flow Designer**, ServiceNow coordinates invitation events based on time triggers and status changes:

```
[Host Books Room / Registers Visitor]
                 │
                 ▼
     [Trigger: Invitation Created]
                 │
                 ├──► [Action 1: Generate Encrypted QR Token]
                 ├──► [Action 2: Send Branded Welcome Email + NDA Link]
                 │
                 ▼
       (24 Hours Before Visit)
                 │
                 ├──► [Action 3: Send Reminder SMS with Directions & QR Pass]
                 │
                 ▼
       (Visitor Arrives on Site)
                 │
                 ├──► [Action 4: Kiosk Scans QR Code -> Status: Checked In]
                 ├──► [Action 5: Instant Host Alert via Teams/Slack]
                 │
                 ▼
       (Visit Concludes)
                 │
                 └──► [Action 6: Send Thank-You Note & Feedback Survey]
```

### Time-Based Notification Triggers
- **T-minus 72 Hours**: Formal invitation email sent with itinerary, campus map, and required documentation checklist.
- **T-minus 2 Hours**: SMS reminder delivered with one-click access to the QR code pass and parking garage entry barcode.
- **Post-Visit (+2 Hours)**: Automated exit email verifying badge return and offering a one-click workplace satisfaction survey.

---

## Pre-Arrival Requirements: Digital NDAs and Health Checklists

One of the largest bottlenecks in traditional lobbies is the paperwork clipboard. Handing a guest an eight-page legal contract to read while standing at a counter slows lobby lines to a crawl.

With ServiceNow WSD:
- **Requirement-Driven Presentation**: When the invitation is generated, ServiceNow evaluates the visitor's persona and building policies.
- **Digital Signatures**: The email includes a secure, one-time link where the guest reviews the corporate NDA and signs on their mobile screen using finger touch or stylus.
- **Verification on Arrival**: When the guest scans their QR code at the lobby kiosk, the kiosk verifies that the NDA is signed. If completed, check-in proceeds immediately. If missing, the kiosk displays the agreement for immediate on-screen signature.

> [!TIP]
> **E-Signature Integrations**: ServiceNow WSD natively supports internal signature capture and integrates seamlessly with **DocuSign**, **Adobe Sign**, and **SignNow** via IntegrationHub spokes for legally binding enterprise compliance.

---

## Technical Configuration: Generating Dynamic QR Codes

ServiceNow generates dynamic QR codes using built-in platform utilities or script libraries. These codes encode a cryptographically signed URL or unique token:

### Example: Script Include Generating Invitation QR Payload
```javascript
var WorkplaceVisitorInviteUtil = Class.create();
WorkplaceVisitorInviteUtil.prototype = {
    initialize: function() {},

    /**
     * Generates a secure QR payload URL for a visitor invitation
     * @param {string} invitationSysId - sys_id of sn_wsd_visitor_invitation
     * @return {string} Encrypted check-in URL or base64 QR payload
     */
    generateQRCodePayload: function(invitationSysId) {
        var grInvite = new GlideRecord('sn_wsd_visitor_invitation');
        if (grInvite.get(invitationSysId)) {
            var token = gs.generateGUID(); // Or HMAC encrypted hash
            grInvite.qr_token = token;
            grInvite.update();

            // Construct secure check-in endpoint for kiosk scanners
            var instanceUrl = gs.getProperty('glide.servlet.uri');
            var checkInUrl = instanceUrl + 'api/sn_wsd_visitor/kiosk/checkin?token=' + token;
            
            // Return public QR code generation endpoint or SVG string
            return instanceUrl + 'api/now/qrcode?data=' + encodeURIComponent(checkInUrl);
        }
        return '';
    },

    type: 'WorkplaceVisitorInviteUtil'
};
```

---

## Real-World Implementation Scenario

**The Customer:** Global FinTech Solutions, operating in high-security towers in Frankfurt and London.

**The Challenge:**
- Visiting auditors and banking partners frequently arrived without advance security clearance.
- Guests spent up to 15 minutes at the security gate filling out legal forms, verifying identity, and waiting for escort passes.
- Parking garages were frequently full because parking was not coordinated with visitor arrivals.

**The Solution:**
1. Configured automated **ServiceNow Visitor Invitations** triggered whenever an employee books an *Executive Conference Room*.
2. Integrated with the corporate parking reservation system: invitations automatically allocate an open visitor parking bay with a dedicated garage barcode.
3. Enabled **Apple Wallet & Google Wallet Pass Integration**: visitors add their badge to their smartphone wallet directly from the confirmation email.
4. Embedded **Indoor Mapping deep-links**: Clicking the map link in the invitation navigates the guest from the parking structure straight to the 12th-floor boardroom.

**The Results:**
- 88% of visitors completed their NDA and identity verification prior to arriving on-site.
- Lobby processing time dropped from **14 minutes** to **22 seconds**.
- Security audit compliance reached **100%**, with instant digital retrieval of all executed visitor agreements.

---

## Key Takeaways

1. Modern **Visitor Invitations** transform a simple calendar meeting into an end-to-end digital travel pass.
2. Invitations bundle essential guest resources: **QR code passes**, **digital NDAs**, **parking barcodes**, **Wi-Fi credentials**, and **interactive maps**.
3. Automated time-based triggers in **Flow Designer** keep visitors informed and prepared prior to stepping foot on campus.
4. Pre-arrival document execution ensures that physical front-desk kiosks remain fast, touchless, and friction-free.
