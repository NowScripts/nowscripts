import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Search, BookOpen } from 'lucide-react';

export default function Resources() {
  return (
    <div className="bg-[#242424] min-h-[calc(100vh-64px)] w-full text-white pt-16">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 flex flex-col lg:flex-row gap-16">
        
        {/* Left Sidebar Menu */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <ul className="flex flex-col gap-6 text-[15px] font-medium text-gray-300">
            <li>
              <Link to="/blogs" className="hover:text-white transition-colors">Blogs</Link>
            </li>
            <li>
              <Link to="/news" className="hover:text-white transition-colors">News</Link>
            </li>
            <li>
              <Link to="/ebooks" className="hover:text-white transition-colors">eBooks</Link>
            </li>
          </ul>
        </div>

        {/* Right Content Area */}
        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            
            {/* Card 1: ServiceNow Docs */}
            <a href="https://docs.servicenow.com/" target="_blank" rel="noopener noreferrer" className="bg-[#1e1e1e] border border-gray-700/50 rounded-lg p-8 flex flex-col relative group cursor-pointer transition-transform hover:-translate-y-1">
              <h3 className="text-white text-2xl font-bold mb-3">ServiceNow <span className="text-[#38bdf8]">Official Docs</span></h3>
              <p className="text-gray-400 text-sm mb-8 leading-relaxed max-w-[90%]">
                View the official ServiceNow product documentation, release notes, and guides directly from here.
              </p>
              
              <button className="bg-[#38bdf8] hover:bg-[#0284c7] text-gray-900 px-6 py-2.5 rounded font-bold text-sm w-max mb-12 shadow-lg transition-colors z-10 flex items-center gap-2">
                VIEW DOCS NOW <ExternalLink className="w-4 h-4" />
              </button>
              
              <div className="mt-auto relative">
                {/* Abstract Docs Visualization */}
                <div className="absolute bottom-0 right-0 w-48 h-32 bg-gradient-to-br from-gray-700/40 to-gray-800/20 rounded-lg border border-gray-600/30 p-4 shadow-2xl transform translate-x-4 translate-y-4 group-hover:-translate-y-2 transition-transform duration-500">
                  <div className="w-full h-5 bg-gray-900/60 rounded mb-3 flex items-center px-2">
                    <Search className="w-2.5 h-2.5 text-gray-400 mr-2" />
                    <div className="w-16 h-1 bg-gray-600 rounded-full"></div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="w-full h-1.5 bg-gray-600/50 rounded-full"></div>
                    <div className="w-5/6 h-1.5 bg-gray-600/50 rounded-full"></div>
                    <div className="w-4/6 h-1.5 bg-[#38bdf8]/80 rounded-full"></div>
                    <div className="w-full h-1.5 bg-gray-600/50 rounded-full mt-2"></div>
                  </div>
                </div>
                
                <div className="absolute bottom-4 left-0 w-32 h-20 bg-gray-800 rounded-lg border border-gray-600/30 p-3 shadow-xl flex items-center justify-center transform -translate-x-2">
                  <BookOpen className="w-8 h-8 text-[#38bdf8]" />
                </div>
              </div>
            </a>

          </div>
        </div>
      </div>
    </div>
  );
}
