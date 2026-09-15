## Hands-On Lab: Script Includes & GlideAjax

Welcome to the **Script Includes & GlideAjax** lab! In this lab, you will build production-grade, object-oriented server scripts and asynchronous client-server integrations using a ServiceNow Personal Developer Instance (PDI).

---

### 🛠️ Scenario 1: Asynchronous User Information Auto-Populator (GlideAjax)

**Real-World Context:** Service Desk agents need caller metadata (Department, Mobile Phone, and VIP status) loaded onto the Incident form instantly when a Caller is selected, without freezing the browser or incurring synchronous payload overhead.

**Step-by-Step Instructions:**

1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `CADUserLookupAjax`
   - **Client callable:** Checked (`true`)
   - **Accessible from:** `All application scopes`
   - **Script:**
     ```javascript
     var CADUserLookupAjax = Class.create();
     CADUserLookupAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

         getUserDetails: function() {
             var userId = this.getParameter('sysparm_user_id');
             var result = {
                 found: false,
                 phone: '',
                 department: '',
                 isVIP: false
             };

             if (!userId) {
                 return JSON.stringify(result);
             }

             var grUser = new GlideRecord('sys_user');
             if (grUser.get(userId)) {
                 result.found = true;
                 result.phone = grUser.getValue('phone') || grUser.getValue('mobile_phone') || 'N/A';
                 result.department = grUser.department.getDisplayValue() || 'None';
                 result.isVIP = grUser.getValue('vip') == '1' || grUser.vip == true;
             }

             return JSON.stringify(result);
         },

         type: 'CADUserLookupAjax'
     });
     ```

3. Click **Submit**.
4. Navigate to **System Definition > Client Scripts** and click **New**.
5. Configure the Client Script:
   - **Name:** `Populate Caller Details via Ajax`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Caller`
   - **Script:**
     ```javascript
     function onChange(control, oldValue, newValue, isLoading, isTemplate) {
         if (isLoading || !newValue) {
             return;
         }

         var ga = new GlideAjax('CADUserLookupAjax');
         ga.addParam('sysparm_name', 'getUserDetails');
         ga.addParam('sysparm_user_id', newValue);
         ga.getXMLAnswer(function(response) {
             if (!response) return;

             var data = JSON.parse(response);
             if (data.found) {
                 var infoMsg = 'Caller Department: ' + data.department + ' | Phone: ' + data.phone;
                 g_form.showFieldMsg('caller_id', infoMsg, 'info');

                 if (data.isVIP) {
                     g_form.showFieldMsg('caller_id', 'ATTENTION: This user is a designated VIP!', 'error');
                 }
             }
         });
     }
     ```

6. Click **Submit**.
7. **Verify:** Open any existing Incident. Change the **Caller** to `Fred Luddy` or `Abraham Lincoln`. Notice that the department, phone number, and VIP alert appear asynchronously below the Caller field without any browser lag.

---

### 🛠️ Scenario 2: Reusable Validation Utility for Business Rules

**Real-World Context:** Company governance requires that Critical (Priority 1) incidents can only be assigned to engineers who are active members of the selected Assignment Group. You will create a reusable class-based Script Include that can be leveraged across Incident, Problem, and Change Management.

**Step-by-Step Instructions:**

1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `AssignmentValidationUtils`
   - **Client callable:** Unchecked (`false`)
   - **Script:**
     ```javascript
     var AssignmentValidationUtils = Class.create();
     AssignmentValidationUtils.prototype = {
         initialize: function() {},

         /**
          * Validates whether a user belongs to a specific group
          * @param {string} userId - sys_id of sys_user
          * @param {string} groupId - sys_id of sys_user_group
          * @returns {boolean}
          */
         isMemberOfGroup: function(userId, groupId) {
             if (!userId || !groupId) {
                 return false;
             }

             var grMember = new GlideRecord('sys_user_grmember');
             grMember.addQuery('user', userId);
             grMember.addQuery('group', groupId);
             grMember.setLimit(1);
             grMember.query();

             return grMember.hasNext();
         },

         type: 'AssignmentValidationUtils'
     };
     ```

3. Click **Submit**.
4. Navigate to **System Definition > Business Rules** and click **New**.
5. Configure the Business Rule:
   - **Name:** `Validate P1 Assignee Group Membership`
   - **Table:** `Incident [incident]`
   - **Advanced:** Checked
   - **When to run:**
     - **When:** `before`
     - **Insert:** Checked
     - **Update:** Checked
     - **Filter Conditions:** `Priority [is] [1 - Critical]` AND `Assigned to [is not empty]` AND `Assignment group [is not empty]`
   - **Advanced Script:**
     ```javascript
     (function executeRule(current, previous /*null when async*/) {
         var assignUtil = new AssignmentValidationUtils();
         var isMember = assignUtil.isMemberOfGroup(current.getValue('assigned_to'), current.getValue('assignment_group'));

         if (!isMember) {
             gs.addErrorMessage('Cannot save: The selected Assigned To user does not belong to the selected Assignment Group.');
             current.setAbortAction(true);
         }
     })(current, previous);
     ```

6. Click **Submit**.
7. **Verify:** Open an Incident. Set **Priority** to `1 - Critical`. Select `Software` as the Assignment Group and pick an Assigned To user who belongs to `Hardware` (e.g., `Beth Anglin`). Click **Save**. The submission is rejected with an error banner, protecting data integrity.

---

### 🛠️ Scenario 3: Standalone On-Demand Script Include (Business Days Due Date Calculator)

**Real-World Context:** Business requirements dictate that default incident resolution due dates must be calculated by advancing exactly three standard business days from creation, excluding weekends. You will implement a standalone on-demand function Script Include.

**Step-by-Step Instructions:**

1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `calculateBusinessDaysAhead` *(Must exactly match the function name)*
   - **Client callable:** Unchecked (`false`)
   - **Script:**
     ```javascript
     function calculateBusinessDaysAhead(startDateGdt, daysToAdd) {
         var gdt = new GlideDateTime(startDateGdt);
         var addedDays = 0;

         while (addedDays < daysToAdd) {
             gdt.addDaysLocalTime(1);
             var dayOfWeek = gdt.getDayOfWeekLocalTime();
             // 1 = Monday, 5 = Friday, 6 = Saturday, 7 = Sunday
             if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                 addedDays++;
             }
         }

         return gdt.getValue();
     }
     ```

3. Click **Submit**.
4. Navigate to **System Definition > Business Rules** and click **New**.
5. Configure the Business Rule:
   - **Name:** `Set Default 3-Day Business Due Date`
   - **Table:** `Incident [incident]`
   - **Advanced:** Checked
   - **When to run:**
     - **When:** `before`
     - **Insert:** Checked
     - **Filter Conditions:** `Due date [is empty]`
   - **Advanced Script:**
     ```javascript
     (function executeRule(current, previous /*null when async*/) {
         var targetDate = calculateBusinessDaysAhead(new GlideDateTime(), 3);
         current.setValue('due_date', targetDate);
     })(current, previous);
     ```

6. Click **Submit**.
7. **Verify:** Navigate to **Incident > Create New**. Fill out required fields leaving **Due date** blank, then click **Submit**. Re-open the created incident and verify that the **Due date** is populated exactly three business days ahead.

---

### 🛠️ Scenario 4: Returning Multi-Record JSON Arrays via GlideAjax

**Real-World Context:** When an agent selects a Configuration Item (CI) on an Incident, they need to be informed of all *other* active incidents currently impacting that same CI to eliminate duplicate triage effort.

**Step-by-Step Instructions:**

1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `CIActiveIncidentsAjax`
   - **Client callable:** Checked (`true`)
   - **Script:**
     ```javascript
     var CIActiveIncidentsAjax = Class.create();
     CIActiveIncidentsAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

         getOpenIncidents: function() {
             var ciId = this.getParameter('sysparm_ci_id');
             var currentIncId = this.getParameter('sysparm_current_inc');
             var results = [];

             if (!ciId) {
                 return JSON.stringify(results);
             }

             var grInc = new GlideRecord('incident');
             grInc.addQuery('cmdb_ci', ciId);
             grInc.addActiveQuery();
             if (currentIncId) {
                 grInc.addQuery('sys_id', '!=', currentIncId);
             }
             grInc.orderByDesc('priority');
             grInc.setLimit(5);
             grInc.query();

             while (grInc.next()) {
                 results.push({
                     number: grInc.getValue('number'),
                     priority: grInc.getDisplayValue('priority'),
                     short_description: grInc.getValue('short_description')
                 });
             }

             return JSON.stringify(results);
         },

         type: 'CIActiveIncidentsAjax'
     });
     ```

3. Click **Submit**.
4. Navigate to **System Definition > Client Scripts** and click **New**.
5. Configure the Client Script:
   - **Name:** `Check Concurrent Active CI Incidents`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Configuration item`
   - **Script:**
     ```javascript
     function onChange(control, oldValue, newValue, isLoading, isTemplate) {
         if (isLoading || !newValue) {
             return;
         }

         var ga = new GlideAjax('CIActiveIncidentsAjax');
         ga.addParam('sysparm_name', 'getOpenIncidents');
         ga.addParam('sysparm_ci_id', newValue);
         ga.addParam('sysparm_current_inc', g_form.getUniqueValue());
         ga.getXMLAnswer(function(response) {
             if (!response) return;

             var incidents = JSON.parse(response);
             if (incidents.length > 0) {
                 var msg = 'Warning: ' + incidents.length + ' other active incident(s) exist for this CI: ';
                 for (var i = 0; i < incidents.length; i++) {
                     msg += '[' + incidents[i].number + ' (' + incidents[i].priority + ')] ';
                 }
                 g_form.showFieldMsg('cmdb_ci', msg, 'error');
             }
         });
     }
     ```

6. Click **Submit**.
7. **Verify:** Open an Incident, select a CI that has other open incidents (such as `SAP Enterprise Services` or `PS Network-NYC`). Observe an instant list of duplicate active tickets shown in a field message.

---

### 🛠️ Scenario 5: Service Catalog GlideAjax Validation

**Real-World Context:** In a Service Catalog item where users request hardware replacement, the user inputs an **Asset Tag**. You must asynchronously validate via GlideAjax that the Asset Tag exists in the Hardware Assets table (`alm_hardware`) and is currently in use. If invalid, the field must be cleared and an error displayed before submission.

**Step-by-Step Instructions:**

1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `CatalogAssetValidator`
   - **Client callable:** Checked (`true`)
   - **Script:**
     ```javascript
     var CatalogAssetValidator = Class.create();
     CatalogAssetValidator.prototype = Object.extendsObject(AbstractAjaxProcessor, {

         validateAsset: function() {
             var tag = this.getParameter('sysparm_asset_tag');
             var response = {
                 valid: false,
                 model: '',
                 status: ''
             };

             if (!tag) {
                 return JSON.stringify(response);
             }

             var grAsset = new GlideRecord('alm_hardware');
             grAsset.addQuery('asset_tag', tag.trim());
             grAsset.setLimit(1);
             grAsset.query();

             if (grAsset.next()) {
                 response.valid = true;
                 response.model = grAsset.model.getDisplayValue() || 'Hardware Device';
                 response.status = grAsset.install_status.getDisplayValue() || 'Unknown';
             }

             return JSON.stringify(response);
         },

         type: 'CatalogAssetValidator'
     });
     ```

3. Click **Submit**.
4. Navigate to **Service Catalog > Catalog Definitions > Maintain Items**.
5. Select an existing Catalog Item (e.g., `Sample Item` or `Standard Laptop`) or create a test item with a Single Line Text variable named `asset_tag`.
6. Scroll down to the **Catalog Client Scripts** related list and click **New**.
7. Configure the Catalog Client Script:
   - **Name:** `Validate Asset Tag onChange`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Variable name:** `asset_tag`
   - **Script:**
     ```javascript
     function onChange(control, oldValue, newValue, isLoading, isTemplate) {
         if (isLoading || !newValue) {
             return;
         }

         var ga = new GlideAjax('CatalogAssetValidator');
         ga.addParam('sysparm_name', 'validateAsset');
         ga.addParam('sysparm_asset_tag', newValue);
         ga.getXMLAnswer(function(answer) {
             if (!answer) return;

             var res = JSON.parse(answer);
             if (res.valid) {
                 g_form.showFieldMsg('asset_tag', 'Validated: ' + res.model + ' (Status: ' + res.status + ')', 'info');
             } else {
                 g_form.showFieldMsg('asset_tag', 'Invalid Asset Tag. Please check the serial sticker and re-enter.', 'error');
                 g_form.setValue('asset_tag', '');
             }
         });
     }
     ```

8. Click **Submit**.
9. **Verify:** Open the Catalog Item in Service Portal or via the **Try It** button. Type an invalid tag like `INVALID-999`. The field message immediately appears and the field is reset. Type a valid tag (e.g., `P1000479` or any tag from `alm_hardware`), and observe the green/blue confirmation message showing the asset model and install status.
