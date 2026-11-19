import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, HelpCircle, Search, Mail, BookOpen, AlertCircle, ChevronRight, User, Settings, CreditCard, Rocket, MessageSquare, MapPin, Phone, Send, Zap, Target } from 'lucide-react';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import Support from './Support';

function PageLayout({ title, description, icon, lastUpdated, canonicalUrl, schema, children }: { title: string, description: string, icon: React.ReactNode, lastUpdated?: string, canonicalUrl?: string, schema?: any[], children: React.ReactNode }) {
  React.useEffect(() => {
    document.title = `${title} - NowScripts`;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20 font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      {canonicalUrl && (
        <SEO 
          title={`${title} | NowScripts`}
          description={description}
          canonicalUrl={canonicalUrl}
          schema={schema}
        />
      )}
      {/* Premium Header Banner */}
      <div className="bg-white border-b border-gray-200/60 pt-6 pb-16 px-6 relative overflow-hidden">
        <div className="max-w-5xl mx-auto mb-8">
          <Breadcrumbs />
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF338D] via-[#C557F8] to-[#4353ED]"></div>
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-96 h-96 bg-[#C557F8]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/3 w-96 h-96 bg-[#4353ED]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex-1">
            <div className="inline-flex items-center justify-center p-3 bg-gray-50 border border-gray-100 rounded-xl text-black shadow-sm mb-6">
              {icon}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif text-black tracking-tight mb-4 leading-tight">{title}</h1>
            <p className="text-lg text-gray-500 max-w-2xl leading-relaxed">{description}</p>
          </div>
          {lastUpdated && (
            <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-sm font-medium text-gray-500">
              Last updated: {lastUpdated}
            </div>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        {children}
      </div>
      
      <DarkFooterSimple />
    </div>
  );
}

export function HelpCenter() {
  return <Support />;
}

const LegalContent = ({ children, navigation }: { children: React.ReactNode, navigation?: string[] }) => (
  <div className="flex flex-col lg:flex-row gap-12 relative">
    <div className="w-full lg:w-64 flex-shrink-0">
      <div className="lg:sticky lg:top-28 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Navigation</h4>
        <nav className="flex gap-4 overflow-x-auto text-sm font-medium lg:block lg:space-y-3" aria-label="Page sections">
          {(navigation ?? ["Introduction", "User Accounts", "Use of Service", "Data & Privacy", "Contact Us"]).map((label, index) => (
            <a key={label} href={`#${index + 1}`} className={`block shrink-0 whitespace-nowrap transition-colors ${index === 0 ? "text-black" : "text-gray-500"} hover:text-[#C557F8]`}>
              {index + 1}. {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
    
    <div className="flex-1 bg-white p-6 sm:p-10 md:p-14 rounded-3xl border border-gray-100 shadow-sm max-w-none [&>h2]:mt-10 [&>h2]:mb-4 [&>h2]:scroll-mt-28 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2]:font-serif [&>h2:first-child]:mt-0 [&>p]:mb-5 [&>p]:leading-8 [&>p]:text-gray-600 [&>ul]:mb-6 [&>ul]:list-disc [&>ul]:space-y-2 [&>ul]:pl-6 [&>li]:text-gray-600">
      {children}
    </div>
  </div>
);

export { default as Terms } from './Terms';

export { default as Privacy } from './Privacy';

export { default as HowItWorks } from './HowItWorks';

export { default as Contact } from './Contact';

