# Reusable Architecture: Script Includes & The Configure vs. Customize Framework

Building scalable, maintainable ServiceNow ITSM solutions requires balancing high-performance reusable code with baseline upgradeability. **Script Includes** provide the modular object-oriented backbone for server-side logic and client-server communication via **GlideAjax**. Concurrently, applying the **Configure vs. Customize Decision Framework** ensures enterprise implementations remain agile without accumulating debilitating technical debt during platform upgrades.

---

## 1. Script Includes: Anatomy & Architecture

Script Includes are server-side JavaScript libraries stored in the `sys_script_include` table. They execute only when called by other scripts (Business Rules, Flow Designer actions, Scheduled Jobs, REST endpoints, or Client Scripts).

### The Three Types of Script Includes

| Category | Structure | Execution Context | Common Use Cases |
| :--- | :--- | :--- | :--- |
| **Class-Based (Object-Oriented)** | Uses Prototype pattern: `Class.create()` | Server-to-Server | Complex business domain models, incident state handlers, calculation engines. |
| **Function / On-Demand** | Standalone JavaScript function | Server-to-Server | Simple utility calculators, formatting strings, quick reference qualifiers. |
| **Client-Callable (GlideAjax)** | Extends `global.AbstractAjaxProcessor` | Client-to-Server via HTTP POST | Fetching server data asynchronously from browser forms without UI freezes. |

```
                                +-----------------------------+
                                |      Client Application     |
                                | (Workspace / Browser Form)  |
                                +-----------------------------+
                                               |
                                               | GlideAjax (HTTP POST)
                                               v
+--------------------------------------------------------------------------------------------+
|                                ServiceNow Server Runtime                                   |
|                                                                                            |
|   +------------------------------------+         +-------------------------------------+   |
|   |   Client-Callable Script Include   |         |      Domain Engine Script Include   |   |
|   |  (Extends AbstractAjaxProcessor)   | ------> |           (Class Prototype)         |   |
|   +------------------------------------+         +-------------------------------------+   |
|                                                                 |                          |
|                                                                 v                          |
|                                                  +-------------------------------------+   |
|                                                  |    Database Layer (GlideRecord)     |   |
|                                                  +-------------------------------------+   |
+--------------------------------------------------------------------------------------------+
```

---

## 2. Professional Client-Callable GlideAjax Implementation

When a client form requires server data, extending `AbstractAjaxProcessor` is the gold standard for secure, asynchronous communication.

### Server-Side: `ITSMIncidentAjaxUtil` (Script Include)
*Ensure `Client callable` checkbox is checked.*

```javascript
var ITSMIncidentAjaxUtil = Class.create();
ITSMIncidentAjaxUtil.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    /**
     * Retrieves caller information including VIP status, phone, email, and open tickets count.
     * @returns {string} JSON-stringified payload
     */
    getCallerSummary: function() {
        var result = {
            success: false,
            data: {}
        };

        var callerSysId = this.getParameter('sysparm_caller_id');
        if (!callerSysId) {
            result.error = 'Caller sys_id parameter missing';
            return JSON.stringify(result);
        }

        var userGr = new GlideRecordSecure('sys_user');
        if (userGr.get(callerSysId)) {
            result.success = true;
            result.data = {
                name: userGr.getValue('name'),
                email: userGr.getValue('email') || 'N/A',
                phone: userGr.getValue('phone') || userGr.getValue('mobile_phone') || 'N/A',
                department: userGr.department.getDisplayValue() || 'N/A',
                vip: userGr.getValue('vip') === '1'
            };

            // Query active open incidents for this caller
            var incCountGr = new GlideAggregate('incident');
            incCountGr.addQuery('caller_id', callerSysId);
            incCountGr.addQuery('active', true);
            incCountGr.addAggregate('COUNT');
            incCountGr.query();
            
            var openTickets = 0;
            if (incCountGr.next()) {
                openTickets = incCountGr.getAggregate('COUNT');
            }
            result.data.openIncidentCount = openTickets;
        } else {
            result.error = 'Caller record not found';
        }

        return JSON.stringify(result);
    },

    type: 'ITSMIncidentAjaxUtil'
});
```

> [!TIP]
> Notice the use of `GlideRecordSecure` above instead of `GlideRecord`. In client-callable Script Includes, `GlideRecordSecure` enforces record-level and field-level Access Control Lists (ACLs) matching the current user's security context.

### Client-Side: `onChange` Client Script on `caller_id`

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var ga = new GlideAjax('ITSMIncidentAjaxUtil');
    ga.addParam('sysparm_name', 'getCallerSummary');
    ga.addParam('sysparm_caller_id', newValue);

    ga.getXMLAnswer(function(answer) {
        if (!answer) {
            return;
        }

        try {
            var response = JSON.parse(answer);
            if (!response.success) {
                console.warn('GlideAjax error:', response.error);
                return;
            }

            var user = response.data;
            if (user.vip) {
                g_form.showFieldMsg('caller_id', 'VIP Caller: Expedited SLA handling applies.', 'error');
            } else {
                g_form.hideFieldMsg('caller_id', true);
            }

            if (user.openIncidentCount > 3) {
                g_form.addBannerMsg('Notice: This caller currently has ' + user.openIncidentCount + ' other active incidents open.');
            }
        } catch (e) {
            console.error('Failed to parse server response:', e);
        }
    });
}
```

---

## 3. Server-Side Modular Domain Architecture

Avoid writing repetitive business logic inside individual Business Rules. Instead, encapsulate logic in class-based Script Includes:

```javascript
var ITSMIncidentManager = Class.create();
ITSMIncidentManager.prototype = {
    initialize: function() {},

    /**
     * Evaluates whether an incident qualifies for Major Incident promotion
     * @param {GlideRecord} incGr - Incident record
     * @returns {boolean}
     */
    qualifiesForMajorIncident: function(incGr) {
        if (!incGr || !incGr.isValidRecord()) {
            return false;
        }
        
        // Priority 1 Critical with Business Critical CI
        if (incGr.getValue('priority') == '1') {
            return true;
        }

        // Priority 2 with high impact on mission critical business service
        if (incGr.getValue('priority') == '2' && incGr.cmdb_ci.bus_criticality == '1 - most critical') {
            return true;
        }

        return false;
    },

    type: 'ITSMIncidentManager'
};
```

---

## 4. The "Configure vs Customize" Decision Framework

A core responsibility of ServiceNow architects is preserving **Upgradeability**. When requirements arise, teams must deliberately decide between *Configuration* and *Customization*.

### Defining the Concepts

- **Configuration:** Leveraging out-of-the-box (OOTB) platform features without modifying baseline code artifacts.
  - Examples: UI Policies, Data Policies, Form Layout adjustments, Flow Designer flows, system properties, choice list additions.
  - **Upgrade Impact:** Minimal. ServiceNow upgrades automatically update platform internals while preserving your configurations.
- **Customization:** Altering baseline Out-of-the-Box records (such as baseline Business Rules, Script Includes, Client Scripts) or writing bespoke script logic that supersedes platform engines.
  - **Upgrade Impact:** Significant. When ServiceNow releases an upgrade, any baseline artifact that has a `sys_updated_by` modified by your organization is **skipped** by the upgrade engine to protect your changes.

```
                         [ Business Requirement Arrives ]
                                        |
                                        v
                    +---------------------------------------+
                    | Can OOTB Features fulfill requirement |
                    |   (Flows, Policies, System Props)?   |
                    +---------------------------------------+
                                   /         \
                             YES  /           \  NO
                                 v             v
                [ CONFIGURE NATIVELY ]    +---------------------------------------+
                (Upgrade-safe, Zero debt) | Can an extension point or child class|
                                          | be created WITHOUT editing baseline? |
                                          +---------------------------------------+
                                                         /         \
                                                   YES  /           \  NO
                                                       v             v
                                     [ EXTEND / HOOK ]       [ CUSTOMIZATION ]
                                     (Upgrade-safe)         * Document Rationale
                                                            * Follow Code Standards
                                                            * Tag Skipped Artifacts
```

---

## 5. Architectural Comparison: Configuration vs Customization

| Evaluation Metric | Configuration | Extension / Safe Customization | Hard Customization (Modifying OOTB) |
| :--- | :--- | :--- | :--- |
| **Initial Implementation Effort** | Lowest | Medium | High |
| **Maintenance Burden** | Handled by ServiceNow patches | Low | High (Manual upgrade reconciliation) |
| **Upgrade Engine Handling** | Merged seamlessly | Merged seamlessly | **Skipped** (Added to Upgrade Center review queue) |
| **Performance Overhead** | Optimized at C++/Java platform layer | High (Vetted JavaScript) | Variable (Risk of unindexed queries, recursion) |
| **Skill Required** | Certified System Administrator | Certified Implementation Specialist | Senior Technical Architect |

---

## 6. Keeping Custom Code Maintainable: The Golden Rules

When custom code is inevitable, follow these architectural principles:

1. **Never Edit Baseline OOTB Script Includes Directly:**
   If you need to change behavior in an OOTB class like `TaskUtils`, create a custom Script Include `CustomTaskUtils` that extends `TaskUtils`, and override only the specific method.
2. **Defensive Coding & Null Checks:** Always verify that GlideRecords and parameters exist before accessing properties:
   ```javascript
   if (incGr && incGr.isValidRecord() && !gs.nil(incGr.caller_id)) { ... }
   ```
3. **Use Scoped Applications or Update Set Naming Standards:**
   Isolate custom logic in dedicated Application Scopes (`x_company_itsm`) or enforce consistent naming conventions (e.g., prefixing custom Script Includes with company codes: `ACME_IncidentUtils`).
4. **Parameterize Hard-Coded Values in System Properties (`sys_properties`):**
   Never hardcode SysIDs, group names, or threshold thresholds in scripts. Read them via `gs.getProperty('acme.itsm.threshold_limit')`.

---

## 7. Technical Interview Questions & Scenario Solutions

### Q1: What happens during a ServiceNow family upgrade if you have customized an Out-of-the-Box Script Include?
**Answer:**
During an upgrade, the ServiceNow Upgrade Engine compares the checksum and update history of every record. If an OOTB record's `sys_updated_by` is not `system` or has customer update set records linked to it, the engine flags it as **Customer Modified** and skips updating it. The system continues running the customer's version, potentially missing critical security patches, bug fixes, and new features, which must then be manually reconciled in the **Upgrade Center**.

### Q2: What is the purpose of extending `AbstractAjaxProcessor` when writing a Script Include?
**Answer:**
`AbstractAjaxProcessor` provides the built-in HTTP request parsing and response building machinery for the platform. It automatically exposes public methods in the Script Include to client-side `GlideAjax` calls, parses query parameters via `this.getParameter()`, and formats XML/JSON responses via `this.newItem()` or answer payloads.

### Q3: When should an architect reject a customization request and advocate for configuration?
**Answer:**
Whenever the business requirement seeks to alter standard core ITIL lifecycle flows (e.g., bypassing standard Incident states, creating non-standard approval steps outside Flow Designer, or overriding default SLA calculations with custom script loops). Architects should demonstrate how baseline configuration achieves 90%+ of the business objective with zero upgrade debt, reduced TCO (Total Cost of Ownership), and native ServiceNow supportability.
