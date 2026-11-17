import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../App";
import { SEO } from "../components/SEO";
import { 
  DarkHero, 
  LearningJourney,
  AISection,
  FinalCTA,
  DarkFooter 
} from "../components/landing/dark/DarkLandingComponents";
import { DarkHeroCentered } from "../components/landing/dark/DarkHeroCentered";
import { DarkFooterSimple } from "../components/landing/dark/DarkFooterSimple";
import { NowScriptsCopilot } from "../components/landing/NowScriptsCopilot";

export default function UnAuthHome({ initialStandard = false }: { initialStandard?: boolean }) {
  const { hideNavbar } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get("view");
  
  // Keep 2 landing pages: Centered view (false) and Standard view (true)
  const [isStandardView, setIsStandardView] = useState(() => {
    if (initialStandard) return true;
    if (viewParam === "standard") return true;
    if (viewParam === "centered") return false;
    return false; // Default: Landing Page 1 (Centered view)
  });
  
  useEffect(() => {
    if (viewParam === "standard") {
      setIsStandardView(true);
    } else if (viewParam === "centered") {
      setIsStandardView(false);
    }
  }, [viewParam]);

  useEffect(() => {
    hideNavbar(true);
    return () => hideNavbar(false);
  }, []);

  const handleSwitchToStandard = () => {
    setIsStandardView(true);
    setSearchParams({ view: "standard" }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSwitchToCentered = () => {
    setIsStandardView(false);
    setSearchParams({}, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-[#ff416c]/20 selection:text-[#ff416c] overflow-x-hidden text-white ${isStandardView ? 'bg-[#09090b]' : 'bg-[#050505]'}`}>
      <SEO 
        title="NowScripts : ServiceNow Development for Impact"
        description="Join thousands of learners on NowScripts. Fast-track your career with structured roadmaps, 253+ real-world interview questions, and 100+ practice labs."
        canonicalUrl="https://www.nowscripts.in/"
        keywords="ServiceNow, ServiceNow training, ServiceNow interview questions, CSA, CAD, CIS, ServiceNow courses, ServiceNow developer"
      />
      
      {!isStandardView ? (
        <>
          {/* Landing Page 1: Centered Landing Page */}
          <DarkHeroCentered onSwitch={handleSwitchToStandard} />
          <DarkFooterSimple />
        </>
      ) : (
        <>
          {/* Landing Page 2: Standard Landing Page */}
          <DarkHero />
          <LearningJourney />
          <AISection />
          <FinalCTA />

          {/* Switcher back to Landing Page 1 (Centered Homepage) */}
          <div className="w-full flex justify-center py-10 bg-[#050505] border-t border-white/5">
            <button 
              onClick={handleSwitchToCentered}
              className="flex items-center gap-2 border border-[#ff4b2b]/30 text-[#ff4b2b] hover:border-[#ff4b2b] bg-[#ff4b2b]/5 hover:bg-[#ff4b2b]/10 transition-colors rounded-full px-6 py-3 text-sm font-semibold shadow-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              Go to Centered Homepage
            </button>
          </div>

          <DarkFooter />
        </>
      )}
      
      <NowScriptsCopilot />
    </div>
  );
}
