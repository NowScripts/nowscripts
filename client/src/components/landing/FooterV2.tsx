import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../../contexts/Auth";
import { BrandLogo } from "../BrandLogo";
import { DMCABadge } from "../common/DMCABadge";

export function FooterV2() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  return (
    <footer className="bg-white dark:bg-[#090909] border-t border-gray-100 dark:border-[#303030] pt-20 pb-16 transition-colors duration-200">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-16">
          <div className="col-span-1 lg:col-span-2 pr-8">
            <Link to="/" className="inline-block mb-6 transition-transform hover:scale-105 origin-left">
              <BrandLogo textColor="text-gray-900 dark:text-[#F5F5F5]" hideTextOnMobile={false} />
            </Link>
            <p className="text-gray-600 dark:text-[#A3A3A3] mb-8 max-w-sm leading-relaxed font-medium">
              The ultimate ecosystem for ServiceNow professionals to learn, build, and accelerate their careers.
            </p>
            <div className="flex items-center gap-4 text-gray-400 dark:text-[#737373] mb-8">
              <a 
                href="https://www.linkedin.com/company/nowscripts" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="LinkedIn"
                title="LinkedIn"
                className="w-9 h-9 rounded-full bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] flex items-center justify-center text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:border-gray-400 dark:hover:border-[#737373] transition-all"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
              <a 
                href="https://github.com/NowScripts" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="GitHub"
                title="GitHub"
                className="w-9 h-9 rounded-full bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] flex items-center justify-center text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:border-gray-400 dark:hover:border-[#737373] transition-all"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
              </a>
              <a 
                href="https://discord.gg/22ubf5fVR" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Discord"
                title="Discord"
                className="w-9 h-9 rounded-full bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-[#303030] flex items-center justify-center text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:border-gray-400 dark:hover:border-[#737373] transition-all"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
                </svg>
              </a>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-[#171717] rounded-xl border border-gray-100 dark:border-[#303030]">
              <p className="text-xs text-gray-500 dark:text-[#A3A3A3] max-w-xs leading-relaxed">
                All credentials issued by NowScripts can be verified via our secure portal.
              </p>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 dark:text-[#F5F5F5] mb-6 text-sm tracking-wider uppercase">Platform</h4>
            <ul className="space-y-4 text-gray-600 dark:text-[#A3A3A3] text-sm font-medium">
              <li><Link to="/learn" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Learn <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/paths" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">All Paths <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/certifications" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Certifications <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 dark:text-[#F5F5F5] mb-6 text-sm tracking-wider uppercase">Community</h4>
            <ul className="space-y-4 text-gray-600 dark:text-[#A3A3A3] text-sm font-medium">
              <li><Link to="/community" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Community <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/discussions" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Discussions Feed <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/interview-prep" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Interview Prep <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/blogs" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Blog <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/support" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Help Center <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-[#F5F5F5] mb-6 text-sm tracking-wider uppercase">Credentials</h4>
            <ul className="space-y-4 text-gray-600 dark:text-[#A3A3A3] text-sm font-medium">
              {isAdmin && <li><Link to="/admin/certificates/studio" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Issue Certificate <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>}
              <li><Link to="/verify" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Verify Certificate <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              {isAdmin && <li><a href="mailto:verify@nowscripts.com" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Contact Team <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></a></li>}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-[#F5F5F5] mb-6 text-sm tracking-wider uppercase">Company</h4>
            <ul className="space-y-4 text-gray-600 dark:text-[#A3A3A3] text-sm font-medium">
              <li><Link to="/about" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">About Us <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/careers" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Careers <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/privacy-policy" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Privacy Policy <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
              <li><Link to="/terms" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors flex items-center gap-2 group">Terms of Service <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-900 dark:text-[#F5F5F5]" /></Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-100 dark:border-[#303030] flex flex-col md:flex-row justify-between items-center gap-4 sm:pr-20">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <p className="text-sm font-medium text-gray-500 dark:text-[#737373]">
              &copy; {new Date().getFullYear()} NowScripts. All rights reserved.
            </p>
            <DMCABadge />
          </div>
          <p className="text-xs font-medium text-gray-400 dark:text-[#737373] bg-gray-50 dark:bg-[#171717] px-3 py-1.5 rounded-full border border-gray-100 dark:border-[#303030]">
            Designed with ♥ for ServiceNow Developers
          </p>
        </div>
      </div>
    </footer>
  );
}
