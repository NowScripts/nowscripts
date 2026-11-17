import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap } from "lucide-react";

export function DarkHeroCentered({ onSwitch }: { onSwitch: () => void }) {
  return (
    <div className="bg-white dark:bg-[#090909] min-h-screen flex flex-col pt-[120px] md:pt-[100px] lg:pt-[76px] transition-colors duration-200">
      <section className="relative w-full pb-24 md:pb-16 flex flex-col items-center justify-center pt-[40px] md:pt-[60px] bg-[#F8F9FA] dark:bg-[#171717] rounded-b-[40px] md:rounded-b-[80px] border-b border-gray-200 dark:border-[#303030] shadow-sm dark:shadow-2xl z-10 overflow-hidden transition-colors duration-200">
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 text-black/[0.03] dark:text-white/[0.025] z-0 pointer-events-none rounded-b-[40px] md:rounded-b-[80px]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: '3rem 3rem'
          }}
        />
        
        {/* Subtle Monochrome Radial Glow */}
        <div className="hidden dark:block absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-white/[0.02] rounded-full blur-[140px] z-0 pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 w-full flex flex-col items-center text-center">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#262626] mb-5 text-[12px] font-semibold text-gray-700 dark:text-[#D4D4D4] shadow-sm transition-colors">
            <Zap className="w-3.5 h-3.5 text-gray-900 dark:text-[#F5F5F5]" />
            <span>LEARN • BUILD • GROW • TOGETHER</span>
          </div>
          
          {/* Main Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight mb-4 text-[#090909] dark:text-[#F5F5F5] uppercase">
            MASTER <span className="text-[#525252] dark:text-[#D4D4D4]">SERVICENOW</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-base md:text-lg text-[#525252] dark:text-[#A3A3A3] font-medium mb-8 max-w-3xl leading-relaxed mx-auto">
            Learn, build, practice and prepare for your ServiceNow career with structured roadmaps, real-world projects, interview preparation and AI-powered assistance.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 w-full sm:w-auto">
            <Link 
              to="/learn"
              className="w-full sm:w-auto px-8 py-3 bg-[#090909] hover:bg-[#262626] text-white dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] dark:text-[#090909] font-bold rounded-lg transition-all shadow-sm text-[15px]"
            >
              Get Started
            </Link>
            <Link 
              to="/roadmaps"
              className="w-full sm:w-auto px-8 py-3 bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 dark:bg-[#262626] dark:border-[#303030] dark:text-[#F5F5F5] dark:hover:bg-[#303030] hover:border-gray-400 dark:hover:border-[#404040] font-bold rounded-lg transition-colors text-[15px]"
            >
              Explore Learning Path
            </Link>
          </div>

          {/* AI Assistant Bar */}
          <div 
            onClick={() => window.dispatchEvent(new CustomEvent('open-copilot'))}
            className="w-[calc(100%-40px)] md:w-full max-w-[850px] mx-auto bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#303030] rounded-xl px-5 py-3 shadow-md relative overflow-hidden transition-all hover:border-gray-400 dark:hover:border-[#737373] cursor-text mb-4 md:mb-0"
          >
            <div className="relative w-full flex items-center">
              <Sparkles className="w-5 h-5 text-gray-500 dark:text-[#D4D4D4] mr-4 flex-shrink-0" />
              <div className="flex-1 text-left text-gray-500 dark:text-[#A3A3A3] text-[13px] md:text-[15px] font-medium truncate">
                Ask the NowScripts AI Assistant...
              </div>
              <button 
                type="button"
                className="w-8 h-8 rounded-full border border-gray-200 dark:border-[#303030] bg-gray-50 dark:bg-[#171717] flex items-center justify-center text-gray-700 dark:text-[#F5F5F5] hover:bg-gray-100 dark:hover:bg-[#303030] hover:border-gray-400 dark:hover:border-[#737373] transition-colors ml-3 flex-shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Suggestion Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mt-5 mb-8">
            {["CSA Prep", "CAD Prep", "All Paths", "Now Assist AI", "Interview Questions"].map((pill, idx) => (
              <button 
                key={idx}
                className="px-4 py-1.5 rounded-full border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#171717] text-gray-700 dark:text-[#D4D4D4] text-[12px] md:text-[13px] font-medium hover:border-gray-400 dark:hover:border-[#737373] hover:text-black dark:hover:text-[#F5F5F5] hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors"
              >
                {pill}
              </button>
            ))}
          </div>
          
          <div className="text-[14px] text-gray-500 dark:text-[#737373] font-medium">
            Trusted by <span className="text-gray-900 dark:text-[#F5F5F5] font-bold">1000+ learners</span> to master ServiceNow
          </div>
        </div>
      </section>

      {/* Bottom Area - Go to Standard Homepage */}
      <div className="w-full flex justify-center py-16 bg-white dark:bg-[#090909] relative z-0 transition-colors duration-200">
        <button 
          onClick={onSwitch}
          className="flex items-center gap-2 border border-gray-200 dark:border-[#303030] text-gray-800 dark:text-[#D4D4D4] hover:text-black dark:hover:text-[#F5F5F5] hover:border-gray-400 dark:hover:border-[#737373] bg-white dark:bg-[#171717] hover:bg-gray-50 dark:hover:bg-[#262626] transition-all rounded-full px-6 py-3 text-sm font-semibold shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Go to Standard Homepage
        </button>
      </div>
    </div>
  );
}
