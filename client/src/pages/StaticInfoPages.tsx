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
    <div className="bg-[#F8FAFC] min-h-screen pb-20 font-sans selection:bg-black selection:text-white">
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

export function HowItWorks() {
  return (
    <PageLayout 
      title="How it Works" 
      description="Your journey to mastering ServiceNow starts here. Discover how our platform accelerates your career."
      icon={<Rocket size={28} strokeWidth={2} />}
    >
      {/* Credibility Line */}
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm mb-12">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-black mb-3">Built for the real world</h2>
            <p className="text-gray-600 text-lg leading-relaxed italic">
              "I built NowScripts because I've gone through the ServiceNow learning curve myself. I know exactly how overwhelming the official documentation can be, which concepts actually come up in technical interviews, and what it takes to succeed on real enterprise projects."
            </p>
            <p className="text-gray-900 font-bold mt-4">— Kanam Ramu, Founder</p>
          </div>
        </div>
      </div>

      {/* Deepened 4 Steps */}
      <div className="space-y-8 mb-16">
        <h2 className="text-3xl font-bold text-black mb-6 px-2">The Learning Blueprint</h2>
        {[
          {
            step: "01",
            title: "Choose Your Path",
            desc: "Select a specialized roadmap tailored to your career goals—Admin, Developer, or Architect. Jumping straight into scripting without understanding the fundamentals first is the most common mistake self-taught learners make; a structured path saves time and builds concepts that actually stick.",
            icon: <Target className="w-8 h-8 text-[#FF338D]" />
          },
          {
            step: "02",
            title: "Learn & Practice",
            desc: "Dive into comprehensive modules that respect your time. We skip the rarely-used filler and focus entirely on the core concepts and real-world configurations that you will actually use on the job.",
            icon: <BookOpen className="w-8 h-8 text-[#C557F8]" />
          },
          {
            step: "03",
            title: "Build Real Projects",
            desc: "Apply your knowledge by building end-to-end ServiceNow applications. Theory alone won't pass a technical interview—hiring managers want to see that you've navigated the platform, built integrations, and solved real business problems.",
            icon: <Zap className="w-8 h-8 text-[#4353ED]" />
          },
          {
            step: "04",
            title: "Ace the Interview",
            desc: "Use our AI-powered interview prep to practice real-world scenarios. Knowing ServiceNow is only half the battle; knowing how to clearly communicate your solutions to an interviewer is what actually gets you the offer.",
            icon: <MessageSquare className="w-8 h-8 text-black" />
          }
        ].map((item, i) => (
          <div key={i} className="flex flex-col md:flex-row gap-8 items-start bg-white p-8 md:p-10 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex-shrink-0 w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center relative">
              <span className="absolute -top-3 -left-3 text-sm font-black text-white bg-black w-8 h-8 rounded-full flex items-center justify-center shadow-lg">{item.step}</span>
              {item.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-black mb-3">{item.title}</h3>
              <p className="text-gray-600 text-[17px] leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Audience Aware Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-black mb-8 px-2">Whether You're Starting Out or Switching In</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6">
              <User className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-black mb-4">For IT Students</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              If you're early in your career, the ServiceNow ecosystem can feel like a maze. We focus on building a remarkably strong foundation before your first job. We help you understand what a ServiceNow career actually looks like and prevent the common trap of jumping into advanced scripting before you understand platform administration.
            </p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-6">
              <Settings className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-black mb-4">For Working Professionals</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              If you're pivoting from another IT domain, you don't have time to waste. Our structured learning respects your limited time by cutting through the noise. We focus strictly on what's actually asked in enterprise interviews and used in real production environments, rather than attempting to cover every obscure feature the platform offers.
            </p>
          </div>
        </div>
      </div>

      {/* Honesty & Curation Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <HelpCircle className="w-6 h-6 text-[#FF338D]" />
            <h3 className="text-2xl font-bold">Can you learn this on your own?</h3>
          </div>
          <p className="text-gray-300 text-lg leading-relaxed mb-4">
            Honestly? Yes, you can. The official docs are free. But self-study is often much slower because it suffers from a lack of structure:
          </p>
          <ul className="space-y-3 text-gray-300 text-lg">
            <li className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-[#FF338D] mt-1 flex-shrink-0" />
              <span>Studying from too many scattered, outdated sources.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-[#FF338D] mt-1 flex-shrink-0" />
              <span>Not knowing the correct sequence to learn concepts.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-[#FF338D] mt-1 flex-shrink-0" />
              <span>Spending weeks on rarely-used topics instead of core configuration.</span>
            </li>
          </ul>
          <p className="text-gray-300 text-lg leading-relaxed mt-4">
            NowScripts is the structured, time-saving solution to these exact problems.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-[#4353ED]" />
            <h3 className="text-2xl font-bold text-black">Learn What Actually Matters</h3>
          </div>
          <p className="text-gray-600 text-lg leading-relaxed">
            ServiceNow has thousands of APIs, GlideRecord methods, and obscure UI configurations. But in reality, only a specific subset of these are commonly used in daily enterprise projects and frequently asked in technical interviews.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed mt-4">
            Our content curation acts as a filter. We prioritize the high-value, high-frequency topics so that when you sit down for an interview, you're discussing the exact concepts the hiring manager deals with every day.
          </p>
        </div>
      </div>

      <div className="mt-20 bg-gradient-to-r from-[#FF338D] via-[#C557F8] to-[#4353ED] p-1 rounded-3xl">
        <div className="bg-white rounded-[22px] p-12 text-center">
          <h2 className="text-3xl font-bold text-black mb-4">Ready to accelerate your career?</h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto mb-8">Join thousands of developers who are building their future with NowScripts.</p>
          <Link to="/learn" className="inline-block bg-black text-white px-10 py-4 rounded-full font-bold hover:scale-105 transition-transform shadow-xl text-lg">
            Start Learning for Free
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}

export { default as Contact } from './Contact';

