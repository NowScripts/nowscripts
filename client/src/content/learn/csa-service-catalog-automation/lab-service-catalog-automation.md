## Hands-On Lab: Service Catalog & Automation

Welcome to the Service Catalog & Automation lab! In this section, you'll act as a developer building out the company's storefront for IT services and automating the fulfillment process.

---

### 🛠️ Scenario 1: Creating a Catalog Item
**Real-World Context:** HR wants a new request form in the Service Portal so employees can order a "Standing Desk".
**Step-by-Step Instructions:**
1. Navigate to **Service Catalog > Catalog Definitions > Maintain Items**.
2. Click **New**.
3. Set **Name** to `Standing Desk`.
4. Set the **Catalogs** field to `Service Catalog`. Set the **Category** to `Hardware`.
5. Add a short description (e.g., "Request an ergonomic standing desk.")
6. Click **Submit**.
7. **Verify:** Navigate to **Service Catalog > Hardware**. You should see your new Standing Desk item available for order!

---

### 🛠️ Scenario 2: Adding Variables to the Catalog Item
**Real-World Context:** When someone orders a standing desk, the facilities team needs to know what color they want. You need to add a dropdown variable.
**Step-by-Step Instructions:**
1. Open the `Standing Desk` catalog item you just created.
2. Scroll down to the **Variables** related list and click **New**.
3. Set **Type** to `Multiple Choice` or `Select Box`.
4. Set the **Question** to `What color desk do you want?`. Set the **Name** to `desk_color`.
5. Click **Submit**.
6. Open the variable you just created. Scroll to the **Question Choices** related list and add two choices: "Black" and "White".
7. **Verify:** Click the **Try It** button on the Catalog Item form. You should see your multiple-choice question appear!

---

### 🛠️ Scenario 3: Creating a Basic Flow in Flow Designer
**Real-World Context:** When a Standing Desk is ordered, the Facilities team needs a Catalog Task (SCTASK) generated automatically so they know to deliver it.
**Step-by-Step Instructions:**
1. Navigate to **Flow Designer > Designer**.
2. Click **New > Flow**. Name it `Standing Desk Fulfillment`.
3. Under **Trigger**, select **Service Catalog**.
4. Under **Actions**, click **Add an Action**. Select **ServiceNow Core > Create Catalog Task**.
5. In the action properties, select the `Requested Item` data pill from the Trigger section on the right. 
6. Set the Short Description of the task to `Deliver Standing Desk`.
7. Click **Done**, then click **Save**, and then **Activate** the flow.

---

### 🛠️ Scenario 4: Linking the Flow to the Catalog Item
**Real-World Context:** You built the flow, but the Standing Desk catalog item doesn't know it's supposed to use it!
**Step-by-Step Instructions:**
1. Go back to your main ServiceNow window and open your `Standing Desk` Catalog Item (`Maintain Items`).
2. Go to the **Process Engine** tab on the form.
3. In the **Flow** field, click the magnifying glass and select your `Standing Desk Fulfillment` flow.
4. Click **Update**.
5. **Verify:** Click **Try It**, order the desk, and then check the generated RITM. It should automatically spawn an SCTASK for the Facilities team!

---

### 🛠️ Scenario 5: Creating a UI Policy for the Catalog Item
**Real-World Context:** If the user selects "White" for the desk color, HR wants them to provide a mandatory justification because white desks are more expensive.
**Step-by-Step Instructions:**
1. Open your `Standing Desk` catalog item.
2. Add a new Variable of type `Single Line Text`. Set the Question to `Justification for White Desk`.
3. Scroll down to the **Catalog UI Policies** related list and click **New**.
4. Set the Short Description to `Show justification if White`.
5. Set the Condition to `[What color desk do you want?] [is] [White]`. Save the record.
6. Under Catalog UI Policy Actions, click New. Select the `Justification` variable, set **Visible** to True and **Mandatory** to True.
7. **Verify:** Click **Try It**. The justification field is hidden. Click "White" and it will appear and become mandatory!
