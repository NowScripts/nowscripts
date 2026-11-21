# NowScripts Editorial & Content Standards

**Document Version:** 1.0  
**Effective Date:** November 2026  
**Governing Body:** NowScripts Editorial & Technical Review Board

---

## 1. Mission & Editorial Philosophy

NowScripts exists to provide the global ServiceNow community with accurate, battle-tested, and developer-first knowledge. Our editorial standards ensure every tutorial, guide, and interview question published on NowScripts meets enterprise technical rigor.

We adhere strictly to Google's Search Quality Rater Guidelines regarding **E-E-A-T** (Experience, Expertise, Authoritativeness, and Trustworthiness). We do not publish generic AI hallucinations, fabricated technical capabilities, or unvetted scripts that could jeopardize production enterprise instances.

---

## 2. Core Editorial Principles

### 2.1 Technical Accuracy & Code Safety
- Every code snippet must run without syntax errors on modern ServiceNow releases (Vancouver, Washington DC, Xanadu, or later).
- **Client-Side Safety:** Never advocate synchronous queries (`new GlideRecord()` in Client Scripts) or synchronous `g_form.getReference()` without a callback function.
- **Server-Side Safety:** Always check `gr.next()` or `gr.hasNext()` before accessing record fields. Never run unbounded queries (`gr.query()`) on large transaction tables (`sys_audit`, `syslog`, `incident`) without restrictive encoded queries or `.setLimit()`.
- **Recursion Prevention:** Server-side scripts that update records (`current.update()`) inside a Business Rule must be strictly forbidden in `before` or `after` business rules to prevent infinite loops.

### 2.2 Release Currency & Family Versioning
- ServiceNow introduces new features and architectural changes twice a year (Spring and Fall family releases).
- Authors must explicitly state the minimum verified release for a feature (e.g., *"Verified on Washington DC and Xanadu"*).
- When documenting features that differ across UI paradigms (e.g., Next Experience / Polaris Workspaces vs Core UI16), clearly delineate instructions for both.

### 2.3 Structure & Readability
Every educational article on NowScripts must follow a predictable, learner-friendly hierarchy:
1. **Title:** Clear, search-intent focused, descriptive (avoid clickbait).
2. **Metadata Frontmatter:** Title, description, difficulty, estimated reading time, author, last verified date, and verified release.
3. **Overview & Business Value:** Why this capability matters in enterprise IT operations.
4. **Prerequisites:** Minimum instance roles (e.g., `admin`, `itil`, `script_include_admin`), plugins, and foundational knowledge.
5. **Implementation Steps:** Logical, sequential walkthrough with annotated code blocks.
6. **Execution Output & Verification:** Clear instructions on how to test and verify the change in a Personal Developer Instance (PDI).
7. **Troubleshooting & Common Pitfalls:** Real-world gotchas, security considerations, and error messages.
8. **Authoritative References:** Outbound links to official ServiceNow Product Documentation (`docs.servicenow.com`) and Developer Portal guides.

---

## 3. Formatting & Code Conventions

### Code Blocks
All code blocks must specify language tags (`javascript`, `html`, `json`, `xml`, `bash`) to enable syntax highlighting:
```javascript
// Clean, documented ServiceNow server-side snippet
var incGr = new GlideRecord('incident');
incGr.addActiveQuery();
incGr.addQuery('priority', 1);
incGr.setLimit(10);
incGr.query();

while (incGr.next()) {
    gs.info('P1 Incident: {0} - {1}', incGr.getValue('number'), incGr.getValue('short_description'));
}
```

### Alert Callouts
Use markdown blockquotes for alerts:
- `> [!NOTE]` for contextual architectural notes.
- `> [!IMPORTANT]` for mandatory configuration prerequisites or role requirements.
- `> [!WARNING]` for deprecation notices or risk warnings (e.g., performance impact on production).

---

## 4. Attribution, Review & Correction Policy

- **Author Attribution:** Content is attributed to verified contributors or the NowScripts Technical Review Team with their actual area of expertise.
- **Peer Review:** Technical guides undergo validation against an active ServiceNow Personal Developer Instance (PDI) before publication.
- **Correction Protocol:** If a reader or community member discovers an inaccuracy or outdated API, they can submit a correction via our GitHub repository or contact the editorial team directly. Corrections are reviewed within 48 hours.
