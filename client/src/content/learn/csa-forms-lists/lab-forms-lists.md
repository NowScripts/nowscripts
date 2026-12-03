## Hands-On Lab: Forms & Lists

**Module:** Forms & Lists · **Time:** 70–90 minutes · **Level:** Beginner
**What you need:** Your PDI, an admin account, and the navigation skills from the previous lab.

Forms control how one record is displayed. Lists control how many records are displayed. Most ServiceNow administration work happens in one of these two places, so this lab gives you repeated practice with both.

> [!TIP]
> Before you change a form or list, ask: **Is this change for me, or for everyone?** Personal changes only affect your login. Form layout changes affect every user who can see that form.

---

### How each scenario works

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why the change matters |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Personalize a list view | Personal list layout | 8 min |
| 2 | Configure a form layout for everyone | Global form layout | 10 min |
| 3 | Create and save a custom list filter | Filtering | 10 min |
| 4 | Add a form section | Form organization | 8 min |
| 5 | Apply a formatter | Visual form design | 8 min |
| 6 | Group and sort a list | List analysis | 8 min |
| 7 | Build a filter with OR logic | Advanced filtering | 12 min |
| 8 | Add a related list to a form | Form relationships | 10 min |

---

### Scenario 1: Personalize a list view

**Goal:** Change the columns you see without affecting anyone else.

**Real-world context:** You are an IT manager. On the Incident list, you do not care about **Category**, but you do care who is working on each ticket. You want **Assigned to** visible instead.

**Steps**

1. Open **Incident > All**.
2. Click the **gear icon** (Personalize List) in the list header, near the column names.
3. In the **Selected** column, select `Category` and move it left with the arrow.
4. In the **Available** column, find `Assigned to`, select it, and move it right.
5. Use the up and down arrows to place **Assigned to** where you want it.
6. Click **OK**.

**Expected result:** **Category** disappears from your Incident list and **Assigned to** appears. Other users still see their own layouts.

**If it doesn't work:** If the gear icon is missing, make sure you are on a list, not a form. If the change disappears after refresh, your browser may be blocking local preferences; try another browser or clear the cache.

---

### Scenario 2: Configure a form layout for everyone

**Goal:** Move a field on a form so every user sees it in a better position.

**Real-world context:** The help desk says agents keep missing the **Configuration Item** field on Incidents. They want it directly below **Caller**.

**Steps**

1. Open any **Incident** record.
2. Right-click the form header and choose **Configure > Form Layout**.
3. In the **Selected** list, find `Configuration Item`.
4. Use the **Up** and **Down** arrows to move it immediately below `Caller`.
5. Click **Save**.

**Expected result:** The Configuration Item field is now repositioned for everyone who uses the standard Incident form.

**If it doesn't work:** If the field is not in **Selected**, move it from **Available** first. If the layout looks unchanged, refresh the Incident form. Check that you edited the correct view, such as **Default view**.

> [!WARNING]
> Form Layout changes are global for that view. Avoid removing fields that other teams rely on. If you are experimenting, use a custom view or a test table first.

---

### Scenario 3: Create and save a custom list filter

**Goal:** Save a repeated search so you can run it in one click.

**Real-world context:** Every morning you manually filter for active incidents assigned to the Network team. You want that search saved.

**Steps**

1. Open **Incident > All**.
2. Click the **Filter** funnel icon next to the breadcrumbs.
3. Add the conditions:
   - `[Active] [is] [true]`
   - `[Assignment group] [is] [Network]`
4. Click **Run** and review the results.
5. Open the filter menu again and choose **Save**.
6. Name the filter `Active Network Incidents` and save it for yourself.
7. Open the list menu and find it under **Filters**.

**Expected result:** `Active Network Incidents` is saved and returns the same results the next time you apply it.

**If it doesn't work:** If the Network group does not exist in your PDI, choose another group. If **Save** is greyed out, you may be in a shared filter; return to **Incident > All** and rebuild the conditions as a personal filter.

**Challenge:** Create a second filter for active incidents with no assignment group. Name it `Unassigned Queue`.

---

### Scenario 4: Add a form section

**Goal:** Group related fields into a new section or tab so a long form is easier to read.

**Real-world context:** The Problem Management team wants a dedicated **Root Cause Analysis** section for **Workaround** and **Cause notes**, instead of mixing them with general details.

**Steps**

1. Open **Problem > All** and open any Problem record.
2. Right-click the form header and choose **Configure > Form Layout**.
3. In the **Form view and section** area, open the **Section** drop-down and click **New**.
4. Name the section `Root Cause Analysis` and click **OK**.
5. From **Available**, move `Workaround` and `Cause notes` into the new section.
6. Click **Save**.

**Expected result:** The Problem form shows a new **Root Cause Analysis** section containing both fields.

**If it doesn't work:** If the fields are already in another section, move them out first. If the section does not appear, refresh the form and confirm you saved the correct view.

---

### Scenario 5: Apply a formatter

**Goal:** Use a built-in formatter to make a record easier to understand at a glance.

**Real-world context:** Users want to see the progress of a Requested Item (RITM) as a visual timeline instead of reading a status field.

**Steps**

1. Open **Requested Items** (`sc_req_item.list` in the filter navigator) and open a record.
2. Right-click the form header and choose **Configure > Form Layout**.
3. In **Available**, find `Stage`. It may show a special icon because it is a formatter.
4. Move `Stage` to the top of **Selected**.
5. Click **Save** and refresh the RITM form.

**Expected result:** A visual stage indicator appears at the top of the Requested Item form.

**If it doesn't work:** Formatters only work on forms, not lists. If **Stage** appears as a plain field, check whether your release uses a different formatter name or whether the formatter plugin is active.

---

### Scenario 6: Group and sort a list

**Goal:** Summarize a list by category and order it by importance.

**Real-world context:** Your manager wants to see the incident backlog grouped by assignment group, with the highest priority items at the top.

**Steps**

1. Open **Incident > All**.
2. Right-click the **Assignment group** column header and choose **Group by Assignment group**. If your release uses a list menu instead, open the list menu and choose **Group by**.
3. Right-click the **Priority** column header and choose **Sort descending** so Priority 1 appears first.
4. Expand one group to inspect its records.
5. Clear the grouping when you are finished.

**Expected result:** The list is grouped by assignment group, and records inside each group are sorted by priority.

**If it doesn't work:** If **Group by** is unavailable, personalize the list so the column is visible first. Grouping is a view setting and does not change the underlying records.

**Challenge:** Group by **State** and sort by **Created** to see which states hold the oldest work.

---

### Scenario 7: Build a filter with OR logic

**Goal:** Return records that match one condition or another.

**Real-world context:** You need every active incident that is either Priority 1 or Priority 2. An AND filter would return nothing, because a record cannot have two priorities at once.

**Steps**

1. Open **Incident > All** and open the filter builder.
2. Add `[Active] [is] [true]`.
3. Add `[Priority] [is] [1 - Critical]`.
4. Click the **OR** button that appears between condition rows.
5. Add `[Priority] [is] [2 - High]`.
6. Click **Run**.
7. Save the filter as `Active P1 and P2 Incidents`.

**Expected result:** The list returns active incidents whose priority is either 1 or 2.

**If it doesn't work:** If the result is empty, check the grouping of your conditions. The active condition should apply to both priorities. If the builder adds the new condition in the wrong place, remove it and use the OR button between the two priority rows.

> [!NOTE]
> Read complex filters as a sentence. "Active **and** (Priority 1 **or** Priority 2)" is different from "(Active **and** Priority 1) **or** Priority 2."

---

### Scenario 8: Add a related list to a form

**Goal:** Show child records directly on a parent form.

**Real-world context:** When an agent opens an Incident, they want to see any **Incident Tasks** created for it without opening a separate list.

**Steps**

1. Open any **Incident** record.
2. Right-click the form header and choose **Configure > Related Lists**.
3. In **Available**, find the Incident Tasks related list.
4. Move it to **Selected**.
5. Click **Save** and refresh the form.
6. Scroll to the related lists area.

**Expected result:** The Incident form now shows an **Incident Tasks** related list, including a way to add a task.

**If it doesn't work:** If the related list is already selected, it may be hidden in a collapsed section. Check the form's related list tabs. If the list is still missing, confirm the Incident Task table is installed in your PDI.

---

### Final checklist

- [ ] I personalized a list without changing other users' views.
- [ ] I changed a form layout for everyone.
- [ ] I saved a personal list filter.
- [ ] I added a form section.
- [ ] I applied a formatter.
- [ ] I grouped and sorted a list.
- [ ] I built a filter with OR logic.
- [ ] I added a related list to a form.

---

### Extra practice

Try these without step-by-step instructions.

1. **Build a "My Team's Work" view.** Create a filter for active incidents assigned to your group, save it, and group the results by state.
2. **Improve a form.** Add a new section called `Support Details` to the Incident form and move two related fields into it. Test the form as a normal user.
3. **Compare personal and global changes.** Change your list columns, then change the same form's layout. Write down which change affected other users and why.
4. **Create a priority matrix filter.** Build a filter for active Priority 1 or 2 incidents that are unassigned, and save it as `Escalation Watchlist`.
5. **Audit a form.** Open the Incident form layout and list one field that could be moved, one that could be grouped, and one that should stay where it is. Explain your choices.

---

### What to review next

In the next module, you will go under the hood with **Database & Architecture**. You will create a custom table, add fields, extend Task, inspect the schema map, and read the dictionary.
