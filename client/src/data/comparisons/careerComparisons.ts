import type { Comparison } from './types';

const UPDATED = 'December 2026';

export const careerComparisons: Comparison[] = [
  {
    slug: 'csa-vs-cad',
    categoryId: 'certifications',
    title: 'CSA vs CAD: Which ServiceNow Certification Should You Take First?',
    seoTitle: 'CSA vs CAD (2026): Which ServiceNow Certification First?',
    description:
      'Compare the ServiceNow CSA and CAD certifications: exam content, difficulty, prerequisites, career outcomes, and the best order to take them in 2026.',
    summary:
      'CSA proves platform administration fundamentals. CAD proves application development skills. Here is how to choose and sequence them.',
    published: '2026-12-06T08:00:00+00:00',
    updated: UPDATED,
    updatedISO: '2026-12-06T08:00:00+00:00',
    readTime: '10 min read',
    keywords: [
      'csa vs cad',
      'servicenow csa vs cad',
      'which servicenow certification first',
      'servicenow certification path',
      'csa certification',
      'cad certification',
    ],
    entities: ['ServiceNow CSA', 'ServiceNow CAD', 'ServiceNow certifications'],
    featured: true,
    intro: [
      'The Certified System Administrator (CSA) and Certified Application Developer (CAD) are the two foundational ServiceNow mainline certifications. They are often discussed together, but they validate different skills and lead to different day-one responsibilities.',
      'CSA is about running the platform: navigation, configuration, data management, security, self-service, and automation fundamentals. CAD is about building on the platform: data models, application UI, security, automation, integrations, and application lifecycle management.',
      'The practical question is not which certification is “better.” It is which one matches your current experience, and what order closes the gap fastest without collecting credentials you cannot back up with hands-on work.',
    ],
    verdicts: [
      {
        option: 'Start with CSA if',
        headline: 'You are new to ServiceNow or moving into an admin role.',
        body: 'CSA is the better first step if you need platform vocabulary, configuration confidence, and a broad understanding of how tables, forms, security, and automation fit together. It is also the safer route for non-developers and career changers.',
      },
      {
        option: 'Go straight to CAD if',
        headline: 'You already have platform fluency and write code regularly.',
        body: 'If you already work with ServiceNow scripts, scoped applications, integrations, and ACLs, CAD may be the more valuable credential. The exam assumes you can reason about application design, not just configure forms.',
      },
      {
        option: 'The strongest path is usually CSA, then CAD',
        headline: 'Use the first certification to build the foundation for the second.',
        body: 'Most candidates benefit from CSA first, then a period of hands-on development before CAD. The certifications are more valuable when they describe work you can actually do, not just exams you have passed.',
      },
    ],
    table: {
      columns: ['Decision factor', 'CSA', 'CAD'],
      rows: [
        {
          label: 'Full name',
          values: ['Certified System Administrator', 'Certified Application Developer'],
        },
        {
          label: 'Primary focus',
          values: [
            'Platform administration, configuration, data, security, and automation fundamentals',
            'Application design, development, security, automation, integrations, and lifecycle management',
          ],
        },
        {
          label: 'Typical role',
          values: [
            'System administrator, platform analyst, implementation specialist, functional consultant',
            'Application developer, technical consultant, platform developer, integration specialist',
          ],
        },
        {
          label: 'Exam format',
          values: [
            'Proctored exam; the current blueprint lists 60 questions in 90 minutes',
            'Proctored exam; the current blueprint lists 60 questions in 90 minutes',
          ],
        },
        {
          label: 'Question types',
          values: [
            'Multiple choice and multiple select; verify current blueprint details',
            'Multiple choice and multiple select; verify current blueprint details',
          ],
        },
        {
          label: 'Passing score',
          values: [
            'The exact cut score is not publicly disclosed',
            'The exact cut score is not publicly disclosed',
          ],
        },
        {
          label: 'Formal prerequisites',
          values: [
            'No strict prerequisite; ServiceNow recommends hands-on platform experience',
            'The blueprint lists prerequisite training; CSA is commonly recommended but verify the current requirement',
          ],
        },
        {
          label: 'Coding expectation',
          values: [
            'Low to moderate; scripting concepts appear but administration is the focus',
            'Moderate to high; JavaScript, Glide APIs, business rules, client scripts, and integrations',
          ],
        },
        {
          label: 'Difficulty profile',
          values: [
            'Broad but foundational; domain weighting rewards balanced study',
            'Narrower but more technical; weak scripting fundamentals are exposed quickly',
          ],
        },
        {
          label: 'Career signal',
          values: [
            'Platform administration and functional implementation readiness',
            'Application development and technical implementation readiness',
          ],
        },
      ],
    },
    sections: [
      {
        id: 'what-csa-validates',
        heading: 'What the CSA validates',
        paragraphs: [
          'The CSA is a foundational credential. It tests whether you understand how the platform is structured and how an administrator configures it safely. The current blueprint organises the exam around platform overview, instance configuration, collaboration, self-service and automation, database management and security, and data migration and integration.',
          'The highest-weighted area is database management and platform security. That is a useful signal: candidates who only memorise navigation labels struggle when questions require reasoning about tables, roles, ACLs, import sets, and data relationships.',
        ],
        bullets: [
          'Platform navigation and instance configuration',
          'Lists, forms, task management, and collaboration features',
          'Knowledge, service catalogue, and automation fundamentals',
          'Tables, users, groups, roles, and access controls',
          'Import sets, transform maps, CMDB basics, and reporting',
          'Update sets and integration fundamentals',
        ],
        note: 'The CSA does not make someone a senior administrator. It validates a foundation. Real confidence comes from configuring a Personal Developer Instance and solving problems without a walkthrough.',
      },
      {
        id: 'what-cad-validates',
        heading: 'What the CAD validates',
        paragraphs: [
          'The CAD is a developer credential. It tests whether you can design and build a scoped application on the ServiceNow platform. The current blueprint gives significant weight to application design, user interface, security, and automation, with smaller domains for external data and application management.',
          'This is not a “learn JavaScript syntax” exam. Questions often describe a business requirement and ask which platform capability is appropriate, how access should be enforced, or why a particular automation approach is safer. Hands-on application building matters more than flashcard recall.',
        ],
        bullets: [
          'Designing data models and scoped applications',
          'Forms, lists, and application user interfaces',
          'Client scripts, business rules, and server-side logic',
          'ACLs, roles, and application security boundaries',
          'Flow Designer, events, scheduled work, and integrations',
          'Import sets, REST APIs, Git, and application lifecycle management',
        ],
        note: 'A common mistake is treating CAD as an advanced CSA. The overlap is real, but CAD requires a developer’s mental model: data design, execution order, security boundaries, and maintainability.',
      },
      {
        id: 'which-first',
        heading: 'Which certification should you take first?',
        paragraphs: [
          'If you are new to the platform, start with CSA. It gives you the vocabulary and configuration context that make CAD study coherent. Trying to learn application development before understanding tables, ACLs, and execution order usually creates gaps that show up later.',
          'If you already administer an instance, write scripts, and build scoped applications at work, CAD may be the more useful next credential. You can validate existing skills instead of spending months on material you already use daily.',
        ],
        bullets: [
          'New to ServiceNow, no admin experience: CSA first',
          'Career changer from IT support or business analysis: CSA first',
          'Developer with JavaScript experience but limited platform exposure: CSA first, then CAD',
          'Experienced ServiceNow admin who builds apps: CAD next',
          'Consultant who needs credibility across both configuration and development: CSA, then CAD',
        ],
      },
      {
        id: 'exam-domains',
        heading: 'Exam domains at a glance',
        paragraphs: [
          'The exact blueprint can change between releases, so always download the current version from ServiceNow before scheduling. The table below summarises the domain structure described in the current guides on NowScripts.',
        ],
        bullets: [
          'CSA: platform overview (7%), instance configuration (10%), collaboration (20%), self-service and automation (20%), database and security (30%), data migration and integration (13%)',
          'CAD: application design (20%), user interface (20%), security (20%), automation (20%), external data (10%), application management (10%)',
          'Both exams are 60 questions in 90 minutes according to the current blueprints',
          'Passing scores are not publicly disclosed; aim for consistent practice scores above the passing threshold rather than chasing a rumoured number',
        ],
        note: 'Domain weights are a study prioritisation tool, not a guarantee of question count. Expect questions that combine multiple domains.',
      },
      {
        id: 'preparation',
        heading: 'How to prepare without wasting months',
        paragraphs: [
          'The highest-return preparation is hands-on. Read the blueprint, then build the thing each domain describes in a Personal Developer Instance. For CSA, configure forms, import data, create ACLs, and troubleshoot access. For CAD, build a scoped app with a data model, UI, security, automation, and an integration.',
          'Use official documentation and current training as your source of truth. Third-party practice questions can help with exam familiarity, but dumps are a bad strategy: they are often outdated, they do not build judgment, and using them can violate certification terms.',
        ],
        bullets: [
          'Download the current blueprint and turn each domain into a checklist',
          'Book a Personal Developer Instance and keep it active',
          'Build one small application end to end instead of watching hours of passive video',
          'Practice reading code and predicting execution order',
          'Take timed practice sets and review every wrong answer',
          'Schedule the exam only when you can explain concepts without notes',
        ],
      },
      {
        id: 'career',
        heading: 'Career outcomes: what each credential signals',
        paragraphs: [
          'CSA signals that you can operate and configure the platform. It is relevant for administrator, platform analyst, functional consultant, and implementation specialist roles. CAD signals that you can build and maintain applications, which is relevant for developer, technical consultant, and integration roles.',
          'Neither credential replaces a portfolio. A small scoped application, a documented automation, or a working integration demonstrates more than a badge alone. Hiring managers increasingly test practical reasoning because certifications can be prepared for in isolation.',
        ],
        note: 'Avoid choosing a certification because of a salary claim you saw online. Role, location, experience, and domain specialisation matter more than the credential itself.',
      },
      {
        id: 'maintenance',
        heading: 'Maintaining your certification',
        paragraphs: [
          'ServiceNow periodically updates certification requirements and may require maintenance activities after major releases. The exact process, deadlines, and fees can change. Check your Now Learning profile and the official certification policy rather than relying on an old blog post.',
          'The practical habit is simple: keep learning with each platform release, review release notes, and keep your hands-on environment current. Certification maintenance is easier when you are already using the platform.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need CSA before taking CAD?',
        answer:
          'The current CAD blueprint lists prerequisite training rather than a hard CSA requirement, but CSA is widely recommended because CAD assumes platform fluency. Check the current blueprint and training requirements before registering, and do not skip fundamentals just because a prerequisite is not formally enforced.',
      },
      {
        question: 'Which is harder, CSA or CAD?',
        answer:
          'They are hard in different ways. CSA is broad and rewards systematic coverage of administration domains. CAD is more technical and exposes weak scripting, data modelling, and security reasoning. Developers may find CAD more natural; administrators may find CSA more natural. Neither is objectively easier for everyone.',
      },
      {
        question: 'How long does it take to prepare?',
        answer:
          'It depends on your starting point. A beginner with no platform experience should expect several months of consistent study and hands-on practice. An experienced admin or developer may need weeks. The useful measure is readiness, not a fixed hour count.',
      },
      {
        question: 'Can I skip CSA and go straight to CAD?',
        answer:
          'Some experienced developers do, but it is risky if you lack platform fundamentals. CAD questions assume you understand tables, ACLs, execution order, and application scope. If those concepts are unfamiliar, CSA or equivalent hands-on study will save time later.',
      },
      {
        question: 'Which certification is better for getting a job?',
        answer:
          'It depends on the role. CSA is more directly relevant to administrator and functional roles; CAD is more relevant to developer and technical implementation roles. Many job descriptions list CSA as a baseline and CAD as a differentiator for development positions.',
      },
      {
        question: 'Do ServiceNow certifications expire?',
        answer:
          'ServiceNow certifications have maintenance requirements that can change over time. Check the official certification policy and your Now Learning profile for the current rules, deadlines, and any maintenance fees.',
      },
    ],
    related: [
      {
        label: 'CSA certification guide',
        to: '/blogs/csa-certification-guide-2026',
        description: 'A detailed walkthrough of the CSA blueprint, domains, and preparation plan.',
      },
      {
        label: 'CAD certification guide',
        to: '/blogs/cad-certification-guide-2026',
        description: 'A domain-by-domain guide to the application developer exam.',
      },
      {
        label: 'ServiceNow training options compared',
        to: '/compare/servicenow-training-options',
        description: 'Official courses, budget courses, free resources, and how to combine them.',
      },
      {
        label: 'System Administrator learning path',
        to: '/paths/system-administrator',
        description: 'A structured route through the platform fundamentals the CSA validates.',
      },
      {
        label: 'Application Developer learning path',
        to: '/paths/developer-cad',
        description: 'Build the development skills the CAD exam expects.',
      },
    ],
    sources: [
      { label: 'ServiceNow certification overview', url: 'https://learning.servicenow.com/lxp/en/pages/now-learning-get-certified' },
      { label: 'CAD exam blueprint', url: 'https://learning.servicenow.com/lxp/en/credentials/certified-application-developer-mainline-exam-blueprint?id=kb_article_view&sysparm_article=KB0011498' },
      { label: 'ServiceNow University', url: 'https://www.servicenow.com/university.html' },
      { label: 'ServiceNow Developer Program', url: 'https://developer.servicenow.com/' },
    ],
  },
  {
    slug: 'servicenow-training-options',
    categoryId: 'training',
    title: 'Best Ways to Learn ServiceNow in 2026: Now Learning vs Udemy vs NowScripts',
    seoTitle: 'Best ServiceNow Training Options (2026): Honest Comparison',
    description:
      'Compare ServiceNow training options: official Now Learning, Udemy, Coursera, YouTube, and NowScripts. See costs, certification prep, and trade-offs.',
    summary:
      'Official courses, cheap video courses, free tutorials, and community platforms solve different problems. Here is an honest comparison.',
    published: '2026-12-06T08:00:00+00:00',
    updated: UPDATED,
    updatedISO: '2026-12-06T08:00:00+00:00',
    readTime: '11 min read',
    keywords: [
      'best servicenow course',
      'servicenow training options',
      'now learning vs udemy',
      'servicenow certification training',
      'free servicenow training',
      'nowscripts vs udemy',
    ],
    entities: ['ServiceNow Now Learning', 'Udemy', 'Coursera', 'NowScripts', 'ServiceNow University'],
    featured: true,
    intro: [
      'There is no shortage of ways to learn ServiceNow. The hard part is choosing a route that matches your goal: passing a certification exam, becoming productive in a job, or evaluating whether the platform is worth a career change.',
      'Official training, budget video courses, university-style platforms, YouTube, and community learning sites are not interchangeable. They differ in cost, structure, currency, hands-on practice, and whether they prepare you for an official credential.',
      'This comparison is written from the perspective of a self-directed learner. It is honest about trade-offs, including where NowScripts fits and where it does not.',
    ],
    verdicts: [
      {
        option: 'Choose Now Learning if',
        headline: 'You want the official curriculum and certification pathway.',
        body: 'ServiceNow University and Now Learning are the authoritative source for official courses, exam blueprints, and certification logistics. Paid instructor-led or on-demand courses can be expensive, but they are the safest route when your goal is an official credential.',
      },
      {
        option: 'Choose Udemy or Coursera if',
        headline: 'You want low-cost structured video with a specific topic focus.',
        body: 'Marketplace courses can be excellent supplemental material, especially for a narrow topic or exam domain. Quality varies, so check the last update date, sample lessons, and whether the course includes hands-on labs rather than slides alone.',
      },
      {
        option: 'Choose NowScripts if',
        headline: 'You want a free, structured, community-driven learning path.',
        body: 'NowScripts is an independent, open-source learning platform with role-based paths, lessons, interview preparation, and practice resources. It is free to use and not affiliated with ServiceNow, so it is a strong study companion rather than a replacement for official certification training.',
      },
    ],
    table: {
      columns: ['Option', 'Cost model', 'Official ServiceNow content?', 'Best for', 'Watch-outs'],
      rows: [
        {
          label: 'Now Learning / ServiceNow University',
          values: [
            'Free and paid courses; paid training often uses learning credits or course fees',
            'Yes',
            'Official exam preparation, instructor-led depth, certification logistics',
            'Cost and scheduling; confirm what the course fee includes',
          ],
        },
        {
          label: 'Udemy',
          values: [
            'Per-course pricing, frequently discounted',
            'No',
            'Budget-friendly topic courses and supplemental exam review',
            'Quality and currency vary; check the last update and instructor credentials',
          ],
        },
        {
          label: 'Coursera',
          values: [
            'Subscription or per-programme pricing',
            'No, unless a specific partner course says otherwise',
            'Structured multi-course learning with certificates',
            'Limited ServiceNow-specific depth; verify the syllabus before enrolling',
          ],
        },
        {
          label: 'YouTube',
          values: [
            'Free',
            'No',
            'Overviews, specific tips, and free introductions to platform concepts',
            'Fragmented and often outdated; not a complete certification path',
          ],
        },
        {
          label: 'NowScripts',
          values: [
            'Free and open source',
            'No',
            'Structured role-based paths, lessons, interview prep, and free practice',
            'Independent community content; not an official credential or exam voucher',
          ],
        },
      ],
    },
    sections: [
      {
        id: 'start-with-outcome',
        heading: 'Start with the outcome, not the course',
        paragraphs: [
          'The right training route depends on what you want to do next. Passing a certification exam, doing the job, and deciding whether to pursue ServiceNow are different goals. A course that is excellent for one can be a waste of time for another.',
        ],
        bullets: [
          'Certification: official blueprint plus hands-on practice plus exam-style questions',
          'Job readiness: platform fundamentals plus real project work plus communication skills',
          'Career exploration: free overviews, a Personal Developer Instance, and a small project',
          'Specialisation: deep platform documentation plus domain-specific implementation practice',
        ],
      },
      {
        id: 'official-vs-third-party',
        heading: 'What “official” actually means',
        paragraphs: [
          'Official ServiceNow training is authored or endorsed by ServiceNow and aligned with its certification programme. It is the safest source for exam scope, platform terminology, and current release behaviour. It is not the only way to learn, and it is not a guarantee of competence.',
          'Third-party training can be more accessible, more practical, or more focused on a specific problem. The risk is currency. ServiceNow changes with each release, and a course recorded three years ago may teach interfaces, plugins, or exam domains that no longer match the platform.',
        ],
        note: 'Always cross-check exam scope against the current official blueprint. A third-party course is a guide, not the source of truth.',
      },
      {
        id: 'cost',
        heading: 'Cost comparison without the fake precision',
        paragraphs: [
          'Costs change by region, promotion, employer agreement, and whether you need exam vouchers. Instead of pretending there is one price, compare the cost structure. Official training is often the most expensive but may include structured labs and exam preparation. Marketplace courses are cheaper per course but may need to be supplemented. Free resources cost time and require more self-discipline.',
          'The hidden cost is outdated content. A cheap course that teaches an old UI or a retired exam domain can cost more in wasted study time than a more expensive current course.',
        ],
        bullets: [
          'Check whether the course includes hands-on labs or only video',
          'Check whether exam vouchers are included or must be purchased separately',
          'Check the last update date and the platform release covered',
          'Check whether practice questions are original or copied from dumps',
          'Factor in the cost of a Personal Developer Instance (usually free, subject to platform terms)',
        ],
      },
      {
        id: 'quality-checks',
        heading: 'Quality checks before you pay',
        paragraphs: [
          'A credible ServiceNow course should show the platform, not just slides. It should explain why a feature exists, not only where to click. It should be explicit about the release it covers and the exam blueprint it targets.',
        ],
        bullets: [
          'Preview lessons and confirm the instructor actually demonstrates the platform',
          'Check whether the course covers the current exam domains and weights',
          'Look for real scripting examples, error handling, and debugging',
          'Avoid “exam dump” courses and guaranteed-pass claims',
          'Check reviews for complaints about outdated content or missing audio/video',
          'Confirm the course includes practice activities, not just passive video',
        ],
      },
      {
        id: 'blended-plan',
        heading: 'A practical blended learning plan',
        paragraphs: [
          'The strongest learners usually combine free and paid resources rather than looking for one perfect course. Use official material for scope, a hands-on environment for practice, and community or marketplace content to fill specific gaps.',
        ],
        bullets: [
          'Week 1: read the official blueprint and set up a Personal Developer Instance',
          'Weeks 2–5: work through a structured fundamentals path and build small features',
          'Weeks 6–8: focus on the highest-weight domains and practise explaining concepts aloud',
          'Weeks 9–10: take timed practice sets, review mistakes, and revisit weak domains',
          'Before the exam: re-read the blueprint and confirm logistics on Now Learning',
          'After the exam: build a portfolio project that demonstrates the skills in practice',
        ],
      },
      {
        id: 'where-nowscripts-fits',
        heading: 'Where NowScripts fits',
        paragraphs: [
          'NowScripts is an independent, open-source learning platform built for the ServiceNow community. It provides structured role-based paths, platform lessons, interview preparation, and practice resources without a paywall. It is not affiliated with ServiceNow and does not issue official certifications or exam vouchers.',
          'That independence is the point. It can be a free study companion alongside official training, or a low-risk way to explore the platform before committing to paid courses. It is not a substitute for the official blueprint, a proctored exam, or hands-on implementation experience.',
        ],
        note: 'If your goal is an official certification, use NowScripts to build understanding and then verify every exam detail against ServiceNow’s current blueprint.',
      },
      {
        id: 'red-flags',
        heading: 'Red flags to avoid',
        paragraphs: [
          'The ServiceNow training market has the same problems as any high-demand certification market: outdated content, copied questions, and promises that cannot be kept. Protect your time and your certification eligibility.',
        ],
        bullets: [
          '“Guaranteed pass” or “100% exam questions” claims',
          'Dumps presented as practice tests',
          'Courses that never show the actual platform',
          'Content that has not been updated for the current release',
          'Instructors with no verifiable ServiceNow experience',
          'Pressure to buy additional “secret” materials after purchase',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is Now Learning required to get ServiceNow certified?',
        answer:
          'ServiceNow sets the certification requirements, and some exams or vouchers may require specific training. Check the current blueprint and certification policy for your target credential. Third-party study can supplement preparation, but it does not replace official requirements.',
      },
      {
        question: 'Are Udemy courses enough to pass the CSA or CAD exam?',
        answer:
          'They can help, but they are not sufficient on their own for most learners. You still need the current official blueprint, hands-on platform practice, and exam-style reasoning. Verify that the course is current and covers the domains you actually need.',
      },
      {
        question: 'Is NowScripts official ServiceNow training?',
        answer:
          'No. NowScripts is an independent, open-source learning platform and is not affiliated with, sponsored by, or endorsed by ServiceNow. It provides free structured learning resources, not official certifications or exam vouchers.',
      },
      {
        question: 'Can I learn ServiceNow for free?',
        answer:
          'Yes, to a meaningful extent. ServiceNow offers free developer resources and a Personal Developer Instance, and independent platforms like NowScripts provide free structured lessons. Official certification exams and some official courses are paid, so budget for those if certification is the goal.',
      },
      {
        question: 'Do I need a Personal Developer Instance?',
        answer:
          'You do not strictly need one to read about ServiceNow, but hands-on practice is the difference between recognising terms and being able to do the job. A Personal Developer Instance is the most practical way to build that experience.',
      },
      {
        question: 'How long does it take to learn ServiceNow?',
        answer:
          'Platform fundamentals can be learned in weeks, but job readiness takes months of consistent practice. Certification timelines depend on your background, study time, and how much hands-on work you do. Avoid any course that promises a fixed outcome in a fixed number of days.',
      },
    ],
    related: [
      {
        label: 'CSA vs CAD certification comparison',
        to: '/compare/csa-vs-cad',
        description: 'Choose the right first certification and understand what each one validates.',
      },
      {
        label: 'CSA certification guide',
        to: '/blogs/csa-certification-guide-2026',
        description: 'A complete guide to the administrator exam blueprint and preparation.',
      },
      {
        label: 'CAD certification guide',
        to: '/blogs/cad-certification-guide-2026',
        description: 'A developer-focused guide to the application development exam.',
      },
      {
        label: 'All learning paths',
        to: '/paths',
        description: 'Browse free role-based and module-based ServiceNow learning paths.',
      },
      {
        label: 'ServiceNow interview preparation',
        to: '/interview-prep',
        description: 'Practise the questions and scenarios that come after the certification.',
      },
    ],
    sources: [
      { label: 'ServiceNow University', url: 'https://www.servicenow.com/university.html' },
      { label: 'Now Learning', url: 'https://nowlearning.servicenow.com/' },
      { label: 'ServiceNow Developer Program', url: 'https://developer.servicenow.com/' },
      { label: 'Udemy', url: 'https://www.udemy.com/' },
      { label: 'Coursera', url: 'https://www.coursera.org/' },
      { label: 'NowScripts about', url: 'https://www.nowscripts.in/about' },
    ],
  },
];
