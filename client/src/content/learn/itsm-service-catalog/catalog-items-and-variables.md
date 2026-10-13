# Catalog Items, Variables, and Client Logic

## 1. Executive Overview: The Mechanics of Catalog Items

A **Catalog Item** (`sc_cat_item`) represents any individual good, service, software license, or access right that can be requested through the ServiceNow Service Catalog. When a user requests an item, they complete a dynamic form composed of **Variables** (`item_option_new`). 

Behind the scenes, Catalog Items are governed by a complex layer of client-side logic (**Catalog Client Scripts** and **Catalog UI Policies**) to ensure clean data validation, and modular structures (**Variable Sets**) to eliminate code duplication across the enterprise.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CATALOG ITEM (sc_cat_item)                      │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                 VARIABLE SETS (Single / Multi-Row)             │   │
│   │  ┌──────────────┐ ┌──────────────┐ ┌─────────────────────────┐ │   │
│   │  │ Requester Info│ │ Hardware Opt │ │ Software Entitlements   │ │   │
│   │  └──────────────┘ └──────────────┘ └─────────────────────────┘ │   │
│   └────────────────────────────────┬───────────────────────────────┘   │
│                                    │                                   │
│   ┌────────────────────────────────▼───────────────────────────────┐   │
│   │                   ITEM VARIABLES (item_option_new)             │   │
│   │  - Question text, mandatory rules, reference qualifiers        │   │
│   └────────────────────────────────┬───────────────────────────────┘   │
│                                    │ Regulated By                      │
│   ┌────────────────────────────────▼───────────────────────────────┐   │
│   │                      CLIENT-SIDE LOGIC                         │   │
│   │  - Catalog UI Policies (No-code visibility, read-only, mandate)│   │
│   │  - Catalog Client Scripts (onChange, onLoad, onSubmit)         │   │
│   │  - GlideAjax (Asynchronous server data retrieval)              │   │
│   └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Catalog Variable Types & Enterprise Specifications

ServiceNow provides more than 25 variable types. Selecting the correct type determines data integrity, reporting capability, and user experience.

### Master Catalog Variable Reference Table

| Variable Type | Type Code | Description & Use Case | Key Configuration Attributes |
| :--- | :--- | :--- | :--- |
| **Single Line Text** | `6` | Short text entry (e.g., hostname, cost center code, project ID). | `max_length`, `regex` validation |
| **Multi-Line Text** | `2` | Paragraph or justification comments. | `max_length` |
| **Select Box** | `5` | Single selection dropdown menu from static question choices. | Configured via **Question Choices** (`question_choice`) |
| **Multiple Choice** | `3` | Radio buttons displaying 2–5 choices simultaneously on screen. | Ideal for boolean or low-choice queries |
| **Reference** | `8` | Foreign-key lookup against platform tables (e.g., `sys_user`, `cmdb_ci`). | `reference` table, `reference_qual` (Ref Qualifiers) |
| **Lookup Select Box** | `18` | Dropdown populated dynamically from table rows rather than static choices. | `lookup_table`, `lookup_value`, `lookup_label` |
| **Lookup Multiple Choice**| `22`| Radio buttons populated dynamically from database table rows. | `lookup_table`, `lookup_value` |
| **Date / Date/Time** | `9` / `10` | Calendar picker enforcing platform ISO date formatting. | Dynamic default (`javascript:gs.now()`) |
| **Checkbox** | `7` | Boolean flag. Adjacent checkboxes automatically group into a single block. | Variable layout container |
| **Yes / No** | `1` | Dropdown with Yes / No options storing integer boolean values (`1`/`0`). | Standard binary input |
| **Container Start / Split / End**| `19`, `20`, `24` | Structural layout elements creating 2-column or 3-column form layouts. | Form formatting without storing values |
| **Custom / Macro** | `14` | Injects a Service Portal Widget or UI Macro directly into the form. | `macro`, `widget` references |
| **Attachment** | `33` | Direct file uploader for requirements, invoices, or approvals. | Enforces mandatory file attachment |
| **Rich Text Label** | `26` | Formatted HTML instruction block, alert banner, or disclaimer. | Rich text editor (HTML/CSS) |

---

## 3. Variable Sets: Single-Row vs. Multi-Row (MRVS)

Organizations should **never duplicate identical variables** across dozens of items. Instead, bundle them into reusable containers called **Variable Sets** (`item_option_new_set`).

```mermaid
flowchart TD
    subgraph VS["Variable Set: Standard Requester Information"]
        V1["Requested For (Reference sys_user)"]
        V2["Department (Read-only string)"]
        V3["Manager (Reference sys_user)"]
        V4["Shipping Location (Reference cmn_location)"]
    end

    VS --> Item1["Laptop Replacement Request"]
    VS --> Item2["VPN Remote Access Request"]
    VS --> Item3["Corporate Credit Card Request"]
```

### Single-Row Variable Set (Standard)
A standard Variable Set groups related fields (e.g., *Employee Contact Details*, *Delivery Address*, *Cost Allocation*) into a single logical block reusable across hundreds of items. Adding a new field to the Variable Set automatically updates all associated Catalog Items.

### Multi-Row Variable Set (MRVS)
Introduced to capture dynamic arrays of structured tabular records within a single catalog submission (e.g., requesting 5 different software licenses or adding multiple secondary users to a distribution list).

- Stored internally as a **JSON array string** on the RITM.
- Allows requesters to add, edit, and remove row entries dynamically in a grid modal.

```
[
  {"software_name": "Microsoft Visio", "license_tier": "Pro", "quantity": "1"},
  {"software_name": "Adobe Acrobat", "license_tier": "Standard", "quantity": "3"}
]
```

#### Parsing Multi-Row Variable Sets in Flow Designer / Script
```javascript
// Accessing MRVS JSON string from Requested Item in server-side script
var mrvsJsonString = current.variables.software_licenses_table; 
var licenseList = JSON.parse(mrvsJsonString);

for (var i = 0; i < licenseList.length; i++) {
    var row = licenseList[i];
    gs.info('Software: ' + row.software_name + ' | Qty: ' + row.quantity);
}
```

---

## 4. Client-Side Control: Catalog UI Policies vs. Catalog Client Scripts

ServiceNow provides two distinct mechanisms for making catalog forms interactive and validated in real time.

```
                  ┌─────────────────────────────────────────┐
                  │    Catalog Client Control Decision      │
                  └────────────────────┬────────────────────┘
                                       │
            ┌──────────────────────────┴──────────────────────────┐
            ▼                                                     ▼
┌───────────────────────────────┐             ┌───────────────────────────────┐
│     Catalog UI Policy         │             │    Catalog Client Script      │
│  - No-Code / Low-Code         │             │  - JavaScript API Required    │
│  - Mandatory, Visible, Read-Only│           │  - GlideAjax Async Server Calls│
│  - Declarative conditions     │             │  - Complex Regex / Validation │
│  - Evaluates first on client  │             │  - Runs onLoad, onChange, etc.│
└───────────────────────────────┘             └───────────────────────────────┘
```

### Catalog UI Policies (`catalog_ui_policy`)
- **Primary Purpose:** Declarative, no-code control of field visibility (`Visible`), mandatory enforcement (`Mandatory`), and edit restrictions (`Read-Only`).
- **Best Practice:** **Always prefer Catalog UI Policies over Client Scripts** when the requirement is simply showing/hiding fields based on condition logic. UI policies execute faster and require zero script maintenance.
- **Key Flags:**
  - **Applies on Catalog Item view:** Runs when configuring the item on Service Portal / Employee Center.
  - **Applies on Requested Items:** Keeps policies active when fulfillers view the `sc_req_item` record.
  - **Applies on Catalog Tasks:** Keeps policies active on `sc_task` forms.
  - **Reverse if false:** Automatically restores previous field states if conditions no longer match.

### Catalog Client Scripts (`catalog_script_client`)
- **Primary Purpose:** Programmatic logic, complex data transformations, asynchronous server lookups via `GlideAjax`, and input masking.
- **Execution Types:**
  - `onLoad`: Executes when the form finishes rendering in the browser.
  - `onChange`: Executes when a specific variable's value changes.
  - `onSubmit`: Executes when the user clicks **Order Now** or **Submit** (ideal for aborting submission on invalid data).

---

## 5. Enterprise Scripting Patterns: GlideAjax & Real-Time Lookups

> [!WARNING]
> **Anti-Pattern Alert:** Never use synchronous `g_form.getReference()` with a callback, and **never use client-side GlideRecord (`new GlideRecord`)** in Service Portal. Client GlideRecord is blocked or severely degrades browser performance. **Always use asynchronous GlideAjax**.

### Step 1: Create the Server-Side Script Include
- **Name:** `CatalogUserDataAjax`
- **Client callable:** `true`
- **Application Scope:** Global (or scoped application)

```javascript
var CatalogUserDataAjax = Class.create();
CatalogUserDataAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    /**
     * Retrieves user profile attributes for auto-populating catalog variables
     * @returns {string} JSON-encoded user metadata
     */
    getUserDetails: function() {
        var userId = this.getParameter('sysparm_user_id');
        var result = {
            found: false,
            department: '',
            department_id: '',
            manager: '',
            manager_id: '',
            location: '',
            location_id: '',
            vip: false
        };

        if (!userId) {
            return JSON.stringify(result);
        }

        var grUser = new GlideRecord('sys_user');
        if (grUser.get(userId)) {
            result.found = true;
            result.department = grUser.department.getDisplayValue();
            result.department_id = grUser.getValue('department');
            result.manager = grUser.manager.getDisplayValue();
            result.manager_id = grUser.getValue('manager');
            result.location = grUser.location.getDisplayValue();
            result.location_id = grUser.getValue('location');
            result.vip = (grUser.getValue('vip') === '1' || grUser.getValue('vip') === true);
        }

        return JSON.stringify(result);
    },

    type: 'CatalogUserDataAjax'
});
```

### Step 2: Implement the Catalog Client Script (onChange of `requested_for`)
- **Type:** `onChange`
- **Variable Name:** `requested_for`
- **UI Type:** `All` (Service Portal and Desktop)

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    // Call server asynchronously via GlideAjax
    var ga = new GlideAjax('CatalogUserDataAjax');
    ga.addParam('sysparm_name', 'getUserDetails');
    ga.addParam('sysparm_user_id', newValue);

    ga.getXMLAnswer(function(response) {
        if (!response) {
            return;
        }

        var data = JSON.parse(response);
        if (data.found) {
            // Populate dependent read-only variables
            g_form.setValue('department', data.department_id, data.department);
            g_form.setValue('manager', data.manager_id, data.manager);
            g_form.setValue('office_location', data.location_id, data.location);

            // Display VIP alert banner if user is executive
            if (data.vip) {
                g_form.addInfoMessage('VIP Priority Fulfillment Protocol Activated.');
            }
        }
    });
}
```

---

## 6. Step-by-Step PDI Configuration Guide: Standard Corporate Laptop Request

Let us configure an end-to-end Catalog Item in your ServiceNow instance with variables, layout containers, and dynamic UI policies.

```
┌────────────────────────────────────────────────────────┐
│        Standard Corporate Laptop Request Form          │
│                                                        │
│  [Container Start: Requester Details (2-Column)]       │
│  Requested For: [ John Doe (Lookup) ]   Manager: [ Jane Smith (RO) ]   │
│  Department:    [ IT Engineering (RO)]  Location:[ Austin, TX (RO) ]   │
│  [Container End]                                       │
│                                                        │
│  [Container Start: Equipment Options]                  │
│  Model Tier:    (o) Standard [+$0]  ( ) Developer [+$450]              │
│  Extra Monitor: [X] Yes                                │
│  Monitor Specs: [ 32-inch 4K Dual HDMI ] (Conditionally Visible)       │
│  [Container End]                                       │
└────────────────────────────────────────────────────────┘
```

### Step 1: Create the Catalog Item (`sc_cat_item`)
1. In the Application Navigator, go to **Service Catalog > Catalog Definitions > Maintain Items**.
2. Click **New**.
3. Fill out the core form fields:
   - **Name:** `Standard Corporate Laptop`
   - **Catalogs:** `Service Catalog`
   - **Category:** `Hardware > Computers`
   - **Short Description:** `Request high-performance corporate laptops for office or remote work.`
   - **Price:** `$1,200.00`
   - **Flow:** Select your laptop fulfillment flow (or `Service Catalog Request`).
4. Click **Submit** (or right-click header -> **Save**).

### Step 2: Create Variable Layout & Fields
Under the **Variables** related list, create the following variables in order:

1. **Container Start:**
   - **Type:** `Container Start` (19)
   - **Order:** `100`
   - **Layout:** `2 Columns Wide, alternating sides`
   - **Label:** `Employee Information`

2. **Variable: Requested For:**
   - **Type:** `Reference` (8)
   - **Question:** `Requested For`
   - **Name:** `requested_for`
   - **Reference:** `sys_user`
   - **Default Value:** `javascript:gs.getUserID()`
   - **Mandatory:** `true`
   - **Order:** `110`

3. **Variable: Department:**
   - **Type:** `Reference` (8)
   - **Question:** `Department`
   - **Name:** `department`
   - **Reference:** `cmn_department`
   - **Read Only:** `true`
   - **Order:** `120`

4. **Container Split & End:**
   - Create a `Container Split` at Order `125`.
   - Create a `Container End` at Order `150`.

5. **Variable: Laptop Specification (Select Box):**
   - **Type:** `Select Box` (5)
   - **Question:** `Select Performance Tier`
   - **Name:** `laptop_tier`
   - **Mandatory:** `true`
   - **Order:** `200`
   - **Choices (under Question Choices related list):**
     - Text: `Standard Office (16GB RAM, 512GB SSD)` | Value: `standard` | Price: `$0`
     - Text: `Developer Powerhouse (32GB RAM, 1TB SSD)` | Value: `developer` | Price: `$450`

6. **Variable: Needs External Monitor (Checkbox):**
   - **Type:** `Checkbox` (7)
   - **Question:** `Request Additional External Monitor`
   - **Name:** `needs_external_monitor`
   - **Order:** `210`

7. **Variable: Monitor Size (Select Box):**
   - **Type:** `Select Box` (5)
   - **Question:** `Monitor Specifications`
   - **Name:** `monitor_specs`
   - **Order:** `220`
   - **Choices:**
     - Text: `27-inch QHD Ergonomic Display` | Value: `27_qhd`
     - Text: `32-inch 4K UltraSharp Display` | Value: `32_4k`

### Step 3: Implement Dynamic Catalog UI Policy
Now configure the UI policy so `monitor_specs` only appears when `needs_external_monitor` is checked:

1. On the `sc_cat_item` record, scroll down to the **Catalog UI Policies** related list and click **New**.
2. Configure the policy header:
   - **Short Description:** `Show Monitor Specs when Monitor is Requested`
   - **Applies on Catalog Item view:** `Checked`
   - **Applies on Requested Items:** `Checked`
   - **Applies on Catalog Tasks:** `Checked`
   - **Reverse if false:** `Checked`
3. In the **Conditions** builder:
   - Select: `needs_external_monitor` `is` `true`
4. Right-click header and select **Save**.
5. In the **Catalog UI Policy Actions** related list, click **New**:
   - **Variable Name:** `monitor_specs`
   - **Visible:** `True`
   - **Mandatory:** `True`
   - **Read Only:** `Leave alone`
6. Click **Submit**.

---

## 7. Form Layout & Architecture Best Practices

```
┌────────────────────────────────────────────────────────┐
│              CONTAINER LAYOUT MATRIX                  │
│                                                        │
│  Container Start (2 Columns alternating)               │
│  ├─ Column 1: Variable A (Order 100)                   │
│  ├─ Column 2: Variable B (Order 110)                   │
│  Container Split (Order 115)                           │
│  ├─ Column 1: Variable C (Order 120)                   │
│  ├─ Column 2: Variable D (Order 130)                   │
│  Container End (Order 140)                             │
└────────────────────────────────────────────────────────┘
```

1. **Space Order Numbers by 10 or 100:** Always use increments of 10 or 100 (`100`, `110`, `120`) so future variables can be inserted without renumbering the entire form.
2. **Close Every Container:** Every `Container Start` MUST have a matching `Container End`. Unclosed containers cause severe visual rendering distortions in Employee Center.
3. **Reference Qualifiers for Scoped Security:** Always add reference qualifiers to `sys_user` lookups (e.g., `active=true^company=javascript:gs.getUser().getCompanyID()`) to prevent exposing external contractors or inactive accounts.
4. **Use Variable Sets for Common Questions:** If a question is asked on more than 2 catalog items, move it to a Variable Set immediately.

---

## 8. Common Pitfalls & Antipatterns

### 1. Hardcoding sys_id Values in Client Scripts
- **Pitfall:** `if (g_form.getValue('department') == '221db1920a0a0b59001...')`
- **Consequence:** Breaks immediately when promoted to Test or Production instances where sys_ids differ.
- **Fix:** Store identifiers in System Properties (`sys_properties`) or query by clean system codes.

### 2. Using synchronous GlideRecord in Catalog Client Scripts
- **Pitfall:** `var gr = new GlideRecord('sys_user'); gr.get(userId);` in client script.
- **Consequence:** Freezes the user's browser, triggers high latency warnings, and fails completely in modern Mobile/Portal environments.
- **Fix:** Always use `GlideAjax` with `AbstractAjaxProcessor`.

### 3. Setting Fields Mandatory via Client Script instead of UI Policy
- **Pitfall:** Using `g_form.setMandatory('field', true)` inside an onChange script.
- **Consequence:** If the user changes inputs back, the mandatory state does not automatically revert unless manually scripted in both directions.
- **Fix:** Use a **Catalog UI Policy** with `Reverse if false = true`.

---

## 9. Interview & Exam Mastery (CIS-ITSM & CAD)

### Q1: What is the difference between a Single-Row Variable Set and a Multi-Row Variable Set (MRVS)?
> **Answer:** A Single-Row Variable Set captures a single collection of individual fields reusable across multiple catalog items. A Multi-Row Variable Set captures dynamic tabular data as an array of rows (stored in JSON format), allowing the user to add multiple entries (e.g., requesting multiple hardware items or software licenses within a single form).

### Q2: Why should you use `g_form.setValue('var_name', sys_id, display_value)` with three parameters on Reference variables in Service Portal?
> **Answer:** Supplying both the `sys_id` and the `display_value` prevents the client browser from having to initiate a secondary synchronous roundtrip call to the server to look up the display text. This optimizes portal rendering speed and eliminates UI lag.

### Q3: What happens if a Catalog UI Policy and a Catalog Client Script modify the same variable on form load?
> **Answer:** The Catalog Client Script executes first during `onLoad`, followed by the Catalog UI Policy. Because UI Policies evaluate after client scripts, the UI Policy will overwrite any conflicting properties (such as visibility or mandatory status) set by the client script.

### Q4: How are catalog variables stored in the database when an item is ordered?
> **Answer:** The variable definitions are stored in `item_option_new`. When submitted, the runtime responses are stored in `sc_item_option` (holding the actual value) and mapped to the Requested Item (`sc_req_item`) via the many-to-many relationship table `sc_item_option_mtom`.
