## Hands-On Lab: CAD Flow Designer & Knowledge Management

Welcome to the **Flow Designer & Knowledge Management** hands-on lab. In this lab, you will build production-grade process automations using ServiceNow **Flow Designer**, write server-side script integrations with **`FlowAPI`**, implement robust **Error Handling** blocks, and configure enterprise **Knowledge Management** lifecycles with **User Criteria** and **Publishing Workflows**.

Follow the 5 real-world scenarios below in your Personal Developer Instance (PDI) to prepare for the Certified Application Developer (CAD) exam.

---

### 🛠️ Scenario 1: Automated VIP Incident Escalation with Flow Designer

**Real-World Context:**
When a Critical (Priority 1) incident is created or escalated for a VIP caller, IT Leadership requires an automated flow to immediately reassign the incident to the Network operations queue, flag it in the work notes, and dispatch a high-priority email alert to the group manager with dynamic data pills.

**Step-by-Step Instructions:**
1. Navigate to **Process Automation > Flow Designer** (opens in a new browser tab).
2. In Flow Designer, click **Create** > **Flow**.
3. Configure Flow Properties:
   - **Flow name:** `CAD Lab - VIP Incident Escalation`
   - **Description:** `Escalates P1 VIP incidents to Network group and alerts manager.`
   - **Run As:** `System User`
   - Click **Submit**.
4. Configure the **Trigger**:
   - Click **Add a Trigger**.
   - Select **Created or Updated**.
   - **Table:** `Incident [incident]`
   - **Condition:** `[Priority] [is] [1 - Critical]` AND `[Caller.VIP] [is] [true]`. *(Use dot-walking by selecting `Caller` > `VIP`)*.
   - **Run Trigger:** `For every update`
   - Click **Done**.
5. Add Action 1 — Update Incident:
   - Click **Add an Action, Flow Logic, or Subflow** > **Action**.
   - Select **ServiceNow Core** > **Update Record**.
   - In **Record**, drag the `Incident Record` pill from the Trigger section on the right Data panel.
   - Click **Add field value**:
     - Set `Assignment group` to `Network`.
     - Set `Work notes` to: `[AUTOMATED ESCALATION] Priority 1 VIP Incident detected. Reassigned to Network queue for immediate triage.`.
   - Click **Done**.
6. Add Action 2 — Send Email Alert:
   - Click **Add an Action, Flow Logic, or Subflow** > **Action**.
   - Select **ServiceNow Core** > **Send Email**.
   - In **Target Record**, drag the `Incident Record` pill.
   - In **To**, drag the `Trigger -> Incident Record -> Assignment group -> Manager -> Email` pill.
   - **Subject:** `URGENT ESCALATION: P1 Incident ` (drag `Trigger -> Incident Record -> Number` pill).
   - **Body:** Enter the notification message and drag data pills:
     ```text
     Attention Manager,

     A Critical incident has been logged for VIP Caller: [Trigger -> Incident Record -> Caller -> Name].
     Short Description: [Trigger -> Incident Record -> Short description]
     Incident Number: [Trigger -> Incident Record -> Number]

     Please assign an engineer immediately.
     ```

   - Click **Done**.
7. Click **Save** in the top-right header, then click **Activate**.
8. **Verify:**
   - In your PDI, navigate to **Incident > Create New**.
   - Set **Caller** to `Abraham Lincoln` (or any VIP user with a red VIP star).
   - Set **Impact** to `1 - High` and **Urgency** to `1 - High` (Priority calculates to `1 - Critical`).
   - Enter Short description: `Executive Laptop VPN Connectivity Failure`.
   - Click **Submit**.
   - Re-open the incident: verify the **Assignment group** is now `Network` and the automated escalation Work Note is present.
   - Return to Flow Designer and click **Execution Details** to review the completed steps and runtime data pills.

---

### 🛠️ Scenario 2: Developing a Reusable Subflow and Triggering via `FlowAPI`

**Real-World Context:**
Enterprise applications require modular subflows that can be triggered programmatically from Script Includes, Business Rules, or Background Scripts. You will create a reusable subflow that accepts an Incident reference, an audit tag, and a message, updates the target record, and returns a execution status and timestamp to the caller.

**Step-by-Step Instructions:**
1. In Flow Designer, click **Create** > **Subflow**.
2. Configure Subflow Properties:
   - **Subflow name:** `CAD Lab - Audit Logger Subflow`
   - **Description:** `Reusable utility subflow to write standardized audit entries.`
   - Click **Submit**.
3. Define **Subflow Inputs**:
   - In the **Inputs** section, click **Add Input**:
     - **Label:** `Target Incident`, **Name:** `target_incident`, **Type:** `Reference.Incident`, **Mandatory:** `True`.
     - **Label:** `Audit Category`, **Name:** `audit_category`, **Type:** `String`, **Mandatory:** `True`.
     - **Label:** `Log Message`, **Name:** `log_message`, **Type:** `String`, **Mandatory:** `True`.
4. Define **Subflow Outputs**:
   - In the **Outputs** section, click **Add Output**:
     - **Label:** `Execution Status`, **Name:** `execution_status`, **Type:** `String`.
     - **Label:** `Completed At`, **Name:** `completed_at`, **Type:** `Date/Time`.
5. Add Action — Update Record:
   - Click **Add an Action, Flow Logic, or Subflow** > **Action** > **ServiceNow Core** > **Update Record**.
   - In **Record**, drag `Input -> Target Incident`.
   - Under **Fields**, select `Work notes` and construct the note using inputs:
     `[AUDIT - ` + drag `Input -> Audit Category` + `] ` + drag `Input -> Log Message`.
   - Click **Done**.
6. Assign Outputs:
   - Click **Add an Action, Flow Logic, or Subflow** > **Flow Logic** > **Assign Subflow Outputs**.
   - Set `Execution Status` to `SUCCESS`.
   - Set `Completed At` to `Flow Runtime Info -> Current Date and Time`.
   - Click **Done**.
7. Click **Save**, then click **Publish** in the subflow header.
8. Execute via Script:
   - In your PDI main window, navigate to **System Definition > Scripts - Background**.
   - Run the following `FlowAPI` script (replace the sys_id with any active incident sys_id in your instance):

```javascript
(function testSubflowExecution() {
    var incGr = new GlideRecord('incident');
    incGr.addActiveQuery();
    incGr.setLimit(1);
    incGr.query();

    if (incGr.next()) {
        var subflowInputs = {
            'target_incident': incGr.getUniqueValue(),
            'audit_category': 'COMPLIANCE_CHECK',
            'log_message': 'System audited by automated CAD background routine.'
        };

        // Execute subflow synchronously via FlowAPI Runner
        var result = sn_fd.FlowAPI.getRunner()
            .subflow('global.cad_lab___audit_logger_subflow')
            .inForeground()
            .withInputs(subflowInputs)
            .run();

        var outputs = result.getOutputs();
        gs.info('[CAD Lab] Subflow execution status: ' + outputs['execution_status']);
        gs.info('[CAD Lab] Updated Incident: ' + incGr.getValue('number'));
    }
})();
```

9. **Verify:**
   - Review the output log in Scripts - Background: verify `Subflow execution status: SUCCESS`.
   - Navigate to **Incident > All**, open the evaluated incident, and confirm the formatted work note was committed by the subflow.

---

### 🛠️ Scenario 3: Flow Error Handling and Automated Remediation Task Generation

**Real-World Context:**
Automations that interface with CI inventory or third-party spokes can fault if required entities are missing. You need to configure the Flow Designer **Error Handler** block so that if an action fails (e.g., trying to update an invalid configuration item on a Problem), the flow catches the exception and automatically generates an administrative remediation Incident rather than terminating abruptly.

**Step-by-Step Instructions:**
1. In Flow Designer, click **Create** > **Flow**.
2. Set **Flow name:** `CAD Lab - Problem CI Sync with Error Handler`.
   - **Run As:** `System User`. Click **Submit**.
3. Set **Trigger**:
   - **Trigger:** `Created`.
   - **Table:** `Problem [problem]`.
   - Click **Done**.
4. Enable the **Error Handler**:
   - At the bottom of the canvas, switch the **Error Handler** toggle to **On**.
5. Add Main Flow Actions:
   - Under the main **Actions** section, click **Add an Action** > **ServiceNow Core** > **Update Record**.
   - In **Record**, drag `Trigger -> Problem Record -> Configuration Item`. *(If a Problem is created without a CI, this step will fault)*.
   - In **Fields**, set `Maintenance schedule` to `24-7 Support` (or any text/choice).
   - Click **Done**.
6. Configure the **Error Handler** Branch:
   - Inside the **Error Handler** section at the bottom, click **Add an Action** > **ServiceNow Core** > **Create Record**.
   - **Table:** `Incident [incident]`.
   - Click **Add field value**:
     - `Short description`: `Flow Error: Problem CI Sync Failure on ` + drag `Trigger -> Problem Record -> Number`.
     - `Description`: `Error Step: ` + drag `Error -> Step Name` + `\nMessage: ` + drag `Error -> Message`.
     - `Assignment group`: `Service Desk`.
     - `Urgency`: `2 - Medium`.
   - Click **Done**.
   - Add another Action inside Error Handler: **Update Record** on `Trigger -> Problem Record`.
     - `Work notes`: `[AUTOMATION FAULT] Flow encountered error updating CI. Remediation Incident created.`
   - Click **Done**.
7. Click **Save** and **Activate**.
8. **Verify:**
   - Navigate to **Problem > Create New**.
   - Leave the **Configuration item** field completely empty.
   - Enter Short description: `Test Error Handler Trigger Problem`.
   - Click **Submit**.
   - Open the created Problem: observe the work note `[AUTOMATION FAULT] Flow encountered error updating CI...`.
   - Navigate to **Incident > All** and verify the new remediation Incident was generated with the error message and step details populated.

---

### 🛠️ Scenario 4: Automated Known Error Knowledge Article Generation from Resolved Problem

**Real-World Context:**
When a Problem team resolves an investigation with documented cause and workaround notes, an automated Flow should instantly publish a draft **Known Error** article in the IT Knowledge Base so Service Desk agents can immediately deflect recurring incidents.

**Step-by-Step Instructions:**
1. In Flow Designer, click **Create** > **Flow**.
2. Configure Flow:
   - **Flow name:** `CAD Lab - Publish Problem Known Error Article`
   - **Run As:** `System User`. Click **Submit**.
3. Set **Trigger**:
   - **Type:** `Updated`.
   - **Table:** `Problem [problem]`.
   - **Condition:** `[State] [changes to] [Resolved]` AND `[Workaround] [is not empty]`.
   - Click **Done**.
4. Add Action 1 — Look up IT Knowledge Base:
   - Click **Add an Action** > **ServiceNow Core** > **Look Up Record**.
   - **Table:** `Knowledge Base [kb_knowledge_base]`.
   - **Conditions:** `[Title] [is] [IT]`.
   - Click **Done**.
5. Add Action 2 — Create Knowledge Article:
   - Click **Add an Action** > **ServiceNow Core** > **Create Record**.
   - **Table:** `Knowledge [kb_knowledge]`.
   - Click **Add field value**:
     - `Knowledge Base`: Drag `Action 1 -> Knowledge Base Record`.
     - `Short description`: `Known Error: ` + drag `Trigger -> Problem Record -> Short description`.
     - `Text`: In the HTML editor, compose:
       `<p><strong>Root Cause:</strong></p><p>` + drag `Trigger -> Problem Record -> Cause notes` + `</p>` +
       `<p><strong>Workaround:</strong></p><p>` + drag `Trigger -> Problem Record -> Workaround` + `</p>`.
     - `Workflow state`: Select `Draft` (or `Review`).
     - `Source`: Drag `Trigger -> Problem Record -> Sys ID`.
     - `Author`: Drag `Trigger -> Problem Record -> Resolved by`.
   - Click **Done**.
6. Add Action 3 — Update Problem Record:
   - Click **Add an Action** > **ServiceNow Core** > **Update Record**.
   - **Record:** Drag `Trigger -> Problem Record`.
   - **Work notes:** `Automated Knowledge Article created: ` + drag `Action 2 -> Knowledge Record -> Number`.
   - Click **Done**.
7. Click **Save** and **Activate**.
8. **Verify:**
   - Navigate to **Problem > Open**. Open any existing Problem.
   - Enter **Cause notes**: `Memory leak in tomcat thread pool`.
   - Enter **Workaround**: `Restart tomcat service via systemctl restart tomcat`.
   - Change **State** to **Resolved**. Click **Save**.
   - Confirm the Problem Work Notes display the generated article number (`KBxxxxxxx`).
   - Navigate to **Knowledge > Articles > All**, locate the new KB article, and confirm the title, formatted HTML body, and author match the Problem.

---

### 🛠️ Scenario 5: Configuring a Knowledge Base with User Criteria and Approval Workflow

**Real-World Context:**
The Cloud Operations organization requires an internal Knowledge Base ("Cloud Architecture Runbooks"). Articles must only be readable by users with the `itil` role, editable exclusively by members of the "Network" group, and must strictly require manager sign-off via the "Knowledge - Approval Publish" workflow before appearing in search results.

**Step-by-Step Instructions:**
1. Navigate to **Knowledge > Administration > Knowledge Bases**.
2. Click **New**.
3. Configure the Knowledge Base record:
   - **Title:** `Cloud Architecture Runbooks`
   - **Owner:** Select `System Administrator`
   - **Publish workflow:** `Knowledge - Approval Publish`
   - **Retire workflow:** `Knowledge - Instant Retire`
   - Right-click form header and click **Save**.
4. Configure Access Control with **User Criteria**:
   - Scroll to the bottom related lists.
   - Select the **Can Read** tab and click **Edit...**:
     - Search for existing criteria `ITIL Users` (or create one specifying Role = `itil`). Move to the right slushbucket and click **Save**.
   - Select the **Can Contribute** tab and click **New**:
     - **Name:** `Network Team Contributors`
     - In the **Groups** slushbucket, add `Network`.
     - Click **Submit**.
5. Submit a Knowledge Article for Approval:
   - On the same Knowledge Base record, select the **Articles** related list and click **New**.
   - Notice the Knowledge Base is pre-filled as `Cloud Architecture Runbooks`.
   - **Short description:** `AWS Transit Gateway Failover Standard Operating Procedure`
   - **Text:** `Detailed routing table modification steps in event of regional outage.`
   - Click the form button **Publish** in the top right.
6. Process the Workflow Approval:
   - Observe the article state change to **Review** (it is not directly published).
   - Scroll down to the **Approvers** related list on the article. Notice an approval request was automatically generated for the Knowledge Base Owner (`System Administrator`).
   - Right-click the `Requested` state on the approver row and select **Approve** (or change state to `Approved` and save).
7. **Verify:**
   - Reload the Knowledge Article: verify the **Workflow state** is now **Published**.
   - Impersonate `Beth Anglin` (a member of Network with ITIL): verify she can view and edit the article.
   - Impersonate `Joe Employee` (an end user with no ITIL role): search Knowledge or navigate to Service Portal Knowledge page, and confirm `Cloud Architecture Runbooks` is completely hidden.
