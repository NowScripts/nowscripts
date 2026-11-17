import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon } from "lucide-react";
import {
  carrotIcon,
  mediumLogo,
  NotificationIcon,
  writeBlogIcon,
} from "../assets/icons";
import { useAuth } from "../contexts/Auth";
import { useAuthModal } from "../contexts/AuthModalContext";
import { useTheme } from "../contexts/ThemeContext";
import AvatarMenu from "./AvatarMenu";

import { BrandLogo } from "./BrandLogo";

export default function Navbar({
  notificationsCount,
}: {
  notificationsCount: number;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [isScrolled, setIsScrolled] = useState(!isHome);
  const { actualTheme, setTheme } = useTheme();
  const isDarkMode = actualTheme === 'dark';

  const toggleTheme = () => {
    setTheme(isDarkMode ? 'light' : 'dark');
  };

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome) {
      setIsScrolled(true);
      return;
    }
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  const { isAuthenticated } = useAuth();
  const { openModal } = useAuthModal();

  const bgColor = isScrolled 
    ? "bg-white/95 dark:bg-[#090909]/95 backdrop-blur-md border-b border-gray-200 dark:border-[#303030] shadow-sm" 
    : "bg-transparent border-b border-transparent";
  const textColor = isScrolled ? "text-gray-600 dark:text-[#D4D4D4]" : "text-white/90";
  const hoverColor = isScrolled ? "hover:text-gray-900 dark:hover:text-[#F5F5F5]" : "hover:text-white";
  const positionClass = isHome ? "fixed top-0" : "relative";
  const logoColor = isScrolled ? "text-slate-900 dark:text-[#F5F5F5]" : "text-white";

  return (
    <>
      <nav id="main-navbar" className={`w-full h-14 ${positionClass} z-50 transition-all duration-300 ${bgColor}`}>
        <div className="w-full px-4 lg:px-8 flex items-center justify-between h-full">
          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className={`md:hidden flex items-center justify-center p-1 ${isScrolled ? 'text-gray-600 dark:text-[#D4D4D4] hover:text-gray-900 dark:hover:text-[#F5F5F5]' : 'text-white/90 hover:text-white'} transition-colors`}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
            <Link to="/" className="block">
              <BrandLogo textColor={logoColor} hideTextOnMobile={true} className="h-5 sm:h-5.5 md:h-6" />
            </Link>
          </div>
          
          <div className="flex items-center gap-5 sm:gap-6 h-full">
            <Link to="/dashboard" className={`hidden md:block text-sm font-medium ${textColor} ${hoverColor} transition-colors`}>Dashboard</Link>
            <Link to="/learn" className={`hidden md:block text-sm font-medium ${textColor} ${hoverColor} transition-colors`}>Learn</Link>
            <Link to="/paths" className={`hidden md:block text-sm font-medium ${textColor} ${hoverColor} transition-colors`}>All Paths</Link>
            <Link to="/interview-prep" className={`hidden md:block text-sm font-medium ${textColor} ${hoverColor} transition-colors`}>Interview Prep</Link>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#171717]' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="flex items-center">
              <Link
                to="/notifications"
                className={`relative ${textColor} ${hoverColor} transition-colors flex items-center`}
              >
                {NotificationIcon}
                {notificationsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-now-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {notificationsCount}
                  </span>
                )}
              </Link>
            </div>
            <AvatarMenu isScrolled={isScrolled} />
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <>
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            onTouchStart={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 z-[9998] md:hidden cursor-pointer"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="fixed inset-y-0 left-0 w-[260px] bg-white dark:bg-[#090909] border-r border-gray-200 dark:border-[#303030] z-[9999] flex flex-col shadow-2xl md:hidden"
          >
            <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-[#303030]">
              <BrandLogo textColor="text-slate-900 dark:text-[#F5F5F5]" hideTextOnMobile={false} className="h-5 scale-90 origin-left" />
              <button 
                type="button" 
                onClick={() => setIsMobileMenuOpen(false)} 
                onTouchStart={() => setIsMobileMenuOpen(false)}
                className="p-2 -mr-1 text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md hover:bg-gray-100 dark:hover:bg-[#171717] transition-colors z-[10000]"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3">
              <nav className="flex flex-col space-y-1 px-3">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-600 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md font-medium transition-colors">Home</Link>
                <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-600 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md font-medium transition-colors">Dashboard</Link>
                <Link to="/learn" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-600 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md font-medium transition-colors">Learn</Link>
                <Link to="/paths" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-600 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md font-medium transition-colors">All Paths</Link>
                <Link to="/interview-prep" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-600 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] rounded-md font-medium transition-colors">Interview Prep</Link>
              </nav>
            </div>
            <div className="p-3 border-t border-gray-200 dark:border-[#303030]">
              <button
                onClick={toggleTheme}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-700 dark:text-[#D4D4D4] hover:bg-gray-100 dark:hover:bg-[#171717] rounded-md transition-colors"
              >
                <span>Theme</span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#A3A3A3]">
                  {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                  {isDarkMode ? 'Dark' : 'Light'}
                </span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}
