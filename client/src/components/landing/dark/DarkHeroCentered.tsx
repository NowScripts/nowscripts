import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap } from "lucide-react";

export function DarkHeroCentered({ onSwitch }: { onSwitch: () => void }) {
  return (
    <div className="bg-[#050505] min-h-screen flex flex-col pt-[120px] md:pt-[100px] lg:pt-[76px]">
      <section className="relative w-full pb-24 md:pb-16 flex flex-col items-center justify-center pt-[40px] md:pt-[60px] bg-[#09090b] rounded-b-[40px] md:rounded-b-[80px] shadow-2xl z-10 overflow-hidden">
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.05] z-0 pointer-events-none rounded-b-[40px] md:rounded-b-[80px]"
          style={{
            backgroundImage: `linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)`,
            backgroundSize: '3rem 3rem'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-[#ff4b2b]/10 rounded-full blur-[120px] z-0 pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-1/4 right-0 w-[600px] h-[600px] bg-[#ff416c]/10 rounded-full blur-[150px] z-0 pointer-events-none mix-blend-screen" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 w-full flex flex-col items-center text-center">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm mb-5 text-[12px] font-semibold text-gray-300">
            <Zap className="w-3.5 h-3.5 text-[#ff4b2b]" />
            <span>LEARN • BUILD • GROW • TOGETHER</span>
          </div>
          
          {/* Main Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight mb-4 text-white uppercase">
            MASTER <span className="bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] bg-clip-text text-transparent">SERVICENOW</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-base md:text-lg text-gray-400 font-medium mb-8 max-w-3xl leading-relaxed mx-auto">
            Learn, build, practice and prepare for your ServiceNow career with structured roadmaps, real-world projects, interview preparation and AI-powered assistance.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 w-full sm:w-auto">
            <Link 
              to="/learn"
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] hover:opacity-90 text-white font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(255,65,108,0.3)] text-[15px]"
            >
              Get Started
            </Link>
            <Link 
              to="/roadmaps"
              className="w-full sm:w-auto px-8 py-3 bg-transparent border border-white/20 text-white hover:bg-white/5 font-bold rounded-lg transition-colors text-[15px]"
            >
              Explore Learning Path
            </Link>
          </div>

          {/* AI Assistant Bar */}
          <div 
            onClick={() => window.dispatchEvent(new CustomEvent('open-copilot'))}
            className="w-[calc(100%-40px)] md:w-full max-w-[850px] mx-auto bg-[#121217] border border-white/10 rounded-xl px-5 py-3 shadow-2xl relative overflow-hidden transition-all hover:border-white/20 cursor-text mb-4 md:mb-0"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#ff4b2b] to-[#ff416c]" />
            <div className="relative w-full flex items-center">
              <Sparkles className="w-5 h-5 text-[#ff416c] mr-4 flex-shrink-0" />
              <div className="flex-1 text-left text-gray-400 text-[13px] md:text-[15px] font-medium truncate">
                Ask the NowScripts AI Assistant...
              </div>
              <button 
                type="button"
                className="w-8 h-8 rounded-full border border-[#ff416c]/40 flex items-center justify-center text-[#ff416c] hover:bg-[#ff416c]/10 transition-colors ml-3 flex-shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Suggestion Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mt-5 mb-8">
            {["CSA Prep", "CAD Prep", "Learning Roadmaps", "Project Ideas", "Interview Questions"].map((pill, idx) => (
              <button 
                key={idx}
                className="px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-gray-300 text-[12px] md:text-[13px] font-medium hover:border-white/30 hover:text-white transition-colors"
              >
                {pill}
              </button>
            ))}
          </div>
          
          <div className="text-[14px] text-gray-500 font-medium">
            Trusted by <span className="text-[#ff4b2b] font-bold">1000+ learners</span> to master ServiceNow
          </div>
        </div>
      </section>

      {/* Bottom Area - Go to Standard Homepage */}
      <div className="w-full flex justify-center py-20 bg-[#050505] relative z-0 -mt-8 pt-24">
        <button 
          onClick={onSwitch}
          className="flex items-center gap-2 border border-[#ff4b2b]/30 text-[#ff4b2b] hover:border-[#ff4b2b] bg-[#ff4b2b]/5 hover:bg-[#ff4b2b]/10 transition-colors rounded-full px-6 py-3 text-sm font-semibold shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Go to Standard Homepage
        </button>
      </div>
    </div>
  );
}
