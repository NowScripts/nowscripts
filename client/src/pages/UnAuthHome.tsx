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
    <div className="min-h-screen font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 overflow-x-hidden text-[#090909] dark:text-[#F5F5F5] bg-white dark:bg-[#090909] transition-colors duration-200">
      <SEO 
        title="NowScripts | Learn, Connect, and Grow in the ServiceNow Community"
        description="Master ServiceNow with 40+ structured learning paths, real-world development projects, 250+ interview questions, and hands-on practice labs. Free, community-driven education for CSA, CAD, and enterprise architects."
        canonicalUrl="https://www.nowscripts.in/"
        keywords="ServiceNow developer roadmap, ServiceNow training, ServiceNow CSA CAD certification, ServiceNow interview questions, Now Assist, Agentic AI, GlideRecord, Business Rules"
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
          <div className="w-full flex justify-center py-12 bg-gray-50 dark:bg-[#090909] border-t border-gray-200 dark:border-[#303030]">
            <button 
              onClick={handleSwitchToCentered}
              className="flex items-center gap-2 border border-gray-200 dark:border-[#303030] text-gray-800 dark:text-[#D4D4D4] hover:text-black dark:hover:text-[#F5F5F5] hover:border-gray-400 dark:hover:border-[#737373] bg-white dark:bg-[#171717] hover:bg-gray-50 dark:hover:bg-[#262626] transition-all rounded-full px-6 py-3 text-sm font-semibold shadow-sm"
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
