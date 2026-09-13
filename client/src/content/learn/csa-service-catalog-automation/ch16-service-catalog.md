## What is the Service Catalog?
The **Service Catalog** is the storefront of ServiceNow. It is a portal where users can browse and request IT services, hardware, software, or access. 

Think of it like shopping on Amazon, but for your company's IT department. Instead of sending an email saying "I need a new laptop," users go to the Service Catalog, select the laptop they want, fill out a form, and click "Submit."

---

## Key Components of the Service Catalog

### 1. Catalog Items
A **Catalog Item** is the actual good or service that a user can request. 
* **Examples:** Requesting a new iPhone, ordering a monitor, requesting access to a software application, or onboarding a new employee.

### 2. Categories
To keep the storefront organized, items are grouped into **Categories**.
* **Examples:** Hardware, Software, Network, HR Services.

### 3. Variables
When ordering an item on Amazon, you might have to choose the color or size. In ServiceNow, these choices are called **Variables**.
Variables are the questions on the form that ask the user for specific details.
* **Examples:** "What size monitor do you need?" (Drop-down variable), "Provide a business justification" (Multi-line text variable).

### 4. Variable Sets
If multiple Catalog Items share the same questions (e.g., "Who is your Manager?" and "What is your Cost Center?"), you can group these variables into a **Variable Set**.
A Variable Set can be attached to hundreds of Catalog Items so you don't have to recreate the same questions over and over again.

---

## The Request Fulfillment Process
When a user submits an order from the Service Catalog, ServiceNow automatically generates three distinct records to track the progress. This is known as the **REQ-RITM-SCTASK** hierarchy.

### 1. Request (REQ)
* The overarching "shopping cart."
* It holds all the items the user just ordered.
* If you order a laptop, a mouse, and software access in one go, you get **one** Request (REQ).

### 2. Requested Item (RITM)
* Represents the specific individual items inside the shopping cart.
* Every Catalog Item ordered generates its own RITM.
* In the example above, you get **three** RITMs (one for the laptop, one for the mouse, one for the software).
* Workflows and approvals are attached at the RITM level.

### 3. Catalog Task (SCTASK)
* The actual work assignments required to fulfill the RITM.
* If the RITM is for a new laptop, the SCTASKs might be:
  1. Task 1: Procurement team to purchase the laptop.
  2. Task 2: Desktop Support team to install Windows and deliver the laptop.

---

## Order Guides and Record Producers
Beyond standard Catalog Items, the Service Catalog offers two other special types of requests:

* **Order Guides:** Used for grouping multiple related catalog items into one single request process. The classic example is "New Employee Onboarding." Based on the user's job title, the Order Guide dynamically suggests the laptop, software, and desk phone they need.
* **Record Producers:** A specific type of catalog item that allows users to create records in *other* tables (like Incident or Change) directly from the Service Catalog. For example, a "Report an IT Issue" form in the catalog is actually a Record Producer that creates an Incident record in the background.
