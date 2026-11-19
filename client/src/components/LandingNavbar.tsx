import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { useAuth } from "../contexts/Auth";
import AvatarMenu from "./AvatarMenu";
import { BrandLogo } from "./BrandLogo";
import { useAuthModal } from "../contexts/AuthModalContext";
import { useTheme } from "../contexts/ThemeContext";
import { ResourcesContent } from "./resources/ResourcesMegaMenu";

export default function LandingNavbar({ notificationsCount = 0, forceBanner = false }: { notificationsCount?: number, forceBanner?: boolean }) {
  const { isAuthenticated } = useAuth();
  const { openModal } = useAuthModal();
  const { actualTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const isDarkMode = actualTheme === 'dark';

  const toggleTheme = () => {
    setTheme(isDarkMode ? 'light' : 'dark');
  };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileResourcesOpen, setIsMobileResourcesOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleDropdownEnter = (menu: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveDropdown(menu);
  };

  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 180);
  };

  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const isHome = location.pathname === '/' || location.pathname === '/standard';
  
  const showBanner = isHome || forceBanner;
  const isDark = isDarkMode;

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileResourcesOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome && !forceBanner) {
      setIsScrolled(true);
      return;
    }
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome, forceBanner]);

  // Focus input when search overlay opens
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery("");
    }
  }, [isSearchOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handleSearch = () => {
    const q = searchQuery.trim();
    if (!q) return;
    setIsSearchOpen(false);
    navigate(`/learn?q=${encodeURIComponent(q)}`);
  };

  const navBgClass = isDark
    ? (isScrolled ? 'bg-[#090909]/95 backdrop-blur-md border-b border-[#303030]' : 'bg-[#090909] border-b border-[#303030]/50')
    : (isScrolled ? 'bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm' : 'bg-white border-b border-gray-100');

  const textColorClass = isDark ? 'text-[#D4D4D4]' : 'text-gray-600';
  const textHoverClass = isDark ? 'hover:text-[#F5F5F5]' : 'hover:text-gray-900';
  const iconColorClass = isDark ? 'text-[#737373]' : 'text-gray-400';
  const iconHoverClass = isDark ? 'group-hover:text-[#F5F5F5]' : 'group-hover:text-gray-900';
  const logoTextColor = isDark ? 'text-[#F5F5F5]' : 'text-slate-900';
  const signInBorderClass = isDark ? 'border-[#303030] text-[#F5F5F5] hover:bg-[#262626] hover:border-[#404040]' : 'border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300';
  const menuIconColor = isDark ? 'text-[#D4D4D4] hover:text-[#F5F5F5]' : 'text-gray-600 hover:text-gray-900';
  
  const mobileDrawerBg = isDark ? 'bg-[#090909] border-[#303030]' : 'bg-white border-gray-200';
  const mobileLinkColor = isDark ? 'text-[#D4D4D4] hover:bg-[#171717] hover:text-[#F5F5F5]' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
  const mobileCloseIconColor = isDark ? 'text-[#D4D4D4] hover:text-[#F5F5F5] hover:bg-[#171717]' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100';

  const bannerBg = isDark 
    ? 'bg-[#171717] border-b border-[#303030] text-[#D4D4D4] hover:bg-[#1f1f1f]' 
    : 'bg-[#F5F5F5] border-b border-gray-200 text-gray-700 hover:bg-gray-100';
  const bannerBadge = isDark
    ? 'bg-[#262626] text-[#F5F5F5] border border-[#303030]'
    : 'bg-white text-gray-900 border border-gray-300';
  const bannerLink = isDark
    ? 'text-[#F5F5F5] hover:text-[#D4D4D4]'
    : 'text-gray-900 hover:text-black';
  const getStartedBtnClass = isDark
    ? 'bg-[#F5F5F5] hover:bg-[#E5E5E5] text-[#090909]'
    : 'bg-[#090909] hover:bg-[#262626] text-white';

  return (
    <>
      <header className={`w-full fixed top-0 left-0 z-[100] transition-all duration-300 ${isScrolled && isDark ? 'shadow-md shadow-black/40' : ''}`}>
        {/* Top Announcement Banner */}
        {showBanner && (
          <div className={`w-full ${bannerBg} text-[11px] md:text-[13px] font-medium py-2 px-4 flex items-center justify-center gap-3 cursor-pointer transition-colors relative z-[101]`}>
            <span className={`${bannerBadge} text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm shadow-sm`}>NEW</span>
            <span>Power your ServiceNow journey with AI — <span className={`font-bold underline ml-1 ${bannerLink} transition-colors`}>Explore Now Assist Learning Path &gt;</span></span>
          </div>
        )}

        <nav id="landing-navbar" className={`w-full ${navBgClass} transition-colors duration-300`}>
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between h-[64px]">
            {/* Left Section - Logo & Desktop Nav */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2 group mr-4">
                <BrandLogo textColor={logoTextColor} hideTextOnMobile={false} className="h-5 sm:h-5.5 md:h-6" />
              </Link>
              
              {/* Desktop Nav Links */}
              <div className="hidden lg:flex items-center gap-6 ml-6 h-full">
                {[
                  { label: 'Learn', href: '/learn' },
                  { label: 'All Paths', href: '/paths' },
                  { label: 'Resources', href: '#', hasDropdown: true },
                  { label: 'Community', href: '/community' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="relative py-2 flex items-center h-full"
                    onMouseEnter={() => item.hasDropdown ? handleDropdownEnter(item.label.toLowerCase()) : handleDropdownLeave()}
                    onMouseLeave={handleDropdownLeave}
                  >
                    {item.hasDropdown ? (
                      <button
                        type="button"
                        onClick={() => setActiveDropdown(activeDropdown === item.label.toLowerCase() ? null : item.label.toLowerCase())}
                        className={`text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors flex items-center gap-1 group cursor-pointer`}
                      >
                        {item.label} <ChevronDown className={`w-3.5 h-3.5 ${iconColorClass} ${iconHoverClass} transition-transform duration-200 ${activeDropdown === item.label.toLowerCase() ? 'rotate-180' : ''}`} />
                      </button>
                    ) : (
                      <Link 
                        to={item.href} 
                        className={`text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors flex items-center gap-1 group`}
                      >
                        {item.label} <ChevronDown className={`w-3.5 h-3.5 ${iconColorClass} ${iconHoverClass} transition-colors`} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side Tools */}
            <div className="flex items-center gap-5">
              {/* Search Button */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className={`${textColorClass} ${textHoverClass} transition-colors hidden sm:block`}
                title="Search"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
              
              {/* Theme Toggle matching The Odin Project */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                className={`hidden sm:flex p-2 rounded-md ${textColorClass} ${textHoverClass} hover:bg-black/5 dark:hover:bg-white/10 transition-colors items-center justify-center`}
              >
                {isDarkMode ? (
                  <svg 
                    className="w-5 h-5 text-gray-300 hover:text-white transition-colors" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor" 
                    strokeWidth="1.5"
                    role="img"
                  >
                    <title>Switch to light mode</title>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                  </svg>
                ) : (
                  <svg 
                    className="w-5 h-5 text-gray-500 hover:text-gray-800 transition-colors" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor" 
                    strokeWidth="1.5"
                    role="img"
                  >
                    <title>Switch to dark mode</title>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                  </svg>
                )}
              </button>

              <Link 
                to="/support" 
                className={`hidden lg:flex items-center gap-1.5 text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors`}
              >
                Support
              </Link>
              
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <AvatarMenu isScrolled={isScrolled} />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => navigate('/learn')}
                    className={`hidden md:flex items-center justify-center text-[14px] font-bold ${getStartedBtnClass} rounded-md px-5 py-2.5 transition-all shadow-sm border border-transparent`}
                  >
                    Get Started
                  </button>
                  <button 
                    onClick={() => openModal('login')}
                    className={`hidden sm:flex items-center justify-center text-[14px] font-bold bg-transparent border rounded-md px-5 py-2.5 transition-colors ${signInBorderClass}`}
                  >
                    Sign In
                  </button>
                </div>
              )}

              {/* Mobile Menu Toggle Button (on the right side) */}
              <button 
                type="button"
                className={`lg:hidden p-1.5 rounded-md transition-colors ${menuIconColor}`}
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={22} />
              </button>
            </div>
          </div>

          {/* Mega-menu Dropdown */}
          <AnimatePresence>
            {activeDropdown === 'resources' && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                onMouseEnter={() => handleDropdownEnter('resources')}
                onMouseLeave={handleDropdownLeave}
                className="w-full bg-white dark:bg-[#121212] border-t border-b border-gray-200 dark:border-[#303030] shadow-2xl transition-colors duration-200"
              >
                <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
                  <ResourcesContent onClose={() => setActiveDropdown(null)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
            />
            {/* Search Box */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed top-[80px] left-1/2 -translate-x-1/2 w-full max-w-[640px] px-4 z-[201]"
            >
              <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100">
                <div className="flex items-center px-4 gap-3">
                  <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search courses, topics, certifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="flex-1 h-14 text-[16px] text-gray-900 bg-transparent focus:outline-none placeholder:text-gray-400"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="p-1 text-gray-400 hover:text-gray-600">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                  <div className="flex gap-2">
                    {["CSA", "Flow Designer", "ITSM", "Scripting"].map(hint => (
                      <button
                        key={hint}
                        onClick={() => { setSearchQuery(hint); setTimeout(handleSearch, 0); }}
                        className="px-3 py-1 text-[12px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-colors"
                      >
                        {hint}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleSearch}
                    disabled={!searchQuery.trim()}
                    className="px-4 py-1.5 bg-[#090909] hover:bg-[#262626] disabled:opacity-40 text-white text-[13px] font-bold rounded-lg transition-colors border border-[#303030]"
                  >
                    Search
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <>
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] lg:hidden cursor-pointer"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className={`fixed inset-y-0 left-0 w-[280px] ${mobileDrawerBg} border-r z-[9999] flex flex-col shadow-2xl lg:hidden`}
          >
            <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <BrandLogo textColor={logoTextColor} hideTextOnMobile={false} className="h-5 scale-90 origin-left" />
              <button 
                type="button" 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`p-2 -mr-2 rounded-md transition-colors ${mobileCloseIconColor}`}
              >
                <X size={20} />
              </button>
            </div>
            {/* Mobile Search */}
            <div className="px-4 pt-4">
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="flex-1 bg-transparent text-[14px] text-gray-900 focus:outline-none placeholder:text-gray-400"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const q = (e.target as HTMLInputElement).value.trim();
                      if (q) { setIsMobileMenuOpen(false); navigate(`/learn?q=${encodeURIComponent(q)}`); }
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="flex flex-col space-y-1 px-4">
                {[
                  { label: 'Home', href: '/' },
                  { label: 'Learn', href: '/learn' },
                  { label: 'All Paths', href: '/paths' },
                  { label: 'Resources', href: '#' },
                  { label: 'Community', href: '/community' },
                  { label: 'Support', href: '/support' },
                ].map((item) => (
                  item.label === 'Resources' ? (
                    <div key="Resources" className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => setIsMobileResourcesOpen(!isMobileResourcesOpen)}
                        className={`w-full flex items-center justify-between px-4 py-3 text-[15px] font-medium rounded-lg transition-colors ${mobileLinkColor}`}
                      >
                        <span>Resources</span>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isMobileResourcesOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isMobileResourcesOpen && (
                        <div className="pl-6 pr-4 py-2 flex flex-col gap-2.5 text-[14px] text-gray-600 dark:text-[#A3A3A3]">
                          <Link to="/blogs" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            Resource Center & Blogs
                          </Link>
                          <Link to="/blogs/fortified-quarterly-issue-7" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            Fortified Quarterly Issue #7
                          </Link>
                          <Link to="/blogs/healthcare-systems-servicenow" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            Customer Success Stories
                          </Link>
                          <Link to="/learn" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            MasterClass Courses
                          </Link>
                          <Link to="/community" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            Events & Community
                          </Link>
                          <a href="https://www.youtube.com/@NowScripts" target="_blank" rel="noopener noreferrer" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black dark:hover:text-white transition-colors">
                            Video Tutorials
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link 
                      key={item.label} 
                      to={item.href} 
                      onClick={() => setIsMobileMenuOpen(false)} 
                      className={`px-4 py-3 text-[15px] font-medium rounded-lg transition-colors ${mobileLinkColor}`}
                    >
                      {item.label}
                    </Link>
                  )
                ))}
                <div className="pt-2 border-t border-gray-100 dark:border-white/10 mt-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-[15px] font-medium rounded-lg transition-colors ${mobileLinkColor}`}
                  >
                    {isDarkMode ? (
                      <>
                        <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                        </svg>
                        <span>Light mode</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                        </svg>
                        <span>Dark mode</span>
                      </>
                    )}
                  </button>
                </div>
              </nav>
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}
