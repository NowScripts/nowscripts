import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Play, FileText, CheckCircle, TrendingUp, Sparkles, Layers, Box, Settings, Cpu, ChevronRight, Award, Shield, Users, MessageSquare } from "lucide-react";

// Placeholder for icons not imported directly
function Code(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>; }
function Layout(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>; }

const courses = [
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Layers, iconColor: "text-red-500", title: "ServiceNow Fundamentals", desc: "Learn the core concepts, platform navigation and basic configuration.", href: "/learn/csa-intro-setup/ch1-servicenow-intro" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Code, iconColor: "text-red-500", title: "ServiceNow Development", desc: "Learn to build applications using App Engine Studio and scripting.", href: "/learn/cad-glide-apis-1/topic-1-glide-api-gliderecord" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Settings, iconColor: "text-orange-500", title: "Flow Designer", desc: "Automate processes and create workflows with Flow Designer.", href: "/learn/csa-service-catalog-automation/ch18-flow-designer" },
  { badge: "MODULE", badgeColor: "bg-blue-100 text-blue-700", icon: Box, iconColor: "text-blue-500", title: "ITSM Implementation", desc: "Understand ITSM modules and best practices.", href: "/learn/itsm-implementation/foundation-data" },
  { badge: "CERTIFICATION", badgeColor: "bg-purple-100 text-purple-700", icon: FileText, iconColor: "text-purple-500", title: "CSA Preparation", desc: "Prepare for the Certified System Administrator exam with curated content.", href: "/roadmaps/csa-certification" },
  { badge: "CERTIFICATION", badgeColor: "bg-purple-100 text-purple-700", icon: Award, iconColor: "text-purple-500", title: "CAD Preparation", desc: "Prepare for the Certified Application Developer exam with practical examples.", href: "/roadmaps/cad-certification" },
  { badge: "PROJECT", badgeColor: "bg-orange-100 text-orange-700", icon: Box, iconColor: "text-orange-500", title: "Real-World Projects", desc: "Build hands-on ServiceNow projects to apply what you learn.", href: "/projects" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Cpu, iconColor: "text-red-500", title: "Integrations", desc: "Learn to integrate ServiceNow with external systems using APIs.", href: "/learn/web-api-fundamentals/api-integration" },
  { badge: "SKILL", badgeColor: "bg-green-100 text-green-700", icon: Layout, iconColor: "text-purple-500", title: "App Engine Studio", desc: "Build scalable applications with low-code tools.", href: "#" },
];

export function LearnHero() {
  return <LearnHeroWithSearch />;
}

function LearnHeroWithSearch() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const handleSearch = () => setSubmitted(query.trim());
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <>
      <div className="bg-[#1c1c1e] text-white pt-20 pb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#ff416c]/5 to-transparent pointer-events-none opacity-50"></div>
        <div className="max-w-[1000px] mx-auto px-4 text-center relative z-10 flex flex-col items-center">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black mb-4 tracking-tight uppercase">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff4b2b] to-[#ff416c]">LEARN SERVICENOW</span> AND ADVANCE YOUR CAREER.
          </h1>
          <p className="text-[15px] md:text-base text-gray-400 mb-6 max-w-2xl mx-auto font-medium">
            Build skills for your future. Learn to get the most from NowScripts with our labs, courses and real-world scenarios.
          </p>
          <div className="relative w-full max-w-[800px] mx-auto flex bg-white rounded-md p-1.5 shadow-lg">
            <input
              type="text"
              placeholder="Search for content..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSubmitted(e.target.value.trim()); }}
              onKeyDown={handleKeyDown}
              className="flex-1 h-12 pl-4 bg-transparent text-gray-900 focus:outline-none text-[15px]"
            />
            <button
              onClick={handleSearch}
              className="px-8 bg-[#1c1c1e] hover:bg-[#2c2c2e] text-white font-bold rounded text-[14px] transition-colors"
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
  const q = searchQuery.toLowerCase();
  const filtered = q
    ? courses.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.badge.toLowerCase().includes(q)
      )
    : courses;

  return (
    <div className="bg-[#fcfaf6] w-full">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 pt-8 pb-20">

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-6 mb-16 border-b border-gray-200 pb-4 md:border-none md:pb-0">
          <button className="px-6 py-2.5 rounded-full bg-[#1c1c1e] text-white text-[14px] font-bold shadow-md">
            Popular Training
          </button>
          {['Skills', 'Self-paced Learning', 'Instructor-led Training', 'Labs', 'Community'].map((tab) => (
            <button key={tab} className="px-2 py-2.5 bg-transparent text-gray-700 hover:text-gray-900 text-[14px] font-medium transition-colors">
              {tab}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Search className="w-10 h-10 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No courses found for "<span className="text-gray-800">{searchQuery}</span>"</p>
            <p className="text-sm mt-1">Try a different keyword like "CSA", "Flow Designer" or "Projects"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
                <div className="mb-6">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded tracking-widest ${course.badgeColor}`}>
                    {course.badge}
                  </span>
                </div>
                <div className="flex gap-4 mb-4">
                  <div className="mt-1">
                    <course.icon className={`w-8 h-8 ${course.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{course.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{course.desc}</p>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between pt-6">
                  <span className="text-gray-500 text-sm font-medium">Free</span>
                  <Link to={course.href || "#"} className="text-gray-900 font-bold text-sm flex items-center gap-1 hover:text-[#ff4b2b] transition-colors">
                    Get Started <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link to="/learn" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] hover:opacity-90 transition-opacity text-white font-bold rounded-lg shadow-md">
            View Full Learning Catalog <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

    </div>
  );
}

const certs = [
  { badge: "CERTS", title: "ServiceNow Certified System Administrator" },
  { badge: "CERTS", title: "ServiceNow Certified Application Developer" },
  { badge: "CERTS", title: "Certified Data Foundations (CIS-DF)" },
  { badge: "CERTS", title: "Certified Implementation Specialist (ITSM)" }
];

function CertificateIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform group-hover:scale-105 transition-transform duration-300">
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
    <div className="bg-[#fcfaf6] w-full border-t border-gray-200/60 pb-16 pt-16">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">Certifications</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {certs.map((cert, i) => (
            <Link key={i} to="#" className="bg-[#fcfaf6] border border-gray-200/80 rounded-[28px] p-6 sm:p-8 flex flex-col hover:border-gray-300 hover:shadow-sm transition-all group min-h-[220px]">
              <div className="flex justify-between items-start mb-6 w-full">
                <span className="text-[11px] font-bold px-3 py-1.5 rounded bg-[#e0f2fe] text-[#0369a1] tracking-widest mt-2">
                  {cert.badge}
                </span>
                <div className="-mt-2 -mr-2">
                  <CertificateIcon />
                </div>
              </div>
              <h3 className="font-bold text-gray-900 text-lg md:text-xl leading-tight mt-auto pr-4">{cert.title}</h3>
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
      <path d="M24 10A14 14 0 1 1 10 24" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 24L6 20M10 24L14 20" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="28" r="10" fill="#ff4b2b" />
      <path d="M28 22V28L32 30" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="28" cy="28" r="10" stroke="#111827" strokeWidth="1.5" />
    </svg>
  );
}

function SkillTrophyIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 10H32V20C32 24.4183 28.4183 28 24 28C19.5817 28 16 24.4183 16 20V10Z" fill="#ff4b2b" stroke="#111827" strokeWidth="1.5" />
      <path d="M16 14H12C10.8954 14 10 14.8954 10 16V18C10 21.3137 12.6863 24 16 24" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 14H36C37.1046 14 38 14.8954 38 16V18C38 21.3137 35.3137 24 32 24" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 28V36" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 36H30" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 14L25.5 17L28.5 17.5L26 19.5L27 22.5L24 21L21 22.5L22 19.5L19.5 17.5L22.5 17L24 14Z" fill="#fcfaf6" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function SkillChecklistIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M34 16L34 38C34 39.1046 33.1046 40 32 40H12C10.8954 40 10 39.1046 10 38V12C10 10.8954 10.8954 10 12 10H24" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 10L34 22V16H28V10H22Z" fill="#ff4b2b" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 22L20 26L28 18" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 32H28" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SkillGlobeIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="20" r="10" fill="#ff4b2b" stroke="#111827" strokeWidth="1.5" />
      <path d="M24 10C24 10 19 14 19 20C19 26 24 30 24 30C24 30 29 26 29 20C29 14 24 10 24 10Z" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 20H34" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 38C18 35 20.6863 32 24 32C27.3137 32 30 35 30 38H18Z" stroke="#fcfaf6" fill="#fcfaf6" />
      <path d="M12 36C12 33.7909 13.7909 32 16 32V32C17.0673 32 18.0371 32.4179 18.756 33.102C19.5376 31.8653 20.8809 31 22.4116 31H25.5884C27.1191 31 28.4624 31.8653 29.244 33.102C29.9629 32.4179 30.9327 32 32 32V32C34.2091 32 36 33.7909 36 36H12Z" fill="#fcfaf6" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="24" cy="27" r="3" fill="#fcfaf6" stroke="#111827" strokeWidth="1.5" />
      <circle cx="16" cy="29" r="2.5" fill="#fcfaf6" stroke="#111827" strokeWidth="1.5" />
      <circle cx="32" cy="29" r="2.5" fill="#fcfaf6" stroke="#111827" strokeWidth="1.5" />
    </svg>
  );
}

export function SkillsProgram() {
  return (
    <div className="bg-[#fcfaf6] w-full py-20 border-t border-gray-200/60">
      <div className="max-w-[1000px] mx-auto px-4 lg:px-8">
        
        <h2 className="text-3xl md:text-4xl font-black text-gray-900 text-center mb-16 uppercase tracking-tight">Explore our New Skills Program</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-16 gap-x-12">
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillClockIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-[19px] mb-3">Short Form Learning</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed">
                60 - 90 minute content allowing you to quickly validate specific NowScripts skills at your own pace.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillTrophyIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-[19px] mb-3">Digital Proof of Completion</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed">
                Claim your Skills badge and share your achieve with your network.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillChecklistIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-[19px] mb-3">Validate Your Skills</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed">
                Complete the content and go through a 10 questions assessment to test your knowledge of the content.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="flex-shrink-0 mt-1">
              <SkillGlobeIcon />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-[19px] mb-3">Level Up your Marketability</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed">
                Along side your Skills Badge you are added to Credly talent director making you visible to recruiters in the industry.
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-20 text-center">
          <button className="px-10 py-3.5 bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] hover:opacity-90 transition-opacity text-white font-bold rounded-md shadow-md text-[15px]">
            View Skills
          </button>
        </div>
      </div>
    </div>
  );
}

function SearchMosaicSVG() {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-lg mx-auto">
      {/* Background base lines/grid */}
      <line x1="80" y1="20" x2="80" y2="220" stroke="#111827" strokeWidth="1" opacity="0.3" />
      <line x1="160" y1="20" x2="160" y2="220" stroke="#111827" strokeWidth="1" opacity="0.3" />
      <line x1="240" y1="20" x2="240" y2="220" stroke="#111827" strokeWidth="1" opacity="0.3" />
      <line x1="320" y1="20" x2="320" y2="220" stroke="#111827" strokeWidth="1" opacity="0.3" />
      
      <line x1="20" y1="60" x2="380" y2="60" stroke="#111827" strokeWidth="1" opacity="0.3" />
      <line x1="20" y1="120" x2="380" y2="120" stroke="#111827" strokeWidth="1" opacity="0.3" />
      <line x1="20" y1="180" x2="380" y2="180" stroke="#111827" strokeWidth="1" opacity="0.3" />
      
      {/* Filled blocks */}
      {/* Left Leaf Block */}
      <rect x="80" y="60" width="80" height="60" fill="#00ed64" stroke="#111827" strokeWidth="2" />
      <path d="M80 60 L160 120 M120 60 L160 100" stroke="#111827" strokeWidth="2" />
      
      {/* Top Purple Strip */}
      <rect x="240" y="20" width="80" height="40" fill="#a855f7" stroke="#111827" strokeWidth="2" />
      <path d="M240 60 L280 20 M260 60 L300 20 M280 60 L320 20 M300 60 L320 40" stroke="#111827" strokeWidth="2" />

      {/* Middle Dark Block */}
      <rect x="160" y="60" width="80" height="30" fill="#001e2b" stroke="#111827" strokeWidth="2" />
      <text x="172" y="80" fill="white" fontSize="10" fontWeight="bold">NowScripts Skills</text>

      {/* Trophy Block */}
      <path d="M160 90 L240 90 L240 180 C240 200 160 200 160 180 Z" fill="#ecfccb" stroke="#111827" strokeWidth="2" />
      <path d="M190 120 H210 V140 C210 150 190 150 190 140 Z" fill="#00ed64" stroke="#111827" strokeWidth="2" />
      <path d="M190 125 H185 C180 125 180 135 185 135 H190 M210 125 H215 C220 125 220 135 215 135 H210" stroke="#111827" strokeWidth="2" />
      <path d="M200 150 V165 M190 165 H210" stroke="#111827" strokeWidth="2" />
      
      {/* Lightbulb Block */}
      <rect x="120" y="120" width="40" height="60" fill="#a3e635" stroke="#111827" strokeWidth="2" />
      <circle cx="140" cy="140" r="10" fill="#fef08a" stroke="#111827" strokeWidth="2" />
      <path d="M140 150 V160 M135 160 H145" stroke="#111827" strokeWidth="2" />
      
      {/* Documents Block */}
      <rect x="240" y="120" width="80" height="60" fill="#f1f5f9" stroke="#111827" strokeWidth="2" />
      <rect x="250" y="130" width="20" height="25" fill="white" stroke="#111827" strokeWidth="2" />
      <rect x="270" y="130" width="20" height="25" fill="white" stroke="#111827" strokeWidth="2" />
      <rect x="290" y="130" width="20" height="25" fill="white" stroke="#111827" strokeWidth="2" />
      
      <circle cx="280" cy="142" r="6" fill="#a855f7" />
      <path d="M280 142 L285 135 M280 142 L275 135" stroke="#111827" strokeWidth="1.5" />
      
      {/* Flower Block Top Right */}
      <path d="M210 20 C210 10 240 10 240 20 C240 30 210 30 210 20 Z" fill="#facc15" stroke="#111827" strokeWidth="2" />
      <path d="M210 20 C200 20 200 50 210 50 C220 50 220 20 210 20 Z" fill="#facc15" stroke="#111827" strokeWidth="2" />

      {/* Decorative Joints */}
      <circle cx="160" cy="60" r="3" fill="white" stroke="#111827" strokeWidth="2" />
      <circle cx="240" cy="60" r="3" fill="white" stroke="#111827" strokeWidth="2" />
      <circle cx="160" cy="120" r="3" fill="white" stroke="#111827" strokeWidth="2" />
      <circle cx="240" cy="120" r="3" fill="white" stroke="#111827" strokeWidth="2" />
    </svg>
  );
}

export function TwoColumnFeatures() {
  return (
    <div className="bg-[#fcfaf6] w-full pt-12 pb-24 border-t border-gray-200/60">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-12 flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
        
        {/* Left Illustration */}
        <div className="flex-1 w-full flex justify-center lg:order-1 order-2">
          <SearchMosaicSVG />
        </div>

        {/* Right Content */}
        <div className="flex-1 w-full max-w-xl lg:order-2 order-1">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-[1.1] tracking-tight font-sans">
            Search ServiceNow Fundamentals
          </h2>
          <p className="text-gray-700 text-[17px] mb-10 leading-relaxed max-w-md">
            Learn the fundamentals of ServiceNow Search, including lexical search, indexing strategies, and query optimization.
          </p>
          <button className="px-8 py-3.5 bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] hover:opacity-90 transition-opacity text-white font-bold rounded-md shadow-md text-[15px]">
            View Search Fundamentals
          </button>
        </div>

      </div>
    </div>
  );
}
