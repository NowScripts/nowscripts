# Service Catalog Architecture

## 1. Executive Overview & Foundational Architecture

The **ServiceNow Service Catalog** (`sc_catalog`) is an enterprise self-service e-commerce storefront enabling end-users to discover, request, and track goods and services. While an Incident represents an unplanned disruption of an active IT service (*something is broken*), a Service Request represents a planned, pre-authorized transaction (*something is wanted*).

To deliver world-class employee self-service, IT organizations must shift from designing catalogs around organizational silos (e.g., "Network Team Queue", "Facilities Tickets") to designing catalogs **backward from the user goal**. End-users think in outcomes: *"I need dual monitors for my home office,"* or *"I need VPN access to work remotely,"* not *"Submit ticket to Network Infrastructure L2."*

```
User Intent ("I need developer tooling")
        │
        ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        SERVICE CATALOG PORTAL                          │
│                                                                        │
│   Catalogs ──► Categories ──► Catalog Items / Order Guides             │
│   (sc_catalog)   (sc_category)      (sc_cat_item / sc_cat_item_guide) │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Submit with Variables
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   REQUEST TRANSACTION HIERARCHY                        │
│                                                                        │
│        Request [sc_request]             (Cart / Shopping Container)   │
│                 │                                                      │
│                 ▼                                                      │
│     Requested Item [sc_req_item]        (Specific Deliverable & Flow)  │
│                 │                                                      │
│                 ▼                                                      │
│       Catalog Task [sc_task]            (Fulfillment Assignment Unit)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Automated / Manual Delivery
                                    ▼
                          Delivered to Customer
```

---

## 2. The Core Entity Hierarchy

The ServiceNow Request Management data model adheres to a rigid, highly scalable relational architecture. Understanding the exact table names, inheritance, and database linkages is required for both Certified Implementation Specialist (CIS-ITSM) exams and real-world enterprise deployments.

### Structural Comparison Table

| Entity | Table Name | Extends | Purpose & Enterprise Role | Key Fields |
| :--- | :--- | :--- | :--- | :--- |
| **Catalog** | `sc_catalog` | Top-level | High-level storefront partition (e.g., Service Catalog, Technical Catalog, HR Catalog). | `title`, `description`, `manager`, `desktop_image` |
| **Category** | `sc_category` | Top-level | Logical taxonomy grouping related items within a catalog. Supports nested sub-categories. | `title`, `parent`, `sc_catalog`, `roles`, `order` |
| **Catalog Item** | `sc_cat_item` | Top-level | The specific requestable deliverable (hardware, software, standard service). | `name`, `price`, `workflow`/`flow`, `category`, `roles` |
| **Variable Set** | `item_option_new_set` | Top-level | Reusable container of variables shared across multiple catalog items. | `name`, `internal_name`, `type` (single vs multi-row) |
| **Catalog Variable** | `item_option_new` | Top-level | Questions prompted to the requester to capture fulfillment parameters. | `name`, `question`, `type`, `mandatory`, `reference` |
| **Request (REQ)** | `sc_request` | `task` | The shopping cart header holding one or many requested items submitted together. | `number`, `requested_for`, `price`, `stage`, `approval` |
| **Requested Item (RITM)** | `sc_req_item` | `task` | The individual line item ordered. This is the entity driving the fulfillment Flow. | `request`, `cat_item`, `stage`, `state`, `price`, `quantity` |
| **Catalog Task (SCTASK)** | `sc_task` | `task` | Granular work assignment dispatched to fulfiller groups (e.g., Desktop Support, Security). | `request_item`, `assignment_group`, `assigned_to`, `state` |

---

## 3. End-to-End Workflow Architecture: 6-Stage Pipeline

Every successful request progresses through six distinct structural phases:

```mermaid
flowchart LR
    A["1. Catalog Navigation<br/>(Discovery)"] --> B["2. Taxonomy Selection<br/>(Category Browse)"]
    B --> C["3. Item Configuration<br/>(Variables)"]
    C --> D["4. Governance & Gate<br/>(Approvals)"]
    D --> E["5. Fulfillment Execution<br/>(Flow / Tasks)"]
    E --> F["6. Closure & Validation<br/>(Notifications & Survey)"]

    style A fill:#e0f2fe,stroke:#0284c7,stroke-width:2px
    style B fill:#e0f2fe,stroke:#0284c7,stroke-width:2px
    style C fill:#fef3c7,stroke:#d97706,stroke-width:2px
    style D fill:#fee2e2,stroke:#dc2626,stroke-width:2px
    style E fill:#dcfce7,stroke:#16a34a,stroke-width:2px
    style F fill:#f3e8ff,stroke:#9333ea,stroke-width:2px
```

### 1. Catalog & Category (Discovery)
Users access the catalog via the ServiceNow Employee Center (`/esc`) or Service Portal (`/sp`). Catalogs isolate offerings based on domain (e.g., IT vs. Facilities). Categories provide intuitive navigation trees (e.g., *Hardware -> Laptops -> Standard Laptops*).

### 2. Catalog Items & Variables (Data Capture)
When an item is selected, dynamic variables display questions. Dynamic behavior is enforced on the browser via Catalog UI Policies and Client Scripts:
- Validating business logic (e.g., *if Delivery Location is "Remote", show Home Shipping Address*).
- Fetching requester details automatically (`g_user` or GlideAjax).

### 3. Shopping Cart / Checkout (Request Container `sc_request`)
Upon clicking **Order Now** or submitting a cart checkout:
1. ServiceNow generates an `sc_request` record (e.g., `REQ0010204`).
2. Parent REQ-level approvals trigger (e.g., if total price > $1,000, VP approval required).
3. If REQ is approved (or price = $0), REQ state transitions to **Approved**, unlocking child items.

### 4. Line Item Isolation (`sc_req_item`)
Each ordered item creates an independent child record on `sc_req_item` (e.g., `RITM0010405`).
- The item references its parent: `sc_req_item.request = REQ0010204`.
- The item's dedicated **Flow Designer flow** starts executing.
- Item-level approvals execute (e.g., Line Manager approval for the specific software license).

### 5. Multi-Tier Fulfillment Execution (`sc_task`)
The Flow Designer flow coordinates serial or parallel catalog tasks (`sc_task`) assigned to different operational groups:
- **Task 1 (Serial):** Network Operations provisions VPN account.
- **Task 2 (Parallel):** Desktop Support images and ships the physical laptop.
- **Task 3 (Parallel):** Asset Management records the asset tag in `alm_hardware`.

### 6. Closure & Customer Notification
When all fulfillment tasks reach **Closed Complete**:
1. The `sc_req_item` state automatically transitions to **Closed Complete**.
2. The `sc_req_item.stage` sets to **Complete**.
3. When all sibling RITMs under the parent REQ are closed, the parent `sc_request` transitions to **Closed Complete**.
4. An automated closure notification with delivery tracking and a CSAT survey is dispatched to the `requested_for` user.

---

## 4. Designing Backward from the User Goal

The most prevalent architectural failure in enterprise ServiceNow implementations is **Inside-Out Catalog Design**.

### Inside-Out (Anti-Pattern) vs. Outside-In (Best Practice)

| Dimension | Inside-Out (Anti-Pattern) | Outside-In (Enterprise Standard) |
| :--- | :--- | :--- |
| **Taxonomy Anchor** | IT organizational chart (*"Server Engineering", "Network L2"*) | User's business need (*"Software & Development Tools", "Workplace Access"*) |
| **Catalog Count** | 15+ micro-catalogs per department creating search confusion | 1–3 clear enterprise catalogs exposed via unified Employee Center |
| **Item Granularity** | 1 distinct item for 16GB RAM, 1 item for 32GB RAM, 1 item for US, 1 for UK | 1 unified "Standard Corporate Laptop" item with dynamic configuration variables |
| **Form Fields** | Requester asked for Server IP, Subnet mask, CI SysID, cost center | Requester selects environment type (*Dev/Prod*); system auto-derives cost center and network specs |
| **Language** | Technical jargon (*"Submit Provisioning Payload"*) | Clear business language (*"Request Developer Sandbox"*) |

```mermaid
flowchart TD
    subgraph AntiPattern["Inside-Out (Fails User Adoption)"]
        A1["IT Department Organigram"] --> B1["Department Queues as Categories"]
        B1 --> C1["Technical Jargon Forms"]
        C1 --> D1["Confused User Submits Incident Instead"]
    end

    subgraph BestPractice["Outside-In (User Goal Backward)"]
        A2["User Business Outcome ('I want to onboard an intern')"] --> B2["Intuitive Bundle / Order Guide"]
        B2 --> C2["Dynamic Simplified Form (Smart Defaults)"]
        C2 --> D2["Automated Backend Flow Dispatches to 5 Teams Silently"]
    end
```

---

## 5. Security & Visibility: User Criteria Architecture

Access control in the Service Catalog is governed by **User Criteria** (`user_criteria`), not standard platform Access Control Lists (ACLs). User Criteria evaluate requester attributes dynamically to show or hide Catalogs, Categories, and Catalog Items.

### Can Read / Cannot Read vs. Available For / Not Available For

In modern ServiceNow releases (Washington, Xanadu, Zurich), User Criteria fields are organized into two pairs:

1. **Available For (`sc_cat_item_user_criteria_mtom`):** Defines groups, roles, departments, locations, or companies that **can view and order** the item.
2. **Not Available For (`sc_cat_item_no_user_criteria_mtom`):** Explicitly **denies** access.

> [!IMPORTANT]
> **Evaluation Precedence Rule:** `Not Available For` (or `Cannot Read`) **ALWAYS overrides** `Available For` (or `Can Read`). If a user matches an Available For rule but also matches a Not Available For rule, access is strictly **denied**.

### Table Architecture for User Criteria Relationships

```
              ┌───────────────────────────┐
              │ User Criteria Definition  │
              │      [user_criteria]      │
              │  - Match Users            │
              │  - Match Groups           │
              │  - Match Roles            │
              │  - Match Advanced Script  │
              └─────────────┬─────────────┘
                            │
        ┌───────────────────┴───────────────────┐
        ▼                                       ▼
┌───────────────────────────────┐   ┌───────────────────────────────┐
│ sc_cat_item_user_criteria_mtom│   │sc_cat_item_no_user_criteria_..│
│      (Available For M2M)      │   │    (Not Available For M2M)    │
└───────────────┬───────────────┘   └───────────────┬───────────────┘
                │                                   │
                └─────────────────┬─────────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │       Catalog Item        │
                    │       [sc_cat_item]       │
                    └───────────────────────────┘
```

### Advanced Scripting in User Criteria

When standard criteria filters (e.g., location, department, role) are insufficient, toggle the **Advanced** checkbox on `user_criteria` to evaluate JavaScript. The script must return `true` to grant eligibility or `false` to deny.

```javascript
/**
 * User Criteria Advanced Script
 * Business Requirement: Available only to contractors active for > 30 days
 */
checkUserEligibility();

function checkUserEligibility() {
    // user_id is the globally injected sys_id of the currently logged-in user
    var grUser = new GlideRecord('sys_user');
    if (grUser.get(user_id)) {
        // Verify user is a contractor
        if (grUser.getValue('u_employment_type') !== 'contractor') {
            return false;
        }

        // Verify tenure > 30 days
        var hireDate = new GlideDateTime(grUser.getValue('u_start_date'));
        var now = new GlideDateTime();
        var diffMilliseconds = now.getNumericValue() - hireDate.getNumericValue();
        var daysActive = diffMilliseconds / (1000 * 60 * 60 * 24);

        return daysActive >= 30;
    }
    return false;
}
```

---

## 6. Step-by-Step PDI Implementation Guide: Enterprise Cloud Catalog

Let's build a clean, end-to-end catalog architecture in your Personal Developer Instance (PDI):
- **Catalog:** Global IT Services
- **Category:** Infrastructure & Cloud
- **Sub-category:** Developer Sandboxes
- **Catalog Item:** AWS Developer Sandbox Request
- **Security:** User Criteria restricted to Developers

```
[Catalog: Global IT Services]
       └── [Category: Infrastructure & Cloud]
                 └── [Subcategory: Developer Sandboxes]
                           └── [Catalog Item: AWS Developer Sandbox Request]
```

### Step 1: Create the Custom Catalog (`sc_catalog`)
1. In the Application Navigator, enter `sc_catalog.list` and press Enter.
2. Click **New**.
3. Fill in the fields:
   - **Title:** `Global IT Services`
   - **Internal Name:** `global_it_services`
   - **Manager:** Select your System Administrator account (`admin`).
   - **Desktop Image:** Attach a corporate branding icon.
   - **Description:** `Unified digital catalog for enterprise IT infrastructure, hardware, and engineering services.`
4. Click **Submit**.

### Step 2: Create Category and Subcategory Hierarchy (`sc_category`)
1. Navigate to **Service Catalog > Catalog Administration > Manage Categories**.
2. Click **New**.
3. Configure the primary category:
   - **Catalog:** `Global IT Services`
   - **Title:** `Infrastructure & Cloud`
   - **Order:** `100`
   - **Parent:** *[Leave Empty]*
4. Click **Save** (via form header context menu).
5. In the related list **Categories** (Subcategories), click **New**:
   - **Title:** `Developer Sandboxes`
   - **Order:** `10`
   - **Catalog:** Automatically populated as `Global IT Services`.
   - **Parent:** Automatically populated as `Infrastructure & Cloud`.
6. Click **Submit**.

### Step 3: Define User Criteria (`user_criteria`)
1. Navigate to **Service Catalog > Catalog Administration > User Criteria**.
2. Click **New**.
3. Configure the criteria:
   - **Name:** `Software Engineers & Architects`
   - **Roles:** Add `itil` or custom developer role `sn_developer`.
   - **Match All:** `true` (if checking multiple strict conditions).
4. Click **Submit**.

### Step 4: Associate Item with Category & User Criteria
1. Navigate to **Service Catalog > Catalog Definitions > Maintain Items**.
2. Click **New**.
3. Configure basic item metadata:
   - **Name:** `AWS Developer Sandbox Request`
   - **Catalogs:** `Global IT Services`
   - **Category:** `Developer Sandboxes`
   - **Workflow / Flow:** Select your Flow Designer fulfillment flow.
4. Right-click header and select **Save**.
5. Scroll down to the **Available For** related list:
   - Click **Edit...**
   - Move `Software Engineers & Architects` into the slushbucket right-hand column.
   - Click **Save**.

---

## 7. Common Pitfalls & Antipatterns

### 1. Creating Too Many Distinct Items Instead of Dynamic Variables
- **Mistake:** Creating "Request Mouse - Black", "Request Mouse - Grey", "Request Mouse - USB-C".
- **Remedy:** Create one "Standard Ergonomic Mouse" item with a dropdown variable for color and connection type. Use variable pricing if prices differ.

### 2. Confusing REQ and RITM in Flow Triggers
- **Mistake:** Triggering complex fulfillment flows on `sc_request` (REQ).
- **Remedy:** REQs are only shopping carts. If an order contains 3 items, REQ flow triggers once, but line items require distinct fulfillment. **Always attach fulfillment flows to `sc_req_item` (RITM)**.

### 3. Mismanaging User Criteria Inheritance
- **Mistake:** Assuming that setting User Criteria on a parent category automatically restricts all child items in every search context without testing.
- **Remedy:** Child items inherit category criteria *unless* explicitly overridden or made available globally via alternative categories. Always test visibility with an impersonated test user.

### 4. Over-complicating Approval Chains
- **Mistake:** Requiring 4 levels of managerial approvals for a $15 headset, causing fulfillment delays of 10 days.
- **Remedy:** Set up threshold-based governance: Auto-approve requests under $50; single-manager approval under $500; director approval above $500.

---

## 8. Real-World Enterprise Scenario

### The Problem
A Fortune 500 logistics firm suffered from low portal adoption: **74% of requests were submitted as generic Incidents** (*"I need access to Snowflake"* logged as P3 incidents). The service desk spent 450 hours per month manually reading incident descriptions, re-assigning them to engineering teams, or asking users for missing requirements.

### The Architectural Transformation
1. **Catalog Restructuring:** Consolidated 18 disjointed departmental catalogs into 2 clean portals: **Enterprise Employee Center** (business services) and **Technical Service Catalog** (engineering resources).
2. **Outside-In Taxonomies:** Created goal-oriented categories: *Data & Analytics Access*, *Developer Workstations*, *Communication Tools*.
3. **Automated Interceptor Record Producer:** Configured Search Context so typing *"Snowflake"* into the incident creation form displayed a prominent banner: *"Looking to request access? Use our automated Snowflake Access Request Form for same-day delivery."*
4. **Zero-Touch Fulfillment:** Linked the new Catalog Item directly via Flow Designer to an Azure AD / Okta spoke. 90% of requests were automatically validated against manager approval and provisioned within 4 minutes.

### The Metrics
- Incident volume dropped by **61%**.
- First-contact resolution time for access requests plummeted from **48 hours to 6 minutes**.
- Requester CSAT rose from **3.1/5 to 4.8/5**.

---

## 9. Interview & Exam Mastery (CIS-ITSM & CSA)

### Key Exam Questions & Model Answers

#### Q1: What is the relationship between `sc_request`, `sc_req_item`, and `sc_task`?
> **Answer:** `sc_request` is the container (shopping cart order) extending `task`. One `sc_request` can contain one or more `sc_req_item` (Requested Items) records. Each `sc_req_item` represents an individual catalog deliverable and initiates its own fulfillment flow. During fulfillment, the flow generates one or more `sc_task` (Catalog Tasks) to assign fulfillment work to specific resolver groups.

#### Q2: If a user satisfies an "Available For" criteria on a Catalog Item, but their department is listed in "Not Available For", can they see the item?
> **Answer:** No. In ServiceNow User Criteria evaluation, `Not Available For` (exclusion) always takes absolute precedence over `Available For` (inclusion). The user will not be able to view or submit the item.

#### Q3: Which table stores the actual questions/options presented to a user on a catalog form?
> **Answer:** `item_option_new` (Catalog Variable definition). The user's submitted runtime values are stored in `sc_item_option` and linked to the RITM through `sc_item_option_mtom`.

#### Q4: Why should fulfillment Flows be linked to `sc_req_item` instead of `sc_request`?
> **Answer:** A customer can check out multiple items in a single cart submission (e.g., a laptop, a monitor, and VPN software). Each item requires its own distinct lifecycle, approval steps, and fulfillment teams. Running flows on `sc_req_item` ensures independent lifecycle management and granular SLA tracking per item.
