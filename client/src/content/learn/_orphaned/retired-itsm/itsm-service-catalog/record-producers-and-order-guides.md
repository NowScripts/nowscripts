# Record Producers and Order Guides

## 1. Executive Overview: Alternative Catalog Mechanisms

While standard **Catalog Items** (`sc_cat_item`) generate the traditional request fulfillment hierarchy (`sc_request` -> `sc_req_item` -> `sc_task`), enterprise Service Catalogs require specialized transaction patterns for other business use cases:

1. **Record Producers (`sc_cat_item_producer`):** Present a consumer-friendly Service Catalog interface to create records directly in any target table (e.g., creating an `incident`, `change_request`, `sn_hr_core_case`, or custom application record) **without** generating a shopping cart or `sc_req_item`.
2. **Order Guides (`sc_cat_item_guide`):** Bundle multiple independent Catalog Items into a single cohesive, unified checkout experience (e.g., New Employee Onboarding). Order Guides evaluate the requester's answers in a two-stage wizard and use **Cascade Variables** to pass parameters down to all child items automatically.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   CATALOG INTERFACE MECHANISMS                         │
│                                                                        │
│   ┌────────────────────────┐  ┌──────────────────┐  ┌────────────────┐ │
│   │   RECORD PRODUCER      │  │  CATALOG ITEM    │  │  ORDER GUIDE   │ │
│   │ [sc_cat_item_producer] │  │  [sc_cat_item]   │  │[sc_cat_item_..]│ │
│   └───────────┬────────────┘  └────────┬─────────┘  └───────┬────────┘ │
│               │                        │                    │          │
│  User Form Submission         Cart Checkout        Wizard Multi-Item   │
│               │                        │                    │          │
│               ▼                        ▼                    ▼          │
│   ┌────────────────────────┐  ┌──────────────────┐  ┌────────────────┐ │
│   │  Direct Target Record  │  │  sc_request      │  │ sc_request     │ │
│   │  (e.g., incident,      │  │       │          │  │       │        │ │
│   │   change_request, etc.)│  │       ▼          │  │ ┌─────┴──────┐ │ │
│   │                        │  │  sc_req_item     │  │ ▼            ▼ │ │
│   │                        │  │       │          │  │RITM 1     RITM 2 │
│   │                        │  │       ▼          │  │(Laptop)   (VPN)  │
│   │                        │  │  sc_task         │  │(Cascaded Vars) │ │
│   └────────────────────────┘  └──────────────────┘  └────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Comprehensive Comparison Matrix

| Architectural Dimension | Record Producer (`sc_cat_item_producer`) | Catalog Item (`sc_cat_item`) | Order Guide (`sc_cat_item_guide`) |
| :--- | :--- | :--- | :--- |
| **Target Database Table** | Any platform table (`incident`, `change_request`, custom `u_*`) | `sc_req_item` (under parent `sc_request`) | Multiple `sc_req_item` records under one `sc_request` |
| **Cart / Checkout Support**| No cart; immediate direct record submission | Supports standard Cart and Checkout | Unified checkout for bundled deliverables |
| **Pricing & Cost Modeling**| Typically $0 (used for issues, tickets, or changes) | Supports price, recurring price, and variable add-ons | Aggregates individual prices of included items |
| **Primary Use Cases** | Report an Outage, Submit IT Inquiry, Request Emergency Change | Request a Laptop, Request Software License, Building Access | New Hire Onboarding, Relocation Bundle, Branch Office Setup |
| **Fulfillment Engine** | Target table workflow / Flow (e.g., Incident SLA, Change Model) | Flow Designer flow attached to `sc_req_item` | Individual flows execute for each selected child item |
| **Variable Mapping** | Maps variables directly to target fields (`current.field = producer.var`) | Stored in `sc_item_option` database table | Variables cascade into child items via rule conditions |

---

## 3. Record Producers Deep Dive

A Record Producer converts what would otherwise be a complex, cluttered ITIL fulfillment form into a sleek, guided self-service experience for business end-users.

```mermaid
flowchart LR
    A["End User in Portal<br/>(Fills simplified fields)"] --> B["Record Producer<br/>(sc_cat_item_producer)"]
    B --> C["Field Mapping /<br/>Producer Script"]
    C --> D["New Record Created<br/>(e.g., INC0091204)"]
    D --> E["Portal Redirect<br/>(Ticket Summary View)"]

    style A fill:#e0f2fe,stroke:#0284c7,stroke-width:2px
    style B fill:#fef3c7,stroke:#d97706,stroke-width:2px
    style C fill:#fef08a,stroke:#ca8a04,stroke-width:2px
    style D fill:#dcfce7,stroke:#16a34a,stroke-width:2px
    style E fill:#f3e8ff,stroke:#9333ea,stroke-width:2px
```

### Direct Field Mapping vs. Producer Script

There are two primary ways to transfer variable values into the generated target record:

#### 1. Direct Field Mapping (No-Code)
On the variable record (`item_option_new`), check **Map to field** and select the target table field (e.g., `urgency`, `short_description`). ServiceNow automatically writes the variable's value into the field upon submission.

#### 2. The Producer Script (`producer` object)
For fields that require transformation, server lookups, or conditional assignment, use the **Script** field on the Record Producer. In this script:
- `current`: Represents the newly instantiating target record (e.g., the `incident`).
- `producer`: Represents the user's submitted variable inputs (e.g., `producer.user_comments`).

```javascript
/**
 * Record Producer Script: "Report Network Outage"
 * Target Table: incident
 */
(function() {
    // 1. Direct field assignment with transformation
    current.caller_id = gs.getUserID();
    current.contact_type = 'self-service';
    current.category = 'network';
    current.subcategory = 'connectivity';

    // 2. Dynamic short description based on site
    var siteLocation = producer.site_location.getDisplayValue();
    current.short_description = 'Network Outage Reported at ' + siteLocation;

    // 3. Assemble rich description from multiple variables
    var detailedNotes = [];
    detailedNotes.push('Affected Site: ' + siteLocation);
    detailedNotes.push('Outage Scope: ' + producer.outage_scope.getDisplayValue());
    detailedNotes.push('Business Impact: ' + producer.business_impact_details);
    current.description = detailedNotes.join('\n');

    // 4. Set priority based on scope
    if (producer.outage_scope == 'entire_building') {
        current.impact = 1;  // High
        current.urgency = 1; // High
    } else {
        current.impact = 2;  // Medium
        current.urgency = 2; // Medium
    }

    // 5. Controlling post-submission redirection
    // Direct user to the Service Portal Ticket View instead of backend ITIL view
    producer.portal_redirect = '?id=ticket&table=incident&sys_id=' + current.sys_id;
})();
```

---

## 4. Order Guides Deep Dive: Onboarding Architecture

An **Order Guide** (`sc_cat_item_guide`) orchestrates complex business transactions requiring multiple distinct catalog items. The canonical enterprise use case is **Employee Onboarding**, where a single hiring manager submission must order:
1. A laptop (Hardware)
2. Developer software licenses (Software)
3. A corporate phone & plan (Telecom)
4. A security building access badge (Facilities)

```mermaid
flowchart TD
    subgraph Step1["Step 1: Describe Needs (Guide Prompt)"]
        A["Hiring Manager Enters Onboarding Parameters:<br/>• Role: Full-Stack Developer<br/>• Location: London Office<br/>• Needs Laptop: Yes<br/>• Needs Mobile: Yes"]
    end

    subgraph Step2["Step 2: Choose Options (Rule Base Engine)"]
        B1["Rule 1: Role == Developer ──► Include Developer Laptop Item"]
        B2["Rule 2: Needs Mobile == Yes ──► Include iPhone 15 Item"]
        B3["Rule 3: Location == London ──► Include London Badge Item"]
    end

    subgraph Step3["Step 3: Review & Submit (Checkout)"]
        C["Single Unified Shopping Cart [REQ0010500]<br/>├─ RITM0010901: Developer Laptop (Vars Cascaded)<br/>├─ RITM0010902: iPhone 15 (Vars Cascaded)<br/>└─ RITM0010903: London Badge (Vars Cascaded)"]
    end

    Step1 --> Step2
    Step2 --> Step3
```

### The 3-Step Order Guide Progression
1. **Describe Needs:** The user answers initial screening questions on the Order Guide form (e.g., Department, Role, Employment Type, Work Location).
2. **Choose Options:** The **Rule Base** engine evaluates the answers and displays tabbed sections for each matching Catalog Item. The user can fine-tune specific options per item.
3. **Summary & Checkout:** The user reviews all included items, total aggregated costs, and clicks **Submit Order**.

---

## 5. Cascade Variables: Architecture & Flow

A critical feature of Order Guides is **Cascade Variables**. Without cascade variables, a hiring manager ordering 4 items would have to re-enter the new hire's name, email, department, and start date 4 separate times.

```
Order Guide: Employee Onboarding
┌────────────────────────────────────────────────────────┐
│  Variable: new_hire_name = "Alice Baker"               │
│  Variable: department    = "Engineering"               │
│  Variable: start_date    = "2026-11-01"                │
│  [ Cascade Variables Checkbox = TRUE ]                 │
└───────────────────────────┬────────────────────────────┘
                            │
               Automatically Passed Down
                            │
        ┌───────────────────┴───────────────────┐
        ▼                                       ▼
┌───────────────────────────────┐   ┌───────────────────────────────┐
│ Child Item: Dev Laptop        │   │ Child Item: Mobile Phone      │
│ - new_hire_name = Alice Baker │   │ - new_hire_name = Alice Baker │
│ - department    = Engineering │   │ - department    = Engineering │
│ - start_date    = 2026-11-01  │   │ - start_date    = 2026-11-01  │
└───────────────────────────────┘   └───────────────────────────────┘
```

> [!IMPORTANT]
> **The Exact Name-Matching Rule:** For a variable value to cascade from the Order Guide into a child Catalog Item, the variable in the Order Guide and the variable in the child Catalog Item (or shared Variable Set) **MUST HAVE IDENTICAL `name` VALUES**. If the Order Guide variable is named `new_hire` and the child item variable is named `hire_name`, the value will **not** cascade.

---

## 6. Step-by-Step PDI Configuration Guide: Employee Onboarding Order Guide

Let us build an enterprise-grade Order Guide in your PDI.

### Step 1: Create Shared Variable Set (`item_option_new_set`)
Create a single reusable set containing variables that must appear in both the Order Guide and child items:
1. Navigate to **Service Catalog > Catalog Variables > Variable Sets**.
2. Click **New** -> Select **Single-Row Variable Set**.
3. **Name:** `Employee Onboarding Core Details`
4. Add the following variables:
   - `employee_name` (Single Line Text, Mandatory)
   - `department` (Reference -> `cmn_department`, Mandatory)
   - `employment_type` (Select Box: `Full-Time`, `Contractor`, Mandatory)
   - `start_date` (Date, Mandatory)
5. Save the Variable Set.

### Step 2: Create Child Catalog Items
Ensure you have two catalog items configured that include the above Variable Set:
- **Item A:** `Developer Laptop Standard`
- **Item B:** `Contractor Remote Access VPN`
*(On each item's form, go to the **Variable Sets** related list, click **Edit...**, and associate `Employee Onboarding Core Details`)*.

### Step 3: Create the Order Guide (`sc_cat_item_guide`)
1. Navigate to **Service Catalog > Catalog Definitions > Order Guides**.
2. Click **New**.
3. Configure the Order Guide form:
   - **Name:** `New Employee Onboarding Wizard`
   - **Catalogs:** `Service Catalog`
   - **Category:** `Onboarding Services`
   - **Cascade Variables:** `Checked (True)`
   - **Short Description:** `Provision all hardware, software, and network profiles for new team members.`
4. Right-click header and select **Save**.
5. Under the **Variable Sets** related list, link `Employee Onboarding Core Details`.
6. Under the **Variables** related list, add a guide-specific screening variable:
   - **Type:** `Yes / No`
   - **Question:** `Does this employee require hardware equipment?`
   - **Name:** `needs_hardware`
   - **Default Value:** `Yes`

### Step 4: Configure the Rule Base (`sc_cat_item_guide_items`)
The Rule Base determines which items are automatically added based on the requester's answers:
1. On the Order Guide form, scroll down to the **Rule Base** related list and click **New**.
2. **Rule 1 (Full-Time Developer Laptop):**
   - **Item:** `Developer Laptop Standard`
   - **Condition:** `needs_hardware` `is` `Yes` `AND` `employment_type` `is` `Full-Time`
   - Click **Submit**.
3. In the **Rule Base** related list, click **New** again:
4. **Rule 2 (Contractor VPN Access):**
   - **Item:** `Contractor Remote Access VPN`
   - **Condition:** `employment_type` `is` `Contractor`
   - Click **Submit**.

### Step 5: Test in Service Portal
1. Open your Service Portal (`/sp?id=sc_cat_item_guide&sys_id=<your_guide_sys_id>`).
2. Enter:
   - `employee_name`: `Sarah Connor`
   - `employment_type`: `Full-Time`
   - `needs_hardware`: `Yes`
3. Click **Next**.
4. Observe that **Developer Laptop Standard** is automatically selected in the tabs, and `Sarah Connor` is already pre-filled in its cascaded variable fields.

---

## 7. Common Pitfalls & Antipatterns

### 1. Using a Catalog Item to Log Incidents
- **Anti-Pattern:** Building an `sc_cat_item` called *"Report an Incident"*, which generates an `sc_req_item` and then runs a workflow script to create an incident.
- **Problem:** Creates two separate records for a single issue, breaks SLA tracking, pollutes request metrics, and creates reporting confusion.
- **Remedy:** **Always use a Record Producer** to generate incidents directly.

### 2. Forgetting the `Cascade Variables` Checkbox
- **Anti-Pattern:** Spending hours building Order Guide rule bases only to find that users must re-enter their names and departments on every child tab.
- **Remedy:** Ensure the **Cascade Variables** flag is set to `true` on the Order Guide header record.

### 3. Modifying `current.update()` inside Record Producer Script
- **Anti-Pattern:** Calling `current.update()` or `current.insert()` inside the Record Producer script.
- **Problem:** The platform automatically inserts the target record upon script completion. Calling `insert()` manually results in **duplicate records** being generated.
- **Remedy:** Simply assign values to `current.field_name = value;`. Let the platform handle record persistence.

---

## 8. Interview & Exam Mastery (CIS-ITSM & CSA)

### Q1: What is the primary difference between a Record Producer and a standard Catalog Item?
> **Answer:** A standard Catalog Item creates a Requested Item (`sc_req_item`) under a Request (`sc_request`) and initiates a catalog fulfillment workflow. A Record Producer creates a record directly in any selected target table (such as `incident`, `problem`, or `change_request`) without generating an `sc_req_item` or using a shopping cart.

### Q2: In an Order Guide, how do Cascade Variables work, and what is required for them to function?
> **Answer:** Cascade Variables allow values entered on the Order Guide's initial screen to automatically populate variables in the included child Catalog Items. For this to work, two conditions must be met: (1) The **Cascade Variables** checkbox must be enabled on the Order Guide record, and (2) the variables on the child items must have the exact same `name` attribute as the variables on the Order Guide.

### Q3: How do you redirect a user to a specific Service Portal page after submitting a Record Producer?
> **Answer:** Within the Record Producer's server-side **Script** field, assign the target URL string to the `producer.portal_redirect` property:
```javascript
producer.portal_redirect = '?id=ticket&table=incident&sys_id=' + current.sys_id;
```

### Q4: Can an Order Guide contain Record Producers in its Rule Base?
> **Answer:** No. Order Guide rule bases are designed to bundle standard Catalog Items (`sc_cat_item`) that undergo request fulfillment checkout. Record Producers do not support cart checkouts or `sc_req_item` generation and cannot be included in an Order Guide rule base.
