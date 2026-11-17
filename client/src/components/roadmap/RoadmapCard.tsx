import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Roadmap } from '../../types/roadmap';
import { OdinBadge } from './OdinBadge';

interface RoadmapCardProps {
  roadmap: Roadmap;
  index: number;
}

export function RoadmapCard({ roadmap, index }: RoadmapCardProps) {
  // Determine badge type
  const getBadgeType = (cat: string, id: string) => {
    if (id.includes('system-admin')) return 'system-administrator';
    if (id.includes('developer')) return 'developer';
    if (cat.includes('Intelligence') || id.includes('ai')) return 'ai';
    if (id.includes('platform-owner')) return 'platform';
    if (cat.includes('Bridging') || id.includes('bridging')) return 'bridging';
    return 'implementer';
  };

  const badgeType = getBadgeType(roadmap.category, roadmap.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.3) }}
      className="bg-white dark:bg-[#171717] shadow-sm rounded-lg border border-gray-200 dark:border-[#303030] flex flex-col justify-between hover:shadow-md hover:border-gray-400 dark:hover:border-[#737373] transition-all p-8 relative"
    >
      {/* Top Badge & Header */}
      <div className="flex flex-col items-center">
        <OdinBadge type={badgeType} size={84} />

        {/* Metadata Row */}
        <div className="w-full flex items-center justify-between pt-6 pb-3 border-b border-gray-100 dark:border-[#303030]">
          <span className="text-[12px] font-semibold text-gray-500 dark:text-[#A3A3A3] uppercase tracking-widest">
            PATH
          </span>
          <span className="text-[13px] font-medium text-gray-500 dark:text-[#A3A3A3]">
            {roadmap.moduleCount} Courses
          </span>
        </div>
      </div>

      {/* Body Content */}
      <div className="pt-4 flex-grow flex flex-col justify-start">
        <h2 className="text-xl font-medium text-gray-800 dark:text-[#F5F5F5] pb-3 hover:text-gray-900 dark:hover:text-white line-clamp-2 min-h-[3.5rem]">
          <Link to={`/paths/${roadmap.slug}`} className="hover:underline">
            {roadmap.title}
          </Link>
        </h2>
        <p className="text-gray-600 dark:text-[#A3A3A3] text-sm leading-relaxed mb-6 line-clamp-4 flex-grow">
          {roadmap.description}
        </p>
      </div>

      {/* Footer Action Button */}
      <div className="pt-2 flex justify-start">
        <Link
          to={`/paths/${roadmap.slug}`}
          className="inline-flex items-center justify-center px-10 sm:px-12 py-2.5 rounded text-sm font-semibold bg-[#2b3544] hover:bg-[#1f2937] dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] transition-colors shadow-sm"
        >
          Explore
        </Link>
      </div>
    </motion.div>
  );
}
