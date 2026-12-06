/**
 * Curated video courses shown in the Learn dashboard.
 *
 * Source: TechWithPri public YouTube playlists, accessed December 2026.
 * Video IDs are stored explicitly so the sidebar can deep-link to the exact
 * lesson. Titles are shortened for the NowScripts video sidebar; the original
 * playlist remains the canonical source and is linked from the UI.
 */

export type VideoLesson = {
  id: string;
  youtubeId: string;
  title: string;
};

export type VideoChapter = {
  id: string;
  title: string;
  description: string;
  videos: VideoLesson[];
};

export type VideoCourse = {
  id: "admin-fundamentals" | "development";
  trackSlug: string;
  title: string;
  description: string;
  playlistId: string;
  playlistUrl: string;
  sourceName: string;
  sourceUrl: string;
  chapters: VideoChapter[];
};

export const VIDEO_COURSES: VideoCourse[] = [
  {
    id: "admin-fundamentals",
    trackSlug: "csa-certification",
    title: "ServiceNow Administration Fundamentals",
    description:
      "A practical video route through the platform: navigation, data modeling, automation, security, catalog, CMDB, reporting, and operations.",
    playlistId: "PLe4QSsKLT0SZsLgx2f-tthW_lzBnFpsQ2",
    playlistUrl:
      "https://www.youtube.com/playlist?list=PLe4QSsKLT0SZsLgx2f-tthW_lzBnFpsQ2",
    sourceName: "TechWithPri",
    sourceUrl: "https://www.youtube.com/@techwithpri",
    chapters: [
      {
        id: "platform-basics",
        title: "Platform Basics",
        description:
          "Start with the interface: records, lists, forms, filters, and navigation.",
        videos: [
          { id: "welcome", youtubeId: "Jen9x45DCFw", title: "Welcome to ServiceNow" },
          { id: "what-is-servicenow", youtubeId: "a--7VoTBWvA", title: "What Is ServiceNow?" },
          { id: "your-own-instance", youtubeId: "YXbawlnWlrY", title: "Get Your Own Instance" },
          { id: "records-lists-forms", youtubeId: "GDhFuSmxiQU", title: "Records, Lists & Forms" },
          { id: "search-filters", youtubeId: "WjGst1QBa3o", title: "Search, Filters & Breadcrumbs" },
          { id: "context-menus", youtubeId: "yOlMWyqtKew", title: "Context Menus" },
          { id: "modify-lists-forms", youtubeId: "US99GnAA_pM", title: "Modify Lists & Forms" }
        ]
      },
      {
        id: "automation-update-sets",
        title: "Automation & Update Sets",
        description:
          "Understand execution order and move configuration safely between instances.",
        videos: [
          { id: "client-vs-server", youtubeId: "UcrtbUP2f5A", title: "Client vs Server" },
          { id: "ui-policies", youtubeId: "6HGjMMLbcus", title: "UI Policies" },
          { id: "ui-actions", youtubeId: "hPiH4mqrbaE", title: "UI Actions" },
          { id: "business-rules", youtubeId: "kHY0Ik91FJo", title: "Business Rules" },
          { id: "client-scripts", youtubeId: "SCkKbdZw2aY", title: "Client Scripts" },
          { id: "data-policies", youtubeId: "u1JZ8CNerEE", title: "Data Policies" },
          { id: "update-sets", youtubeId: "dZ591HaH4lE", title: "Update Sets" },
          { id: "advanced-update-sets", youtubeId: "9Qt58aej-W8", title: "Advanced Update Sets" }
        ]
      },
      {
        id: "data-modeling",
        title: "Data Modeling",
        description:
          "Tables, fields, references, and the schema decisions behind them.",
        videos: [
          { id: "tables", youtubeId: "suO3HN_CIWk", title: "Tables" },
          { id: "fields", youtubeId: "Uaipl6fLp5I", title: "Fields & Field Types" },
          { id: "reference-dot-walking", youtubeId: "Pfmhyg_z4I0", title: "Reference Fields & Dot-Walking" },
          { id: "table-relationships", youtubeId: "zhbGdg1xe9A", title: "Table Relationships" },
          { id: "custom-table", youtubeId: "rvFSy-ZuCmg", title: "Create a Custom Table" },
          { id: "extend-table", youtubeId: "FPQ8XOyY0Ms", title: "Extend Tables & Dictionary Overrides" }
        ]
      },
      {
        id: "users-security",
        title: "Users, Groups & Security",
        description:
          "Who can see and do what, from group membership to access control lists.",
        videos: [
          { id: "users-groups", youtubeId: "DPWc99ZulXI", title: "Users & Groups" },
          { id: "roles", youtubeId: "BwJUCMdF4oU", title: "Roles" },
          { id: "acls", youtubeId: "5x96qND4SDA", title: "Access Control Lists (ACLs)" }
        ]
      },
      {
        id: "imports-slas",
        title: "Imports & SLAs",
        description:
          "Bring data into the platform and measure service commitments.",
        videos: [
          { id: "import-sets", youtubeId: "OQHRaua-3S0", title: "Import Sets" },
          { id: "import-data", youtubeId: "WBcpL2r5U5Y", title: "Import Data with Import Sets" },
          { id: "configure-slas", youtubeId: "NxLlSp9qB04", title: "Configure SLAs" }
        ]
      },
      {
        id: "catalog-flow",
        title: "Service Catalog & Flow Designer",
        description:
          "Build requestable items and automate fulfillment end to end.",
        videos: [
          { id: "catalog-components", youtubeId: "NAuc8pDPBmY", title: "Service Catalog Components" },
          { id: "order-guides", youtubeId: "_K5fGbr8YaI", title: "Order Guides & Record Producers" },
          { id: "iphone-catalog-item", youtubeId: "kqNJLyFTHqc", title: "Build an iPhone Catalog Item" },
          { id: "flow-designer", youtubeId: "hhhtOcabGro", title: "What Is Flow Designer?" },
          { id: "flow-use-cases", youtubeId: "TUFC-CzyyJg", title: "Flow Designer Use Cases" },
          { id: "catalog-flow-build", youtubeId: "qIbtRNekzAk", title: "Build a Catalog Item Flow" }
        ]
      },
      {
        id: "cmdb-portal-knowledge",
        title: "CMDB, Portal & Knowledge",
        description:
          "Connect services, assets, self-service, and knowledge in one operating model.",
        videos: [
          { id: "cmdb", youtubeId: "Xc71qSuk9nw", title: "What Is CMDB?" },
          { id: "ci-relationships", youtubeId: "plAvHDzC2d8", title: "Create CIs & Relationships" },
          { id: "cmdb-in-itsm", youtubeId: "bZoB3EV4tuw", title: "CMDB in ITSM" },
          { id: "service-portal", youtubeId: "uo55TnfSfOs", title: "Service Portal" },
          { id: "knowledge-management", youtubeId: "hR9Z7-IQR5M", title: "Knowledge Management" }
        ]
      },
      {
        id: "workspace-reporting-security",
        title: "Workspaces, Reporting & Security",
        description:
          "Operate the platform: workspaces, reporting, notifications, and security.",
        videos: [
          { id: "workspace-employee-center", youtubeId: "Ogubz9A6hHE", title: "Workspace & Employee Center" },
          { id: "reporting-dashboards", youtubeId: "4p07veAcE1s", title: "Reporting & Dashboards" },
          { id: "build-reports", youtubeId: "mVpyPvVbhqk", title: "Build Reports & Visualizations" },
          { id: "instance-configuration", youtubeId: "W0NnB4qDPSg", title: "Instance Configuration" },
          { id: "email-notifications", youtubeId: "swpZLmCg-pM", title: "Email Notifications" },
          { id: "shared-responsibility", youtubeId: "Qyo92Z55_ps", title: "Shared Responsibility Model" },
          { id: "security-center", youtubeId: "5urug6F_yvA", title: "Security Center" }
        ]
      }
    ]
  },
  {
    id: "development",
    trackSlug: "cad-certification",
    title: "ServiceNow Development",
    description:
      "A developer-focused video route from Glide APIs and client scripts to custom apps, ATF, and complex production patterns.",
    playlistId: "PLe4QSsKLT0SbaCL40-KRIkZIcedofQgv4",
    playlistUrl:
      "https://www.youtube.com/playlist?list=PLe4QSsKLT0SbaCL40-KRIkZIcedofQgv4",
    sourceName: "TechWithPri",
    sourceUrl: "https://www.youtube.com/@techwithpri",
    chapters: [
      {
        id: "scripting-foundations",
        title: "Scripting Foundations",
        description:
          "The APIs and patterns every ServiceNow developer uses.",
        videos: [
          { id: "welcome", youtubeId: "Ca3t0PKXVJE", title: "Welcome to Development" },
          { id: "explore-apis", youtubeId: "i1Piu8Rh-IQ", title: "Explore ServiceNow APIs" },
          { id: "gliderecord", youtubeId: "IhU4HPRIqRU", title: "GlideRecord" },
          { id: "gliderecord-1", youtubeId: "lZePKPNTnLs", title: "GlideRecord Methods, Part 1" },
          { id: "gliderecord-2", youtubeId: "8_DP3oCGhQ8", title: "GlideRecord Methods, Part 2" },
          { id: "glideaggregate-1", youtubeId: "ngvLrDhuDvw", title: "GlideAggregate, Part 1" },
          { id: "glideaggregate-2", youtubeId: "tS-hrjloFtc", title: "GlideAggregate, Part 2" },
          { id: "glidesystem", youtubeId: "taXzg8PBOlg", title: "GlideSystem" }
        ]
      },
      {
        id: "client-side-apis",
        title: "Client-Side APIs",
        description:
          "Control forms, users, and client-server data safely.",
        videos: [
          { id: "g-form", youtubeId: "dKk4JOn7b4I", title: "GlideForm (g_form)" },
          { id: "g-user", youtubeId: "4GjZp9aKv7k", title: "GlideUser (g_user)" },
          { id: "g-scratchpad", youtubeId: "JBamKg08xDo", title: "g_scratchpad" },
          { id: "get-reference", youtubeId: "ysCuISrOQlI", title: "getReference: Callback vs No Callback" },
          { id: "business-rule-use-cases", youtubeId: "VvQLOFsua60", title: "Business Rule Use Cases" }
        ]
      },
      {
        id: "script-includes-glideajax",
        title: "Script Includes & GlideAjax",
        description:
          "Reusable server logic and client-callable APIs.",
        videos: [
          { id: "script-include", youtubeId: "sqFF9r6I8EY", title: "What Is a Script Include?" },
          { id: "classless-script-include", youtubeId: "FE_LC-1yuIk", title: "Classless Script Includes" },
          { id: "class-script-include", youtubeId: "ui5Pc69Iy4o", title: "Class Script Includes" },
          { id: "glideajax", youtubeId: "grlxZIxINbM", title: "GlideAjax" },
          { id: "return-multiple-values", youtubeId: "HLy5_Ko-kA8", title: "Return Multiple Values" },
          { id: "complex-script-include-1", youtubeId: "PCC1AAmYBRU", title: "Complex Script Includes, Part 1" },
          { id: "complex-script-include-2", youtubeId: "LLX0-eT2qnk", title: "Complex Script Includes, Part 2" },
          { id: "complex-script-include-3", youtubeId: "Iy9_bK1i-do", title: "Complex Script Includes, Part 3" }
        ]
      },
      {
        id: "ui-actions-scope",
        title: "UI Actions & App Architecture",
        description:
          "Add actions and choose the right application scope.",
        videos: [
          { id: "ui-action-use-cases", youtubeId: "ePPfYXTcjI4", title: "UI Action Use Cases" },
          { id: "custom-applications", youtubeId: "kp7ciReZDoo", title: "Custom Applications" },
          { id: "global-vs-private", youtubeId: "_7-vrw4mV7k", title: "Global vs Private Scope" }
        ]
      },
      {
        id: "build-custom-app",
        title: "Build a Custom App",
        description:
          "A ten-part build from an empty application to a working feature.",
        videos: [
          { id: "custom-app-1", youtubeId: "tCpy3XNj_PE", title: "Build a Custom App, Part 1" },
          { id: "custom-app-2", youtubeId: "NMdohoRLlqI", title: "Build a Custom App, Part 2" },
          { id: "custom-app-3", youtubeId: "vrt_x2J0s3A", title: "Build a Custom App, Part 3" },
          { id: "custom-app-4", youtubeId: "CZjGbGEfwH0", title: "Build a Custom App, Part 4" },
          { id: "custom-app-5", youtubeId: "wBCJmgkrgUw", title: "Build a Custom App, Part 5" },
          { id: "custom-app-6", youtubeId: "Aj3GrnJe-Ks", title: "Build a Custom App, Part 6" },
          { id: "custom-app-7", youtubeId: "VxzQxwd0n7A", title: "Build a Custom App, Part 7" },
          { id: "custom-app-8", youtubeId: "plV1aTI40t4", title: "Build a Custom App, Part 8" },
          { id: "custom-app-9", youtubeId: "ydCOr-4sgFo", title: "Build a Custom App, Part 9" },
          { id: "custom-app-10", youtubeId: "_gDBGNPimug", title: "Build a Custom App, Part 10" }
        ]
      },
      {
        id: "advanced-catalog",
        title: "Advanced Catalog Items",
        description:
          "Catalog variables, flows, and fulfillment logic beyond the basics.",
        videos: [
          { id: "advanced-catalog-1", youtubeId: "ptUbkCCOz1s", title: "Advanced Catalog Item, Part 1" },
          { id: "advanced-catalog-2", youtubeId: "oXQxAMqqpDM", title: "Advanced Catalog Item, Part 2" },
          { id: "advanced-catalog-3", youtubeId: "PziW_i5pMVI", title: "Advanced Catalog Item, Part 3" }
        ]
      },
      {
        id: "automated-testing",
        title: "Automated Testing",
        description:
          "Use ATF to protect changes and regression-test your work.",
        videos: [
          { id: "atf", youtubeId: "bjCkgK0tahE", title: "Automated Test Framework (ATF)" },
          { id: "atf-test-cases", youtubeId: "eB2Db2USxJ0", title: "ATF: Build Two Test Cases" },
          { id: "atf-test-suites", youtubeId: "llUl5LxmUuk", title: "ATF: Create & Schedule Test Suites" }
        ]
      },
      {
        id: "developer-tooling",
        title: "Developer Tooling",
        description:
          "Speed up development with one of the most useful browser extensions.",
        videos: [
          { id: "sn-utils", youtubeId: "Ru4jb1t8hOc", title: "SN Utils" }
        ]
      },
      {
        id: "complex-patterns",
        title: "Complex Real-World Patterns",
        description:
          "Deeper scenarios that mirror production development work.",
        videos: [
          { id: "complex-script-include", youtubeId: "qC3zeA9s_Zw", title: "Complex Script Include" },
          { id: "complex-client-script", youtubeId: "LebQrgJE4KE", title: "Complex Client Script" },
          { id: "complex-business-rule", youtubeId: "l9K22UjJYhE", title: "Complex Business Rule" },
          { id: "complex-relationships", youtubeId: "r4OqmywzDQg", title: "Complex Relationships" },
          { id: "complex-fix-script", youtubeId: "Kw1J7CLQumo", title: "Complex Fix Script" },
          { id: "complex-scheduled-script", youtubeId: "AE6FFbigT0s", title: "Complex Scheduled Script" },
          { id: "complex-email-template", youtubeId: "ZiHCbEepS60", title: "Complex Email Template" },
          { id: "advanced-form-design", youtubeId: "3-RCeE8O5G0", title: "Advanced Form Design" },
          { id: "complex-related-lists", youtubeId: "YoHiNWmAY7I", title: "Complex Related Lists" }
        ]
      }
    ]
  }
];

export function getVideoCourseForTrack(trackSlug: string | undefined): VideoCourse | undefined {
  if (!trackSlug) return undefined;
  return VIDEO_COURSES.find((course) => course.trackSlug === trackSlug);
}

export function getCourseVideoCount(course: VideoCourse): number {
  return course.chapters.reduce((total, chapter) => total + chapter.videos.length, 0);
}
