import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Play, FileText, CheckCircle, TrendingUp, Sparkles, Layers, Box, Settings, Cpu, ChevronRight, Award, Shield, Users, MessageSquare, Building, Clock, Lock } from "lucide-react";

// Placeholder for icons not imported directly
function Code(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>; }
function Layout(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>; }

const COMING_SOON_MODULE_TITLES = new Set([
  "IT Asset Management (ITAM)",
  "Workplace Service Delivery",
  "Flow Designer",
  "CSA Preparation",
  "CAD Preparation",
  "Real-World Projects",
  "Integration",
  "Predictive Intelligence",
  "Agentic AI",
  "Service Portal",
  "App Engine Studio",
  "ServiceNow AI"
]);

const VIDEO_COURSE_LINKS: Record<string, { href: string; count: number }> = {
  "ServiceNow Fundamentals": {
    href: "/learn/csa-intro-setup/ch1-servicenow-intro?tab=video",
    count: 45
  },
  "ServiceNow Development": {
    href: "/learn/cad-glide-apis-1/topic-1-glide-api-gliderecord?tab=video",
    count: 50
  }
};

const courses = [
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Layers, iconColor: "text-red-500", title: "ServiceNow Fundamentals", desc: "Learn the core concepts, platform navigation and basic configuration.", href: "/learn/csa-intro-setup/ch1-servicenow-intro" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Code, iconColor: "text-red-500", title: "ServiceNow Development", desc: "Learn to build applications using App Engine Studio and scripting.", href: "/learn/cad-glide-apis-1/topic-1-glide-api-gliderecord" },
  { badge: "MODULE", badgeColor: "bg-blue-100 text-blue-700", icon: Box, iconColor: "text-blue-500", title: "IT Service Management", desc: "A complete 10-lesson beginner course covering ITSM, ServiceNow, and core service management practices.", href: "/learn/itsm-introduction/what-is-itsm" },
  { badge: "MODULE", badgeColor: "bg-blue-100 text-blue-700", icon: Box, iconColor: "text-blue-500", title: "IT Asset Management (ITAM)", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "MODULE", badgeColor: "bg-blue-100 text-blue-700", icon: Cpu, iconColor: "text-cyan-500", title: "IT Operations Management", desc: "A complete 10-lesson beginner course covering CMDB, Discovery, Service Mapping, AIOps, cloud operations, and automation.", href: "/learn/itom-introduction/what-is-itom" },
  { badge: "MODULE", badgeColor: "bg-pink-100 text-pink-700", icon: Users, iconColor: "text-pink-500", title: "HR Service Delivery", desc: "Manage employee requests, lifecycle onboarding, COEs, and Employee Center.", href: "/learn/hrsd-fundamentals/what-is-hrsd" },
  { badge: "MODULE", badgeColor: "bg-blue-100 text-blue-700", icon: Building, iconColor: "text-blue-500", title: "Workplace Service Delivery", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Settings, iconColor: "text-orange-500", title: "Flow Designer", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Code, iconColor: "text-yellow-500", title: "Javascript for ServiceNow", desc: "A documentation-based course covering client scripts, GlideRecord, Business Rules, REST integrations, ACLs, scope, and performance.", href: "/learn/js-platform-foundations/js-runtime-architecture" },
  { badge: "CERTIFICATION", badgeColor: "bg-purple-100 text-purple-700", icon: FileText, iconColor: "text-purple-500", title: "CSA Preparation", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "CERTIFICATION", badgeColor: "bg-purple-100 text-purple-700", icon: Award, iconColor: "text-purple-500", title: "CAD Preparation", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "PROJECT", badgeColor: "bg-orange-100 text-orange-700", icon: Box, iconColor: "text-orange-500", title: "Real-World Projects", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Cpu, iconColor: "text-indigo-500", title: "Integration", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "AI", badgeColor: "bg-pink-100 text-pink-700", icon: Sparkles, iconColor: "text-pink-500", title: "Predictive Intelligence", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "AI", badgeColor: "bg-pink-100 text-pink-700", icon: Sparkles, iconColor: "text-pink-500", title: "Agentic AI", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Layout, iconColor: "text-blue-500", title: "Service Portal", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Layout, iconColor: "text-purple-500", title: "App Engine Studio", desc: "We are adding soon. Unable to open.", href: "" },
  { badge: "AI", badgeColor: "bg-pink-100 text-pink-700", icon: Sparkles, iconColor: "text-pink-500", title: "ServiceNow AI", desc: "We are adding soon. Unable to open.", href: "" }
];

export function LearnHero() {
  return <LearnHeroWithSearch />;
}

function LearnHeroWithSearch() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const handleSearch = () => setSubmitted(query.trim());
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <>
      {/* Dark Hero Section */}
      <div className="bg-[#171717] dark:bg-[#090909] text-white pt-[104px] pb-6 relative overflow-hidden border-b border-[#303030]">
        <div className="absolute top-0 left-0 w-full h-full bg-white/[0.02] pointer-events-none"></div>
        <div className="max-w-[1000px] mx-auto px-4 text-center relative z-10 flex flex-col items-center">
          <h1 className="text-xl md:text-2xl lg:text-3xl font-black mb-3 tracking-tight uppercase">
            <span className="text-[#F5F5F5]">LEARN SERVICENOW</span> <span className="text-[#D4D4D4]">AND ADVANCE YOUR CAREER.</span>
          </h1>
          <p className="text-[14px] md:text-[15px] text-[#A3A3A3] mb-6 max-w-xl mx-auto font-medium">
            Build skills for your future. Learn to get the most from NowScripts with our labs, courses and real-world scenarios.
          </p>
          <div className="relative w-full max-w-[600px] mx-auto flex bg-white dark:bg-[#171717] rounded-md p-1.5 shadow-lg border border-gray-200 dark:border-[#303030]">
            <input
              type="text"
              placeholder="Search for content..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSubmitted(e.target.value.trim()); }}
              onKeyDown={handleKeyDown}
              className="flex-1 h-11 pl-4 bg-transparent text-gray-900 dark:text-[#F5F5F5] placeholder:text-gray-400 dark:placeholder:text-[#737373] focus:outline-none text-[14px]"
            />
            <button
              onClick={handleSearch}
              className="px-6 bg-[#090909] hover:bg-gray-800 dark:bg-[#262626] dark:hover:bg-[#303030] text-white font-bold rounded text-[13px] transition-colors"
            >
              Search
            </button>
          </div>
        </div>
      </div>
      <PopularTrainingCards searchQuery={submitted} />
    </>
  );
}

export function PopularTrainingCards({ searchQuery = "" }: { searchQuery?: string }) {
  const [showAll, setShowAll] = useState(false);
  const [activeTab, setActiveTab] = useState("Popular Training");
  
  const q = searchQuery.toLowerCase();
  
  const filteredByTab = courses.filter(c => {
    if (activeTab === "Popular Training") return true;
    if (activeTab === "Skills") return c.badge === "SKILL" || c.badge === "AI";
    if (activeTab === "Self-paced Learning") return c.badge === "MODULE" || c.badge === "CERTIFICATION";
    if (activeTab === "Labs") return c.badge === "PROJECT";
    if (activeTab === "Instructor-led Training" || activeTab === "Community") return false; // Placeholders
    return true;
  });

  const filtered = q
    ? filteredByTab.filter(c => 
        c.title.toLowerCase().includes(q) || 
        c.desc.toLowerCase().includes(q) ||
        c.badge.toLowerCase().includes(q)
      )
    : filteredByTab;

  const displayCourses = showAll ? filtered : filtered.slice(0, 6);

  const tabs = ['Popular Training', 'Skills', 'Self-paced Learning', 'Instructor-led Training', 'Labs', 'Community'];

  return (
    <div className="pt-6 pb-20 px-4 bg-[#fcfaf6] dark:bg-[#090909] transition-colors duration-200">
      <div className="max-w-[1200px] mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-center gap-2 md:gap-4 mb-6 overflow-x-auto pb-2 hide_scroll -mx-4 px-4 md:mx-0 md:px-0">
              {tabs.map((tab) => (
                <button 
                  key={tab} 
                  onClick={() => {
                    setActiveTab(tab);
                    setShowAll(false); // Reset expansion when changing tabs
                  }}
                  className={`whitespace-nowrap shrink-0 px-4 py-2.5 rounded-full text-[14px] font-bold transition-colors ${
                    activeTab === tab 
                      ? "bg-gray-900 text-white dark:bg-[#F5F5F5] dark:text-[#090909] shadow-sm" 
                      : "bg-transparent text-gray-600 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:bg-gray-100 dark:hover:bg-[#171717]"
                  }`}
                >
                {tab}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-500 dark:text-[#A3A3A3]">
              <Search className="w-10 h-10 mx-auto mb-4 text-gray-300 dark:text-[#737373]" />
              <p className="text-lg font-medium">No courses found for <span className="text-gray-800 dark:text-[#F5F5F5]">{activeTab}</span> {q && `matching "${q}"`}</p>
            </div>
          ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayCourses.map((course, i) => {
                    const isComingSoon = COMING_SOON_MODULE_TITLES.has(course.title);
                    
                    return (
                      <div 
                        key={i} 
                        className={`bg-white dark:bg-[#171717] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#303030] flex flex-col transition-all ${
                          isComingSoon 
                            ? "cursor-default opacity-90 border-amber-200/50 dark:border-amber-900/30 select-none" 
                            : "hover:shadow-md hover:border-gray-300 dark:hover:border-[#737373]"
                        }`}
                      >
                        <div className="mb-4 flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded tracking-widest uppercase ${course.badgeColor} ${isComingSoon ? "opacity-75" : ""}`}>
                            {course.badge}
                          </span>
                          {isComingSoon && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40">
                              ADDING SOON
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-start gap-3 mb-3">
                          <course.icon className={`w-7 h-7 flex-shrink-0 mt-0.5 ${course.iconColor} ${isComingSoon ? "opacity-60" : ""}`} />
                          <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[17px] leading-tight">{course.title}</h3>
                        </div>
                        
                        {isComingSoon ? (
                          <div className="my-auto py-3 px-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 text-[13px] font-medium flex items-center gap-2.5 mb-6">
                            <Clock className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                            <span>We are adding soon &bull; Unable to open</span>
                          </div>
                        ) : (
                          <p className="text-[14px] text-gray-500 dark:text-[#A3A3A3] leading-relaxed mb-6">{course.desc}</p>
                        )}

                        {!isComingSoon && VIDEO_COURSE_LINKS[course.title] && (
                          <Link
                            to={VIDEO_COURSE_LINKS[course.title].href}
                            className="-mt-3 mb-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E8F0FB] px-3 py-1 text-[11px] font-bold text-[#0D3880] transition-colors hover:bg-[#D7E6FA] dark:bg-[#10243F] dark:text-[#9BD7FF] dark:hover:bg-[#16304F]"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            {VIDEO_COURSE_LINKS[course.title].count}-video course
                          </Link>
                        )}
                        
                        <div className="mt-auto pt-4 flex justify-between items-center border-t border-gray-50 dark:border-[#262626]">
                          <span className="text-[13px] font-medium text-gray-500 dark:text-[#A3A3A3]">
                            {isComingSoon ? "Module Empty" : "Free"}
                          </span>
                          {isComingSoon ? (
                            <span className="text-[12px] font-semibold text-gray-500 dark:text-[#A3A3A3] bg-gray-100 dark:bg-[#202020] px-2.5 py-1 rounded-md flex items-center gap-1.5 cursor-not-allowed select-none border border-gray-200/60 dark:border-[#303030]">
                              <Lock className="w-3.5 h-3.5 text-gray-400 dark:text-[#737373]" /> Unable to open
                            </span>
                          ) : (
                            <Link to={course.href || "#"} className="text-[13px] font-bold text-gray-900 dark:text-[#F5F5F5] flex items-center gap-1 hover:gap-1.5 transition-all">
                              Get Started <ChevronRight className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
          )}

          {!q && filtered.length > 6 && (
            <div className="mt-12 text-center">
              <button 
                onClick={() => setShowAll(!showAll)}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] font-bold rounded-lg shadow-md cursor-pointer transition-colors"
              >
                {showAll ? "Show Less" : "View Full Learning Catalog"} <ChevronRight className={`w-4 h-4 transition-transform ${showAll ? "rotate-90" : ""}`} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const certs = [
  { badge: "CERTS", title: "ServiceNow Certified System Administrator", url: "/paths/system-administrator" },
  { badge: "CERTS", title: "ServiceNow Certified Application Developer", url: "/paths/developer-cad" },
  { badge: "CERTS", title: "Certified Data Foundations (CIS-DF)", url: "/paths/itom-data-foundations" },
  { badge: "CERTS", title: "Certified Implementation Specialist (ITSM)", url: "/paths/it-service-management" }
];

  function CertificateIcon({ className = "" }: { className?: string }) {
    return (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={`transform group-hover:scale-105 transition-transform duration-300 ${className}`}>
        {/* Drop shadow / offset background */}
        <rect x="6" y="10" width="32" height="24" fill="#000" />
        {/* Main certificate body */}
        <rect x="4" y="8" width="32" height="24" fill="#10b981" stroke="#000" strokeWidth="1.5" />
        {/* Inner border */}
        <rect x="8" y="12" width="24" height="16" stroke="#000" strokeWidth="1" />
        {/* Lines */}
        <line x1="12" y1="18" x2="28" y2="18" stroke="#000" strokeWidth="1.5" />
        <line x1="12" y1="22" x2="24" y2="22" stroke="#000" strokeWidth="1.5" />
        {/* Rosette ribbon */}
        <path d="M30 28 L28 36 L32 34 L36 36 L34 28 Z" fill="#8b5cf6" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Rosette circle */}
        <circle cx="32" cy="28" r="6" fill="#8b5cf6" stroke="#000" strokeWidth="1.5" />
        <circle cx="32" cy="28" r="2.5" fill="#000" />
      </svg>
    );
  }
  
  export function CertificationsSection() {
    return (
      <div className="bg-[#fcfaf6] dark:bg-[#090909] w-full border-t border-gray-200/60 dark:border-[#303030] pb-16 pt-16 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#F5F5F5] mb-8">Certifications</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {certs.map((cert, i) => (
              <Link key={i} to={cert.url} className="bg-white dark:bg-[#171717] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#303030] flex flex-col hover:shadow-md hover:border-gray-300 dark:hover:border-[#737373] transition-all group">
                <div className="mb-4">
                  <span className="text-[10px] font-bold px-2 py-1 rounded tracking-widest uppercase bg-[#e0f2fe] dark:bg-sky-950/40 text-[#0369a1] dark:text-sky-300">
                    {cert.badge}
                  </span>
                </div>
                
                <div className="flex items-start gap-3 mt-1">
                  <CertificateIcon className="w-8 h-8 flex-shrink-0" />
                  <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[17px] leading-tight">{cert.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

function SkillClockIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 10A14 14 0 1 1 10 24" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 24L6 20M10 24L14 20" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="28" r="10" fill="#737373" />
      <path d="M28 22V28L32 30" stroke="currentColor" className="text-gray-900 dark:text-[#090909]" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="28" cy="28" r="10" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
    </svg>
  );
}

function SkillTrophyIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 10H32V20C32 24.4183 28.4183 28 24 28C19.5817 28 16 24.4183 16 20V10Z" fill="#737373" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
      <path d="M16 14H12C10.8954 14 10 14.8954 10 16V18C10 21.3137 12.6863 24 16 24" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 14H36C37.1046 14 38 14.8954 38 16V18C38 21.3137 35.3137 24 32 24" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 28V36" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 36H30" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 14L25.5 17L28.5 17.5L26 19.5L27 22.5L24 21L21 22.5L22 19.5L19.5 17.5L22.5 17L24 14Z" fill="#fcfaf6" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function SkillChecklistIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M34 16L34 38C34 39.1046 33.1046 40 32 40H12C10.8954 40 10 39.1046 10 38V12C10 10.8954 10.8954 10 12 10H24" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 10L34 22V16H28V10H22Z" fill="#737373" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 22L20 26L28 18" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 32H28" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SkillGlobeIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="20" r="10" fill="#737373" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
      <path d="M24 10C24 10 19 14 19 20C19 26 24 30 24 30C24 30 29 26 29 20C29 14 24 10 24 10Z" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 20H34" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 38C18 35 20.6863 32 24 32C27.3137 32 30 35 30 38H18Z" stroke="#fcfaf6" fill="#fcfaf6" />
      <path d="M12 36C12 33.7909 13.7909 32 16 32V32C17.0673 32 18.0371 32.4179 18.756 33.102C19.5376 31.8653 20.8809 31 22.4116 31H25.5884C27.1191 31 28.4624 31.8653 29.244 33.102C29.9629 32.4179 30.9327 32 32 32V32C34.2091 32 36 33.7909 36 36H12Z" fill="#fcfaf6" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="24" cy="27" r="3" fill="#fcfaf6" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
      <circle cx="16" cy="29" r="2.5" fill="#fcfaf6" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
      <circle cx="32" cy="29" r="2.5" fill="#fcfaf6" stroke="currentColor" className="text-gray-900 dark:text-[#F5F5F5]" strokeWidth="1.5" />
    </svg>
  );
}

export function SkillsProgram() {
  return (
    <div className="bg-[#fcfaf6] dark:bg-[#090909] w-full py-20 border-t border-gray-200/60 dark:border-[#303030] transition-colors duration-200">
      <div className="max-w-[1000px] mx-auto px-4 lg:px-8">
        
        <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-[#F5F5F5] text-center mb-16 uppercase tracking-tight">Explore our New Skills Program</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-16 gap-x-12">
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillClockIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[19px] mb-3">Short Form Learning</h3>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] leading-relaxed">
                60 - 90 minute content allowing you to quickly validate specific NowScripts skills at your own pace.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillTrophyIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[19px] mb-3">Digital Proof of Completion</h3>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] leading-relaxed">
                Claim your Skills badge and share your achieve with your network.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillChecklistIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[19px] mb-3">Validate Your Skills</h3>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] leading-relaxed">
                Complete the content and go through a 10 questions assessment to test your knowledge of the content.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillGlobeIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-[#F5F5F5] text-[19px] mb-3">Level Up your Marketability</h3>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] leading-relaxed">
                Along side your Skills Badge you are added to Credly talent director making you visible to recruiters in the industry.
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-20 text-center">
          <Link to="/paths" className="inline-block px-10 py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] font-bold rounded-md shadow-md text-[15px] transition-colors">
            View All Learning Paths
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TwoColumnFeatures() {
  return (
    <div className="bg-[#fcfaf6] dark:bg-[#090909] w-full pt-8 pb-16 border-t border-gray-200/60 dark:border-[#303030] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        
        {/* Left Illustration */}
        <div className="flex-1 w-full flex justify-center lg:order-1 order-2">
          <img 
            src="/images/servicenow-fundamentals-hero.png" 
            alt="Search ServiceNow Fundamentals Mascot" 
            className="w-full max-w-[340px] md:max-w-[400px] h-auto object-contain drop-shadow-md select-none"
          />
        </div>

        {/* Right Content */}
        <div className="flex-1 w-full max-w-xl lg:order-2 order-1">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-[#F5F5F5] mb-5 leading-tight tracking-tight font-sans">
            Search ServiceNow Fundamentals
          </h2>
          <p className="text-gray-700 dark:text-[#A3A3A3] text-[16px] mb-8 leading-relaxed max-w-md">
            Learn the fundamentals of ServiceNow Search, including lexical search, indexing strategies, and query optimization.
          </p>
          <Link 
            to="/learn/csa-intro-setup/ch1-servicenow-intro"
            className="inline-block px-6 py-3 bg-gray-900 hover:bg-gray-800 dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] font-bold rounded-md shadow-md text-[14px] transition-colors"
          >
            View Search Fundamentals
          </Link>
        </div>

      </div>
    </div>
  );
}
