import React, { useEffect } from "react";
import { useAppContext } from "../App";
import { SEO } from "../components/SEO";
import { DarkFooter } from "../components/landing/dark/DarkLandingComponents";
import {
  LearnHero,
  PopularTrainingCards,
  CertificationsSection,
  SkillsProgram,
  TwoColumnFeatures
} from "../components/learn/LearnDashboardLayout";

export default function LearnCatalog() {
  // We no longer need to hide Navbar since we use PublicLayout which handles it
  
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-[#ff416c]/20 selection:text-[#ff416c] overflow-x-hidden">
      <SEO 
        title="Learn ServiceNow - Popular Training & Certifications"
        description="Master ServiceNow with structured learning paths, real-world projects, certifications, and AI-powered assistance."
        canonicalUrl="https://www.nowscripts.in/learn"
      />
      
      <main className="flex-1 w-full relative z-0 pt-16">
        {/* Hero Header with Search & Category Tabs */}
        <LearnHero />
        
        {/* 5, 6, 7. Popular Cards, Catalog Button & Certifications */}
        <PopularTrainingCards />
        <CertificationsSection />
        
        {/* 8. Skills Program */}
        <SkillsProgram />
        
        {/* 9 & 10. Two Column Features */}
        <TwoColumnFeatures />
      </main>
      
      {/* 13. Footer */}
      <DarkFooter />
    </div>
  );
}
