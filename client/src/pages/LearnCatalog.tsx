import React from "react";
import { SEO } from "../components/SEO";
import { DarkFooter } from "../components/landing/dark/DarkLandingComponents";
import { createBreadcrumbSchema } from "../utils/schemaHelper";
import {
  LearnHero,
  CertificationsSection,
  SkillsProgram,
  TwoColumnFeatures
} from "../components/learn/LearnDashboardLayout";

export default function LearnCatalog() {
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: "https://www.nowscripts.in/" },
    { name: "Learning Catalog", url: "https://www.nowscripts.in/learn" }
  ]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#090909] text-gray-900 dark:text-[#F5F5F5] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 overflow-x-hidden transition-colors duration-200">
      <SEO 
        title="Learn ServiceNow - Popular Training, Modules & Certifications | NowScripts"
        description="Master ServiceNow with structured learning modules, hands-on development tutorials, certification blueprints, and real-world implementation guides for CSA, CAD, and ITSM."
        canonicalUrl="https://www.nowscripts.in/learn"
        schema={[breadcrumbSchema]}
      />
      
      <main className="flex-1 w-full relative z-0">
        {/* Hero with Search + Popular Training Cards (search state shared internally) */}
        <LearnHero />
        
        {/* Certifications */}
        <CertificationsSection />
        
        {/* Skills Program */}
        <SkillsProgram />
        
        {/* Two Column Features */}
        <TwoColumnFeatures />
      </main>
      
      <DarkFooter />
    </div>
  );
}
