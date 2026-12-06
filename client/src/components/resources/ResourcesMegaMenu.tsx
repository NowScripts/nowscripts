import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';

interface ResourcesContentProps {
  onClose?: () => void;
}

export function ResourcesContent({ onClose }: ResourcesContentProps) {
  const [isMasterClassOpen, setIsMasterClassOpen] = useState(false);

  return (
    <div className="w-full max-w-[1140px] mx-auto py-8 px-4 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 text-gray-900 dark:text-[#F5F5F5]">
      
      {/* Column 1 */}
      <div className="md:col-span-3 flex flex-col gap-4 text-[15px] font-normal">
        <Link 
          to="/blogs" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Resource Center
        </Link>
        <Link 
          to="/blogs" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Customer Success Stories
        </Link>
        <Link
          to="/compare"
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Comparisons &amp; Alternatives
        </Link>
        <Link 
          to="/blogs/fortified-quarterly-issue-7" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Fortified Quarterly
        </Link>
        <div>
          <button 
            type="button"
            onClick={() => setIsMasterClassOpen(!isMasterClassOpen)}
            className="flex items-center gap-1.5 hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
          >
            <span>MasterClass</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMasterClassOpen ? 'rotate-180' : ''}`} />
          </button>
          {isMasterClassOpen && (
            <div className="pl-3 pt-2 flex flex-col gap-2 text-[14px] text-gray-600 dark:text-[#A3A3A3]">
              <Link to="/learn" onClick={onClose} className="hover:text-black dark:hover:text-white transition-colors">
                • CSA Developer MasterClass
              </Link>
              <Link to="/paths" onClick={onClose} className="hover:text-black dark:hover:text-white transition-colors">
                • CAD Application MasterClass
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Column 2 */}
      <div className="md:col-span-3 flex flex-col gap-4 text-[15px] font-normal">
        <Link 
          to="/community" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Events
        </Link>
        <Link 
          to="/blogs" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Blog
        </Link>
        <Link 
          to="/blogs" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          News
        </Link>
        <a 
          href="https://www.youtube.com/@NowScripts" 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          Video
        </a>
        <Link 
          to="/blogs" 
          onClick={onClose}
          className="hover:text-black dark:hover:text-white transition-colors py-0.5 text-gray-800 dark:text-[#D4D4D4]"
        >
          eBooks
        </Link>
      </div>

      {/* Column 3: Featured Resources */}
      <div className="md:col-span-6 flex flex-col">
        <h3 className="text-[17px] font-semibold text-gray-900 dark:text-[#F5F5F5] pb-3 border-b border-gray-200 dark:border-[#303030] mb-6">
          Featured Resources
        </h3>

        <div className="flex flex-col gap-6">
          {/* Card 1: ServiceNow Fortune 500 */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 group">
            <div className="w-[140px] h-[80px] rounded-md overflow-hidden shrink-0 border border-gray-200 dark:border-[#303030] bg-[#FAFAF9] dark:bg-[#171717] flex items-center justify-center shadow-sm">
              <img 
                src="/images/blogs/servicenow-fortune-500-2026.jpg" 
                alt="ServiceNow Fortune 500 Company"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
              />
            </div>
            <div className="flex-1 flex flex-col items-start">
              <h4 className="text-[15px] font-semibold text-gray-900 dark:text-[#F5F5F5] mb-2.5 leading-snug">
                ServiceNow Is a Fortune 500 Company (4th Consecutive Year)
              </h4>
              <Link 
                to="/blogs/servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row" 
                onClick={onClose}
                className="inline-flex items-center gap-2 bg-[#18181B] hover:bg-black dark:bg-[#F5F5F5] dark:hover:bg-white text-white dark:text-black text-[13px] font-semibold px-4 py-2 rounded-md transition-colors shadow-sm"
              >
                <span>Read Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Now Assist Path */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 group">
            <div className="w-[140px] h-[80px] rounded-md overflow-hidden shrink-0 border border-gray-200 dark:border-[#303030] bg-gradient-to-br from-slate-900 to-indigo-950 flex items-center justify-center shadow-sm text-white font-bold text-xs p-2 text-center">
              Now Assist & AI Agents
            </div>
            <div className="flex-1 flex flex-col items-start">
              <h4 className="text-[15px] font-semibold text-gray-900 dark:text-[#F5F5F5] mb-2.5 leading-snug">
                Now Assist & Agentic AI Curriculum
              </h4>
              <Link 
                to="/paths/now-assist-ai-agent" 
                onClick={onClose}
                className="inline-flex items-center gap-2 bg-[#18181B] hover:bg-black dark:bg-[#F5F5F5] dark:hover:bg-white text-white dark:text-black text-[13px] font-semibold px-4 py-2 rounded-md transition-colors shadow-sm"
              >
                <span>Explore Path</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 3: Comparison Hub */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 group">
            <div className="w-[140px] h-[80px] rounded-md overflow-hidden shrink-0 border border-gray-200 dark:border-[#303030] bg-[#0D3880] flex flex-col items-center justify-center shadow-sm text-white">
              <span className="font-serif text-2xl leading-none">vs</span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-blue-200">
                Compare
              </span>
            </div>
            <div className="flex-1 flex flex-col items-start">
              <h4 className="text-[15px] font-semibold text-gray-900 dark:text-[#F5F5F5] mb-2.5 leading-snug">
                ServiceNow Comparisons &amp; Alternatives
              </h4>
              <Link
                to="/compare"
                onClick={onClose}
                className="inline-flex items-center gap-2 bg-[#18181B] hover:bg-black dark:bg-[#F5F5F5] dark:hover:bg-white text-white dark:text-black text-[13px] font-semibold px-4 py-2 rounded-md transition-colors shadow-sm"
              >
                <span>Compare Platforms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
