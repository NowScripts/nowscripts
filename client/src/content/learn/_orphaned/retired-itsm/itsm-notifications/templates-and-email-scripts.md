# Email Templates and Mail Scripts

## Introduction & Executive Overview

Enterprise notifications must balance **visual consistency**, **brand compliance**, and **dynamic content accuracy**. Delivering raw, unstyled text or hard-coded HTML directly inside individual notification records creates technical debt, breaks mobile responsiveness, and makes rebranding initiatives painful.

ServiceNow solves this through a modular three-tier template and scripting architecture:
1. **Email Layouts (`sys_email_layout`):** Define global header, brand logo, typography, footer, and legal disclaimers.
2. **Email Templates (`sys_email_template` / `sysevent_email_template`):** Provide reusable subject lines and body skeletons for specific business processes (e.g., Incident Resolved, Approval Required).
3. **Email Notification Scripts (`sys_script_email`):** Provide server-side JavaScript execution during email generation to query related records, format HTML tables, inject conditional buttons, and format variables dynamically using the `template.print()` API.

---

## Architectural Hierarchy: Layouts, Templates, and Scripts

Understanding how ServiceNow compiles an outbound email ensures maximum reusability and maintainability.

```mermaid
flowchart TD
    subgraph LayoutLayer ["1. Global Email Layout (sys_email_layout)"]
        L_Head[Corporate Logo & Brand Header]
        L_BodyTag["${notification:body}"]
        L_Foot[Legal Footer, Privacy Links & Watermark]
    end

    subgraph TemplateLayer ["2. Business Email Template (sysevent_email_template)"]
        T_Subj["Subject: ${number} - Resolution Confirmation"]
        T_Body["Greeting, Standard Paragraphs, ${mail_script:render_incident_summary}"]
    end

    subgraph ScriptLayer ["3. Email Scripts (sys_script_email)"]
        S_Script["GlideRecord queries, SLA calculations, responsive HTML builder, template.print()"]
    end

    subgraph Compiler ["4. Notification Compiler Engine"]
        L_Head --> C_Out[Rendered sys_email Record]
        T_Subj --> C_Out
        T_Body --> L_BodyTag
        S_Script --> T_Body
        L_Foot --> C_Out
    end
```

### Component Roles and Best Practices

| Architecture Component | Primary Table | Key Responsibilities | Best Practice Rule |
| :--- | :--- | :--- | :--- |
| **Email Layout** | `sys_email_layout` | Corporate headers, CSS styles, responsive containers, footer links, privacy policies. | Define once per enterprise brand; never embed process-specific logic. |
| **Email Template** | `sysevent_email_template` | Standardized subject lines and default body text for repeatable notifications. | Reusable across related notifications (e.g., all Task assignments). |
| **Email Script** | `sys_script_email` | Dynamic server-side logic: complex queries, child record loops, conditional styling, actionable links. | Keep modular and reusable; invoke via `${mail_script:script_name}`. |
| **Inline Notification HTML** | `sysevent_email_action` | Notification-specific variations and overrides. | Minimize inline HTML; delegate to templates and scripts for maintainability. |

---

## Deep Dive: Email Notification Scripts (`sys_script_email`)

Email Notification Scripts execute server-side JavaScript within the context of the notification compiler. When the compiler encounters `${mail_script:script_name}`, it initializes the script environment with four global contextual objects.

### The Four Global Contextual Objects

```mermaid
classDiagram
    class ScriptContext {
        +current: GlideRecord
        +event: GlideRecord
        +email: GlideEmail
        +email_action: GlideRecord
        +template: GlideTemplatePrinter
    }
    class current {
        Target record being evaluated (e.g., incident, change_request)
    }
    class event {
        The sysevent record (parm1, parm2, process_on, name)
    }
    class email {
        Outbound sys_email record (addAddress, setSubject, setReplyTo)
    }
    class email_action {
        The sysevent_email_action notification rule definition
    }
    class template {
        +print(htmlString)
        +space(n)
    }
    ScriptContext --> current
    ScriptContext --> event
    ScriptContext --> email
    ScriptContext --> email_action
    ScriptContext --> template
```

### Object Reference Details

1. **`current`**: The `GlideRecord` representing the record triggering the notification (e.g., the specific Incident or Change Request).
2. **`event`**: The `sysevent` record that invoked the notification. Accessible properties include:
   - `event.parm1.toString()`: First parameter passed to `gs.eventQueue`.
   - `event.parm2.toString()`: Second parameter passed to `gs.eventQueue`.
3. **`email`**: The `GlideEmail` object representing the target email being assembled:
   - `email.setSubject(string)`: Dynamically overrides the email subject line.
   - `email.addAddress(type, emailAddress, displayName)`: Dynamically appends `to`, `cc`, or `bcc` recipients.
   - `email.setReplyTo(emailAddress)`: Sets a custom reply-to header.
4. **`template`**: The output stream object used to push content into the email body:
   - `template.print(htmlString)`: Injects raw HTML or text directly into the compiled email body.
   - `template.space(count)`: Injects non-breaking space characters (`&nbsp;`).

---

## Dynamic Variables and Link Generation

ServiceNow provides built-in syntax to interpolate record data and dynamic links directly into email subjects and bodies:

| Syntax Variable | Output Generated | Example Output | Best Use Case |
| :--- | :--- | :--- | :--- |
| `${URI}` | Hyperlink with anchor text "LINK" pointing to the platform record. | `<a href="...">LINK</a>` | Simple administrative links. |
| `${URI_REF}` | Hyperlink with the record display value (e.g., `INC0010482`) as the anchor text. | `<a href="...">INC0010482</a>` | **Standard enterprise link**; accessible and clean. |
| `${<field_name>}` | The string value or display value of a field on `current`. | `Network Outage` | Body text and subject lines. |
| `${<field_name>.<dot_walked_field>}` | Dot-walked value from reference fields. | `John Doe (caller_id.name)` | Displaying caller details, manager names. |
| `${mail_script:<script_name>}` | Calls an Email Notification Script from `sys_script_email`. | *(Dynamic HTML generated by script)* | Child records, conditional buttons, complex layouts. |

---

## Step-by-Step Hands-on Guide: Building a Dynamic Multi-Task Email Script

In this real-world implementation, we configure an email script that queries an Incident's active child tasks, formats them into a mobile-responsive HTML table, and embeds one-click action buttons.

### Step 1: Create the Email Script (`sys_script_email`)

1. Navigate to **System Notification > Email > Notification Email Scripts** (`sys_script_email.list`).
2. Click **New** and fill in:
   - **Name:** `render_incident_tasks_and_portal_button`
3. Enter the following production-grade script:

```javascript
(function runMailScript(current, template, email, email_action, event) {
    // 1. Query all child Incident Tasks related to the current incident
    var taskGr = new GlideRecord('incident_task');
    taskGr.addQuery('incident', current.getUniqueValue());
    taskGr.addQuery('active', true);
    taskGr.orderBy('number');
    taskGr.query();

    if (taskGr.hasNext()) {
        template.print('<div style="margin: 20px 0; font-family: Arial, sans-serif;">');
        template.print('<h3 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 6px;">Open Incident Tasks</h3>');
        template.print('<table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">');
        template.print('<thead>');
        template.print('<tr style="background-color: #f3f4f6; color: #374151;">');
        template.print('<th style="padding: 10px; border: 1px solid #e5e7eb;">Task Number</th>');
        template.print('<th style="padding: 10px; border: 1px solid #e5e7eb;">Short Description</th>');
        template.print('<th style="padding: 10px; border: 1px solid #e5e7eb;">Assigned To</th>');
        template.print('<th style="padding: 10px; border: 1px solid #e5e7eb;">State</th>');
        template.print('</tr>');
        template.print('</thead>');
        template.print('<tbody>');

        while (taskGr.next()) {
            var taskNum = taskGr.getValue('number');
            var taskDesc = taskGr.getValue('short_description') || 'No description';
            var taskAssignee = taskGr.assigned_to.getDisplayValue() || 'Unassigned';
            var taskState = taskGr.state.getDisplayValue();

            // Build portal deep link for each child task
            var portalUrl = gs.getProperty('glide.servlet.uri') + 'esc?id=ticket&table=incident_task&sys_id=' + taskGr.getUniqueValue();

            template.print('<tr>');
            template.print('<td style="padding: 8px 10px; border: 1px solid #e5e7eb;"><a href="' + portalUrl + '" style="color: #2563eb; text-decoration: none; font-weight: bold;">' + taskNum + '</a></td>');
            template.print('<td style="padding: 8px 10px; border: 1px solid #e5e7eb;">' + taskDesc + '</td>');
            template.print('<td style="padding: 8px 10px; border: 1px solid #e5e7eb;">' + taskAssignee + '</td>');
            template.print('<td style="padding: 8px 10px; border: 1px solid #e5e7eb;"><span style="background-color: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 12px; font-weight: 500;">' + taskState + '</span></td>');
            template.print('</tr>');
        }

        template.print('</tbody>');
        template.print('</table>');
        template.print('</div>');
    } else {
        template.print('<p style="font-size: 13px; color: #6b7280; font-style: italic;">No active child tasks associated with this record.</p>');
    }

    // 2. Render a Primary CTA Button linking directly to Employee Center / Service Portal
    var incidentPortalUrl = gs.getProperty('glide.servlet.uri') + 'esc?id=ticket&table=incident&sys_id=' + current.getUniqueValue();
    
    template.print('<div style="margin: 25px 0 10px 0; text-align: left;">');
    template.print('<!--[if mso]>');
    template.print('<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="' + incidentPortalUrl + '" style="height:44px;v-text-anchor:middle;width:220px;" arcsize="10%" strokecolor="#1d4ed8" fillcolor="#2563eb">');
    template.print('<w:anchorlock/>');
    template.print('<center style="color:#ffffff;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;">View in Employee Center</center>');
    template.print('</v:roundrect>');
    template.print('<![endif]-->');
    template.print('<a href="' + incidentPortalUrl + '" style="background-color: #2563eb; color: #ffffff; display: inline-block; font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; line-height: 44px; text-align: center; text-decoration: none; width: 220px; -webkit-text-size-adjust: none; border-radius: 6px; mso-hide: all;">View in Employee Center &rarr;</a>');
    template.print('</div>');

})(current, template, email, email_action, event);
```

4. Click **Submit**.

### Step 2: Create the Standardized Email Template

1. Navigate to **System Notification > Email > Templates** (`sysevent_email_template.list`).
2. Click **New** and fill in:
   - **Name:** `incident.resolved.enterprise`
   - **Table:** `Incident [incident]`
   - **Subject:** `Incident ${number} has been resolved - ${short_description}`
   - **Message HTML:**

```html
<p>Dear ${caller_id.first_name},</p>

<p>Your reported incident <strong>${URI_REF}</strong> has been marked as <strong>Resolved</strong> by our support team.</p>

<div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 12px 16px; margin: 15px 0;">
  <p style="margin: 0; font-weight: bold; color: #065f46;">Resolution Summary:</p>
  <p style="margin: 6px 0 0 0; color: #1e293b;">${close_notes}</p>
</div>

<!-- Invoke our dynamic child tasks and portal button script -->
${mail_script:render_incident_tasks_and_portal_button}

<p style="color: #64748b; font-size: 13px; margin-top: 25px;">
  If your issue is not fully addressed, you may reply directly to this email or click the link above within 5 business days to reopen the incident.
</p>
```

3. Click **Submit**.

---

## Recipient Subscription Preferences and Channel Routing

ServiceNow provides granular end-user notification preference governance to maintain regulatory compliance (such as CAN-SPAM and GDPR) and prevent inbox clutter.

```mermaid
graph TD
    UserPref[User Notification Center] --> DevPref[Device Routing cmn_notif_device]
    UserPref --> CatPref[Category Opt-in / Opt-out cmn_notif_preference]
    
    DevPref --> P_Email[Primary Work Email]
    DevPref --> P_Push[Now Mobile Push Notification]
    DevPref --> P_SMS[SMS Cellular Gateway]

    CatPref --> StatusCheck{Mandatory Notification?}
    StatusCheck -->|Yes: mandatory=true| Bypass[Deliver Unconditionally]
    StatusCheck -->|No: mandatory=false| RespectUser[Honor User Opt-Out / Schedule Filter]
```

### Key Preference Concepts

1. **Mandatory Notifications (`mandatory = true`):**
   - Critical system messages (such as Emergency Change Alerts, Security Incident disclosures, and Direct Approvals) can be designated as **Mandatory** on the `sysevent_email_action` form.
   - When set, users **cannot** unsubscribe from the notification, ensuring audit and compliance readiness.
2. **Notification Categories:**
   - Group notifications into business categories (e.g., *IT Incident Alerts*, *Change Approvals*, *System Downtime*, *Knowledge Base Subscriptions*).
   - Users can toggle entire categories on or off from their **Employee Center Profile > Preferences**.
3. **Delivery Schedules & Devices:**
   - Users can configure active hours (e.g., *Weekdays 8 AM – 6 PM only*) on specific devices in `cmn_notif_device`. Non-critical notifications generated outside that window are either queued or suppressed based on category rules.

---

## Anti-Patterns and Common Mistakes

### 1. Hardcoding Base URLs in Email Scripts
- **Anti-Pattern:** `var link = "https://dev12345.service-now.com/nav_to.do?...";`
- **Impact:** When code is promoted through Update Sets from Sub-Production (`dev` -> `test` -> `prod`), emails sent from Production still link to Development instances!
- **Best Practice:** Always resolve URLs dynamically using:
  ```javascript
  var instanceUrl = gs.getProperty('glide.servlet.uri');
  ```

### 2. Concatenating Raw User Input Without HTML Sanitization
- **Anti-Pattern:** `template.print('<div>' + current.description + '</div>');`
- **Impact:** Vulnerable to Cross-Site Scripting (XSS) or broken email layouts if callers paste unescaped HTML/XML tags into description fields.
- **Best Practice:** Sanitize user-provided text using `GlideStringUtil.escapeHTML()` or modern string replacement before printing raw HTML.

### 3. Placing Expensive GlideRecord Loops in Email Scripts
- **Anti-Pattern:** Running multiple nested `GlideRecord` queries without index constraints inside an email script.
- **Impact:** Slows down the background `glide.event.processor` job, creating an email processing backlog across all platform users.

---

## Architect-Level Interview Questions & Answers

### Q1: In what order does the ServiceNow email rendering engine resolve content when an Email Layout, Email Template, and Email Notification are all configured?
**Answer:**
1. The **Notification** (`sysevent_email_action`) is evaluated first.
2. If the notification specifies an **Email Template** (`sysevent_email_template`), the template's Subject and Body populate any fields not explicitly overridden on the notification form.
3. If the template or notification references an **Email Layout** (`sys_email_layout`), the layout provides the outermost HTML container (headers, styling, footers).
4. The compiled body from the notification and template is injected into the layout's `${notification:body}` placeholder.
5. Finally, all embedded variables (`${URI_REF}`, `${number}`) and mail scripts (`${mail_script:...}`) are parsed and evaluated recursively to assemble the final HTML string.

### Q2: What happens if an Email Notification Script throws an uncaught JavaScript runtime error during execution?
**Answer:** The script aborts at the point of failure. Any output pushed to `template.print()` prior to the exception is retained in the buffer, but the remainder of the script is skipped. An error log is recorded in `syslog` and `sys_email_log`. Depending on instance properties, the email compiler typically sends the partially rendered email or sets the `sys_email` status to `send-failed` with the error description in `sys_email.error_string`.

### Q3: How do you dynamically add CC recipients to an outgoing email based on dynamic script criteria without hardcoding them in the notification definition?
**Answer:** Inside an Email Notification Script (`sys_script_email`), use the global `email` object's `addAddress` method:
```javascript
email.addAddress("cc", "escalation-team@acme.corp", "Escalation Desk");
```
This appends the recipient to the `copied` field of the resulting `sys_email` record at render time without modifying the underlying notification record.
