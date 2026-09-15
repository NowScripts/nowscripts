import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Roadmap } from '../../types/roadmap';
import { ArrowRight } from 'lucide-react';

const CATEGORY_STYLES: Record<string, { topBg: string; bottomBg: string; text: string; subtext: string; hoverText: string }> = {
  'Core Role-Based': {
    topBg: 'bg-white',
    bottomBg: 'bg-gradient-to-b from-white to-[#fce4d6]', // Light skin/peach tone
    text: 'text-gray-900',
    subtext: 'text-gray-500',
    hoverText: 'text-orange-700',
  },
  'Artificial Intelligence': {
    topBg: 'bg-[#2e1065]',
    bottomBg: 'bg-gradient-to-b from-[#fdf4ff] to-[#fce4d6]', // blending into skin tone
    text: 'text-white',
    subtext: 'text-purple-200',
    hoverText: 'text-orange-700',
  },
  'Implementer Paths': {
    topBg: 'bg-[#f3e8ff]',
    bottomBg: 'bg-gradient-to-b from-[#f3e8ff] to-[#fce4d6]',
    text: 'text-gray-900',
    subtext: 'text-purple-600',
    hoverText: 'text-orange-700',
  },
  'Bridging the Gap': {
    topBg: 'bg-[#064e3b]',
    bottomBg: 'bg-gradient-to-b from-[#ecfdf5] to-[#fce4d6]',
    text: 'text-white',
    subtext: 'text-emerald-200',
    hoverText: 'text-orange-700',
  },
};

interface RoadmapCardProps {
  roadmap: Roadmap;
  index: number;
}

export function RoadmapCard({ roadmap, index }: RoadmapCardProps) {
  const styles = CATEGORY_STYLES[roadmap.category] ?? CATEGORY_STYLES['Core Role-Based'];

  return (
    <Link to={`/roadmaps/${roadmap.slug}`} className="block focus:outline-none">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.03 }}
        className="relative w-full aspect-square rounded-xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 flex flex-col"
      >
        {/* Top Half (Title & Meta) */}
        <div className={`${styles.topBg} h-[45%] p-5 flex flex-col justify-start relative z-10`}>
          <div className={`text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2 ${styles.subtext}`}>
            Learning Path
            <span className="w-1 h-1 rounded-full bg-current opacity-50"></span>
            {roadmap.moduleCount} modules
          </div>
          <h3 className={`text-[19px] font-bold font-sans leading-tight ${styles.text} line-clamp-2`}>
            {roadmap.title}
          </h3>
        </div>
        
        {/* Bottom Half (Graphic) */}
        <div className={`${styles.bottomBg} h-[55%] relative flex items-center justify-center`}>
          {/* Faint Background Decorative Element */}
          <div className="absolute right-[-10px] bottom-[-20px] text-[100px] font-black text-black/[0.03] rotate-[-15deg] select-none pointer-events-none">
            ?
          </div>
          
          <img 
            src="/servicenow-logo.png" 
            alt="ServiceNow" 
            className="w-28 h-auto object-contain transition-transform duration-500 group-hover:scale-110 relative z-10" 
          />
        </div>

        {/* Hover Overlay (Details) */}
        <div className="absolute inset-0 flex flex-col justify-end p-4 z-20 pointer-events-none overflow-hidden">
          <div className="transform translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out pointer-events-auto bg-white/95 backdrop-blur-md shadow-2xl p-4 rounded-xl border border-gray-100/50">
            <p className="text-[13px] leading-relaxed mb-3 text-gray-700 line-clamp-3">
              {roadmap.description}
            </p>
            <div className={`flex items-center gap-2 font-bold text-xs ${styles.hoverText}`}>
              View Details <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
