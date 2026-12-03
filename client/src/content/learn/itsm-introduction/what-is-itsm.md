# Introduction to ITSM & ServiceNow

### Introduction

Imagine it is Monday morning at a company with 500 employees. The payroll system will not load. Finance cannot pay staff, managers are calling the service desk, and the CEO wants an update.

Now imagine the IT team has no process. One person reports the issue in a group chat. Another sends an email to the database team. A third restarts a server without telling anyone. Two hours later, three people are working on three different guesses, and nobody knows who is in charge.

That is the problem IT Service Management, or **ITSM**, is designed to solve. ITSM gives everyone a shared way to report work, prioritize it, fix it, and learn from it.

In this lesson, you will learn what ITSM is, where ITIL fits in, and how ServiceNow turns these ideas into a working platform.

---

### Lesson overview

This lesson covers:

- What ITSM means in plain English
- The difference between a service and a piece of infrastructure
- Four ITIL practices you will use every day
- Why companies use ServiceNow
- The main parts of the ServiceNow platform
- How to find your way around the ServiceNow interface

---

### Course roadmap

This module is a 10-lesson course. Each lesson is short enough to finish in one sitting, and each one builds on the last.

| Lesson | What you will learn |
| --- | --- |
| **1. Introduction to ITSM & ServiceNow** | What ITSM is, why services matter, and how ServiceNow supports the work |
| **2. ServiceNow Platform Fundamentals** | Tables, records, fields, forms, relationships, users, groups, and roles |
| **3. Incident & Problem Management** | Restoring service quickly, prioritizing work, and removing repeat causes |
| **4. Change & Release Management** | Standard, normal, and emergency changes, risk, CAB, and releases |
| **5. Service Request Management** | The service catalog, request fulfillment, portals, approvals, and SLAs |
| **6. CMDB Concepts** | Configuration items, relationships, service maps, and data governance |
| **7. Knowledge Management** | Knowledge bases, article lifecycles, permissions, and self-service |
| **8. SLA, Reporting & Analytics** | Service commitments, OLAs, KPIs, reports, dashboards, and trends |
| **9. Automation & Notifications** | Flow Designer, notification rules, scheduled jobs, and scripting basics |
| **10. Governance & Continuous Improvement** | Security, compliance, standardization, and a simple improvement cycle |

You can follow the course in order or jump to a lesson that matches your current work. If you are new to ITSM, start here and continue with lesson 2.

---

### What is ITSM?

**IT Service Management (ITSM)** is the way an organization plans, delivers, supports, and improves the technology services people depend on.

The most important word is **service**.

A server is not a service. A database is not a service. A service is the outcome those pieces of technology make possible, such as:

- Email that works when you open it
- Payroll that runs on time
- A website customers can use to buy products
- A laptop that is ready on a new employee's first day
- A password reset that takes two minutes instead of two days

ITSM asks a different question from traditional IT support. Traditional support asks, "Is the server on?" ITSM asks, "Can the business get its work done?"

> [!NOTE]
> A simple way to remember ITSM: **manage outcomes, not just equipment.**

---

### Why services matter more than servers

Users do not care which database failed or which network switch is blinking. They care that their work has stopped.

Consider a hospital. The doctors do not need to know how the patient records database is hosted. They need the records to open when a patient arrives. If the database is healthy but the login page is broken, the service is still down from the doctor's point of view.

This is why ITSM groups technology into services. A service usually includes:

- **People:** the support agents, engineers, and service owners
- **Processes:** how requests, incidents, and changes are handled
- **Technology:** the applications, servers, and networks involved
- **Agreements:** the response times and service levels users can expect

When all four work together, users get a reliable service. When one part is missing, the service suffers.

---

### The four ITIL practices you will hear every day

**ITIL** (Information Technology Infrastructure Library) is a collection of best practices for managing IT services. You do not need to memorize the whole framework to get started. These four practices appear in almost every ITSM job.

| Practice | The plain-English question | Example |
| --- | --- | --- |
| **Incident management** | Something is broken. How do we restore service quickly? | A user cannot log in to email. |
| **Problem management** | Why does this keep happening? | The same email login failure returns every Monday. |
| **Change management** | How do we make a change without breaking anything? | Installing a new email authentication server. |
| **Request management** | How do we give people standard things they need? | A new employee asks for a laptop. |

These practices work together:

1. An **incident** restores service now.
2. A **problem** investigates the cause so the incident stops repeating.
3. A **change** puts the permanent fix into production safely.
4. A **request** fulfills a planned need, such as access or equipment.

If you remember only one thing, remember this: an incident is a symptom, a problem is the cause, and a change is how you treat the cause.

---

### What is ServiceNow?

ServiceNow is a cloud platform that many companies use to run ITSM. Instead of tracking work in email, spreadsheets, and chat, teams use one system to:

- Record incidents and service requests
- Track changes and approvals
- Store information about users and equipment
- Publish knowledge articles
- Report on service performance
- Automate repetitive tasks

ServiceNow is more than a ticketing tool. It is a **platform**. Many applications share the same data, users, security rules, and automation tools. That shared foundation is why an incident can be linked to a problem, a change, a knowledge article, and a report without anyone re-entering the same information.

---

### The main parts of the platform

You will hear these terms constantly, so here is a simple translation:

| Part | What it means in plain English |
| --- | --- |
| **Table** | Where records are stored. Think of a very large, well-organized spreadsheet. |
| **Record** | One item in a table, such as one incident or one user. |
| **Field** | A column on a record, such as priority, state, or assigned to. |
| **Form** | The screen used to view or edit one record. |
| **List** | A view of many records from a table. |
| **Module** | A menu link that opens a table, form, or dashboard. |
| **User, group, role** | Who can log in and what they are allowed to do. |
| **Flow or workflow** | The steps and automations that move work forward. |

> [!TIP]
> When you learn a new ServiceNow feature, ask three questions: *Which table stores this? Which process uses it? Who needs to see it?*

---

### Your first look at the ServiceNow screen

The exact layout depends on the version and your company's configuration, but most ServiceNow screens include the following areas.

1. **The navigation bar** at the top. It shows the application you are in, global search, notifications, and your profile.
2. **The application menu.** This is the main menu for the product you are using, such as ITSM.
3. **The filter navigator.** A search box that helps you jump to a module, table, or page.
4. **Lists and forms.** Lists show many records. Forms show one record in detail.
5. **The activity stream.** A running history of comments, work notes, and changes on a record.

A common beginner mistake is trying to memorize every menu item. Do not do that. Instead, learn how to search, open a list, filter it, and open a record. Those four skills will take you a long way.

---

### How one incident moves through the platform

Here is a simple example of how the pieces fit together:

1. An employee reports that the payroll site is not loading.
2. ServiceNow creates an **incident** record with a number, description, and priority.
3. The incident is assigned to the payroll support group.
4. An agent adds work notes and communicates with the user.
5. The agent restores service and moves the incident to resolved.
6. If the same issue keeps returning, the team creates a **problem** to investigate the cause.
7. The permanent fix is planned as a **change**.
8. The fix is documented in a **knowledge article** so the next agent can solve it faster.

Every step is connected because every step uses the same platform.

---

### Try it yourself

Think about three services you used today. For example:

- Email
- Wi-Fi
- Online banking
- A food delivery app
- Your company's leave request portal

For each service, write down:

1. What you actually needed from it
2. One thing that could break it
3. One thing the IT team would need in order to fix it

This small exercise helps you practice the ITSM mindset: start with the user's outcome, then work backward to the technology.

---

### Knowledge check

This section contains questions to check your understanding. Try answering them before opening the answers.

<details>
<summary>1. What is the difference between an incident and a problem?</summary>

An **incident** is a single disruption to a service. The goal is to restore service as quickly as possible.

A **problem** is the underlying cause of one or more incidents. The goal is to find and remove the cause so the incidents stop repeating.

</details>

<details>
<summary>2. Why is a server not the same thing as a service?</summary>

A server is a technical component. A service is the outcome a user receives, such as email, payroll, or online checkout. A server can be healthy while the service is still unavailable because of a broken login page, a network issue, or a bad application deployment.

</details>

<details>
<summary>3. What does a change have to do with a problem?</summary>

A problem identifies the root cause. A change is often how the permanent fix is safely implemented. For example, a problem may find that an outdated authentication service causes repeated login incidents. The change replaces that service during an approved maintenance window.

</details>

<details>
<summary>4. Name three things ServiceNow can manage for an ITSM team.</summary>

Any three of the following: incidents, problems, changes, service requests, approvals, knowledge articles, users, assets, configuration items, reports, dashboards, and automations.

</details>

---

### Key takeaways

- ITSM is about delivering reliable services, not just keeping equipment running.
- ITIL is a best-practice framework; ServiceNow is a platform that helps teams put those practices to work.
- Incidents restore service. Problems find the cause. Changes fix the cause safely. Requests fulfill planned needs.
- ServiceNow stores work in tables, displays it in lists and forms, and connects processes through shared data.
- Start with the user's outcome. The technology is only useful if it helps someone get work done.

---

### What's next

In the next lesson, you will look inside the ServiceNow platform itself. You will learn how applications, tables, forms, fields, users, groups, and roles fit together, and why the data model matters more than the menus.

---

### Additional resources

- [ServiceNow documentation: IT Service Management](https://docs.servicenow.com/)
- [ITIL 4 Foundation: key concepts](https://www.axelos.com/certifications/itil-service-management)
- [Now Learning: ServiceNow training](https://nowlearning.servicenow.com/)
