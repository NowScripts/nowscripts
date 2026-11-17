import { interviewCatalog } from '../../../../../server/src/services/ai/interviewCatalog';
import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap, BookOpen, Box, FileText, Users, ChevronRight, Book, Laptop, Settings, Code, Cpu, GitBranch, Link as LinkIcon, Target, Check, LayoutGrid, Brain } from "lucide-react";
import { BrandLogo } from "../../BrandLogo";

export function DarkHero() {
  const [experience, setExperience] = useState<'developer' | 'administrator'>('developer');

  return (
    <section className="relative w-full min-h-[100vh] flex flex-col items-center justify-center pt-[140px] md:pt-[160px] pb-16 bg-[#171513] overflow-hidden border-b border-[#2e2621]">
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #E8DCCF 1px, transparent 1px), linear-gradient(to bottom, #E8DCCF 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem'
        }}
      />
      {/* Centered Subtle Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-[#D99A62]/8 rounded-full blur-[140px] z-0 pointer-events-none" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 w-full flex flex-col items-center text-center">
        
        {/* Top Pill / Experience Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[#2e2621] bg-[#211C19] backdrop-blur-sm mb-10 shadow-md z-20">
          <span className="text-[12px] font-medium text-[#E8DCCF]/65 pl-4 pr-2">
            Select Experience:
          </span>
          <button
            onClick={() => setExperience('developer')}
            className={`px-5 py-1.5 rounded-full text-[13px] font-bold transition-all ${
              experience === 'developer' 
                ? 'bg-gradient-to-r from-[#D99A62] to-[#C98276] text-[#171513] shadow-sm' 
                : 'text-[#E8DCCF]/60 hover:text-[#E8DCCF]'
            }`}
          >
            Developer
          </button>
          <button
            onClick={() => setExperience('administrator')}
            className={`px-5 py-1.5 rounded-full text-[13px] font-bold transition-all ${
              experience === 'administrator' 
                ? 'bg-gradient-to-r from-[#D99A62] to-[#C98276] text-[#171513] shadow-sm' 
                : 'text-[#E8DCCF]/60 hover:text-[#E8DCCF]'
            }`}
          >
            Administrator
          </button>
        </div>
        
        {/* Main Headline */}
        <h1 className="text-[32px] sm:text-[42px] md:text-[52px] lg:text-[64px] font-black tracking-tighter leading-[1.05] mb-4 uppercase flex flex-col items-center z-20">
          <span className="text-[#E8DCCF] drop-shadow-sm">
            ONE NOW PLATFORM.
          </span>
          <span className="bg-gradient-to-r from-[#D99A62] to-[#C98276] bg-clip-text text-transparent pb-1">
            UNLIMITED LEARNING POTENTIAL.
          </span>
        </h1>
        
        {/* Subtitle */}
        <p className="text-[14px] md:text-[16px] text-[#E8DCCF]/75 font-semibold mb-8 max-w-3xl leading-relaxed mx-auto tracking-wide z-20">
          Combine IT Service Management, custom applications, and generative AI in a unified platform.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 w-full sm:w-auto z-20">
          <Link 
            to="/learn"
            className="w-full sm:w-auto px-10 py-3.5 bg-gradient-to-r from-[#D99A62] to-[#C98276] hover:opacity-90 text-[#171513] font-bold rounded-lg transition-all shadow-[0_4px_20px_rgba(217,154,98,0.2)] text-[15px] min-w-[200px]"
          >
            Get Started
          </Link>
          <a 
            href="https://docs.servicenow.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3.5 bg-[#211C19] border border-[#2e2621] text-[#E8DCCF] hover:bg-[#28221f] hover:border-[#D99A62]/40 font-bold rounded-lg transition-colors text-[15px] min-w-[200px]"
          >
            Documentation <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

        {/* AI Assistant Bar */}
        <div 
          onClick={() => window.dispatchEvent(new CustomEvent('open-copilot'))}
          className="w-full max-w-[700px] mx-auto bg-[#211C19] border border-[#2e2621] rounded-xl px-5 py-4 shadow-xl relative overflow-hidden transition-all hover:border-[#D99A62]/40 cursor-text flex items-center justify-between group z-20"
        >
          <div className="flex items-center">
            <Sparkles className="w-5 h-5 text-[#D99A62] mr-4 flex-shrink-0" />
            <div className="text-left text-[#E8DCCF]/65 text-[14px] md:text-[16px] font-semibold">
              Ask NowScripts Assistant
            </div>
          </div>
          <button 
            type="button"
            className="w-8 h-8 rounded-full bg-[#171513] border border-[#2e2621] flex items-center justify-center text-[#D99A62] group-hover:border-[#D99A62]/40 transition-colors flex-shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 text-[12px] text-[#E8DCCF]/50 font-medium tracking-wide z-20">
          Review answers for accuracy. <a href="#" className="text-[#D99A62] hover:underline">See our AI and data usage FAQ</a>
        </div>
        
      </div>
    </section>
  );
}

export function LearningJourney() {
  const cards = [
    { title: "Learning Paths", desc: "Structured learning paths for CSA, CAD, ITSM and development.", icon: <BookOpen className="w-6 h-6 text-[#D99A62]" />, link: "/roadmaps", label: "Start Learning", external: false },
    { title: "Real-World Projects", desc: "Build hands-on ServiceNow projects and practical scenarios.", icon: <Box className="w-6 h-6 text-[#C98276]" />, link: "/paths", label: "Explore Projects", external: false },
    { title: "Interview Prep", desc: "Practice with 250+ interview questions and AI-powered mock interviews.", icon: <FileText className="w-6 h-6 text-[#D99A62]" />, link: "/interview-prep", label: "Start Practicing", external: false },
    { title: "Community", desc: "Connect with learners, developers and contributors.", icon: <Users className="w-6 h-6 text-[#C98276]" />, link: "https://discord.gg/nowscripts", label: "Join Community", external: true },
  ];

  return (
    <section className="py-24 bg-[#171513] border-t border-[#2e2621] relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2.5fr] gap-12 items-center">
        
        <div>
          <h4 className="text-[#D99A62] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">GET STARTED WITH NOWSCRIPTS</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8DCCF] mb-4 tracking-tight leading-tight">Your ServiceNow<br/>Learning Journey<br/>Starts Here</h2>
          <p className="text-[#E8DCCF]/70 text-[15px] mb-8 leading-relaxed max-w-sm">
            Follow a step-by-step learning path, practice with real-world scenarios and build the skills that get you hired.
          </p>
          <Link to="/roadmaps" className="inline-flex items-center text-[#D99A62] font-bold text-[14px] hover:text-[#C98276] transition-colors group">
            Explore Learning Paths <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="mt-8 flex gap-1">
            <div className="w-6 h-1.5 rounded-full bg-gradient-to-r from-[#D99A62] to-[#C98276]"></div>
            <div className="w-2 h-1.5 rounded-full bg-[#E8DCCF]/20"></div>
            <div className="w-2 h-1.5 rounded-full bg-[#E8DCCF]/20"></div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, i) => (
            <div key={i} className="bg-[#211C19] border border-[#2e2621] rounded-[32px] p-8 hover:shadow-xl hover:border-[#D99A62]/35 hover:-translate-y-1 transition-all flex flex-col h-full">
              <div className="w-12 h-12 rounded-2xl bg-[#171513] border border-[#2e2621] shadow-sm flex items-center justify-center mb-6">
                {card.icon}
              </div>
              <h3 className="text-[18px] font-bold text-[#E8DCCF] mb-3 tracking-tight">{card.title}</h3>
              <p className="text-[#E8DCCF]/70 text-[14px] leading-relaxed mb-8 flex-1">{card.desc}</p>
              {card.external ? (
                <a
                  href={card.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-[#D99A62] font-bold text-[14px] hover:text-[#C98276] transition-colors group mt-auto"
                >
                  {card.label} <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </a>
              ) : (
                <Link
                  to={card.link}
                  className="inline-flex items-center text-[#D99A62] font-bold text-[14px] hover:text-[#C98276] transition-colors group mt-auto"
                >
                  {card.label} <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}


export function LearningAreas() {
  const icons = [Book, Laptop, Settings, Code, Cpu, GitBranch, LinkIcon, Target];
  const areas = interviewCatalog.map((area, index) => {
    const Icon = icons[index];
    return { ...area, icon: <Icon className="w-5 h-5 text-white" /> };
  });

  return (
    <section className="py-24 bg-[#0d0d12] border-t border-white/5 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2.5fr] gap-12 items-center">
        
        <div>
          <h4 className="text-[#ff416c] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">LEARN WITHOUT LIMITS</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight leading-tight">Explore Key<br/>ServiceNow Areas</h2>
          <p className="text-gray-400 text-[15px] mb-8 leading-relaxed max-w-sm">
            From fundamentals to advanced development, we've got everything you need.
          </p>
          <Link to="/courses" className="inline-flex items-center text-[#ff416c] font-bold text-[14px] hover:text-white transition-colors group">
            View All Topics <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {areas.map((area, i) => (
            <div key={i} className="bg-[#121217] border border-white/5 rounded-xl p-5 flex items-center gap-4 hover:border-[#ff4b2b]/30 transition-colors group cursor-pointer">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff4b2b] to-[#ff416c] flex items-center justify-center flex-shrink-0 shadow-lg">
                {area.icon}
              </div>
              <h3 className="text-[14px] font-bold text-white group-hover:text-[#ff4b2b] transition-colors">{area.title}</h3>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export function TechnologySection() {
  const techs = [
    { name: "ServiceNow", custom: <span className="font-extrabold text-[28px] tracking-tight text-[#293e40]">now<span className="text-[#81b5a1]">.</span></span> },
    { name: "GitHub", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg" },
    { name: "Postman", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg" },
    { name: "VS Code", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg" },
    { name: "REST APIs", custom: <div className="flex items-center gap-2"><div className="px-2.5 py-1 bg-gray-100 rounded-md font-bold text-gray-700 text-sm border border-gray-200">GET</div><span className="font-bold text-gray-800 text-lg">API</span></div> },
    { name: "JavaScript", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" },
    { name: "React", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" },
    { name: "Node.js", img: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg" },
  ];

  return (
    <section className="py-24 bg-[#f8f9fa] relative z-10 rounded-t-[40px] md:rounded-t-[60px] -mt-8">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h4 className="text-gray-500 text-[11px] font-bold tracking-[0.2em] uppercase mb-4">TRUSTED TECHNOLOGIES</h4>
            <h2 className="text-3xl md:text-4xl font-black text-[#09090b] mb-4 tracking-tight">Learn. Build. Integrate.</h2>
            <p className="text-gray-600 text-[16px] max-w-xl">
              Work seamlessly with the tools and technologies used across the ServiceNow ecosystem.
            </p>
          </div>
          <Link to="/" className="inline-flex items-center text-[#ff4b2b] font-bold text-[14px] hover:text-[#09090b] transition-colors group">
            Explore the Ecosystem <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {techs.map((tech, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-2xl h-24 flex items-center justify-center hover:shadow-lg hover:-translate-y-1 transition-all group">
              {tech.img ? (
                <img src={tech.img} alt={tech.name} className="h-12 w-auto grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300" />
              ) : (
                tech.custom
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export function AISection() {
  return (
    <section className="py-24 bg-[#171513] border-t border-[#2e2621] relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2.5fr] gap-12 items-center">
        
        <div>
          <h4 className="text-[#D99A62] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">YOUR AI LEARNING COMPANION</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8DCCF] mb-4 tracking-tight leading-tight">Power Your ServiceNow<br/>Journey with AI</h2>
          <p className="text-[#E8DCCF]/70 text-[15px] mb-8 leading-relaxed max-w-sm">
            Get instant answers, personalized learning help, and interview assistance — built specifically for ServiceNow learners.
          </p>
          <Link to="/" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#D99A62] to-[#C98276] hover:opacity-90 text-[#171513] font-bold rounded-lg transition-all text-[14px] shadow-[0_4px_16px_rgba(217,154,98,0.2)]">
            Try NowScripts AI <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#211C19] border border-[#2e2621] rounded-3xl p-8 relative hover:border-[#D99A62]/40 transition-colors">
            <div className="absolute top-6 right-6">
              <span className="bg-[#D99A62]/10 text-[#D99A62] text-[10px] font-bold px-3 py-1 rounded-full border border-[#D99A62]/20">Available</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#D99A62]/15 flex items-center justify-center mb-6 text-[#D99A62]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#E8DCCF] mb-6">AI Learning Assistant</h3>
            <ul className="space-y-4">
              {['Platform knowledge assistance', 'Concept explanations', 'Learning recommendations', 'Code examples & scenarios', '24/7 support'].map((item, i) => (
                <li key={i} className="flex items-center text-[#E8DCCF]/80 text-[14px] font-medium">
                  <Check className="w-4 h-4 text-[#D99A62] mr-3 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#211C19] border border-[#2e2621] rounded-3xl p-8 relative hover:border-[#C98276]/40 transition-colors">
            <div className="absolute top-6 right-6">
              <span className="bg-[#E8DCCF]/5 text-[#E8DCCF]/60 text-[10px] font-bold px-3 py-1 rounded-full border border-[#2e2621]">Coming Soon</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#C98276]/15 flex items-center justify-center mb-6 text-[#C98276]">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#E8DCCF] mb-6">AI Interview Assistant</h3>
            <ul className="space-y-4">
              {['ServiceNow interview simulation', 'Scenario-based questions', 'AI-powered feedback', 'Personalized improvement tips', 'Be interview ready'].map((item, i) => (
                <li key={i} className="flex items-center text-[#E8DCCF]/80 text-[14px] font-medium">
                  <Check className="w-4 h-4 text-[#C98276] mr-3 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </section>
  );
}

export function ProjectsSection() {
  return (
    <section className="py-24 bg-[#171513] relative z-10 border-t border-[#2e2621]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2fr] gap-12 items-center">
        
        <div>
          <h4 className="text-[#D99A62] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">READY TO BUILD?</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8DCCF] mb-4 tracking-tight leading-tight">Real Projects. Real Skills.</h2>
          <p className="text-[#E8DCCF]/70 text-[15px] mb-8 leading-relaxed max-w-sm">
            Apply what you learn by building practical ServiceNow applications, workflows and integrations.
          </p>
          <Link to="/projects" className="inline-flex items-center text-[#D99A62] font-bold text-[14px] hover:text-[#C98276] transition-colors group">
            Explore Projects <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="bg-[#211C19] border border-[#2e2621] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-r from-[#D99A62]/5 to-transparent pointer-events-none"></div>
          
          <div className="p-8 md:w-1/2 flex flex-col justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#D99A62]/30 bg-[#D99A62]/10 text-[#D99A62] text-[10px] font-bold w-fit mb-6">
              <Sparkles className="w-3 h-3" /> Featured Project
            </div>
            <h3 className="text-2xl font-bold text-[#E8DCCF] mb-4">IT Service Request Portal</h3>
            <p className="text-[#E8DCCF]/70 text-[14px] leading-relaxed mb-8">
              Build a complete service request application using App Engine Studio, Flow Designer and Service Catalog.
            </p>
            <Link to="/" className="inline-flex items-center text-[#D99A62] font-bold text-[13px] hover:text-[#C98276] transition-colors group">
              View Project <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="bg-[#171513] md:w-1/2 p-6 flex flex-col gap-4 border-l border-[#2e2621]">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded bg-[#E8DCCF] flex items-center justify-center font-bold text-[#171513] text-[12px]">N</div>
              <div className="w-40 h-2 rounded bg-[#E8DCCF]/10"></div>
            </div>
            <div className="flex gap-4 h-full">
              <div className="w-1/3 flex flex-col gap-3">
                {[1,2,3,4].map(i => <div key={i} className="h-6 rounded bg-[#211C19] flex items-center px-2 gap-2"><LayoutGrid className="w-3 h-3 text-[#E8DCCF]/40" /><div className="w-12 h-1.5 rounded bg-[#E8DCCF]/20"></div></div>)}
              </div>
              <div className="w-2/3 flex flex-col gap-3">
                <div className="text-[#E8DCCF] text-[12px] font-bold mb-2">Request a Service</div>
                <div className="flex gap-3">
                  <div className="flex-1 h-20 rounded bg-[#211C19] border border-[#2e2621] p-3 flex flex-col justify-between">
                    <Laptop className="w-4 h-4 text-[#E8DCCF]/50" />
                    <div>
                      <div className="w-16 h-1.5 rounded bg-[#E8DCCF]/30 mb-1"></div>
                      <div className="w-10 h-1 rounded bg-[#E8DCCF]/10"></div>
                    </div>
                  </div>
                  <div className="flex-1 h-20 rounded bg-[#211C19] border border-[#2e2621] p-3 flex flex-col justify-between">
                    <Settings className="w-4 h-4 text-[#E8DCCF]/50" />
                    <div>
                      <div className="w-16 h-1.5 rounded bg-[#E8DCCF]/20 mb-1"></div>
                      <div className="w-10 h-1 rounded bg-[#E8DCCF]/10"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="py-24 bg-[#171513] relative z-10 border-t border-[#2e2621] text-center overflow-hidden">
      <div className="absolute inset-0 top-1/2 w-full h-full bg-gradient-to-t from-[#D99A62]/5 to-transparent pointer-events-none" />
      <svg className="absolute bottom-0 left-0 w-full h-32 opacity-15 pointer-events-none" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path fill="none" stroke="#D99A62" strokeWidth="2" d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,144C672,139,768,181,864,197.3C960,213,1056,203,1152,186.7C1248,171,1344,149,1392,138.7L1440,128" />
        <path fill="none" stroke="#C98276" strokeWidth="2" d="M0,96L48,112C96,128,192,160,288,154.7C384,149,480,107,576,101.3C672,96,768,128,864,149.3C960,171,1056,181,1152,160C1248,139,1344,85,1392,58.7L1440,32" />
      </svg>
      
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 relative z-10">
        <h2 className="text-4xl md:text-5xl font-black text-[#E8DCCF] mb-4 tracking-tight">Ready to Start Your <span className="text-[#D99A62]">ServiceNow Journey?</span></h2>
        <p className="text-xl text-[#E8DCCF]/75 font-bold mb-10">Learn. Practice. Build. Interview.</p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/login" className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-[#D99A62] to-[#C98276] hover:opacity-90 text-[#171513] font-bold rounded-lg transition-colors text-[15px] shadow-[0_4px_20px_rgba(217,154,98,0.2)]">
            Start Learning
          </Link>
          <button className="w-full sm:w-auto px-10 py-4 bg-[#211C19] border border-[#2e2621] hover:bg-[#28221f] hover:border-[#D99A62]/40 text-[#E8DCCF] font-bold rounded-lg transition-colors text-[15px]">
            Explore NowScripts AI
          </button>
        </div>
      </div>
    </section>
  );
}

export function DarkFooter() {
  return (
    <footer className="bg-[#13110f] border-t border-[#2e2621] pt-16 pb-8">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          
          <div className="lg:col-span-2 flex flex-col items-start">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <BrandLogo textColor="text-[#E8DCCF]" hideTextOnMobile={false} className="h-6" />
            </Link>
            <p className="text-[#E8DCCF]/60 text-sm font-medium mb-6">Where ServiceNow Developers Connect.</p>
            <div className="flex items-center gap-4">
              <a href="#" className="w-8 h-8 rounded-full bg-[#211C19] border border-[#2e2621] flex items-center justify-center text-[#E8DCCF]/60 hover:text-[#D99A62] hover:border-[#D99A62]/40 transition-colors">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#211C19] border border-[#2e2621] flex items-center justify-center text-[#E8DCCF]/60 hover:text-[#D99A62] hover:border-[#D99A62]/40 transition-colors">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#211C19] border border-[#2e2621] flex items-center justify-center text-[#E8DCCF]/60 hover:text-[#D99A62] hover:border-[#D99A62]/40 transition-colors">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#211C19] border border-[#2e2621] flex items-center justify-center text-[#E8DCCF]/60 hover:text-[#D99A62] hover:border-[#D99A62]/40 transition-colors">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#211C19] border border-[#2e2621] flex items-center justify-center text-[#E8DCCF]/60 hover:text-[#D99A62] hover:border-[#D99A62]/40 transition-colors">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="flex flex-col">
            <h5 className="text-[#E8DCCF] font-bold text-[14px] mb-6 tracking-wide">Product</h5>
            {['Learn', 'Roadmaps', 'Projects', 'Resources', 'Community'].map((item) => (
              <Link key={item} to={`/${item.toLowerCase()}`} className="text-[13px] font-medium text-[#E8DCCF]/65 hover:text-[#D99A62] transition-colors mb-4 block">
                {item}
              </Link>
            ))}
          </div>

          <div className="flex flex-col">
            <h5 className="text-[#E8DCCF] font-bold text-[14px] mb-6 tracking-wide">Company</h5>
            {['About', 'Blog', 'Contact', 'Privacy', 'Terms'].map((item) => (
              <Link key={item} to={`/${item.toLowerCase()}`} className="text-[13px] font-medium text-[#E8DCCF]/65 hover:text-[#D99A62] transition-colors mb-4 block">
                {item}
              </Link>
            ))}
          </div>

          <div className="flex flex-col">
            <h5 className="text-[#E8DCCF] font-bold text-[14px] mb-6 tracking-wide">Support</h5>
            {['Help Center', 'Report Issue', 'Feature Request', 'Join Discord'].map((item) => (
              <Link key={item} to="#" className="text-[13px] font-medium text-[#E8DCCF]/65 hover:text-[#D99A62] transition-colors mb-4 block">
                {item}
              </Link>
            ))}
          </div>

        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-[#2e2621] gap-4 md:gap-0">
          <p className="text-[#E8DCCF]/50 text-[12px] font-medium">© 2026 NowScripts. All rights reserved.</p>
          <p className="text-[#E8DCCF]/50 text-[12px] font-medium">Learn today. Build tomorrow. 🧡</p>
        </div>
      </div>
    </footer>
  );
}
