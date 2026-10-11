# Persona-Based, Requirement-Driven Forms

Imagine asking a delivery driver dropping off a replacement printer cartridge to read a 12-page intellectual property non-disclosure agreement, upload proof of commercial liability insurance, and wait 15 minutes for an executive escort.

Now imagine the opposite: allowing an external electrical contractor to walk straight into a high-voltage server room with nothing more than a handwritten sticky note.

Both scenarios are real-world failures of the "one-size-fits-all" visitor intake model. 

In ServiceNow Workplace Service Delivery (WSD), **Persona-Based, Requirement-Driven Forms** solve this problem by dynamically adapting the registration experience, legal paperwork, screening questions, and access tiers based on **who the guest is** and **what they are doing on-site**.

---

## Core Enterprise Visitor Personas

Modern workplace environments encounter several distinct categories of visitors, each with radically different operational and security requirements:

```
┌─────────────────────────────────────────────────────────────────┐
│               PERSONA-BASED VISITOR TAXONOMY                    │
└─────────────────────────────────────────────────────────────────┘
         │                               │
   LOW-SCRUTINY /                  HIGH-SCRUTINY /
  HIGH-HOSPITALITY                HIGH-COMPLIANCE
         │                               │
 ┌───────┴───────┐               ┌───────┴───────┐
 ▼               ▼               ▼               ▼
VIP Client /    Interview       Facility        Regulatory
Executive       Candidate       Contractor      Auditor
(Catering &     (Fast NDA &     (Certifications, (Legal alerts,
 Parking Bay)   Recruiter ping)  PPE, Hot Work)  strict escort)
```

| Visitor Persona | Primary Objective | Required Intake Elements | Badge & Access Profile |
| :--- | :--- | :--- | :--- |
| **VIP Client / Board Member** | Frictionless hospitality & executive impression. | Valet parking, dietary requirements, executive assistant alert. | Green VIP badge; unescorted executive floor access. |
| **Job Candidate** | Professional, welcoming recruitment experience. | Standard NDA, resume check, recruiter notification. | Blue Candidate badge; escorted HR interview zone. |
| **Contractor / Vendor** | Life safety, insurance compliance, asset protection. | OSHA certification, liability insurance, PPE acknowledgment, tool check-in. | Yellow Contractor badge; specific mechanical room access only. |
| **Regulatory Auditor (e.g., FDA, SEC, OSHA)** | Statutory compliance, legal oversight, security audit. | Government credential scan, legal notification, dual-escort logging. | Red Escort-Required badge; restricted area logging. |
| **Courier / Delivery** | Maximum speed; zero lobby friction. | Bill of lading, package count, recipient confirmation. | Temporary delivery barcode; loading dock/mailroom only. |

---

## The Requirement-Driven Policy Engine

ServiceNow WSD powers dynamic forms using the **Visitor Policy Engine** (`sn_wsd_visitor_policy`). 

Instead of hardcoding custom forms for each scenario, the platform evaluates rules based on contextual criteria:

```
               CONTEXT CRITERIA
       ┌───────────────────────────────┐
       │ Location: Cleanroom Bldg 4     │
       │ Persona: Technical Contractor │
       │ Duration: > 4 Hours           │
       └───────────────┬───────────────┘
                       │
                       ▼
       ┌───────────────────────────────┐
       │     EVALUATE POLICY RULES     │
       └───────────────┬───────────────┘
                       │
                       ▼
               DYNAMIC OUTPUT
       ┌───────────────────────────────┐
       │ 1. Mandatory PPE Quiz         │
       │ 2. Upload OSHA 30 Card        │
       │ 3. Execute Cleanroom NDA      │
       │ 4. Route Approval to EHS Lead │
       └───────────────────────────────┘
```

### Key Policy Rule Conditions:
1. **Target Location**: Policies can apply globally across a company, to a specific campus, or down to a single high-security floor (e.g., Data Center Floor 2).
2. **Visitor Type / Persona**: Selectable from an extensible choice list (`client`, `candidate`, `vendor`, `regulator`).
3. **Visit Purpose**: E.g., `maintenance`, `audit`, `meeting`, `event`.

---

## Designing Dynamic UI Forms

When an employee registers a visitor in **Employee Center** or a guest uses a lobby **Kiosk**, ServiceNow dynamically renders fields and steps using Catalog UI Policies and Client Scripts:

### Dynamic Field Visibility Matrix:
```javascript
// Catalog Client Script (onChange of visitor_persona field)
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    // Reset all conditional sections
    g_form.setDisplay('contractor_safety_section', false);
    g_form.setDisplay('vip_hospitality_section', false);
    g_form.setDisplay('candidate_recruitment_section', false);

    if (newValue === 'contractor') {
        g_form.setDisplay('contractor_safety_section', true);
        g_form.setMandatory('osha_certification_number', true);
        g_form.setMandatory('insurance_expiration_date', true);
        g_form.setMandatory('ppe_acknowledgment', true);
    } else if (newValue === 'vip_client') {
        g_form.setDisplay('vip_hospitality_section', true);
        g_form.setMandatory('catering_preference', false);
        g_form.setMandatory('valet_parking_required', false);
    } else if (newValue === 'candidate') {
        g_form.setDisplay('candidate_recruitment_section', true);
        g_form.setMandatory('recruiter_assigned', true);
    }
}
```

---

## 2026 Capabilities: Otto AI Smart Form Pre-fill

Filling out contractor and vendor forms can be tedious. In current ServiceNow releases, **Otto AI** automates visitor document ingestion:

> [!TIP]
> **Otto Document Intelligence**: When a contractor submits their Certificate of Insurance (COI) or safety credential as a PDF via email, Otto automatically extracts the contractor's legal name, policy limits, expiration dates, and license numbers—pre-populating the visitor invitation without manual data entry.

- **Automated Risk Scoring**: Otto evaluates foreign visitor registrations against restricted entity databases and flags high-risk submissions for corporate compliance review.
- **Dynamic Translation**: For multinational visitors, Otto translates safety policies and NDAs into the visitor's native language on the kiosk screen in real time.

---

## Real-World Implementation Scenario

**The Customer:** BioVanguard Therapeutics, a biotechnology firm producing sterile injectable pharmaceuticals.

**The Challenge:**
- The campus contains two distinct zones: standard corporate office spaces and high-containment biosafety Level 3 (BSL-3) cleanroom suites.
- Contractors frequently arrived without required biohazard training documentation, causing maintenance delays while technicians stood waiting in the lobby.
- Meanwhile, executive venture capital partners were forced to answer lengthy medical screening questions intended only for lab technicians.

**The Solution:**
1. Implemented **Persona-Based Forms** in ServiceNow Workplace Visitor Management.
2. Formulated three dynamic policy paths:
   - **Office Guest**: Requires basic NDA; instant check-in.
   - **Executive / Investor**: Skips reception queue entirely; delivers valet parking barcode and routes check-in alert directly to the CEO's executive assistant.
   - **Cleanroom Technical Contractor**: Triggers a mandatory pre-registration step requiring upload of BSL-3 safety certificates, gowning protocol attestations, and approval from the Environmental Health & Safety (EHS) department before an invitation barcode is generated.

**The Results:**
- Zero compliance violations during FDA site inspections.
- Contractor check-in delays reduced by **78%** because all credentials were pre-verified.
- High-net-worth investor satisfaction scored a perfect 100% on lobby experience.

---

## Key Takeaways

1. **Persona-based forms** replace rigid, one-size-fits-all visitor forms with dynamic, context-aware questionnaires.
2. The **Visitor Policy Engine** adjusts requirements based on visitor type, destination location, and security risk.
3. High-scrutiny visitors (contractors, auditors) are held to stringent compliance standards, while low-risk guests (VIPs, candidates) enjoy streamlined hospitality.
4. **Otto AI** accelerates intake by automatically parsing contractor insurance certificates and translating legal agreements on demand.
