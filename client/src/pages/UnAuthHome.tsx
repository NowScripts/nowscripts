import { useEffect, useState } from "react";
import { useAppContext } from "../App";
import { SEO } from "../components/SEO";
import { 
  DarkHero, 
  LearningJourney,
  LearningAreas,
  TechnologySection,
  AISection,
  ProjectsSection,
  FinalCTA,
  DarkFooter 
} from "../components/landing/dark/DarkLandingComponents";
import { DarkHeroCentered } from "../components/landing/dark/DarkHeroCentered";
import { DarkFooterSimple } from "../components/landing/dark/DarkFooterSimple";
import { NowScriptsCopilot } from "../components/landing/NowScriptsCopilot";

export default function UnAuthHome() {
  const { hideNavbar } = useAppContext();
  const [isStandardView, setIsStandardView] = useState(false);
  
  useEffect(() => {
    hideNavbar(true);
    return () => hideNavbar(false);
  }, []);

  return (
    <div className={`min-h-screen font-sans selection:bg-[#ff416c]/20 selection:text-[#ff416c] overflow-x-hidden text-white ${isStandardView ? 'bg-[#09090b]' : 'bg-[#050505]'}`}>
      <SEO 
        title="Master ServiceNow with Real Interview Questions & Hands-on Practice"
        description="Join thousands of learners on NowScripts. Fast-track your career with structured roadmaps, 253+ real-world interview questions, and 100+ practice labs."
        canonicalUrl="https://www.nowscripts.in/"
        keywords="ServiceNow, ServiceNow training, ServiceNow interview questions, CSA, CAD, CIS, ServiceNow courses, ServiceNow developer"
      />
      
      {!isStandardView ? (
        <>
          <DarkHeroCentered onSwitch={() => setIsStandardView(true)} />
          <DarkFooterSimple />
        </>
      ) : (
        <>
          <DarkHero />
          <LearningJourney />
          <LearningAreas />
          <TechnologySection />
          <AISection />
          <ProjectsSection />
          <FinalCTA />
          <DarkFooter />
        </>
      )}
      
      <NowScriptsCopilot />
    </div>
  );
}
