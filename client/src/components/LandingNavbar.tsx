import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, Search, Globe, ChevronDown } from "lucide-react";
import { useAuth } from "../contexts/Auth";
import AvatarMenu from "./AvatarMenu";
import { BrandLogo } from "./BrandLogo";
import { useAuthModal } from "../contexts/AuthModalContext";

export default function LandingNavbar({ notificationsCount = 0, forceBanner = false }: { notificationsCount?: number, forceBanner?: boolean }) {
  const { isAuthenticated } = useAuth();
  const { openModal } = useAuthModal();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const isHome = location.pathname === '/';
  
  // Show banner on home or if explicitly forced (e.g. LearnCatalog can pass forceBanner=true if needed)
  const showBanner = isHome || forceBanner;
  
  // Theme logic: Dark on Homepage, Light on all other pages
  const isDark = isHome;

  useEffect(() => {
    setIsMobileMenuOpen(false);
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

  // Dynamic theme classes
  const navBgClass = isDark
    ? (isScrolled ? 'bg-[#09090b]/95 backdrop-blur-md border-b border-white/10' : 'bg-[#09090b] border-b border-transparent')
    : (isScrolled ? 'bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm' : 'bg-white border-b border-gray-100');

  const textColorClass = isDark ? 'text-gray-300' : 'text-gray-600';
  const textHoverClass = isDark ? 'hover:text-white' : 'hover:text-gray-900';
  const iconColorClass = isDark ? 'text-gray-500' : 'text-gray-400';
  const iconHoverClass = isDark ? 'group-hover:text-white' : 'group-hover:text-gray-900';
  const logoTextColor = isDark ? 'text-white' : 'text-slate-900';
  const signInBorderClass = isDark ? 'border-white/20 text-white hover:bg-white/5' : 'border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300';
  const menuIconColor = isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900';
  
  const mobileDrawerBg = isDark ? 'bg-[#09090b] border-white/10' : 'bg-white border-gray-200';
  const mobileLinkColor = isDark ? 'text-gray-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
  const mobileCloseIconColor = isDark ? 'text-gray-400 hover:text-white hover:bg-white/10' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100';

  return (
    <>
      <header className={`w-full fixed top-0 left-0 z-[100] transition-all duration-300 ${isScrolled && isDark ? 'shadow-md shadow-black/50' : ''}`}>
        {/* Top Announcement Banner */}
        {showBanner && (
          <div className="w-full bg-gradient-to-r from-[#ff4b2b] via-[#ff416c] to-[#401220] text-white text-[11px] md:text-[13px] font-medium py-2 px-4 flex items-center justify-center gap-3 cursor-pointer hover:opacity-95 transition-opacity relative z-[101]">
            <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm shadow-sm border border-white/20">NEW</span>
            <span>Power your ServiceNow journey with AI — <span className="font-bold underline ml-1">Explore Now Assist Learning Path &gt;</span></span>
          </div>
        )}

        <nav id="landing-navbar" className={`w-full ${navBgClass} transition-colors duration-300`}>
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between h-[76px]">
            {/* Left Side: Logo */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <button 
                type="button"
                className={`p-1 -ml-1 md:hidden transition-colors ${menuIconColor}`}
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="w-6 h-6" />
              </button>
              
              <Link to="/" className="flex items-center gap-2 group mr-4">
                <BrandLogo textColor={logoTextColor} dotColor="bg-[#ff4b2b]" hideTextOnMobile={false} className="h-6" />
              </Link>
              
              {/* Desktop Nav Links */}
              <div className="hidden lg:flex items-center gap-6 ml-6">
                {['Learn', 'Roadmaps', 'Projects', 'Resources', 'Community'].map((item) => (
                  <Link key={item} to={`/${item.toLowerCase()}`} className={`text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors flex items-center gap-1 group`}>
                    {item} <ChevronDown className={`w-3.5 h-3.5 ${iconColorClass} ${iconHoverClass} transition-colors`} />
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Side Tools */}
            <div className="flex items-center gap-5">
              <button className={`${textColorClass} ${textHoverClass} transition-colors hidden sm:block`}>
                <Search className="w-[18px] h-[18px]" />
              </button>
              
              <div className={`hidden sm:flex items-center gap-1.5 text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors cursor-pointer mr-2 group`}>
                <Globe className="w-[18px] h-[18px]" />
                <span>Eng</span>
                <ChevronDown className={`w-3.5 h-3.5 ${iconColorClass} ${iconHoverClass} transition-colors`} />
              </div>

              <button className={`hidden lg:flex items-center gap-1.5 text-[14px] font-medium ${textColorClass} ${textHoverClass} transition-colors`}>
                Support
              </button>
              
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <AvatarMenu isScrolled={isScrolled} />
                </div>
              ) : (
                <div className="flex items-center gap-3 ml-2">
                  <button 
                    onClick={() => openModal('signup')}
                    className="hidden md:flex items-center justify-center text-[14px] font-bold bg-gradient-to-r from-[#ff4b2b] to-[#ff416c] hover:opacity-90 text-white rounded-md px-5 py-2.5 transition-all shadow-[0_0_15px_rgba(255,65,108,0.4)] border-none"
                  >
                    Get Started
                  </button>
                  <button 
                    onClick={() => openModal('login')}
                    className={`flex items-center justify-center text-[14px] font-bold bg-transparent border rounded-md px-5 py-2.5 transition-colors ${signInBorderClass}`}
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <>
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] md:hidden cursor-pointer"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className={`fixed inset-y-0 left-0 w-[280px] ${mobileDrawerBg} border-r z-[9999] flex flex-col shadow-2xl md:hidden`}
          >
            <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <BrandLogo textColor={logoTextColor} dotColor="bg-[#ff4b2b]" hideTextOnMobile={false} className="scale-90 origin-left" />
              <button 
                type="button" 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`p-2 -mr-2 rounded-md transition-colors ${mobileCloseIconColor}`}
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="flex flex-col space-y-1 px-4">
                {['Home', 'Learn', 'Roadmaps', 'Projects', 'Resources', 'Community'].map((item) => (
                  <Link 
                    key={item} 
                    to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
                    onClick={() => setIsMobileMenuOpen(false)} 
                    className={`px-4 py-3 text-[15px] font-medium rounded-lg transition-colors ${mobileLinkColor}`}
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}
