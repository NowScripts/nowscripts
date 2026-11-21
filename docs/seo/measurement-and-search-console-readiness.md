# NowScripts Search Console & Organic Measurement Framework

**Document Version:** 1.0  
**Domain:** `https://www.nowscripts.in`  
**Date:** November 2026

---

## 1. Current Tracking & Measurement Infrastructure

NowScripts has established the following measurement baseline across the application:

| Component | Current State | Verification / Details |
| :--- | :--- | :--- |
| **Google Analytics 4 (GA4)** | **ACTIVE & CONFIGURED** | Measurement ID `G-865L2NE5D5` installed in `client/index.html` with SPA route transition tracking in `client/src/App.tsx`. |
| **Robots Directives** | **CONFIGURED** | `public/robots.txt` permits all standard search engines, blocks private/authenticated paths, points to `sitemap_index.xml`. |
| **XML Sitemaps** | **READY FOR SUBMISSION** | Automated build generation of 1,382 clean URLs across `sitemap_index.xml`, `page-sitemap.xml`, `course-sitemap.xml`, `blog-sitemap.xml`, and `community-sitemap.xml`. |
| **Canonical URL Enforcement** | **ACTIVE** | Every route dynamically emits an absolute self-referencing canonical tag (`https://www.nowscripts.in/...`). |
| **Structured Data (Schema.org)** | **VALIDATED** | Clean `@graph` schemas for `Organization`, `WebSite`, `BreadcrumbList`, `Course`, `LearningResource`, and `BlogPosting`. |
| **Google Search Console (GSC)** | **ACTION REQUIRED (MANUAL)** | Domain property needs to be claimed in Google Search Console using DNS or HTML tag verification. |

---

## 2. Google Search Console (GSC) Setup Guide

Because Google Search Console requires domain ownership verification tied to the site owner's Google account, follow these steps to connect:

### Step 1: Add Property in Google Search Console
1. Log in to [Google Search Console](https://search.google.com/search-console).
2. Click **Add Property**.
3. Choose **Domain** (e.g. `nowscripts.in`) or **URL Prefix** (`https://www.nowscripts.in`).

### Step 2: Verification Methods (Choose One)
- **Method A: DNS TXT Record (Recommended for Domain Property)**
  Add a TXT record to your DNS provider (e.g., Cloudflare, GoDaddy, Namecheap):
  - Record Type: `TXT`
  - Host / Name: `@`
  - Value: `google-site-verification=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`
- **Method B: HTML Tag (For URL Prefix)**
  Provide your unique verification token, and paste into `<head>` of `client/index.html`:
  ```html
  <meta name="google-site-verification" content="YOUR_UNIQUE_GSC_CODE" />
  ```

### Step 3: Submit XML Sitemaps
Once verified in GSC:
1. Navigate to **Index > Sitemaps** in the left sidebar.
2. In the "Add a new sitemap" input, enter:
   `sitemap_index.xml`
3. Click **Submit**.
4. Googlebot will automatically discover all sub-sitemaps (`page-sitemap.xml`, `course-sitemap.xml`, `blog-sitemap.xml`, `community-sitemap.xml`).

---

## 3. Organic KPI Measurement Plan

To evaluate SEO improvements objectively over time without fabricating metrics, NowScripts will track performance across three time horizons:

### 3.1 Primary Organic Metrics (GSC & GA4)
1. **Total Organic Clicks:** Number of searchers visiting NowScripts directly from Google Search.
2. **Total Organic Impressions:** How many times NowScripts pages appear in search results for relevant ServiceNow queries.
3. **Average Click-Through Rate (CTR):** Percentage of impressions resulting in a click (target: >3.5% on branded, >2.0% on non-branded).
4. **Average Search Position:** Average rank for target topics (e.g., top 10 for core API references).
5. **Coverage & Indexation Status:** Total pages indexed vs excluded (target: >95% indexation of course sitemap URLs).

### 3.2 Key Landing Page Clusters to Monitor
- **Role Roadmaps Hub:** `/paths` and all 44 individual path pages.
- **Core Scripting Lessons:**
  - `/learn/cad-glide-apis-1/topic-1-glide-api-gliderecord`
  - `/learn/cad-business-rules-1/topic-12-business-rules`
  - `/learn/cad-script-include-ajax/topic-1-script-includes-glideajax`
- **Fundamentals & Admin:**
  - `/learn/csa-intro-setup/ch1-servicenow-intro`
  - `/learn/csa-service-catalog-automation/ch18-flow-designer`
- **ITSM Best Practice Guides:**
  - `/learn/itsm-incident-management/incident-lifecycle-and-states`
  - `/learn/itsm-problem-management/problem-management-overview`
  - `/learn/itsm-cmdb/cmdb-architecture-and-ci-classes`
- **Interview & Career Prep:**
  - `/interview-prep` and `/interviews`
  - `/certifications`

### 3.3 Target Performance Milestones

| Milestone | Timeframe | Target Indexation | Target Monthly Impressions | Primary Focus |
| :--- | :--- | :--- | :--- | :--- |
| **Baseline** | Launch | Initial GSC crawl | Baseline discovery | Clean crawl of 1,382 sitemap URLs |
| **Month 1** | Post-Indexing | 500+ indexed URLs | 5,000+ impressions | Branded discovery, Core Role Roadmaps indexed |
| **Month 3** | Discovery Growth | 1,000+ indexed URLs | 25,000+ impressions | Top-50 rankings on CAD/CSA scripting queries |
| **Month 6** | Authority Hub | 1,300+ indexed URLs | 75,000+ impressions | Top-10 rankings on core ServiceNow tutorials |
