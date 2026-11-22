import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  DollarSign,
  Truck,
  FileSpreadsheet,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const financeSupplyChainLesson: LessonContent = {
  slug: 'finance-supply-chain-apo-spo-slo',
  aliases: ['finance-supply-chain-implementer'],
  title: 'Finance & Supply Chain: APO, SPO, SLO Implementer (O)',
  subtitle: 'Streamlining Sourcing, Supplier Lifecycle, and Accounts Payable with Autonomous Document Intelligence and Now Assist.',
  moduleTitle: 'Finance & Supply Chain Workflows',
  moduleIndex: 7,
  lessonIndex: 1,
  duration: '50 min read & lab',
  level: 'Intermediate to Advanced',
  category: 'Finance & Supply Chain Operations',
  overview: 'Discover how Now Assist transforms modern enterprise finance and procurement. In this lesson, you will master Accounts Payable Operations (APO) invoice exception handling, Sourcing & Procurement Operations (SPO) requisition generation, Supplier Lifecycle Operations (SLO) risk assessments, and Document Intelligence (DocIntel) integration.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'finance-supply-chain-architecture', title: 'Finance & Supply Chain Architecture' },
    { id: 'apo-docintel-po-matching', title: 'APO: DocIntel & 2-Way/3-Way Matching Reasoning' },
    { id: 'spo-requisition-generation', title: 'SPO: Intake & Requisition Auto-Generation' },
    { id: 'slo-supplier-risk', title: 'SLO: Supplier Risk & Contract Analysis' },
    { id: 'configuring-finance-skills', title: 'Configuring Now Assist Finance Skills' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to configure and evaluate Finance and Supply Chain AI skills.',
    tasks: [
      'Confirm installation of Now Assist for Sourcing and Procurement Operations (sn_nowassist_spo) and Accounts Payable Operations (sn_fin_ap) in your PDI.',
      'Navigate to Document Intelligence Admin and inspect the out-of-the-box Invoice Extraction integration with Now Assist.',
      'Activate Now Assist for APO Case Summarization in Now Assist Admin for Finance Workspace.',
      'Create a mock invoice record with a 3-way matching exception (unit price mismatch against Purchase Order line items) and trigger Now Assist exception reasoning.',
      'Review the generated summary to verify that it accurately highlights the exact PO line item discrepancy and recommends remediation actions.',
    ],
  },
  prevLesson: {
    slug: 'core-business-hrsd',
    title: 'Core Business: HRSD Implementer',
  },
  nextLesson: {
    slug: 'custom-app-dev-ai-solutions',
    title: 'Custom App Development: Build Custom AI Solutions',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Global supply chains and corporate finance departments operate under relentless operational friction. Every day, procurement specialists, buyer desks, and accounts payable teams process thousands of unstructured PDF invoices, complex multi-page vendor proposals, and ambiguous purchase requisitions.
        </p>
        <p className="my-5">
          Historically, resolving a simple three-way matching discrepancy—where an invoice price doesn't match the purchase order or the received inventory slip—required an accounts payable analyst to cross-reference multiple ERP screens, manually read scanned invoices, and draft back-and-forth emails to vendors.
        </p>
        <p className="my-5">
          ServiceNow's <strong>Finance and Supply Chain Workflows</strong>, supercharged by <strong>Document Intelligence (DocIntel)</strong> and <strong>Now Assist</strong>, transform this manual bottleneck into an autonomous, intelligent operational loop. By synthesizing unstructured documents into structured data and using generative reasoning to explain exceptions, organizations accelerate invoice cycles, enforce procurement compliance, and reduce supplier risk.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          In this module, you will learn how to configure, administer, and optimize generative AI capabilities across the three core pillars of ServiceNow Finance and Supply Chain:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Accounts Payable Operations (APO):</strong> Ingest invoices, extract line items via Document Intelligence, and deploy generative AI to explain 2-way and 3-way PO matching variances.</li>
          <li><strong>Sourcing and Procurement Operations (SPO):</strong> Enable conversational procurement intake in Employee Center, auto-scaffold requisitions, and synthesize complex supplier bids.</li>
          <li><strong>Supplier Lifecycle Operations (SLO):</strong> Assess third-party supplier risk, analyze compliance contracts, and draft automated vendor correspondence.</li>
          <li><strong>Skill Configuration & Governance:</strong> Set up triggers, prompt variables, and audit trails in Finance Workspace and Sourcing Workspace.</li>
        </ul>
      </section>

      {/* Section 3: Finance & Supply Chain Architecture */}
      <section id="finance-supply-chain-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Finance & Supply Chain Architecture
        </h3>
        <p className="my-5">
          Now Assist for Finance and Supply Chain is delivered across dedicated scoped applications:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 font-semibold text-blue-600 dark:text-blue-400 mb-2">
              <DollarSign className="w-5 h-5" />
              <span>APO (<code className="text-xs font-mono">sn_fin_ap</code>)</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Automates invoice ingestion, OCR parsing via Document Intelligence, exception routing, and payment verification.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
              <Truck className="w-5 h-5" />
              <span>SPO (<code className="text-xs font-mono">sn_shop</code>)</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Powers guided buying, conversational requisition intake, RFQ drafting, and supplier quote evaluation.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
              <FileSpreadsheet className="w-5 h-5" />
              <span>SLO (<code className="text-xs font-mono">sn_slm</code>)</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Governs supplier onboarding, compliance verification, performance scorecards, and tier risk tiering.
            </p>
          </div>
        </div>

        <p className="my-5">
          These workflows connect natively with ERP systems (SAP S/4HANA, Oracle ERP Cloud) via Integration Hub spokes, ensuring that resolved invoices and approved requisitions synchronize seamlessly into enterprise financial ledgers.
        </p>
      </section>

      {/* Section 4: APO: DocIntel & 2-Way/3-Way Matching Reasoning */}
      <section id="apo-docintel-po-matching">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          APO: DocIntel &amp; 2-Way/3-Way Matching Reasoning
        </h3>
        <p className="my-5">
          The foundation of autonomous Accounts Payable is the synergy between <strong>Document Intelligence</strong> and <strong>Now Assist</strong>:
        </p>

        <ol className="list-decimal pl-6 my-5 space-y-3">
          <li className="leading-relaxed">
            <strong>Document Extraction (DocIntel):</strong> When an invoice PDF arrives via email or EDI, DocIntel uses specialized optical character recognition and spatial computer vision models to parse invoice number, vendor tax ID, line items, unit costs, and tax totals into the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_fin_ap_invoice</code> and <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_fin_ap_invoice_line</code> tables.
          </li>
          <li className="leading-relaxed">
            <strong>ERP Validation &amp; Matching Engine:</strong> The platform attempts automated matching:
            <ul className="list-disc pl-5 mt-1 space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li><strong>2-Way Match:</strong> Invoice line items compare against the Purchase Order (PO).</li>
              <li><strong>3-Way Match:</strong> Invoice line items compare against both the PO and the Goods Receipt note (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_shop_receipt</code>).</li>
            </ul>
          </li>
          <li className="leading-relaxed">
            <strong>Generative Reasoning (Now Assist):</strong> When a mismatch occurs (e.g., $15,200 invoiced vs. $14,000 on PO), Now Assist evaluates the historical context, freight charges, price breaks, and receipt quantities to produce a natural language explanation for the AP specialist.
          </li>
        </ol>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Sample Now Assist APO Exception Reasoning Output</div>
          <div className="text-amber-400">{`[EXCEPTION IDENTIFIED: 3-WAY MATCH VARIANCE]`}</div>
          <div className="mt-1">{`Invoice INV-98421 from Acme Industrial supplies 100 units of Part #409 at $152.00/unit (Total: $15,200.00).`}</div>
          <div className="mt-1">{`- PO-33291 authorized 100 units at $140.00/unit ($14,000.00).`}</div>
          <div className="mt-1">{`- Goods Receipt RC-1049 confirms delivery of 100 units undamaged on Nov 14.`}</div>
          <div className="mt-1">{`- Variance: $1,200.00 (+8.57%) exceeds corporate tolerance threshold of 5%.`}</div>
          <div className="mt-2 text-emerald-400">{`RECOMMENDED ACTION: Route approval task to Sourcing Category Manager (John Doe) to approve vendor price revision or generate dispute debit memo.`}</div>
        </div>
      </section>

      {/* Section 5: SPO: Intake & Requisition Auto-Generation */}
      <section id="spo-requisition-generation">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          SPO: Intake &amp; Requisition Auto-Generation
        </h3>
        <p className="my-5">
          In Sourcing &amp; Procurement Operations (SPO), business users often struggle with catalog categorization, commodity codes (UNSPSC), and procurement policies.
        </p>
        <p className="my-5">
          Now Assist powers <strong>Conversational Procurement Intake</strong>:
        </p>
        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 mb-3 font-semibold text-gray-900 dark:text-white">
            <Cpu className="w-5 h-5 text-indigo-500" />
            <span>End-to-End Conversational Requisition Workflow</span>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li><strong>User Input:</strong> An employee states in Virtual Agent: <em>"We need 15 dual-monitor standing desks for the new Chicago engineering lab by next Friday."</em></li>
            <li><strong>Entity Extraction:</strong> Now Assist extracts item type (office furniture), quantity (15), delivery location (Chicago Facility ID: 104), and target date.</li>
            <li><strong>Catalog Matching &amp; Commodity Code:</strong> Now Assist maps the item to preferred punch-out vendors or standard contracted pricing catalogs, assigning UNSPSC 56101700 (Office furniture).</li>
            <li><strong>Requisition Generation:</strong> A draft requisition record is created in <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_shop_requisition</code>, pre-populated with budget codes, awaiting one-click employee confirmation.</li>
          </ol>
        </div>
      </section>

      {/* Section 6: SLO: Supplier Risk & Contract Analysis */}
      <section id="slo-supplier-risk">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          SLO: Supplier Risk &amp; Contract Analysis
        </h3>
        <p className="my-5">
          Managing supplier relationships involves continuous evaluation of financial health, geopolitical disruption, cybersecurity certifications (SOC 2, ISO 27001), and Environmental, Social, and Governance (ESG) compliance.
        </p>
        <p className="my-5">
          Now Assist for Supplier Lifecycle Operations (SLO) provides:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Supplier Onboarding Synthesizer:</strong> Reads uploaded compliance documentation and financial statements, flagging expired certifications or high-risk disclosures.</li>
          <li><strong>Contract Clause Comparison:</strong> Compares vendor redlines against the enterprise standard Master Services Agreement (MSA), highlighting deviations in indemnification, liability caps, and termination notice periods.</li>
          <li><strong>Supplier Case Summarization:</strong> Summarizes disputes, delivery delays, and invoice holds across Sourcing Workspace to equip vendor managers for quarterly business reviews (QBRs).</li>
        </ul>
      </section>

      {/* Section 7: Configuring Now Assist Finance Skills */}
      <section id="configuring-finance-skills">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Configuring Now Assist Finance Skills
        </h3>
        <p className="my-5">
          Configuring Now Assist for Finance and Supply Chain follows the standardized Now Assist Admin console:
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Configuration Checklist for Finance Implementers</div>
          <div>1. Navigate to: Now Assist Admin &gt; Features &gt; Finance &amp; Supply Chain</div>
          <div>2. Skill: "Accounts Payable Invoice Exception Summarization"</div>
          <div>   - Trigger: sys_created or state_change to 'Exception' on table 'sn_fin_ap_invoice'</div>
          <div>   - Availability: Finance Workspace (sn_fin_ap_workspace)</div>
          <div>   - Context Fields: ['invoice_number', 'vendor', 'po_number', 'total_amount', 'discrepancy_reason']</div>
          <div>3. Skill: "Sourcing Requisition Generator"</div>
          <div>   - Availability: Employee Center Virtual Agent (sn_shop_portal)</div>
          <div>   - Governance: Max token payload: 2048 | Temperature: 0.2 (Low variance/Deterministic)</div>
        </div>
      </section>

      {/* Section 8: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <div className="border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/40 rounded-xl p-6 sm:p-8 space-y-4">
          <p className="font-semibold text-gray-900 dark:text-white text-[16px]">
            Hands-on Implementation Lab in your PDI:
          </p>
          <ol className="list-decimal pl-6 space-y-3 text-[15px]">
            <li className="leading-relaxed">
              Verify plugin <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_spo</code> or <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_fin_ap</code> is activated in your developer instance.
            </li>
            <li className="leading-relaxed">
              Open <strong>Now Assist Admin</strong> and review available Finance and Supply Chain skills.
            </li>
            <li className="leading-relaxed">
              Enable the <strong>Invoice Exception Summarization</strong> skill for the Finance Workspace.
            </li>
            <li className="leading-relaxed">
              Navigate to <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_fin_ap_invoice.list</code>, create a test record with a discrepancy flag, and run the skill.
            </li>
            <li className="leading-relaxed">
              Inspect the execution audit log in <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log.list</code> to verify prompt inputs and response token metrics.
            </li>
          </ol>
        </div>
      </section>

      {/* Section 9: Knowledge check */}
      <section id="knowledge-check">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Knowledge check
        </h3>
        <p className="my-5">
          Test your comprehension of Now Assist across Finance &amp; Supply Chain workflows:
        </p>
        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What roles do Document Intelligence and Now Assist play together in Accounts Payable?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Document Intelligence (DocIntel) extracts unstructured optical data (OCR) from PDFs into structured table fields, while Now Assist performs cognitive reasoning across the extracted data, purchase orders, and goods receipts to explain variances and recommend remediation steps.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>How does Conversational Intake in SPO improve procurement compliance?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It allows employees to describe requests in plain English, while Now Assist automatically assigns correct commodity codes (UNSPSC), checks contracted pricing, and routes requisitions to approved suppliers, eliminating off-contract "maverick" spending.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why should low temperature settings (e.g., 0.1 - 0.2) be used for financial prompt skills?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Financial and compliance workflows require deterministic, highly factual outputs. Low temperature minimizes model randomness and hallucination risk when processing numbers, currency figures, and legal contract terms.
            </div>
          </details>
        </div>
      </section>

      {/* Section 10: Additional resources */}
      <section id="additional-resources">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Additional resources
        </h3>
        <p className="my-5">
          Consult these official ServiceNow resources to further expand your Finance &amp; Supply Chain implementation knowledge:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-finance-supply-chain/page/product/accounts-payable-operations/concept/accounts-payable-operations.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Accounts Payable Operations (APO)
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-finance-supply-chain/page/product/sourcing-procurement-operations/concept/sourcing-procurement-operations.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Sourcing and Procurement Operations (SPO)
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Finance &amp; Supply Chain Implementation Course &amp; Credential
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
