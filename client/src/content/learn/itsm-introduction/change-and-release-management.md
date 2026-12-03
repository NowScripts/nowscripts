# Change & Release Management

### Introduction

A company wants to improve its customer login page. A developer makes the change on a laptop, tests it for five minutes, and deploys it directly to production on a Friday afternoon.

For ten minutes, everything looks fine. Then customers start reporting that they cannot log in. The new page works, but it sends login requests to an old server that was removed months ago. The team has no rollback plan, so they scramble to rebuild the old page while customers wait.

This is the problem change and release management solve. They are not meant to slow teams down. They are meant to make change **predictable**, so speed does not come at the cost of reliability.

In this lesson, you will learn how changes are classified and reviewed, what a release is, and how the two work together.

---

### Lesson overview

This lesson covers:

- The purpose of change management
- Standard, normal, and emergency changes
- Risk assessment and the role of the CAB
- Implementation, test, and backout plans
- The purpose of release management
- How change and release management connect

---

### What is change management?

**Change management** is the practice of adding, modifying, or removing something in a controlled way.

That "something" could be:

- A software update
- A new server
- A network configuration
- A database change
- A new approval workflow
- A vendor integration

The goal is not to approve every tiny action. The goal is to make sure changes are:

- Understood before they happen
- Assessed for risk
- Tested where possible
- Approved by the right people
- Reversible if something goes wrong
- Communicated to the people affected

> [!NOTE]
> Change management is about **managing risk**, not creating paperwork. A good process makes the safe path the fast path.

---

### Types of changes

Most organizations use three change models.

| Type | What it means | Example |
| --- | --- | --- |
| **Standard** | Low-risk, repeatable, pre-approved | Restarting a standard service or applying a routine patch |
| **Normal** | Needs review and approval before work begins | Upgrading a payroll application |
| **Emergency** | Needed immediately to restore service or prevent major harm | Fixing a critical security vulnerability during an outage |

**Standard changes** are the most efficient. Because the risk is well understood and the steps are documented, they can follow a pre-approved process. They should still be recorded, but they do not need a full review every time.

**Normal changes** go through a review process. Depending on risk, they may need approval from a technical lead, a service owner, or a change advisory board.

**Emergency changes** skip the normal lead time because the situation is urgent. They still need documentation and review, but that review may happen after the change is implemented. An emergency change is not a free pass to skip controls.

---

### Risk assessment and the CAB

Before a normal change is approved, the team should understand the risk.

A simple risk assessment asks:

1. **What could go wrong?** List the realistic failure modes.
2. **How likely is it?** Consider complexity, testing, and team experience.
3. **How bad would it be?** Consider customers, revenue, compliance, and safety.
4. **What will we do if it happens?** Define the backout plan.
5. **Who needs to know?** Plan communication before and after the change.

The **Change Advisory Board (CAB)** is a group that reviews higher-risk changes. It usually includes representatives from operations, application teams, security, and the business.

The CAB is not there to say no to everything. Its job is to ask useful questions:

- Has this been tested?
- What is the rollback plan?
- What is the maintenance window?
- Who is on call?
- How will we know if the change worked?
- Are there conflicting changes on the same service?

> [!TIP]
> A change with no backout plan is not a controlled change. It is a hope.

---

### Implementation, test, and backout plans

A good change record includes three plans.

**1. Implementation plan**

The step-by-step instructions for making the change. It should be clear enough that another qualified engineer could follow it.

**2. Test plan**

How the team will confirm the change worked. Good tests check the user outcome, not just whether the server started.

For example:

- Weak test: "The service is running."
- Strong test: "A test user can log in, load the dashboard, and complete a sample order."

**3. Backout plan**

How the team will return to the previous state if the change fails. The backout plan should include:

- The trigger for rolling back
- The steps to roll back
- Who makes the decision
- How long the rollback should take
- How to confirm the rollback worked

A change can be technically successful and still fail the business. If the new login page works but locks out a key customer group, the change should be rolled back or fixed quickly.

---

### What is release management?

A **release** is a collection of changes delivered together as one unit.

Release management coordinates:

- Which changes are included
- The order in which they are deployed
- The environments used for testing and production
- Communication with users
- Validation after deployment
- Rollback readiness

Think of change management as approving individual ingredients and release management as planning the meal. You can approve every ingredient, but the meal can still go wrong if the timing and combination are poor.

A release might include:

- A new application version
- A database update
- A configuration change
- A new integration
- Updated documentation and training

---

### Change versus release

| Question | Change management | Release management |
| --- | --- | --- |
| What is it? | One controlled modification | A group of changes delivered together |
| Main focus | Risk and approval | Coordination and delivery |
| Typical question | "Is this change safe to make?" | "Are all the pieces ready to go live together?" |
| Output | An approved change record | A deployed release with validation |

The two practices overlap. A release contains changes, and each change still needs the right level of review.

---

### A simple change and release flow

```mermaid
flowchart LR
    A["Identify need"] --> B["Create change"]
    B --> C{"Risk level?"}
    C -->|Standard| D["Pre-approved process"]
    C -->|Normal| E["Review & CAB"]
    C -->|Emergency| F["Emergency approval"]
    D --> G["Implement"]
    E --> G
    F --> G
    G --> H["Test & validate"]
    H --> I{"Worked?"}
    I -->|Yes| J["Close change"]
    I -->|No| K["Backout plan"]
```

A release adds one more layer: it groups related changes and coordinates their deployment so they do not conflict.

---

### A complete example

A company plans to upgrade its customer portal.

**The change:**

- Type: Normal
- Risk: Medium
- Reason: The current version is out of support
- Implementation: Deploy the new version during a Saturday maintenance window
- Test: A test user can log in, view an order, and submit a support request
- Backout: Restore the previous version from the deployment package
- Approval: Application owner, security, and CAB

**The release:**

- Includes the portal upgrade, a database migration, and updated documentation
- Runs in a test environment first
- Deploys to production in a planned sequence
- Includes a communication plan for customers
- Includes a validation checklist and rollback decision point

The change answers, "Is this safe?" The release answers, "Is everything ready together?"

---

### Try it yourself

Think of a change you have seen recently, such as a phone update, a website redesign, or a new process at work.

Write down:

1. What changed
2. Who was affected
3. One risk the team should have considered
4. One test that would prove it worked
5. What a sensible backout plan would look like

---

### Knowledge check

<details>
<summary>1. What is the difference between a standard change and a normal change?</summary>

A **standard change** is low-risk, repeatable, and pre-approved. It follows a documented process without a full review each time. A **normal change** requires review and approval before implementation because its risk or impact is higher.

</details>

<details>
<summary>2. What is the purpose of a CAB?</summary>

The Change Advisory Board reviews higher-risk changes and asks questions about testing, risk, timing, communication, and rollback. Its goal is to reduce the chance of an outage, not to block work for its own sake.

</details>

<details>
<summary>3. Why does a change need a backout plan?</summary>

A backout plan describes how to return to the previous state if the change fails. It reduces downtime and gives the team a clear decision path instead of improvising during an outage.

</details>

<details>
<summary>4. How is a release different from a change?</summary>

A change is one controlled modification. A release is a group of changes delivered together as a coordinated unit. Change management focuses on risk and approval; release management focuses on coordination and delivery.

</details>

<details>
<summary>5. Why are emergency changes still recorded and reviewed?</summary>

Emergency changes are urgent, but they still carry risk. Recording and reviewing them preserves accountability, supports audits, and helps the team learn from the event. The review may happen after implementation, but it should not be skipped entirely.

</details>

---

### Key takeaways

- Change management makes modifications safer and more predictable.
- Standard changes are pre-approved, normal changes need review, and emergency changes are urgent but still controlled.
- Risk assessment considers likelihood, impact, testing, communication, and rollback.
- A change needs an implementation plan, a test plan, and a backout plan.
- A release coordinates multiple changes so they go live together safely.
- The goal is not fewer changes. The goal is fewer **surprises**.

---

### What's next

In the next lesson, you will learn how service requests differ from incidents and how a service catalog turns common needs, such as laptop requests and access approvals, into a repeatable fulfillment process.

---

### Additional resources

- [ServiceNow documentation: Change Management](https://docs.servicenow.com/)
- [ServiceNow documentation: Release Management](https://docs.servicenow.com/)
- [ITIL 4: Change Enablement practice](https://www.axelos.com/certifications/itil-service-management)
