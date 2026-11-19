import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { url } from "../baseUrl";
import Post from "../components/Post";
import { useAuth } from "../contexts/Auth";
import { useAuthModal } from "../contexts/AuthModalContext";
import { httpRequest } from "../interceptor/axiosInterceptor";
import { useAppContext } from "../App";
import { 
  Flame, MessageSquare, BookOpen, PenTool, Users, Award, 
  Layers, Search, TrendingUp, Activity as ActivityIcon, HeartPulse,
  Sparkles, Calendar, ChevronDown, Check, ArrowRight, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatNumber } from "../utils/helper";
import { SEO } from "../components/SEO";
import { DarkFooterSimple } from "../components/landing/dark/DarkFooterSimple";

const COMMUNITY_CATEGORIES = [
  { id: "all", label: "All Posts", icon: <Layers className="w-4 h-4" /> },
  { id: "Discussions", label: "Discussions", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "Notes", label: "Notes & Scripts", icon: <BookOpen className="w-4 h-4" /> },
  { id: "Project", label: "Projects & Labs", icon: <PenTool className="w-4 h-4" /> },
  { id: "Interview", label: "Interview Experiences", icon: <Users className="w-4 h-4" /> },
  { id: "Certification", label: "Certification Journeys", icon: <Award className="w-4 h-4" /> },
];

const POPULAR_TAGS = [
  "ServiceNow", "CSA", "CAD", "ITSM", "CMDB", "FlowDesigner", 
  "Integrations", "Discovery", "ServicePortal", "HRSD", "CSM", 
  "ITOM", "InterviewPrep", "Projects"
];

function formatRelativeTime(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function CommunityFeed() {
  const { tag } = useParams();
  return <HomeContainer tag={tag as string} />;
}

function HomeContainer({ tag }: { tag: string }) {
  const { isAuthenticated, user } = useAuth();
  const { openModal } = useAuthModal();
  const { socket } = useAppContext();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [posts, setposts] = useState<Array<any>>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Live States
  const [activityFeed, setActivityFeed] = useState<Array<any>>([]);
  const [onlineUsers, setOnlineUsers] = useState<number>(18);
  const [communityStats, setCommunityStats] = useState({ members: 44214, posts: 11432, projects: 1240, certs: 850 });
  const [pulseData, setPulseData] = useState<any>(null);
  const [trendingDiscussions, setTrendingDiscussions] = useState<Array<any>>([]);

  document.title = "NowScripts Community - Learn, Share, and Grow";

  // Data Fetching
  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/home`),
    queryKey: ["home", "no"],
    enabled: tag == undefined,
    onSuccess: (data) => setposts(data.data),
  });

  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/${tag === "Following" ? "users" : "topic"}/${tag}`),
    queryKey: ["home", "topic", tag],
    enabled: tag != undefined,
    onSuccess: (data) => setposts(data.data),
  });

  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/activity`),
    queryKey: ["activity"],
    onSuccess: (data) => setActivityFeed(data.data),
  });

  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/stats`),
    queryKey: ["stats"],
    onSuccess: (data) => setCommunityStats(prev => ({ ...prev, ...data.data })),
  });

  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/pulse`),
    queryKey: ["pulse"],
    onSuccess: (data) => setPulseData(data.data),
  });

  useQuery({
    queryFn: () => httpRequest.get(`${url}/post/trending`),
    queryKey: ["trending"],
    onSuccess: (data) => setTrendingDiscussions(data.data),
  });

  // Socket Listeners
  useEffect(() => {
    if (!socket) return;
    
    socket.on("onlineUsersCount", (count: number) => {
      setOnlineUsers(Math.max(count, 12));
    });

    socket.on("liveActivity", (activity: any) => {
      setActivityFeed((prev) => [activity, ...prev].slice(0, 10));
    });

    socket.on("communityStatsUpdate", (update: { type: string }) => {
      setCommunityStats(prev => {
        if (update.type === "NEW_POST") return { ...prev, posts: prev.posts + 1 };
        return prev;
      });
    });

    return () => {
      socket.off("onlineUsersCount");
      socket.off("liveActivity");
      socket.off("communityStatsUpdate");
    };
  }, [socket]);

  // Keyboard shortcut Ctrl+K / Cmd+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function filterPost(postId: string) {
    setposts((prev) => prev.filter((item) => item.post._id !== postId));
  }

  function filterAuthorPost(userId: string) {
    setposts((prev) => prev.filter((item) => item.user._id !== userId));
  }

  const displayedPosts = posts.filter(item => {
    if (activeCategory !== "all") {
      const postType = item.post.postType || "Article";
      if (postType !== activeCategory && !item.post.tags.includes(activeCategory)) return false;
    }
    if (searchQuery) {
      return item.post.title.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handlePostAction = () => {
    if (isAuthenticated) {
      navigate('/write');
    } else {
      openModal('login', () => navigate('/write'), 'Please log in to create a community post.');
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.nowscripts.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Community",
        "item": "https://www.nowscripts.in/community"
      }
    ]
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1E1E1E] font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="NowScripts Community | Learn, Share, and Grow"
        description="Join thousands of ServiceNow developers, administrators, and architects. Ask questions, share production scripts, read interview experiences, and stay updated."
        canonicalUrl="https://www.nowscripts.in/community"
        schema={[breadcrumbSchema]}
      />

      {/* =========================================================================
          1. TOP NOTIFICATION BANNER (Typeform Style)
          ========================================================================= */}
      <div className="bg-[#4C1D95] text-white py-2 px-4 text-xs sm:text-sm font-medium">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 sm:gap-3 text-center">
          <span className="font-semibold">NowScripts Developer Survey 2026</span>
          <span role="img" aria-label="clipboard">📋</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <span className="hidden sm:inline text-purple-200">Share your ServiceNow journey & win platform badges!</span>
          <div className="inline-flex items-center gap-1.5 ml-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-purple-200 text-xs">Active Now</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. COMMUNITY SECONDARY NAV (Activity, Learn & Share, Updates, Events)
          ========================================================================= */}
      <div className="border-b border-gray-200/80 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          
          {/* Left Brand */}
          <div className="flex items-center gap-6">
            <Link to="/community" className="flex items-center gap-2 text-base font-bold text-gray-900 tracking-tight">
              <span className="font-serif text-lg tracking-normal">NowScripts</span>
              <span className="text-gray-300 font-light">|</span>
              <span className="text-gray-600 font-medium text-sm">Community</span>
            </Link>

            {/* Center Quick Navigation */}
            <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-gray-600">
              <button 
                onClick={() => setActiveCategory("Discussions")}
                className={`hover:text-black transition-colors ${activeCategory === "Discussions" ? "text-purple-700 font-bold" : ""}`}
              >
                Activity ▾
              </button>
              <button 
                onClick={() => setActiveCategory("Notes")}
                className={`hover:text-black transition-colors ${activeCategory === "Notes" ? "text-purple-700 font-bold" : ""}`}
              >
                Learn and Share ▾
              </button>
              <button 
                onClick={() => setActiveCategory("Certification")}
                className={`hover:text-black transition-colors ${activeCategory === "Certification" ? "text-purple-700 font-bold" : ""}`}
              >
                Product Updates
              </button>
              <button 
                onClick={() => setActiveCategory("Interview")}
                className={`hover:text-black transition-colors ${activeCategory === "Interview" ? "text-purple-700 font-bold" : ""}`}
              >
                Events
              </button>
            </nav>
          </div>

          {/* Right Action: Create a post */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePostAction}
              type="button"
              className="bg-[#18181B] hover:bg-black text-white px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm active:scale-95"
            >
              Create a post
            </button>

            {!isAuthenticated && (
              <button
                onClick={() => openModal('login')}
                type="button"
                className="text-xs sm:text-sm font-semibold text-gray-700 hover:text-black px-3 py-1.5"
              >
                Log In
              </button>
            )}
          </div>

        </div>
      </div>

      {/* =========================================================================
          3. HERO SECTION (Artistic Pastel Geometric Backdrop)
          ========================================================================= */}
      <section className="relative overflow-hidden pt-16 sm:pt-20 md:pt-24 pb-16 sm:pb-20 px-4 sm:px-6">
        
        {/* Geometric Background Shapes (Typeform pastel aesthetic) */}
        <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
          {/* Soft Lavender Base */}
          <div className="absolute inset-0 bg-[#F4EEFB]" />
          
          {/* Angled Warm Butter Yellow Wedge */}
          <div 
            className="absolute -top-1/4 right-0 w-[55%] h-[150%] bg-[#FEF3D6] opacity-90 transform -rotate-12 translate-x-12"
            style={{ clipPath: "polygon(25% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
          />

          {/* Bold Vibrant Purple Diagonal Slash */}
          <div 
            className="absolute -bottom-1/3 right-0 w-[45%] h-[130%] bg-gradient-to-br from-[#A855F7] to-[#7E22CE] opacity-80 transform -rotate-12 translate-x-20"
            style={{ clipPath: "polygon(30% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
          />
        </div>

        {/* Hero Content */}
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="font-serif text-4xl sm:text-5xl md:text-[58px] font-normal text-[#1E1E1E] tracking-tight mb-3">
            Welcome to our community
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-[#3A3A3A] font-medium mb-8 sm:mb-10">
            Learn. Share. Grow. With NowScripts.
          </p>

          {/* Centered Search Bar Pill */}
          <div className="max-w-xl mx-auto relative group">
            <div className="relative bg-white rounded-full shadow-lg border border-gray-200/90 flex items-center px-5 py-3.5 transition-all group-focus-within:border-purple-500 group-focus-within:ring-4 group-focus-within:ring-purple-500/10">
              <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search discussions, scripts, error codes, interview tips..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm sm:text-base text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-medium text-gray-400 bg-gray-100 rounded border border-gray-200 shrink-0">
                Ctrl + K
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. STATS & RECENTLY ONLINE BAR
          ========================================================================= */}
      <section className="bg-white border-b border-gray-200/80 py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-[13px] text-gray-600">
          
          {/* Left Stats */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 font-medium">
            <span><strong>{formatNumber(communityStats.posts || 11432)}</strong> Conversations</span>
            <span className="text-gray-300">•</span>
            <span><strong>{formatNumber((communityStats.posts || 11432) * 4)}</strong> Replies</span>
            <span className="text-gray-300">•</span>
            <span><strong>{formatNumber(communityStats.members || 44214)}</strong> Developers</span>
          </div>

          {/* Right Online Avatars */}
          <div className="flex items-center gap-2">
            <span className="text-gray-500 font-medium">Recently online</span>
            <div className="flex -space-x-2 overflow-hidden">
              <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-purple-600 text-[10px] font-bold text-white flex items-center justify-center">KR</div>
              <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-emerald-500 text-[10px] font-bold text-white flex items-center justify-center">BN</div>
              <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-amber-500 text-[10px] font-bold text-white flex items-center justify-center">SN</div>
              <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-blue-600 text-[10px] font-bold text-white flex items-center justify-center">AP</div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1"></span>
            <span className="text-xs font-semibold text-gray-800">{onlineUsers} active</span>
          </div>

        </div>
      </section>

      {/* =========================================================================
          5. FOUR FEATURED CATEGORY CARDS (Typeform Style Isometric Cards)
          ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Ask a question (Action: prompts login if not logged in) */}
          <div 
            onClick={handlePostAction}
            className="bg-white rounded-2xl border border-gray-200/90 shadow-sm transition-all duration-200 p-3 flex flex-col cursor-pointer group hover:-translate-y-1 hover:shadow-lg hover:border-purple-500"
          >
            {/* Illustration Graphic Area */}
            <div className="w-full h-44 rounded-xl bg-gradient-to-b from-[#F3EDF9] to-[#E9DEF5] flex items-center justify-center relative overflow-hidden p-4">
              <svg viewBox="0 0 200 140" className="w-full h-full object-contain">
                {/* 3D Isometric Minimalist Room */}
                <path d="M 20 50 L 100 20 L 180 50 L 100 80 Z" fill="#E2D4F0" opacity="0.6"/>
                <path d="M 20 50 L 100 80 L 100 135 L 20 105 Z" fill="#D7C3EB" opacity="0.4"/>
                <path d="M 100 80 L 180 50 L 180 105 L 100 135 Z" fill="#CBB4E5" opacity="0.3"/>
                
                {/* Character 1 (Left) */}
                <circle cx="70" cy="58" r="8" fill="#4C1D95" />
                <path d="M 64 68 C 64 64 76 64 76 68 L 78 88 L 62 88 Z" fill="#6D28D9" />
                <rect x="65" y="88" width="4" height="22" fill="#1E1B4B" rx="2" />
                <rect x="71" y="88" width="4" height="22" fill="#1E1B4B" rx="2" />
                
                {/* Character 2 (Right) */}
                <circle cx="130" cy="62" r="8" fill="#7C3AED" />
                <path d="M 124 72 C 124 68 136 68 136 72 L 138 90 L 122 90 Z" fill="#F59E0B" />
                <rect x="125" y="90" width="4" height="20" fill="#1F2937" rx="2" />
                <rect x="131" y="90" width="4" height="20" fill="#1F2937" rx="2" />
                
                {/* Speech Bubble */}
                <rect x="85" y="40" width="30" height="18" rx="6" fill="#FFFFFF" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.1))"/>
                <path d="M 98 58 L 94 64 L 102 58 Z" fill="#FFFFFF"/>
                <circle cx="93" cy="49" r="1.5" fill="#7C3AED"/>
                <circle cx="100" cy="49" r="1.5" fill="#7C3AED"/>
                <circle cx="107" cy="49" r="1.5" fill="#7C3AED"/>
              </svg>
            </div>
            <div className="py-3 px-2 text-center">
              <span className="font-semibold text-gray-900 text-sm group-hover:text-purple-700 transition-colors">
                Ask a question
              </span>
            </div>
          </div>

          {/* Card 2: Learn and share */}
          <div 
            onClick={() => { setActiveCategory("Notes"); }}
            className={`bg-white rounded-2xl border transition-all duration-200 p-3 flex flex-col cursor-pointer group hover:-translate-y-1 hover:shadow-lg ${
              activeCategory === "Notes" ? "border-purple-600 ring-2 ring-purple-600/20" : "border-gray-200/90 shadow-sm"
            }`}
          >
            <div className="w-full h-44 rounded-xl bg-gradient-to-b from-[#FFFBEB] to-[#F7EDD2] flex items-center justify-center relative overflow-hidden p-4">
              <svg viewBox="0 0 200 140" className="w-full h-full object-contain">
                {/* 3D Isometric Minimalist Room with yellow accents */}
                <path d="M 20 50 L 100 20 L 180 50 L 100 80 Z" fill="#E8DEC3" opacity="0.6"/>
                <path d="M 20 50 L 100 80 L 100 135 L 20 105 Z" fill="#DED2B3" opacity="0.4"/>
                <path d="M 100 80 L 180 50 L 180 105 L 100 135 Z" fill="#D4C5A1" opacity="0.3"/>
                
                {/* Chair */}
                <rect x="85" y="75" width="30" height="24" rx="4" fill="#B45309" opacity="0.8"/>
                
                {/* Person Sitting with Laptop */}
                <circle cx="100" cy="52" r="8" fill="#4B5563" />
                <path d="M 94 62 C 94 58 106 58 106 62 L 107 82 L 93 82 Z" fill="#9333EA" />
                <rect x="91" y="74" width="18" height="10" rx="2" fill="#3B82F6" />
                
                {/* Code icon floating */}
                <circle cx="135" cy="45" r="10" fill="#FFFFFF" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.1))"/>
                <text x="130" y="49" fontSize="10" fontWeight="bold" fill="#B45309">&lt;/&gt;</text>
              </svg>
            </div>
            <div className="py-3 px-2 text-center">
              <span className="font-semibold text-gray-900 text-sm group-hover:text-purple-700 transition-colors">
                Learn and share
              </span>
            </div>
          </div>

          {/* Card 3: Product updates */}
          <div 
            onClick={() => { setActiveCategory("Certification"); }}
            className={`bg-white rounded-2xl border transition-all duration-200 p-3 flex flex-col cursor-pointer group hover:-translate-y-1 hover:shadow-lg ${
              activeCategory === "Certification" ? "border-purple-600 ring-2 ring-purple-600/20" : "border-gray-200/90 shadow-sm"
            }`}
          >
            <div className="w-full h-44 rounded-xl bg-gradient-to-b from-[#EEF8F5] to-[#D8F0E8] flex items-center justify-center relative overflow-hidden p-4">
              <svg viewBox="0 0 200 140" className="w-full h-full object-contain">
                {/* 3D Isometric Minimalist Room with mint accents */}
                <path d="M 20 50 L 100 20 L 180 50 L 100 80 Z" fill="#C9E7DC" opacity="0.6"/>
                <path d="M 20 50 L 100 80 L 100 135 L 20 105 Z" fill="#B7DDD0" opacity="0.4"/>
                <path d="M 100 80 L 180 50 L 180 105 L 100 135 Z" fill="#A4D2C3" opacity="0.3"/>
                
                {/* Character Sitting cross-legged with tablet */}
                <circle cx="100" cy="62" r="8" fill="#111827" />
                <path d="M 94 72 C 94 68 106 68 106 72 L 108 92 L 92 92 Z" fill="#10B981" />
                <ellipse cx="100" cy="98" rx="14" ry="5" fill="#1E293B" />
                <rect x="94" y="80" width="12" height="8" rx="1.5" fill="#FFFFFF" />
                
                {/* Sparkle / Notification Star */}
                <circle cx="130" cy="40" r="9" fill="#FBBF24" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.1))"/>
                <text x="127" y="44" fontSize="11" fontWeight="bold" fill="#FFFFFF">★</text>
              </svg>
            </div>
            <div className="py-3 px-2 text-center">
              <span className="font-semibold text-gray-900 text-sm group-hover:text-purple-700 transition-colors">
                Product updates
              </span>
            </div>
          </div>

          {/* Card 4: Events */}
          <div 
            onClick={() => { setActiveCategory("Interview"); }}
            className={`bg-white rounded-2xl border transition-all duration-200 p-3 flex flex-col cursor-pointer group hover:-translate-y-1 hover:shadow-lg ${
              activeCategory === "Interview" ? "border-purple-600 ring-2 ring-purple-600/20" : "border-gray-200/90 shadow-sm"
            }`}
          >
            <div className="w-full h-44 rounded-xl bg-gradient-to-b from-[#F3EFFB] to-[#E3D8F6] flex items-center justify-center relative overflow-hidden p-4">
              <svg viewBox="0 0 200 140" className="w-full h-full object-contain">
                {/* 3D Isometric Minimalist Room with stage arch */}
                <path d="M 20 50 L 100 20 L 180 50 L 100 80 Z" fill="#D7C7F0" opacity="0.6"/>
                <path d="M 20 50 L 100 80 L 100 135 L 20 105 Z" fill="#CBB6EB" opacity="0.4"/>
                <path d="M 100 80 L 180 50 L 180 105 L 100 135 Z" fill="#BFA3E4" opacity="0.3"/>
                
                {/* Archway Stage */}
                <path d="M 130 110 L 130 50 C 130 35 170 35 170 50 L 170 110" stroke="#FFFFFF" strokeWidth="4" fill="none" opacity="0.9"/>
                
                {/* Character Walking */}
                <circle cx="85" cy="58" r="8" fill="#1F2937" />
                <path d="M 79 68 C 79 64 91 64 91 68 L 92 88 L 78 88 Z" fill="#047857" />
                <line x1="82" y1="88" x2="76" y2="108" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
                <line x1="88" y1="88" x2="96" y2="106" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
                
                {/* Calendar Badge */}
                <circle cx="50" cy="40" r="10" fill="#FFFFFF" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.1))"/>
                <text x="45" y="44" fontSize="10" fontWeight="bold" fill="#7C3AED">24</text>
              </svg>
            </div>
            <div className="py-3 px-2 text-center">
              <span className="font-semibold text-gray-900 text-sm group-hover:text-purple-700 transition-colors">
                Events
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          6. MAIN COMMUNITY DISCUSSIONS & FEEDS
          ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        
        {/* Category Filter Pills Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {COMMUNITY_CATEGORIES.map(category => (
              <button
                key={category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  if (tag) navigate('/community');
                }}
                type="button"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeCategory === category.id && !tag
                    ? "bg-[#1E1E1E] text-white shadow-sm"
                    : "bg-white border border-gray-200 text-gray-700 hover:border-gray-400 hover:text-black"
                }`}
              >
                {category.icon}
                <span>{category.label}</span>
              </button>
            ))}
          </div>

          {/* Quick Write Button */}
          <button
            onClick={handlePostAction}
            type="button"
            className="hidden sm:inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-700 hover:text-purple-900 transition-colors shrink-0"
          >
            <span>Ask community</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Content Layout: Main Feed & Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Feed Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Active Tag Notice if navigating by tag */}
            {tag && (
              <div className="flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <span className="text-sm font-medium text-purple-900">
                  Showing discussions tagged with <strong>#{tag}</strong>
                </span>
                <Link to="/community" className="text-xs font-bold text-purple-700 hover:underline">
                  Clear tag
                </Link>
              </div>
            )}

            {/* Posts List */}
            {displayedPosts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
                <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-100">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No discussions found</h3>
                <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
                  {searchQuery ? `No results matching "${searchQuery}". Try a different keyword or create a new post!` : "Be the first to start a conversation in this topic!"}
                </p>
                <button
                  onClick={handlePostAction}
                  type="button"
                  className="bg-[#18181B] hover:bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-all shadow-sm"
                >
                  Start a Discussion
                </button>
              </div>
            ) : (
              displayedPosts.map((item) => (
                <Post
                  showUserList={true}
                  filterPost={filterPost}
                  filterAuthorPost={filterAuthorPost}
                  postId={item.post._id}
                  timestamp={item.post.createdAt}
                  title={item.post.title}
                  username={item.user.name}
                  userId={item.user._id}
                  image={item.post.image}
                  tag={item.post.tags.at(0)}
                  tags={item.post.tags}
                  userImage={item.user.avatar}
                  userRole={item.user.role || "ServiceNow Developer"}
                  userCertifications={item.user.certifications || []}
                  key={item.post._id}
                  summary={item.post.summary}
                  views={item.post.views || Math.floor(Math.random() * 1000)}
                  bookmarksCount={item.post.bookmarksCount || Math.floor(Math.random() * 50)}
                  likesCount={item.post.votes?.length || Math.floor(Math.random() * 100)}
                  commentsCount={item.post.comments?.length || Math.floor(Math.random() * 20)}
                  postType={item.post.postType || "Article"}
                  difficulty={item.post.difficulty || "Beginner"}
                  readTime={item.post.readTime || 5}
                />
              ))
            )}
          </div>

          {/* Right Sidebar Column */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Trending Topics */}
            {trendingDiscussions.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">
                    Trending Discussions
                  </h3>
                </div>
                <div className="space-y-3">
                  {trendingDiscussions.slice(0, 4).map((item, idx) => (
                    <Link
                      to={`/blog/${item.post._id}`}
                      key={item.post._id}
                      className="block group p-2.5 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-base font-black text-gray-300 group-hover:text-purple-600 transition-colors">
                          0{idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-purple-700 transition-colors">
                            {item.post.title}
                          </h4>
                          <span className="text-[11px] text-gray-400 mt-1 inline-block">
                            {formatRelativeTime(item.post.createdAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Tags Cloud */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider mb-4">
                Popular Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {POPULAR_TAGS.map((t) => (
                  <Link
                    key={t}
                    to={`/tag/${t}`}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 hover:border-purple-400 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            </div>

            {/* Live Community Activity */}
            {activityFeed.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <ActivityIcon className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">
                    Live Activity
                  </h3>
                </div>
                <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
                  {activityFeed.map((activity, i) => (
                    <div key={activity._id || i} className="flex items-start gap-3 text-xs">
                      <img
                        src={activity.userAvatar}
                        className="w-7 h-7 rounded-full border border-gray-200 shrink-0 mt-0.5"
                        alt={`${activity.userName}'s avatar`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 leading-snug">
                          <strong className="font-semibold">{activity.userName}</strong> {activity.message}
                        </p>
                        <span className="text-[10px] text-gray-400 mt-0.5 block uppercase tracking-wider">
                          {formatRelativeTime(activity.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </aside>

        </div>
      </section>

      {/* Footer */}
      <DarkFooterSimple />
    </div>
  );
}
