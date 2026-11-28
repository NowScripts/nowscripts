import { interviewCatalog } from '../../../../../server/src/services/ai/interviewCatalog';
import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap, BookOpen, Box, FileText, Users, ChevronRight, Book, Laptop, Settings, Code, Cpu, GitBranch, Link as LinkIcon, Target, Check, LayoutGrid, Brain } from "lucide-react";
import { BrandLogo } from "../../BrandLogo";
import { DarkFooterSimple } from "./DarkFooterSimple";

export function DarkHero() {
  const [experience, setExperience] = useState<'developer' | 'administrator'>('developer');

  return (
    <section className="relative w-full min-h-[100vh] flex flex-col items-center justify-center pt-[140px] md:pt-[160px] pb-16 bg-white dark:bg-[#090909] overflow-hidden border-b border-gray-200 dark:border-[#303030] transition-colors duration-200">
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 text-black/[0.03] dark:text-white/[0.025] z-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem'
        }}
      />
      {/* Centered Subtle Monochrome Glow in Dark Mode */}
      <div className="hidden dark:block absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-white/[0.02] rounded-full blur-[140px] z-0 pointer-events-none" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 w-full flex flex-col items-center text-center">
        
        {/* Top Pill / Experience Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-gray-200 dark:border-[#303030] bg-gray-100 dark:bg-[#171717] backdrop-blur-sm mb-10 shadow-sm z-20">
          <span className="text-[12px] font-medium text-gray-500 dark:text-[#737373] pl-4 pr-2">
            Select Experience:
          </span>
          <button
            onClick={() => setExperience('developer')}
            className={`px-5 py-1.5 rounded-full text-[13px] font-bold transition-all ${
              experience === 'developer' 
                ? 'bg-white text-gray-900 dark:bg-[#F5F5F5] dark:text-[#090909] shadow-sm' 
                : 'text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5]'
            }`}
          >
            Developer
          </button>
          <button
            onClick={() => setExperience('administrator')}
            className={`px-5 py-1.5 rounded-full text-[13px] font-bold transition-all ${
              experience === 'administrator' 
                ? 'bg-white text-gray-900 dark:bg-[#F5F5F5] dark:text-[#090909] shadow-sm' 
                : 'text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5]'
            }`}
          >
            Administrator
          </button>
        </div>
        
        {/* Main Headline */}
        <h1 className="text-[32px] sm:text-[42px] md:text-[52px] lg:text-[64px] font-black tracking-tighter leading-[1.05] mb-4 uppercase flex flex-col items-center z-20">
          <span className="text-gray-900 dark:text-[#F5F5F5]">
            ONE NOW PLATFORM.
          </span>
          <span className="text-gray-600 dark:text-[#D4D4D4] pb-1">
            UNLIMITED LEARNING POTENTIAL.
          </span>
        </h1>
        
        {/* Subtitle */}
        <p className="text-[14px] md:text-[16px] text-gray-600 dark:text-[#A3A3A3] font-semibold mb-8 max-w-3xl leading-relaxed mx-auto tracking-wide z-20">
          Combine IT Service Management, custom applications, and generative AI in a unified platform.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 w-full sm:w-auto z-20">
          <Link 
            to="/learn"
            className="w-full sm:w-auto px-10 py-3.5 bg-[#090909] hover:bg-[#262626] text-white dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] dark:text-[#090909] font-bold rounded-lg transition-all shadow-sm text-[15px] min-w-[200px]"
          >
            Get Started
          </Link>
          <a 
            href="https://docs.servicenow.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3.5 bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 dark:bg-[#262626] dark:border-[#303030] dark:text-[#F5F5F5] dark:hover:bg-[#303030] hover:border-gray-400 dark:hover:border-[#404040] font-bold rounded-lg transition-colors text-[15px] min-w-[200px]"
          >
            Documentation <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

        {/* AI Assistant Bar */}
        <div 
          onClick={() => window.dispatchEvent(new CustomEvent('open-copilot'))}
          className="w-full max-w-[700px] mx-auto bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] rounded-xl px-5 py-4 shadow-sm dark:shadow-xl relative overflow-hidden transition-all hover:border-gray-400 dark:hover:border-[#737373] cursor-text flex items-center justify-between group z-20"
        >
          <div className="flex items-center">
            <Sparkles className="w-5 h-5 text-gray-500 dark:text-[#D4D4D4] mr-4 flex-shrink-0" />
            <div className="text-left text-gray-500 dark:text-[#A3A3A3] text-[14px] md:text-[16px] font-semibold">
              Ask NowScripts Assistant
            </div>
          </div>
          <button 
            type="button"
            className="w-8 h-8 rounded-full bg-white dark:bg-[#090909] border border-gray-200 dark:border-[#303030] flex items-center justify-center text-gray-700 dark:text-[#F5F5F5] group-hover:border-gray-400 dark:group-hover:border-[#737373] transition-colors flex-shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 text-[12px] text-gray-500 dark:text-[#737373] font-medium tracking-wide z-20">
          Review answers for accuracy. <a href="#" className="text-gray-800 dark:text-[#D4D4D4] hover:underline">See our AI and data usage FAQ</a>
        </div>
        
      </div>
    </section>
  );
}

export function LearningJourney() {
  const cards = [
    { title: "Learning Paths", desc: "Structured learning paths for CSA, CAD, ITSM and development.", icon: <BookOpen className="w-6 h-6 text-gray-800 dark:text-[#F5F5F5]" />, link: "/roadmaps", label: "Start Learning", external: false },
    { title: "Real-World Projects", desc: "Build hands-on ServiceNow projects and practical scenarios.", icon: <Box className="w-6 h-6 text-gray-700 dark:text-[#D4D4D4]" />, link: "/paths", label: "Explore Projects", external: false },
    { title: "Interview Prep", desc: "Practice with 250+ interview questions and AI-powered mock interviews.", icon: <FileText className="w-6 h-6 text-gray-800 dark:text-[#F5F5F5]" />, link: "/interview-prep", label: "Start Practicing", external: false },
    { title: "Community", desc: "Connect with learners, developers and contributors.", icon: <Users className="w-6 h-6 text-gray-700 dark:text-[#D4D4D4]" />, link: "https://discord.gg/nowscripts", label: "Join Community", external: true },
  ];

  return (
    <section className="py-24 bg-white dark:bg-[#090909] border-t border-gray-200 dark:border-[#303030] relative z-10 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2.5fr] gap-12 items-center">
        
        <div>
          <h4 className="text-gray-500 dark:text-[#737373] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">GET STARTED WITH NOWSCRIPTS</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight leading-tight">Your ServiceNow<br/>Learning Journey<br/>Starts Here</h2>
          <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] mb-8 leading-relaxed max-w-sm">
            Follow a step-by-step learning path, practice with real-world scenarios and build the skills that get you hired.
          </p>
          <Link to="/roadmaps" className="inline-flex items-center text-gray-900 dark:text-[#F5F5F5] font-bold text-[14px] hover:text-black dark:hover:text-[#D4D4D4] transition-colors group">
            Explore Learning Paths <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="mt-8 flex gap-1">
            <div className="w-6 h-1.5 rounded-full bg-gray-900 dark:bg-[#F5F5F5]"></div>
            <div className="w-2 h-1.5 rounded-full bg-gray-200 dark:bg-[#303030]"></div>
            <div className="w-2 h-1.5 rounded-full bg-gray-200 dark:bg-[#303030]"></div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, i) => (
            <div key={i} className="bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] rounded-[32px] p-8 hover:shadow-xl hover:border-gray-400 dark:hover:border-[#737373] hover:bg-white dark:hover:bg-[#1a1a1a] hover:-translate-y-1 transition-all flex flex-col h-full">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#303030] shadow-sm flex items-center justify-center mb-6">
                {card.icon}
              </div>
              <h3 className="text-[18px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-3 tracking-tight">{card.title}</h3>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[14px] leading-relaxed mb-8 flex-1">{card.desc}</p>
              {card.external ? (
                <a
                  href={card.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-gray-900 dark:text-[#F5F5F5] font-bold text-[14px] hover:text-black dark:hover:text-[#D4D4D4] transition-colors group mt-auto"
                >
                  {card.label} <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </a>
              ) : (
                <Link
                  to={card.link}
                  className="inline-flex items-center text-gray-900 dark:text-[#F5F5F5] font-bold text-[14px] hover:text-black dark:hover:text-[#D4D4D4] transition-colors group mt-auto"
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
    <section className="py-24 bg-white dark:bg-[#090909] border-t border-gray-200 dark:border-[#303030] relative z-10 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2.5fr] gap-12 items-center">
        
        <div>
          <h4 className="text-gray-500 dark:text-[#737373] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">YOUR AI LEARNING COMPANION</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight leading-tight">Power Your ServiceNow<br/>Journey with AI</h2>
          <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] mb-8 leading-relaxed max-w-sm">
            Get instant answers, personalized learning help, and interview assistance — built specifically for ServiceNow learners.
          </p>
          <Link to="/" className="inline-flex items-center px-6 py-3 bg-[#090909] hover:bg-gray-800 text-white dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] dark:text-[#090909] font-bold rounded-lg transition-all text-[14px] shadow-sm">
            Try NowScripts AI <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] rounded-3xl p-8 relative hover:border-gray-400 dark:hover:border-[#737373] transition-colors">
            <div className="absolute top-6 right-6">
              <span className="bg-white dark:bg-[#262626] text-gray-900 dark:text-[#F5F5F5] text-[10px] font-bold px-3 py-1 rounded-full border border-gray-200 dark:border-[#303030]">Available</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#303030] flex items-center justify-center mb-6 text-gray-900 dark:text-[#F5F5F5]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-6">AI Learning Assistant</h3>
            <ul className="space-y-4">
              {['Platform knowledge assistance', 'Concept explanations', 'Learning recommendations', 'Code examples & scenarios', '24/7 support'].map((item, i) => (
                <li key={i} className="flex items-center text-gray-700 dark:text-[#D4D4D4] text-[14px] font-medium">
                  <Check className="w-4 h-4 text-gray-900 dark:text-[#F5F5F5] mr-3 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] rounded-3xl p-8 relative hover:border-gray-400 dark:hover:border-[#737373] transition-colors">
            <div className="absolute top-6 right-6">
              <span className="bg-white dark:bg-[#262626] text-gray-500 dark:text-[#737373] text-[10px] font-bold px-3 py-1 rounded-full border border-gray-200 dark:border-[#303030]">Coming Soon</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#303030] flex items-center justify-center mb-6 text-gray-600 dark:text-[#D4D4D4]">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-6">AI Interview Assistant</h3>
            <ul className="space-y-4">
              {['ServiceNow interview simulation', 'Scenario-based questions', 'AI-powered feedback', 'Personalized improvement tips', 'Be interview ready'].map((item, i) => (
                <li key={i} className="flex items-center text-gray-700 dark:text-[#D4D4D4] text-[14px] font-medium">
                  <Check className="w-4 h-4 text-gray-600 dark:text-[#D4D4D4] mr-3 flex-shrink-0" />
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
    <section className="py-24 bg-white dark:bg-[#090909] relative z-10 border-t border-gray-200 dark:border-[#303030] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-[1fr_2fr] gap-12 items-center">
        
        <div>
          <h4 className="text-gray-500 dark:text-[#737373] text-[11px] font-bold tracking-[0.2em] uppercase mb-4">READY TO BUILD?</h4>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight leading-tight">Real Projects. Real Skills.</h2>
          <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] mb-8 leading-relaxed max-w-sm">
            Apply what you learn by building practical ServiceNow applications, workflows and integrations.
          </p>
          <Link to="/projects" className="inline-flex items-center text-gray-900 dark:text-[#F5F5F5] font-bold text-[14px] hover:text-black dark:hover:text-[#D4D4D4] transition-colors group">
            Explore Projects <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-sm dark:shadow-2xl relative">
          <div className="p-8 md:w-1/2 flex flex-col justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#262626] text-gray-900 dark:text-[#F5F5F5] text-[10px] font-bold w-fit mb-6">
              <Sparkles className="w-3 h-3 text-gray-600 dark:text-[#D4D4D4]" /> Featured Project
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-4">IT Service Request Portal</h3>
            <p className="text-gray-600 dark:text-[#A3A3A3] text-[14px] leading-relaxed mb-8">
              Build a complete service request application using App Engine Studio, Flow Designer and Service Catalog.
            </p>
            <Link to="/" className="inline-flex items-center text-gray-900 dark:text-[#F5F5F5] font-bold text-[13px] hover:text-black dark:hover:text-[#D4D4D4] transition-colors group">
              View Project <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="bg-white dark:bg-[#090909] md:w-1/2 p-6 flex flex-col gap-4 border-l border-gray-200 dark:border-[#303030]">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded bg-gray-900 text-white dark:bg-[#F5F5F5] flex items-center justify-center font-bold dark:text-[#090909] text-[12px]">N</div>
              <div className="w-40 h-2 rounded bg-gray-200 dark:bg-white/10"></div>
            </div>
            <div className="flex gap-4 h-full">
              <div className="w-1/3 flex flex-col gap-3">
                {[1,2,3,4].map(i => <div key={i} className="h-6 rounded bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] flex items-center px-2 gap-2"><LayoutGrid className="w-3 h-3 text-gray-400 dark:text-[#737373]" /><div className="w-12 h-1.5 rounded bg-gray-200 dark:bg-white/10"></div></div>)}
              </div>
              <div className="w-2/3 flex flex-col gap-3">
                <div className="text-gray-900 dark:text-[#F5F5F5] text-[12px] font-bold mb-2">Request a Service</div>
                <div className="flex gap-3">
                  <div className="flex-1 h-20 rounded bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] p-3 flex flex-col justify-between">
                    <Laptop className="w-4 h-4 text-gray-600 dark:text-[#A3A3A3]" />
                    <div>
                      <div className="w-16 h-1.5 rounded bg-gray-300 dark:bg-white/20 mb-1"></div>
                      <div className="w-10 h-1 rounded bg-gray-200 dark:bg-white/10"></div>
                    </div>
                  </div>
                  <div className="flex-1 h-20 rounded bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] p-3 flex flex-col justify-between">
                    <Settings className="w-4 h-4 text-gray-600 dark:text-[#A3A3A3]" />
                    <div>
                      <div className="w-16 h-1.5 rounded bg-gray-300 dark:bg-white/20 mb-1"></div>
                      <div className="w-10 h-1 rounded bg-gray-200 dark:bg-white/10"></div>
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
    <section className="py-24 bg-white dark:bg-[#090909] relative z-10 border-t border-gray-200 dark:border-[#303030] text-center overflow-hidden transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 relative z-10">
        <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">Ready to Start Your <span className="text-gray-600 dark:text-[#D4D4D4]">ServiceNow Journey?</span></h2>
        <p className="text-xl text-gray-600 dark:text-[#A3A3A3] font-semibold mb-10">Learn. Practice. Build. Interview.</p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/login" className="w-full sm:w-auto px-10 py-4 bg-[#090909] hover:bg-gray-800 text-white dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] dark:text-[#090909] font-bold rounded-lg transition-colors text-[15px] shadow-sm">
            Start Learning
          </Link>
          <button className="w-full sm:w-auto px-10 py-4 bg-gray-100 border border-gray-200 hover:bg-gray-200 dark:bg-[#262626] dark:border-[#303030] dark:hover:bg-[#303030] dark:hover:border-[#404040] text-gray-900 dark:text-[#F5F5F5] font-bold rounded-lg transition-colors text-[15px]">
            Explore NowScripts AI
          </button>
        </div>
      </div>
    </section>
  );
}

export function DarkFooter() {
  return <DarkFooterSimple />;
}
