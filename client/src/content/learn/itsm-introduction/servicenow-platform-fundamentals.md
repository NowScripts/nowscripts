# ServiceNow Platform Fundamentals

### Introduction

Imagine a company that stores every support issue in a different place. Password problems live in an email inbox. Laptop requests live in a spreadsheet. Change approvals live in a chat channel. The asset list lives in a filing cabinet.

Now imagine someone asks, "How many open issues do we have for the finance department?"

Nobody can answer. The information exists, but it is scattered.

ServiceNow solves this by putting work into a **structured data model**. Every incident, request, change, user, and laptop is stored as a record in a table. Because the data is structured, the platform can connect it, search it, secure it, report on it, and automate it.

In this lesson, you will learn the basic building blocks of that model. These ideas form the foundation for everything else you will do in ServiceNow.

---

### Lesson overview

This lesson covers:

- How applications and modules are organized
- What tables, records, and fields are
- How forms and lists display data
- How tables relate to each other
- What the dictionary controls
- How users, groups, and roles control access

---

### Applications and modules

A ServiceNow **application** is a group of related features. For example, the ITSM application includes incident management, problem management, change management, and request management.

Inside an application, you will find **modules**. A module is a menu link that takes you to a specific page. It might open:

- A list of records
- A form for creating a record
- A dashboard
- A report
- A guided process

Think of an application as a department and modules as the doors inside that department. The Incident module opens incident work. The Problem module opens problem work.

> [!NOTE]
> You do not need to memorize the menu. Learn what data each module works with, and the menu will start to make sense.

---

### Tables, records, and fields

These three terms are the heart of the platform.

| Term | Plain-English meaning | Example |
| --- | --- | --- |
| **Table** | A container for similar records | The Incident table stores all incidents |
| **Record** | One item in a table | Incident INC0012345 |
| **Field** | One piece of information on a record | Priority, state, assigned to |

If you have used a spreadsheet, this will feel familiar:

- The table is the whole sheet.
- Each row is a record.
- Each column is a field.

The difference is that ServiceNow tables are relational. They can enforce rules, connect to other tables, and hold far more data than a spreadsheet can manage safely.

Every table has a name. Some common ITSM tables are:

| Table | What it stores |
| --- | --- |
| `incident` | Unplanned disruptions to a service |
| `problem` | The underlying cause of incidents |
| `change_request` | Planned changes to services or technology |
| `sc_req_item` | A requested item, such as a laptop |
| `task` | The parent table shared by many work items |
| `cmdb_ci` | Configuration items such as servers and applications |
| `sys_user` | User records |

You do not need to memorize these names on day one, but you will see them often.

---

### Forms and lists

A **list** shows many records at once. It is useful when you want to search, filter, sort, or compare work.

A **form** shows one record in detail. It is useful when you need to read the full description, update the state, add a work note, or change the assignment.

Most ServiceNow work follows the same pattern:

1. Open a list.
2. Filter the list to find the record you need.
3. Open the record in a form.
4. Update the fields and save.

> [!TIP]
> If you cannot find a record, do not scroll through hundreds of rows. Use the list filter. Learning to filter well is one of the most useful ServiceNow skills you can build.

---

### Data schema and relationships

A **schema** is the shape of your data. It describes which tables exist and how they connect.

ServiceNow uses relationships to avoid repeating information. For example, an incident does not need to store the user's full name, email, department, and manager. It stores a reference to the user record instead.

Common relationship patterns include:

- **Reference field:** one record points to another record. For example, an incident's "Caller" field points to a user.
- **Parent-child relationship:** one record belongs to a larger record. For example, a task may belong to a request.
- **Many-to-many relationship:** records on both sides can connect to many records on the other side. For example, users and groups.

The most important parent-child relationship in ITSM is the **task** table.

```mermaid
flowchart TD
    T["task<br/>(shared work fields)"]
    I["incident"]
    P["problem"]
    C["change_request"]
    R["sc_req_item"]
    T --> I
    T --> P
    T --> C
    T --> R
```

Incidents, problems, changes, and requested items all inherit from `task`. That is why they share fields such as number, state, priority, assignment group, and assigned to. It is also why the platform can report on all open work in one place.

This idea is called **table inheritance**. A child table gets the fields of its parent table and can add its own fields.

---

### The dictionary and configuration

The **dictionary** is the set of rules that describes a table's fields. For each field, it can define:

- The field's label, such as "Priority"
- The type of data, such as text, number, date, or reference
- Whether the field is mandatory
- The available choices, such as 1 - Critical, 2 - High, and so on
- Default values
- Who can read or write the field

The dictionary matters because it keeps data consistent. If priority were a free-text field, one person might type "high," another might type "urgent," and reports would break. A choice list keeps everyone using the same values.

Most ServiceNow configuration is done through forms and settings rather than code. This is called **configuration**. When a requirement cannot be met through configuration, teams may use **customization**, such as a script. Good platform teams prefer configuration because it is easier to maintain and upgrade.

> [!WARNING]
> "We can customize it" is not the same as "we should customize it." Every customization adds maintenance work. Start with the standard feature and only customize when the business need is clear.

---

### Users, groups, and roles

ServiceNow needs to know who you are and what you are allowed to do.

| Concept | What it means | Example |
| --- | --- | --- |
| **User** | A person with a login | Ana, a service desk agent |
| **Group** | A collection of users who share work | Payroll Support |
| **Role** | A set of permissions | `itil`, `admin`, `sn_incident_read` |

Access works roughly like this:

1. A user is added to one or more groups.
2. Groups and users are given roles.
3. Roles grant permissions.
4. Permissions decide which tables, fields, and actions the user can access.

This approach is called **role-based access control**, or RBAC. It is much safer than giving every person full administrator access.

A service desk agent might be able to create and update incidents. A problem manager might be able to close problems. An administrator can configure the platform. Each person gets the access they need, and no more.

---

### A simple example: the laptop request

Let's connect the concepts.

A new employee needs a laptop.

1. The employee submits a request through the service catalog.
2. ServiceNow creates a requested item record in the `sc_req_item` table.
3. The record references the employee in the `sys_user` table.
4. The record is assigned to the "IT Hardware" group.
5. The group has the roles needed to fulfill hardware requests.
6. The requested item may create a task for the warehouse team.
7. The task and requested item roll up to the parent request.
8. A report can now show how many laptops were requested this month.

One request touches several tables, but the user sees one simple experience.

---

### Try it yourself

Design a simple table for a library. It should store books that people borrow.

Write down:

1. The table name
2. Five fields you would include
3. One field that should be a choice list
4. One field that should reference another table
5. One group of people who should be able to update the records

There is no single correct answer. The goal is to practice thinking in tables, fields, and relationships.

---

### Knowledge check

<details>
<summary>1. What is the difference between a table and a record?</summary>

A **table** is a container for similar items. A **record** is one item inside that table. The Incident table holds many incident records.

</details>

<details>
<summary>2. Why do incidents, problems, and changes share fields such as number and state?</summary>

They all inherit from the `task` table. The parent table provides common fields, and each child table adds its own specialized fields. This keeps the platform consistent and makes cross-process reporting possible.

</details>

<details>
<summary>3. What does the dictionary control?</summary>

The dictionary controls how fields behave. It defines the label, data type, mandatory rules, choice values, defaults, and access rules for a field.

</details>

<details>
<summary>4. What is the difference between a user, a group, and a role?</summary>

A **user** is a person with a login. A **group** is a collection of users who share work. A **role** is a set of permissions. Users are placed in groups, and groups or users receive roles that grant access.

</details>

---

### Key takeaways

- Applications contain modules. Modules open lists, forms, dashboards, or guided processes.
- Tables store records. Records are made of fields.
- Lists show many records. Forms show one record in detail.
- Relationships connect tables and prevent duplicate data.
- The `task` table is the shared parent of many ITSM work items.
- The dictionary keeps field behavior consistent.
- Users get access through groups and roles, not by sharing administrator accounts.

---

### What's next

Now that you understand how ServiceNow stores and connects data, you are ready to see how that data supports real processes. In the next lesson, you will learn how incidents and problems work together to restore service and remove repeat failures.

---

### Additional resources

- [ServiceNow documentation: Tables and records](https://docs.servicenow.com/)
- [ServiceNow documentation: Access control](https://docs.servicenow.com/)
- [ServiceNow Community](https://www.servicenow.com/community/)
