import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Calculator, Mail, ArrowRight, Sparkles, MessageCircle, Globe, ExternalLink, Search, BookOpen, Award, Download } from 'lucide-react';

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
              <Link to="/nowdev-card" className="hover:text-white transition-colors">NowDev Card</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Customer Success Stories</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Case Studies</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Webinar</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Podcast</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Press Release</Link>
            </li>
            <li>
              <Link to="#" className="hover:text-white transition-colors">Newsletter</Link>
            </li>
          </ul>
        </div>

        {/* Right Content Area */}
        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            
            {/* Card 1: Developer Passport - Brazil */}
            <div className="bg-gradient-to-b from-[#064e5b] to-[#021a24] rounded-lg overflow-hidden flex flex-col relative group cursor-pointer transition-transform hover:-translate-y-1 border border-white/5 shadow-xl">
              {/* Background Dots Pattern */}
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
              
              {/* Floating Sparkles */}
              <Sparkles className="text-[#6ee7b7] absolute top-8 left-8 w-5 h-5 animate-pulse" />
              <Sparkles className="text-[#a78bfa] absolute top-24 right-10 w-6 h-6" />
              <Sparkles className="text-[#fde047] absolute top-40 left-12 w-4 h-4" />
              
              {/* 3D Illustration Mock (Brazil/Tech Theme) */}
              <div className="h-56 w-full flex items-center justify-center relative z-10 pt-8">
                <div className="relative group-hover:scale-105 transition-transform duration-500 flex flex-col items-center">
                   {/* Top abstract shape */}
                   <div className="w-32 h-24 bg-gradient-to-r from-[#10b981] via-[#0ea5e9] to-[#8b5cf6] rounded-t-full shadow-[0_10px_40px_rgba(16,185,129,0.3)] relative z-10 flex items-center justify-center border-t border-white/30 backdrop-blur-sm">
                     <Globe className="w-12 h-12 text-white/90" />
                   </div>
                   {/* Base tech platform */}
                   <div className="w-40 h-8 bg-gradient-to-b from-[#94a3b8] to-[#475569] rounded-b-xl border-b border-[#10b981] shadow-2xl relative z-0 flex items-center justify-center">
                      <div className="w-full h-[2px] bg-[#10b981]/50 absolute top-0"></div>
                   </div>
                   {/* Glowing circuit base */}
                   <div className="w-48 h-12 border border-[#10b981]/40 rounded-[100%] transform scale-y-50 mt-[-10px] shadow-[0_0_20px_rgba(16,185,129,0.3)]"></div>
                </div>
              </div>
              
              {/* Text Area */}
              <div className="px-8 pb-10 pt-0 text-center flex-1 flex flex-col justify-end relative z-10">
                <h2 className="text-white text-[42px] font-black mb-1 font-sans tracking-tighter leading-[1.1] drop-shadow-lg">
                  Developer<br/>Passport
                </h2>
                <p className="text-white font-bold text-[17px] tracking-tight mt-2">
                  Brazil Version Released
                </p>
                
                <div className="mt-6">
                   <button className="bg-transparent hover:bg-white/10 text-white text-sm font-bold py-2 px-6 rounded-full border border-white/30 transition-colors flex items-center gap-2 mx-auto">
                     Check it out <ArrowRight className="w-4 h-4" />
                   </button>
                </div>
              </div>
            </div>

            {/* Card 2: ServiceNow Docs */}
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

            {/* Card 3: NowDevCard */}
            <Link to="/nowdev-card" className="bg-gradient-to-br from-[#12343b] via-[#173f46] to-[#0b252b] rounded-lg overflow-hidden flex flex-col relative group cursor-pointer transition-transform hover:-translate-y-1 border border-[#c5f36b]/20 shadow-xl">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #c5f36b 1px, transparent 0)', backgroundSize: '22px 22px' }}></div>
              <div className="p-8 relative z-10 flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#c5f36b]/30 bg-[#c5f36b]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#c5f36b]">
                    <Award className="h-4 w-4" /> Achievement card
                  </span>
                  <span className="text-xl font-black text-white">nowscripts<span className="text-[#ff5a5f]">.</span></span>
                </div>

                <div className="my-10 flex items-center gap-4">
                  <div className="flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-xl rounded-br-3xl bg-[#c5f36b] text-[#12343b] shadow-lg transition-transform duration-500 group-hover:scale-105">
                    <span className="text-[9px] font-black tracking-widest">LEVEL</span>
                    <span className="text-3xl font-black">+</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold leading-tight text-white">NowDev Card</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#afc4bd]">Turn your ServiceNow learning achievements into a polished card ready to share.</p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-sm font-bold text-white">Create your card</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#c5f36b] px-4 py-2 text-sm font-bold text-[#12343b] transition-colors group-hover:bg-white">
                    Open <Download className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Card 4: Newsletter */}
            <div className="bg-[#2e1065] rounded-lg overflow-hidden flex flex-col relative group cursor-pointer transition-transform hover:-translate-y-1">
              <div className="p-8 relative z-10">
                <h3 className="text-white text-3xl font-bold mb-4 font-sans leading-tight">Subscribe To<br/>Our Newsletter</h3>
                <p className="text-gray-300 text-sm mb-8 mt-16 font-medium max-w-[60%]">
                  Elevate Your<br/>ServiceNow Expertise!
                </p>
                <button className="bg-[#facc15] hover:bg-[#eab308] text-gray-900 px-6 py-2.5 rounded font-bold text-sm transition-colors shadow-lg mt-auto">
                  Subscribe Now
                </button>
              </div>
              
              {/* Image / Portrait Placeholder */}
              <div className="absolute bottom-0 right-0 w-[60%] h-[70%]">
                <div className="w-full h-full bg-gradient-to-t from-[#1e1b4b] to-transparent absolute inset-0 z-0"></div>
                <img 
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1200&auto=format&fit=crop" 
                  alt="Newsletter Expert" 
                  className="w-full h-full object-cover object-top opacity-90"
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
