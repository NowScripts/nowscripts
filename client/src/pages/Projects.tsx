import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Play, ArrowRight, ArrowLeft, ChevronLeft, ChevronRight, 
  Search, X, Check, Sparkles, Filter, Clock, Award, Layers
} from "lucide-react";
import { projectsData, projectTags, Project, ProjectDifficulty } from "../data/projectsData";
import { SEO } from "../components/SEO";

export function Projects() {
  const navigate = useNavigate();
  const sliderRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideoProject, setSelectedVideoProject] = useState<Project | null>(null);

  // Smooth scroll slider left/right
  const scrollSlider = (direction: "left" | "right") => {
    if (sliderRef.current) {
      const scrollAmount = direction === "left" ? -360 : 360;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const handleViewAllClick = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredProjects = projectsData.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.module.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = activeTag === "All" || project.module.toLowerCase().includes(activeTag.toLowerCase());

    return matchesSearch && matchesTag;
  });

  const getDifficultyBadge = (diff: ProjectDifficulty) => {
    switch (diff) {
      case "Beginner":
        return <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Beginner</span>;
      case "Intermediate":
        return <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Intermediate</span>;
      case "Advanced":
        return <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Advanced</span>;
      default:
        return null;
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.nowscripts.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Projects",
        "item": "https://www.nowscripts.in/projects"
      }
    ]
  };

  return (
    <div className="bg-[#08090C] text-white min-h-screen font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950 relative overflow-x-hidden">
      <SEO 
        title="Our Projects | NowScripts Enterprise ServiceNow Labs"
        description="Explore real-world enterprise ServiceNow implementation projects, architecture blueprints, and hands-on portfolio labs."
        canonicalUrl="https://www.nowscripts.in/projects"
        schema={[breadcrumbSchema]}
      />

      {/* Subtle Background Architectural Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 right-10 w-[550px] h-[550px] bg-blue-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[160px]" />
        {/* Subtle structural grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>

      {/* =========================================================================
          TOP MINIMALIST HEADER
          ========================================================================= */}
      <header className="max-w-[1440px] mx-auto px-6 sm:px-10 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs sm:text-sm font-extrabold tracking-[0.28em] text-gray-300 uppercase">
            NOWSCRIPTS
          </span>
          <span className="text-gray-600 text-xs font-light">/</span>
          <span className="text-xs font-semibold tracking-widest text-blue-400 uppercase">
            LABS
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleViewAllClick}
            className="text-xs font-medium text-gray-400 hover:text-white transition-colors hidden sm:block"
          >
            All Blueprints
          </button>
          <div 
            onClick={handleViewAllClick}
            className="flex flex-col gap-1.5 cursor-pointer p-2 text-gray-400 hover:text-white transition-colors"
            title="Toggle Project View"
          >
            <span className="w-5 h-0.5 bg-white block rounded-full" />
            <span className="w-5 h-0.5 bg-white block rounded-full" />
            <span className="w-3.5 h-0.5 bg-white block rounded-full ml-auto" />
          </div>
        </div>
      </header>

      {/* =========================================================================
          HERO CAROUSEL SECTION (Matches Given Reference Image)
          ========================================================================= */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 pt-8 sm:pt-14 pb-16">
        
        {/* Title block with signature blue underline */}
        <div className="mb-10 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-white tracking-tight leading-[1.05]">
            <span className="font-light block text-gray-200">Our</span>
            <span className="block mt-1">Projects</span>
          </h1>
          <div className="w-14 h-1 bg-blue-500 rounded-full mt-3.5 shadow-[0_0_14px_rgba(59,130,246,0.9)]" />
        </div>

        {/* Carousel Slider Container */}
        <div className="relative group">
          
          {/* Left Arrow Button */}
          <button 
            onClick={() => scrollSlider("left")}
            aria-label="Scroll left"
            className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/80 hover:bg-blue-600 text-white flex items-center justify-center border border-white/10 shadow-xl opacity-80 hover:opacity-100 transition-all backdrop-blur-md"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button 
            onClick={() => scrollSlider("right")}
            aria-label="Scroll right"
            className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/80 hover:bg-blue-600 text-white flex items-center justify-center border border-white/10 shadow-xl opacity-80 hover:opacity-100 transition-all backdrop-blur-md"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Horizontal Cards Reel */}
          <div 
            ref={sliderRef}
            className="flex items-stretch gap-6 overflow-x-auto no-scrollbar scroll-smooth py-4 px-1"
          >
            {/* Peek Dimmed Card (Far Left) */}
            <div 
              onClick={() => navigate(`/projects/${projectsData[projectsData.length - 1].id}`)}
              className="w-[240px] shrink-0 bg-[#0E1015]/60 border border-white/5 rounded-2xl p-4 opacity-40 hover:opacity-75 transition-opacity cursor-pointer hidden md:flex flex-col justify-end"
            >
              <div className="w-full h-36 rounded-xl overflow-hidden bg-gray-900 mb-3 opacity-60">
                <img 
                  src={projectsData[projectsData.length - 1].thumbnailUrl} 
                  alt="Architecture preview" 
                  className="w-full h-full object-cover"
                />
              </div>
              <h4 className="text-sm font-bold text-gray-300 line-clamp-1">
                {projectsData[projectsData.length - 1].title}
              </h4>
            </div>

            {/* Featured Active Projects (Cards 2 & 3 & more) */}
            {projectsData.map((project) => (
              <div
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="w-[280px] sm:w-[320px] md:w-[340px] shrink-0 bg-[#12131A]/95 hover:bg-[#161822] border border-white/10 hover:border-blue-500/60 rounded-2xl p-4 shadow-2xl transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col group backdrop-blur-md"
              >
                {/* Vertical Architectural / Lab Thumbnail */}
                <div className="w-full h-[220px] sm:h-[250px] rounded-xl overflow-hidden mb-4 bg-gray-900 relative">
                  <img 
                    src={project.thumbnailUrl} 
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Category Pill in Corner */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 uppercase tracking-wider">
                      {project.module.split("/")[0]}
                    </span>
                  </div>
                </div>

                {/* Watch Video / Lab Action Bar */}
                <div className="flex items-center gap-2.5 mb-3">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedVideoProject(project);
                    }}
                    type="button"
                    aria-label={`Watch video preview for ${project.title}`}
                    className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 transition-transform active:scale-95 shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </button>
                  <span className="text-[12px] font-semibold text-gray-200 tracking-wide">
                    Watch video
                  </span>
                </div>

                {/* Project Title */}
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug mb-2 group-hover:text-blue-400 transition-colors line-clamp-1">
                  {project.title}
                </h3>

                {/* Snippet Text */}
                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-4">
                  {project.shortDescription}
                </p>

                {/* Footer Meta */}
                <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    {project.estimatedTime}
                  </span>
                  {getDifficultyBadge(project.difficulty)}
                </div>
              </div>
            ))}

            {/* "View All Projects" Card (Rightmost Card with Luminous Blue Border) */}
            <div 
              onClick={handleViewAllClick}
              className="w-[260px] sm:w-[290px] shrink-0 border-2 border-blue-500/90 hover:border-blue-400 rounded-2xl p-8 flex flex-col justify-center items-start bg-[#0A0D15]/90 hover:bg-[#0E121E] shadow-[0_0_35px_rgba(59,130,246,0.18)] cursor-pointer transition-all duration-300 hover:scale-[1.02] group backdrop-blur-md"
            >
              <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-8">
                View<br />All Projects
              </h3>
              
              <button 
                type="button"
                aria-label="View all projects catalog"
                className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center group-hover:bg-blue-500 group-hover:translate-x-1 transition-all shadow-lg shadow-blue-500/50"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          MINIMALIST SIGNATURE FOOTER (Matches Given Reference Image)
          ========================================================================= */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-medium tracking-wider">
        <div>
          © 2026 All Right Reserved by <span className="text-gray-300 font-semibold">NowScripts</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] uppercase tracking-widest text-gray-400 font-semibold">
          <Link to="/about" className="hover:text-blue-400 transition-colors">Company</Link>
          <Link to="/careers" className="hover:text-blue-400 transition-colors">Career</Link>
          <Link to="/contact" className="hover:text-blue-400 transition-colors">Contact Us</Link>
          <Link to="/terms" className="hover:text-blue-400 transition-colors">Legal</Link>
          <Link to="/blogs" className="hover:text-blue-400 transition-colors">Media</Link>
        </div>
      </div>

      {/* =========================================================================
          EXPANDABLE FULL PROJECT CATALOG SECTION (Linked by "View All Projects")
          ========================================================================= */}
      <section ref={catalogRef} id="all-projects-catalog" className="max-w-[1440px] mx-auto px-6 sm:px-10 pt-20 pb-28 border-t border-white/5">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>Full Project Catalog</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Enterprise Implementation Blueprints
            </h2>
            <p className="text-gray-400 text-sm mt-2 max-w-2xl">
              Step-by-step hands-on blueprints covering Service Catalog, Flow Designer, ITOM Discovery, SecOps, and Service Portal.
            </p>
          </div>

          {/* Search Input Bar */}
          <div className="w-full md:w-80 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search projects by module, title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#12131A] border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Tags Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-10">
          {["All", "IT Service Management", "ITOM", "Security Operations", "HR Service Delivery", "Service Portal", "Flow Designer"].map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                activeTag === tag
                  ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/30"
                  : "bg-[#12131A] border-white/10 text-gray-400 hover:text-white hover:border-white/20"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-[#12131A]/60 rounded-2xl border border-white/5">
              <p className="text-gray-400 text-sm">No projects matching your search. Try a different keyword!</p>
            </div>
          ) : (
            filteredProjects.map((project) => (
              <div 
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="bg-[#12131A] border border-white/10 hover:border-blue-500/60 rounded-2xl overflow-hidden group cursor-pointer transition-all duration-300 hover:-translate-y-1 shadow-xl flex flex-col"
              >
                {/* Image */}
                <div className="aspect-[16/10] w-full overflow-hidden bg-gray-900 relative">
                  <img 
                    src={project.thumbnailUrl} 
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 right-3">
                    {getDifficultyBadge(project.difficulty)}
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 flex-1 flex flex-col">
                  <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider mb-2 block">
                    {project.module}
                  </span>
                  
                  <h3 className="text-lg font-bold text-white mb-2.5 leading-snug group-hover:text-blue-400 transition-colors line-clamp-1">
                    {project.title}
                  </h3>
                  
                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-6">
                    {project.shortDescription}
                  </p>

                  <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-medium flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      {project.estimatedTime}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 group-hover:translate-x-1 transition-transform">
                      <span>View Blueprint</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </section>

      {/* =========================================================================
          INTERACTIVE VIDEO / DEMO MODAL
          ========================================================================= */}
      {selectedVideoProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#12131A] border border-white/10 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setSelectedVideoProject(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                {selectedVideoProject.module}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-4 pr-8">
              {selectedVideoProject.title}
            </h3>

            {/* Video / Blueprint Simulation Display */}
            <div className="w-full aspect-video rounded-xl bg-black border border-white/10 overflow-hidden relative mb-6 flex items-center justify-center group">
              <img 
                src={selectedVideoProject.heroUrl || selectedVideoProject.thumbnailUrl} 
                alt={selectedVideoProject.title} 
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
              
              <div className="relative z-10 text-center p-6">
                <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center mx-auto mb-3 shadow-[0_0_25px_rgba(59,130,246,0.6)]">
                  <Play className="w-7 h-7 fill-current ml-1" />
                </div>
                <p className="text-xs font-semibold text-gray-300">
                  Interactive ServiceNow Architecture Blueprint
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Includes step-by-step Flow Designer configs & update sets
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed mb-6">
              {selectedVideoProject.background || selectedVideoProject.shortDescription}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button 
                onClick={() => setSelectedVideoProject(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                Close
              </button>
              <button 
                onClick={() => {
                  const id = selectedVideoProject.id;
                  setSelectedVideoProject(null);
                  navigate(`/projects/${id}`);
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all"
              >
                <span>Open Full Blueprint</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
