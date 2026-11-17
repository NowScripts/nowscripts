import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap } from "lucide-react";

export function DarkHeroCentered({ onSwitch }: { onSwitch: () => void }) {
  return (
    <div className="bg-[#171513] min-h-screen flex flex-col pt-[120px] md:pt-[100px] lg:pt-[76px]">
      <section className="relative w-full pb-24 md:pb-16 flex flex-col items-center justify-center pt-[40px] md:pt-[60px] bg-[#1c1815] rounded-b-[40px] md:rounded-b-[80px] border-b border-[#2e2621] shadow-2xl z-10 overflow-hidden">
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none rounded-b-[40px] md:rounded-b-[80px]"
          style={{
            backgroundImage: `linear-gradient(to right, #E8DCCF 1px, transparent 1px), linear-gradient(to bottom, #E8DCCF 1px, transparent 1px)`,
            backgroundSize: '3rem 3rem'
          }}
        />
        
        {/* Subtle Warm Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#D99A62]/8 rounded-full blur-[140px] z-0 pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-[#C98276]/6 rounded-full blur-[150px] z-0 pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 w-full flex flex-col items-center text-center">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#2e2621] bg-[#211C19]/90 backdrop-blur-sm mb-5 text-[12px] font-semibold text-[#E8DCCF]/85 shadow-sm">
            <Zap className="w-3.5 h-3.5 text-[#D99A62]" />
            <span>LEARN • BUILD • GROW • TOGETHER</span>
          </div>
          
          {/* Main Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight mb-4 text-[#E8DCCF] uppercase">
            MASTER <span className="bg-gradient-to-r from-[#D99A62] to-[#C98276] bg-clip-text text-transparent">SERVICENOW</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-base md:text-lg text-[#E8DCCF]/75 font-medium mb-8 max-w-3xl leading-relaxed mx-auto">
            Learn, build, practice and prepare for your ServiceNow career with structured roadmaps, real-world projects, interview preparation and AI-powered assistance.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 w-full sm:w-auto">
            <Link 
              to="/learn"
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-[#D99A62] to-[#C98276] hover:opacity-90 text-[#171513] font-bold rounded-lg transition-all shadow-[0_4px_20px_rgba(217,154,98,0.2)] text-[15px]"
            >
              Get Started
            </Link>
            <Link 
              to="/roadmaps"
              className="w-full sm:w-auto px-8 py-3 bg-[#211C19] border border-[#2e2621] text-[#E8DCCF] hover:bg-[#28221f] hover:border-[#D99A62]/40 font-bold rounded-lg transition-colors text-[15px]"
            >
              Explore Learning Path
            </Link>
          </div>

          {/* AI Assistant Bar */}
          <div 
            onClick={() => window.dispatchEvent(new CustomEvent('open-copilot'))}
            className="w-[calc(100%-40px)] md:w-full max-w-[850px] mx-auto bg-[#211C19] border border-[#2e2621] rounded-xl px-5 py-3 shadow-xl relative overflow-hidden transition-all hover:border-[#D99A62]/40 cursor-text mb-4 md:mb-0"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#D99A62] to-[#C98276]" />
            <div className="relative w-full flex items-center">
              <Sparkles className="w-5 h-5 text-[#D99A62] mr-4 flex-shrink-0" />
              <div className="flex-1 text-left text-[#E8DCCF]/60 text-[13px] md:text-[15px] font-medium truncate">
                Ask the NowScripts AI Assistant...
              </div>
              <button 
                type="button"
                className="w-8 h-8 rounded-full border border-[#D99A62]/40 flex items-center justify-center text-[#D99A62] hover:bg-[#D99A62]/10 transition-colors ml-3 flex-shrink-0"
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
                className="px-4 py-1.5 rounded-full border border-[#2e2621] bg-[#211C19] text-[#E8DCCF]/80 text-[12px] md:text-[13px] font-medium hover:border-[#D99A62]/40 hover:text-[#E8DCCF] transition-colors"
              >
                {pill}
              </button>
            ))}
          </div>
          
          <div className="text-[14px] text-[#E8DCCF]/60 font-medium">
            Trusted by <span className="text-[#D99A62] font-bold">1000+ learners</span> to master ServiceNow
          </div>
        </div>
      </section>

      {/* Bottom Area - Go to Standard Homepage */}
      <div className="w-full flex justify-center py-16 bg-[#171513] relative z-0">
        <button 
          onClick={onSwitch}
          className="flex items-center gap-2 border border-[#2e2621] text-[#D99A62] hover:border-[#D99A62] bg-[#211C19] hover:bg-[#28221f] transition-all rounded-full px-6 py-3 text-sm font-semibold shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Go to Standard Homepage
        </button>
      </div>
    </div>
  );
}
