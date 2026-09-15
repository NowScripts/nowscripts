import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight, Sparkles } from 'lucide-react';

function InteractiveBlogCard({ date, title, description, GraphicComponent, link }: any) {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(link)} className="bg-white rounded-none border border-gray-200 overflow-hidden relative group h-[450px] flex flex-col p-8 transition-shadow hover:shadow-xl cursor-pointer">
      {/* Top content (Always visible) */}
      <div className="relative z-10">
        <div className="flex items-center text-gray-500 text-sm mb-6 font-medium">
          <Calendar className="w-4 h-4 mr-2" strokeWidth={2.5} />
          {date}
        </div>
        <h3 className="text-[22px] font-bold text-gray-900 leading-snug tracking-tight pr-4 line-clamp-4">
          {title}
        </h3>
      </div>

      {/* Bottom Graphic (Fades out on hover) */}
      <div className="absolute bottom-0 left-0 right-0 h-[55%] flex items-center justify-center transition-all duration-500 opacity-100 translate-y-0 group-hover:opacity-0 group-hover:translate-y-8 pointer-events-none">
        <GraphicComponent />
      </div>

      {/* Hover Content (Fades in on hover) */}
      <div className="absolute bottom-0 left-0 right-0 h-[55%] px-8 pb-8 flex flex-col transition-all duration-500 opacity-0 translate-y-8 group-hover:opacity-100 group-hover:translate-y-0 bg-white">
        <p className="text-gray-700 text-[15px] leading-relaxed line-clamp-4">
          {description}
        </p>
        <div className="flex items-center justify-end mt-auto gap-3">
          <span className="text-gray-800 text-[15px] font-medium">Explore</span>
          <div className="relative flex items-center">
            <div className="w-10 h-10 rounded-full border border-gray-400 group-hover:border-gray-800 transition-colors"></div>
            <ArrowRight className="w-5 h-5 text-[#facc15] absolute right-[-8px]" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
}

const GraphicOne = () => (
  <div className="w-full h-full flex items-center justify-center p-6">
    <img 
      src="/dev-passport-brazil.png" 
      alt="Dev Passport Brazil" 
      className="w-auto h-full max-h-40 object-contain drop-shadow-xl filter hover:brightness-110 transition-all duration-300"
    />
  </div>
);

const GraphicTwo = () => (
  <div className="w-full h-full flex items-center justify-center p-6">
    <img 
      src="/upgrade-pdi-brazil.png" 
      alt="Upgrade PDI to Brazil" 
      className="w-auto h-full max-h-40 object-contain drop-shadow-xl filter hover:brightness-110 transition-all duration-300 rounded-xl"
    />
  </div>
);

const GraphicThree = () => (
  <div className="w-full h-full flex items-center justify-center p-6">
    <img 
      src="/agentic-ai-blog.jpg" 
      alt="Agentic AI workflows" 
      className="w-auto h-full max-h-40 object-contain drop-shadow-xl filter hover:brightness-110 transition-all duration-300 rounded-xl"
    />
  </div>
);

export default function Blogs() {
  return (
    <div className="bg-[#1e1e1e] min-h-screen pt-16">
      {/* Dark Hero Section */}
      <div className="bg-[#1e1e1e] w-full relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center min-h-[450px]">
          
          {/* Left Side: Image with Slant & Accent Circle */}
          <div className="w-full md:w-[60%] h-[350px] md:h-[450px] relative">
            {/* The gradient circle */}
            <div className="absolute bottom-4 md:-bottom-12 right-12 md:right-32 w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-b from-[#ff6a88] via-[#ff8a90] to-[#ffb199] z-0"></div>
            
            {/* The slanted image */}
            <div 
              className="absolute inset-0 z-10 bg-cover bg-center"
              style={{ 
                backgroundImage: "url('https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=1200&auto=format&fit=crop')",
                clipPath: "polygon(0 0, 85% 0, 50% 100%, 0 100%)" 
              }}
            ></div>
          </div>

          {/* Right Side: Text */}
          <div className="w-full md:w-[40%] p-8 md:p-12 z-20 flex flex-col justify-center h-full">
            <h1 className="text-white text-5xl font-sans mb-6 font-normal tracking-wide">Blogs</h1>
            <p className="text-gray-300 text-[15px] leading-relaxed max-w-md font-sans">
              Fuel your curiosity, realign your perspective, and <span className="font-bold text-white">unblock your mind:</span> Check out the latest blogs and always stay ahead.
            </p>
          </div>
          
        </div>
      </div>
      
      {/* Below the fold */}
      <div className="bg-[#242424] w-full border-t border-gray-800">
        <div className="max-w-[1100px] mx-auto px-6 py-20">
           <h2 className="text-3xl font-bold text-white mb-12 text-center">Latest Posts</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             <InteractiveBlogCard 
               date="September 14, 2026"
               title="Claim Your Brazil Developer Passport Badge Here!"
               description="The Developer Passport for ServiceNow's Brazil release is officially underway. Here is how you can claim your limited edition badge..."
               GraphicComponent={GraphicOne}
               link="/blogs/brazil-release"
             />
             <InteractiveBlogCard 
               date="September 15, 2026"
               title="Upgrade to a Brazil PDI: What's New?"
               description="Brazil is coming to Personal Developer Instances on September 24th! Discover the top new features to test, including SDK updates, Build Agent AI, and Studio."
               GraphicComponent={GraphicTwo}
               link="/blogs/brazil-pdi"
             />
             <InteractiveBlogCard 
               date="September 3, 2026"
               title="The Rise of Agentic Workflows in ServiceNow"
               description="Generative AI is evolving. Instead of just answering questions, Agentic AI actively executes complex, multi-step workflows on your behalf."
               GraphicComponent={GraphicThree}
               link="/blogs/agentic-workflows"
             />
           </div>
        </div>
      </div>
    </div>
  );
}
