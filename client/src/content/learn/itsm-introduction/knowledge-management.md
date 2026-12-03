# Knowledge Management

### Introduction

Every Monday morning, the service desk receives the same question: "How do I connect to the VPN from home?"

Every time, an agent copies and pastes the same instructions into a reply. One agent explains it one way. Another agent forgets a step. A third agent sends a screenshot with outdated buttons.

The answer already exists. It is just trapped in people's heads and old chat messages.

**Knowledge management** solves this by turning solved work into reusable knowledge. A good article helps a user solve the problem alone, helps a new agent answer confidently, and helps the organization stop paying for the same question over and over.

In this lesson, you will learn how knowledge is organized, reviewed, published, and protected in an ITSM environment.

---

### Lesson overview

This lesson covers:

- The purpose of knowledge management
- Knowledge base structure and article types
- The knowledge lifecycle
- How knowledge supports incident resolution
- How access and permissions work

---

### Why knowledge management matters

Knowledge management helps in four ways.

**1. Faster resolution.** Agents find the answer instead of investigating from scratch.

**2. Self-service.** Users solve simple problems without opening a ticket.

**3. Consistency.** Everyone follows the same steps, so the answer does not depend on who is on shift.

**4. Less risk when people leave.** When an experienced engineer leaves, their knowledge stays in the system instead of leaving with them.

A knowledge article is not just documentation for the sake of documentation. It is a tool that should reduce effort, reduce errors, and improve the user experience.

> [!NOTE]
> The best knowledge article is not the longest one. It is the one that helps the right person solve the problem without asking a follow-up question.

---

### Knowledge base structure

A **knowledge base** is a collection of articles organized around a topic, audience, or service.

Most organizations use more than one knowledge base. For example:

- **IT knowledge base:** technical fixes and support guidance
- **HR knowledge base:** policies, benefits, and onboarding
- **Facilities knowledge base:** building access and maintenance
- **Customer knowledge base:** public product help

Inside a knowledge base, articles are grouped by category and sometimes by audience. A good structure makes the right article easy to find.

Common article types include:

| Article type | What it is for | Example |
| --- | --- | --- |
| **How-to** | Step-by-step instructions | How to connect to the VPN |
| **Troubleshooting** | Diagnose and fix a problem | Fixing a failed email sync |
| **FAQ** | Answers to common questions | What is the holiday schedule? |
| **Known error** | A documented cause and workaround | Known issue with the mobile app login |
| **Policy** | Rules and expectations | Password and access policy |
| **Reference** | Lookup information | Supported software list |

The type matters because it sets the reader's expectation. A how-to should be direct. A troubleshooting article should help the reader narrow down the cause. A policy article should be clear about what is allowed.

---

### The knowledge lifecycle

Knowledge is not finished when it is written. It goes through a lifecycle.

```mermaid
flowchart LR
    A["Create"] --> B["Review"]
    B --> C["Publish"]
    C --> D["Use"]
    D --> E["Update"]
    E --> B
    D --> F["Retire"]
```

**1. Create**

Someone writes an article based on a solved issue, a recurring question, or a process that needs documentation.

**2. Review**

A subject matter expert checks the article for accuracy, completeness, and clarity. The review should confirm that the steps actually work.

**3. Publish**

The article becomes visible to its intended audience.

**4. Use**

Agents link the article to incidents. Users find it in the portal or search.

**5. Update**

The article is revised when the product, process, or policy changes.

**6. Retire**

When an article is no longer valid, it is retired so people do not follow outdated instructions.

A common failure is to publish an article once and never review it again. Outdated knowledge is dangerous because it looks authoritative. A user may follow old steps and make the problem worse.

> [!TIP]
> Add a review date to important articles. A simple quarterly review catches more problems than a perfect process that nobody follows.

---

### Knowledge in incident resolution

Knowledge and incident management support each other.

**Before resolution:**

- The agent searches for an existing article.
- The article provides troubleshooting steps or a workaround.
- The agent links the article to the incident.

**During resolution:**

- If no article exists, the agent solves the issue and captures the steps.
- If the existing article was wrong, the agent updates it or requests an update.

**After resolution:**

- The article is improved with what was learned.
- The next agent or user benefits from the work.

This is the **knowledge-centered** mindset: solve the problem once, then capture the solution so it can be reused.

A good service desk measures more than ticket closure. It asks:

- Are agents linking articles to incidents?
- Are articles reducing repeat tickets?
- Are users finding answers in the portal?
- Are outdated articles being flagged and fixed?

---

### Access and permissions

Not all knowledge is for everyone.

Some articles are public and can be read by anyone. Others are internal, restricted to a support team, or limited to a specific department.

Access is usually controlled by:

- **Knowledge base permissions:** who can read or contribute to a base
- **User criteria:** rules based on user attributes, groups, or roles
- **Article state:** draft, review, published, retired
- **Ownership:** the person or group responsible for the article

A good rule is: **give people the knowledge they need to do their job, and nothing more.**

Sensitive information, such as security procedures or personal data, should not be visible to the entire company. At the same time, over-restricting knowledge defeats the purpose. If users cannot find the answer, they will open a ticket.

> [!WARNING]
> Never put passwords, API keys, or personal data in a knowledge article. Use a secure credential store and link to the proper process instead.

---

### What makes a good article?

A useful article usually has:

- A clear title that matches how people search
- A short summary of the problem or task
- The audience and prerequisites
- Numbered steps with expected results
- Screenshots only when they add value
- Common errors and what to do about them
- Related articles
- An owner and a review date

Write for the reader, not for the author. Avoid internal jargon when a plain word will do. If a step can be misunderstood, rewrite it.

A simple test: give the article to someone who has never done the task. If they can complete it without asking for help, the article is ready.

---

### A complete example

The service desk notices 30 incidents about a failing VPN client.

1. An agent solves one incident and records the fix.
2. The agent creates a knowledge article: "VPN client fails after the latest update."
3. The article includes the symptoms, the cause, the fix, and a workaround.
4. A network engineer reviews and publishes it.
5. The service desk links the article to the open incidents.
6. The portal shows the article to users who search for VPN help.
7. Two weeks later, the article is updated with a new screenshot.
8. When the vendor releases a permanent fix, the article is updated again.

The result: fewer repeat tickets, faster resolutions, and a consistent answer for everyone.

---

### Try it yourself

Think of a question you have answered more than once, such as how to reset a password, connect to Wi-Fi, or submit a form.

Write a short article outline with:

1. A search-friendly title
2. The problem or task in one sentence
3. Three to five numbered steps
4. One common mistake to avoid
5. A review date

Do not worry about making it perfect. The goal is to practice turning knowledge into a reusable asset.

---

### Knowledge check

<details>
<summary>1. What is the purpose of knowledge management?</summary>

To capture, organize, and share knowledge so people can solve problems consistently and efficiently. It supports self-service, faster incident resolution, and less dependence on individual experts.

</details>

<details>
<summary>2. What are three common article types?</summary>

Any three of: how-to, troubleshooting, FAQ, known error, policy, and reference articles.

</details>

<details>
<summary>3. Why does a knowledge article need a review step?</summary>

Review catches inaccurate, incomplete, or unsafe instructions before they reach users. It also confirms that the steps actually work and that the article is appropriate for its audience.

</details>

<details>
<summary>4. How does knowledge support incident resolution?</summary>

Agents can search for an article, use it to troubleshoot or apply a workaround, and link it to the incident. After resolution, the article can be improved so the next agent or user benefits.

</details>

<details>
<summary>5. Why should some knowledge be restricted?</summary>

Some articles contain sensitive procedures, security details, or personal data. Access controls make sure only the right audience can read or change that information. Over-restricting is also a problem because it drives users back to the service desk.

</details>

---

### Key takeaways

- Knowledge management turns solved work into reusable capability.
- A knowledge base organizes articles by topic, audience, and purpose.
- Articles should be created, reviewed, published, used, updated, and retired.
- Knowledge improves incident resolution and enables self-service.
- Access controls protect sensitive information without hiding useful guidance.
- Outdated knowledge is a risk. Review dates and ownership keep it trustworthy.

---

### What's next

In the next lesson, you will learn how SLAs set service expectations and how reporting and analytics show whether those expectations are being met.

---

### Additional resources

- [ServiceNow documentation: Knowledge Management](https://docs.servicenow.com/)
- [ServiceNow Community: Knowledge management best practices](https://www.servicenow.com/community/)
- [ITIL 4: Knowledge Management practice](https://www.axelos.com/certifications/itil-service-management)
