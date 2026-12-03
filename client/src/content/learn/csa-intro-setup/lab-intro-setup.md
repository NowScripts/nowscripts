## Hands-On Lab: ServiceNow Introduction & Setup

**Module:** Introduction & Setup · **Time:** 60–80 minutes · **Level:** Beginner
**What you need:** A ServiceNow Personal Developer Instance (PDI) and your admin login.

This lab turns the chapter material into practice. You will use the same screens a real administrator uses every day: the filter navigator, lists, forms, global search, impersonation, and personal settings.

> [!TIP]
> Work in your PDI, not a production instance. If a menu name looks slightly different, use the filter navigator and search for the feature name. ServiceNow labels can vary by release.

---

### How each scenario works

Every scenario has the same five parts:

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why an administrator would do this |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

Do the scenarios in order. Later scenarios reuse favorites and settings from earlier ones.

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Tailor your workspace with favorites | Navigation | 5 min |
| 2 | Investigate a user issue with impersonation | User support | 8 min |
| 3 | Find a record with global search | Search | 5 min |
| 4 | Customize your developer environment | Personal settings | 5 min |
| 5 | Manage the list view limit | List performance | 5 min |
| 6 | Use list search versus a filter | Finding data | 10 min |
| 7 | Build a daily work queue with a saved filter | Personal productivity | 12 min |
| 8 | Navigate with breadcrumbs and the application picker | Navigation | 8 min |

---

### Scenario 1: Tailor your workspace with favorites

**Goal:** Save the modules you use most often so you can reach them in one click.

**Real-world context:** You just joined a new company as an administrator. You will check Incidents and User records dozens of times a day. Digging through the application menu each time wastes minutes.

**Steps**

1. In the **Filter Navigator** on the left, type `incident`.
2. Find **Incident > All** and click the **Star** icon next to the module name.
3. Clear the filter navigator and type `users`.
4. Under **User Administration**, click the **Star** icon next to **Users**.
5. Open the **Favorites** (star) tab at the top of the navigator.

**Expected result:** Both **Incident > All** and **User Administration > Users** appear in Favorites and open with one click.

**If it doesn't work:** Make sure you clicked the star beside the module, not the application header. If the Favorites tab is hidden, widen the navigator or check your user preferences.

---

### Scenario 2: Investigate a user issue with impersonation

**Goal:** See the platform exactly as another user sees it, without asking for their password.

**Real-world context:** The help desk manager calls you and says, "One of our employees, David Loo, says ServiceNow is showing up in Spanish. Can you check his account?"

**Steps**

1. Click your **profile picture** in the top-right corner.
2. Select **Impersonate user**.
3. Search for `David Loo` and select his name.
4. You are now viewing the instance as David. Open his **Settings** (gear icon) and check the language setting.
5. When you are finished, click the profile picture again and select **End impersonation**.

**Expected result:** You can see David's language preference and then return safely to your admin account.

**If it doesn't work:** If **Impersonate user** is missing, your account may lack the required role. Use the admin account from your PDI, or ask your instance owner. Always end impersonation before making admin changes.

> [!WARNING]
> Impersonation is powerful. Only use it for support or testing, and never change another user's data without permission.

---

### Scenario 3: Find a record with global search

**Goal:** Find a record when you only know part of its number or description.

**Real-world context:** A developer is working on a ticket starting with `INC0009002` but forgot the exact number and does not know which module it lives in.

**Steps**

1. Click the **Global Search** magnifying glass in the top header.
2. Type `INC0009` and press **Enter**.
3. Open the matching Incident record.
4. Return to global search and try a word from the record, such as `email` or `printer`.

**Expected result:** Global search finds records across tables without requiring you to know the module first.

**If it doesn't work:** Global search only returns records you are allowed to see. If a record is missing, check your roles and whether the record exists. Very new records may take a moment to appear in the search index.

---

### Scenario 4: Customize your developer environment

**Goal:** Make the interface comfortable and expose the tools you will use throughout the course.

**Real-world context:** You will spend hours in this screen. A readable theme and quick access to the application picker make administration faster.

**Steps**

1. Click the **gear icon** in the top-right corner.
2. Under **Theme**, choose a theme you find comfortable.
3. Open the **Developer** tab.
4. Turn on **Show application picker in header**.
5. Close the settings panel and look at the header.

**Expected result:** The theme changes, and a new application picker appears in the header showing your current application scope, usually **Global**.

**If it doesn't work:** Some PDI versions put the application picker under a different settings label. Search the settings panel for "application picker" or use the filter navigator instead.

---

### Scenario 5: Manage the list view limit

**Goal:** Reduce the number of rows loaded on a list so pages respond faster.

**Real-world context:** Your network is slow today, and loading 100 Incident rows at a time is painful. You want 20 rows per page while you troubleshoot.

**Steps**

1. Click the **gear icon** in the top-right corner.
2. Select the **Lists** tab.
3. Change **Rows per page** to `20`.
4. Open **Incident > All** and scroll to the bottom of the list.

**Expected result:** The list shows 20 records per page. The setting applies to your user, not everyone else.

**If it doesn't work:** If the list still shows 100 rows, refresh the page. Some lists use a fixed page size or a different list control.

---

### Scenario 6: Use list search versus a filter

**Goal:** Learn when to use the quick list search and when to use the condition builder.

**Real-world context:** A user gives you a partial ticket number. Later, your manager asks for "all active Priority 1 incidents assigned to the Service Desk." These are different search jobs.

**Steps**

1. Open **Incident > All**.
2. In the list search box above the columns, type `email` and press **Enter**. This searches the records currently loaded in the list.
3. Clear the search.
4. Click the **Filter** funnel icon.
5. Add the condition `[Active] [is] [true]`.
6. Add a second condition: `[Priority] [is] [1 - Critical]`.
7. Click **Run**.

**Expected result:** The quick search finds records containing the word "email" in the current list. The filter returns only active Priority 1 incidents across the table.

**If it doesn't work:** If the quick search finds nothing, the word may not be in the columns being searched. Clear the search and use the filter with a condition on **Short description**.

> [!NOTE]
> List search is fast and temporary. The condition builder is precise and can be saved. Use search to explore, and a filter when you need a reliable result.

---

### Scenario 7: Build a daily work queue with a saved filter

**Goal:** Create a reusable filter for the work you check every morning.

**Real-world context:** Every day you open the same list: active incidents assigned to your group that are not waiting on you. Rebuilding that filter manually is wasted effort.

**Steps**

1. Open **Incident > All**.
2. Open the filter builder and add:
   - `[Active] [is] [true]`
   - `[Assignment group] [is] [Service Desk]` (or a group that exists in your PDI)
   - `[State] [is not] [On Hold]`
3. Click **Run** and check that the results make sense.
4. Open the filter menu again and choose **Save**.
5. Name the filter `My Daily Queue` and save it for yourself.
6. Open the list menu and find the saved filter under **Filters**.

**Expected result:** `My Daily Queue` is saved and can be applied in one click. It does not change anyone else's list.

**If it doesn't work:** If **Save** is unavailable, you may be editing a shared filter. Clear the breadcrumb back to **Incident > All**, rebuild the conditions, and save as a new personal filter.

**Challenge:** Create a second filter called `P1 Watchlist` that shows active Priority 1 incidents regardless of assignment group.

---

### Scenario 8: Navigate with breadcrumbs and the application picker

**Goal:** Move between applications and back to your starting point without losing context.

**Real-world context:** You are checking an incident, then need to look up the caller's user record, then return to the incident. Good administrators do this dozens of times a day.

**Steps**

1. Open **Incident > All** and open any incident.
2. Look at the breadcrumb trail at the top of the form. It should show something like `Incident > All > INC...`.
3. Click **Incident > All** in the breadcrumb to return to the list.
4. Open the **application picker** in the header and switch to **User Administration**.
5. Open **Users** and find the caller from your incident.
6. Use the breadcrumb or the application picker to return to **Incident**.

**Expected result:** You can move from a record to its list, switch applications, and return without using the browser Back button.

**If it doesn't work:** If the application picker is not visible, enable it in Scenario 4 or use the filter navigator to switch applications.

---

### Final checklist

- [ ] I saved at least two modules to Favorites.
- [ ] I impersonated a user and safely ended impersonation.
- [ ] I found a record with global search.
- [ ] I configured my theme and application picker.
- [ ] I changed my list row limit.
- [ ] I used both list search and the condition builder.
- [ ] I saved a personal filter.
- [ ] I navigated with breadcrumbs and the application picker.

---

### Extra practice

These challenges do not have step-by-step instructions. Try them on your own before moving to the next module.

1. **Build a caller lookup filter.** Create a filter on Incident for active records where the caller is a specific user. Save it as `Caller Follow-ups`.
2. **Compare two users.** Impersonate two different users and write down one visible difference in their menus or records. End impersonation after each test.
3. **Create a navigation cheat sheet.** List the five modules you expect to use most in this course and save each one to Favorites.
4. **Test list search limits.** Search for a word you know appears in a record, then search for a word that does not. Notice how the list responds.
5. **Practice safe exploration.** Open a record, inspect the fields, and close it without saving. Administrators need to explore without accidentally changing data.

---

### What to review next

In the next module, you will practice **Forms & Lists**: personalizing columns, changing form layouts, saving filters, adding sections, and applying formatters. The navigation skills from this lab will make those exercises much faster.
