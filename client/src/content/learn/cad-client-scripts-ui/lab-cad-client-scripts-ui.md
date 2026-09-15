## Hands-On Lab: Client Scripts & UI Actions

Welcome to the Client Scripts and UI Actions hands-on lab! In this lab, you will implement 5 real-world development scenarios in your ServiceNow Personal Developer Instance (PDI). You will configure client scripts across different execution hooks (`onLoad`, `onChange`, `onSubmit`), integrate asynchronous `GlideAjax`, and build both pure server-side and hybrid client/server UI actions.

---

### 🛠️ Scenario 1: Pre-Populating & Highlighting High Urgency on Load (`onLoad` Client Script)
**Real-World Context:** When service desk agents open an existing incident that has critical urgency or lacks an assigned technician, they need immediate visual feedback. You will implement an `onLoad` client script that detects high urgency, displays a distinct field-level message, and alerts the user if the record is currently unassigned.

**Step-by-Step Instructions:**
1. In the Filter Navigator, navigate to **System Definition > Client Scripts**.
2. Click **New**.
3. Configure the following field values:
   - **Name**: `Highlight High Urgency & Unassigned on Load`
   - **Table**: `Incident [incident]`
   - **UI Type**: `All`
   - **Type**: `onLoad`
   - **Active**: Checked (`true`)
4. In the **Script** editor, replace the template with the following code:
   ```javascript
   function onLoad() {
       var urgency = g_form.getValue('urgency');
       var assignedTo = g_form.getValue('assigned_to');

       // Show field-level message when urgency is High
       if (urgency == '1') {
           g_form.showFieldMsg('urgency', 'CRITICAL: High urgency record. Triage within standard SLA window.', 'error');
       }

       // Alert technician if the open ticket has no assignee
       if (!assignedTo && !g_form.isNewRecord()) {
           g_form.addWarningMessage('Notice: This active incident is currently unassigned. Please assign an owner.');
       }
   }
   ```

5. Click **Submit**.
6. **Verify:** Open an existing Incident in your PDI where **Urgency** is `1 - High` and **Assigned to** is empty. Verify that the red warning message appears beneath the Urgency field and the warning banner displays at the top of the form.

---

### 🛠️ Scenario 2: Asynchronous User Data Lookup via GlideAjax (`onChange` Client Script)
**Real-World Context:** Synchronous lookups freeze the browser UI and degrade user experience. You need to create an asynchronous `GlideAjax` solution: when an agent changes the **Caller** on an Incident, a client-callable Script Include queries user details on the server and returns JSON data (department and VIP status) without locking the browser.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name**: `CADUserAjaxUtils`
   - **Client callable**: Checked (`true`)
   - **Script**:
     ```javascript
     var CADUserAjaxUtils = Class.create();
     CADUserAjaxUtils.prototype = Object.extendsObject(AbstractAjaxProcessor, {
         getUserDetails: function() {
             var userId = this.getParameter('sysparm_user_id');
             var result = { department: '', isVip: false };

             if (!userId) {
                 return JSON.stringify(result);
             }

             var userGr = new GlideRecord('sys_user');
             if (userGr.get(userId)) {
                 result.department = userGr.getDisplayValue('department') || '';
                 result.isVip = (userGr.getValue('vip') == '1' || userGr.getValue('vip') == true);
             }
             return JSON.stringify(result);
         },
         type: 'CADUserAjaxUtils'
     });
     ```

3. Click **Submit**.
4. Navigate to **System Definition > Client Scripts** and click **New**.
5. Configure the Client Script:
   - **Name**: `Async Fetch Caller Details`
   - **Table**: `Incident [incident]`
   - **UI Type**: `All`
   - **Type**: `onChange`
   - **Field name**: `Caller`
6. In the **Script** editor, replace the boilerplate with:
   ```javascript
   function onChange(control, oldValue, newValue, isLoading, isTemplate) {
       if (isLoading || newValue === '') {
           return;
       }

       var ga = new GlideAjax('CADUserAjaxUtils');
       ga.addParam('sysparm_name', 'getUserDetails');
       ga.addParam('sysparm_user_id', newValue);
       ga.getXMLAnswer(function(response) {
           if (!response) return;
           var userData = JSON.parse(response);

           if (userData.isVip) {
               g_form.addInfoMessage('🌟 VIP Caller Alert: ' + g_form.getDisplayBox('caller_id').value + ' is a recognized Executive VIP.');
           }
           if (userData.department) {
               g_form.showFieldMsg('caller_id', 'Department: ' + userData.department, 'info');
           }
       });
   }
   ```

7. Click **Submit**.
8. **Verify:** Open an Incident, clear the Caller, and select `Fred Luddy` (who is flagged as VIP in out-of-the-box demo data). Verify that the VIP information banner and department field message display instantly without page reloading.

---

### 🛠️ Scenario 3: Enforcing Justification for Critical Priority Escalation (`onSubmit` Client Script)
**Real-World Context:** To prevent unauthorized or frivolous escalations to Critical priority (Priority 1 / Impact 1), IT leadership requires agents to provide a detailed explanation in Work Notes before saving the record. If the explanation is missing or fewer than 25 characters, the submission must be blocked.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Client Scripts** and click **New**.
2. Configure the following field values:
   - **Name**: `Validate Escalation Work Notes on Submit`
   - **Table**: `Incident [incident]`
   - **UI Type**: `All`
   - **Type**: `onSubmit`
   - **Active**: Checked (`true`)
3. In the **Script** editor, enter the following logic:
   ```javascript
   function onSubmit() {
       var impact = g_form.getValue('impact');
       var workNotes = g_form.getValue('work_notes');

       // If Impact is set to 1 (High/Critical escalation), enforce work notes justification
       if (impact == '1') {
           if (!workNotes || workNotes.trim().length < 25) {
               g_form.addErrorMessage('Escalating Impact to High requires an explanation in Work Notes (minimum 25 characters).');
               g_form.flash('work_notes', '#FFF0F0', 2);
               return false; // Blocks the form submission
           }
       }
       return true;
   }
   ```

4. Click **Submit**.
5. **Verify:** Open an active incident record. Change the **Impact** field to `1 - High`. Leave the **Work Notes** field empty and click **Save**. The submission is rejected and a clear error message is shown. Enter at least 25 characters in Work Notes and click **Save**; the form submits successfully.

---

### 🛠️ Scenario 4: Server-Side UI Action ("Quick Assign to Me")
**Real-World Context:** Helpdesk technicians frequently assign incoming tickets from the triage queue to themselves. Instead of manually editing the Assigned To field, you will build a single-click "Assign to Me" button on the form and list views that reassigns the record, updates the state, and refreshes the form.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > UI Actions** and click **New**.
2. Configure the UI Action settings:
   - **Name**: `Quick Assign to Me`
   - **Table**: `Incident [incident]`
   - **Action name**: `quick_assign_to_me_cad`
   - **Form button**: Checked (`true`)
   - **List banner button**: Checked (`true`)
   - **List choice**: Checked (`true`)
   - **Client**: Unchecked (pure server-side execution)
3. In the **Condition** field, enter:
   `current.assigned_to != gs.getUserID() && current.state != 7 && gs.hasRole('itil')`
4. In the **Script** editor, enter:
   ```javascript
   // Assign current record to the logged-in user
   current.assigned_to = gs.getUserID();

   // Advance state from New to In Progress if applicable
   if (current.state == 1) {
       current.state = 2; // In Progress
   }
   current.update();

   gs.addInfoMessage(gs.getMessage('Incident {0} assigned to you and set to In Progress.', [current.number]));
   action.setRedirectURL(current);
   ```

5. Click **Submit**.
6. **Verify:** Navigate to **Incident > Open**. Open an incident that is currently unassigned or assigned to another engineer. Notice the **Quick Assign to Me** button appears in the form header. Click it. The record refreshes, `assigned_to` is populated with your user account, `state` moves to In Progress, an informational message displays, and the button disappears dynamically.

---

### 🛠️ Scenario 5: Hybrid Client/Server UI Action ("Verified Close Incident")
**Real-World Context:** Closing an incident must never happen accidentally. You will build a hybrid UI Action: client-side JavaScript validates that Close Code and Close Notes are completed and prompts the agent with a confirmation dialog. Once verified, the script automatically triggers the server block via `gsftSubmit()`, which updates the record state to Closed and redirects the agent to the incident list.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > UI Actions** and click **New**.
2. Configure the following fields:
   - **Name**: `Verified Close Incident`
   - **Table**: `Incident [incident]`
   - **Action name**: `verified_close_incident_cad`
   - **Form button**: Checked (`true`)
   - **Client**: Checked (`true`)
   - **Onclick**: `promptAndVerifyClose()`
3. In the **Condition** field, enter:
   `current.state != 7 && current.isValidRecord() && !current.isNewRecord() && gs.hasRole('itil')`
4. In the **Script** editor, enter both the client validation and server processing logic:
   ```javascript
   // ==========================================
   // 1. Client-Side Function (runs in browser)
   // ==========================================
   function promptAndVerifyClose() {
       var closeCode = g_form.getValue('close_code');
       var closeNotes = g_form.getValue('close_notes');

       if (!closeCode || !closeNotes || closeNotes.trim() === '') {
           g_form.setMandatory('close_code', true);
           g_form.setMandatory('close_notes', true);
           g_form.addErrorMessage('Please provide both Close code and Close notes prior to closing.');
           return false;
       }

       if (!confirm('Are you sure you want to permanently close this Incident?')) {
           return false; // User cancelled confirmation
       }

       // Submit form to server block using the Action Name
       gsftSubmit(null, g_form.getFormElement(), 'verified_close_incident_cad');
   }

   // ==========================================
   // 2. Server-Side Execution Block (runs on instance)
   // ==========================================
   if (typeof window == 'undefined') {
       runServerClose();
   }

   function runServerClose() {
       current.state = 7; // Closed
       current.closed_by = gs.getUserID();
       current.closed_at = gs.nowDateTime();
       current.update();

       gs.addInfoMessage(gs.getMessage('Incident {0} was closed successfully.', [current.number]));
       action.setRedirectURL('incident_list.do');
   }
   ```

5. Click **Submit**.
6. **Verify:** Open an active incident record in your PDI. Click **Verified Close Incident** without filling in close notes; notice the mandatory flags activate and an error appears. Populate both **Close code** and **Close notes**, click the button again, and click **OK** on the confirmation dialog. The incident is closed and you are redirected to the incident list.
