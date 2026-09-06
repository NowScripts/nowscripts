import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Roadmap } from '../../types/roadmap';

// ─── Category accent colours ────────────────────────────────────────────────
const CATEGORY_STYLES: Record<string, { bg: string; pill: string; accent: string; iconFill: string }> = {
  'Core Role-Based': {
    bg: 'bg-[#f0f4ff]', // light blue
    pill: 'bg-blue-600',
    accent: 'group-hover:text-blue-600',
    iconFill: '#3b82f6',
  },
  'Artificial Intelligence': {
    bg: 'bg-[#f5f3ff]', // light purple
    pill: 'bg-purple-600',
    accent: 'group-hover:text-purple-600',
    iconFill: '#8b5cf6',
  },
  'Implementer Paths': {
    bg: 'bg-[#ecfdf5]', // light emerald
    pill: 'bg-emerald-600',
    accent: 'group-hover:text-emerald-600',
    iconFill: '#10b981',
  },
  'Bridging the Gap': {
    bg: 'bg-[#fff7ed]', // light orange
    pill: 'bg-orange-600',
    accent: 'group-hover:text-orange-600',
    iconFill: '#f97316',
  },
};

interface RoadmapCardProps {
  roadmap: Roadmap;
  index: number;
}

export function RoadmapCard({ roadmap, index }: RoadmapCardProps) {
  const styles = CATEGORY_STYLES[roadmap.category] ?? CATEGORY_STYLES['Implementer Paths'];

  return (
    <Link to={`/roadmaps/${roadmap.slug}`} className="block group focus:outline-none rounded-2xl h-full">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.03 }}
        whileHover={{ y: -4, transition: { duration: 0.15 } }}
        className="flex flex-col h-full bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200"
      >
        {/* Top Cover Section */}
        <div className={`relative h-[150px] w-full ${styles.bg} flex items-center justify-center overflow-hidden`}>
          <div className={`absolute top-3 left-3 px-3 py-1 text-[9px] font-black tracking-widest text-white uppercase rounded-full ${styles.pill}`}>
            LEARNING PATH
          </div>
          
          {/* Generic Abstract Graphic */}
          <div className="relative z-10 opacity-90 transform group-hover:scale-105 transition-transform duration-300">
            <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="30" fill="white" stroke={styles.iconFill} strokeWidth="4" />
              <rect x="35" y="35" width="30" height="30" rx="4" fill={styles.iconFill} />
              <circle cx="70" cy="30" r="6" fill="#111827" />
              <path d="M20 70 L30 80 M80 20 L70 30" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          
          {/* Background decorative waves */}
          <svg className="absolute bottom-0 right-0 opacity-20 pointer-events-none" width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M100 100 C150 50 200 80 250 20 V100 Z" fill={styles.iconFill} />
          </svg>
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-1 p-5 md:p-6 bg-white">
          <h3 className={`font-bold text-[19px] text-gray-900 leading-tight mb-3 line-clamp-2 transition-colors min-h-[48px] ${styles.accent}`}>
            {roadmap.title}
          </h3>

          <p className="text-[14px] text-gray-600 leading-relaxed line-clamp-3 mb-5 flex-1">
            {roadmap.description}
          </p>

          <div className="text-[13px] font-bold text-gray-900 mb-4">
            Learning Path <span className="mx-1 font-normal text-gray-400">|</span> {roadmap.moduleCount} modules
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end items-center mt-auto">
            <span className={`text-[13px] font-bold text-gray-800 transition-colors ${styles.accent}`}>
              View Details
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
