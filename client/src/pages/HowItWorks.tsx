import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  FileText, 
  Search, 
  Terminal, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  BookOpen, 
  Settings, 
  Shield, 
  AlertCircle, 
  Zap, 
  Award, 
  MessageSquare, 
  HelpCircle 
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { createBreadcrumbSchema } from '../utils/schemaHelper';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { useAuth } from '../contexts/Auth';
import { useAuthModal } from '../contexts/AuthModalContext';

interface StepData {
  id: string;
  label: string;
  icon: React.ElementType;
  heading: string;
  paragraph1: string;
  paragraph2: string;
  highlights: string[];
  primaryBtnText: string;
  primaryBtnAction: 'register' | 'roadmaps' | 'paths' | 'projects' | 'interview';
  primaryBtnUrl?: string;
  secondaryBtnText: string;
  secondaryBtnUrl: string;
}

const STEPS: StepData[] = [
  {
    id: 'create-account',
    label: 'Create Account',
    icon: User,
    heading: 'How to create account?',
    paragraph1:
      'Getting started with NowScripts takes less than thirty seconds. Create your free account using your email or Google Single Sign-On to instantly unlock all learning roadmaps, chapter lessons, interactive quizzes, and project blueprints.',
    paragraph2:
      'Your account automatically syncs your reading progress across devices, tracks completed modules across CSA, CAD, and ITOM specializations, and allows you to bookmark high-frequency interview questions and code templates for later review.',
    highlights: [
      '100% Free Lifetime Access — No subscription paywalls',
      'Automatic Progress & Bookmark Synchronization across all tracks',
      'No Credit Card or Corporate License Required to start'
    ],
    primaryBtnText: 'CREATE ACCOUNT',
    primaryBtnAction: 'register',
    secondaryBtnText: 'LEARN MORE',
    secondaryBtnUrl: '/learn'
  },
  {
    id: 'choose-track',
    label: 'Choose Your Track',
    icon: FileText,
    heading: 'How to choose your career track?',
    paragraph1:
      'Select a specialized roadmap tailored directly to your career aspirations—ServiceNow Certified System Administrator (CSA), Certified Application Developer (CAD), or ITOM Implementation Specialist. Jumping straight into advanced scripting before mastering the core platform is the #1 mistake self-taught learners make.',
    paragraph2:
      'Each track includes official 2026 blueprint breakdowns, core configuration guidelines, table schema design patterns, and step-by-step guidance on setting up a free ServiceNow Personal Developer Instance (PDI) so you can build and practice without constraints.',
    highlights: [
      'Official 2026 Blueprint Coverage for CSA, CAD, and CMDB/CSDM',
      'Structured 4-Week Study Plans with cut-score exam insights',
      'Step-by-step PDI setup, hibernation management, and update sets'
    ],
    primaryBtnText: 'EXPLORE ALL PATHS',
    primaryBtnAction: 'paths',
    primaryBtnUrl: '/paths',
    secondaryBtnText: 'EXAM BLUEPRINTS',
    secondaryBtnUrl: '/blogs'
  },
  {
    id: 'build-projects',
    label: 'Build & Practice',
    icon: Terminal,
    heading: 'How to build real portfolio projects?',
    paragraph1:
      'Theory alone will never convince enterprise hiring managers. NowScripts provides 80+ production-grade project blueprints spanning MID Server setup, horizontal IP Discovery, IRE identification rules, and Flow Designer automation.',
    paragraph2:
      'You build, configure, and troubleshoot directly in your Personal Developer Instance. Each project contains architecture diagrams, step-by-step instructions, runnable scripts, verification queries, and ready-to-use resume bullet points that prove practical competency.',
    highlights: [
      '80+ End-to-End Enterprise Project Blueprints with runnable configs',
      'Hands-on MID Server, Discovery, and Service Mapping labs',
      'Portfolio documentation templates to showcase on LinkedIn & GitHub'
    ],
    primaryBtnText: 'EXPLORE ALL PATHS',
    primaryBtnAction: 'paths',
    primaryBtnUrl: '/paths',
    secondaryBtnText: 'ITOM LABS',
    secondaryBtnUrl: '/learn'
  },
  {
    id: 'ace-interview',
    label: 'Ace the Interview',
    icon: Search,
    heading: 'How to ace technical interviews with AI?',
    paragraph1:
      'Knowing ServiceNow is only half the journey; communicating your solutions effectively under pressure is what actually lands the job offer. Our AI Interview Assistant simulates realistic enterprise technical screenings with live grading.',
    paragraph2:
      'Practice scenario-based questions drawn from real interviews at top consulting firms and enterprises. Receive instant scoring on technical accuracy, depth, architectural trade-offs, and STAR-method communication structure.',
    highlights: [
      'Realistic Situational & Architectural Interview Scenarios',
      'Instant AI evaluation with scoring & STAR-method model answers',
      '500+ Community-Verified ServiceNow Interview Questions'
    ],
    primaryBtnText: 'START AI INTERVIEW',
    primaryBtnAction: 'interview',
    primaryBtnUrl: '/ai-interview',
    secondaryBtnText: 'INTERVIEW PREP',
    secondaryBtnUrl: '/interview-prep'
  }
];

export default function HowItWorks() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const activeStep = STEPS[activeStepIndex];
  const { isAuthenticated } = useAuth();
  const { openModal } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "How It Works - NowScripts | The ServiceNow Developer Blueprint";
    window.scrollTo(0, 0);
  }, []);

  const handlePrimaryClick = () => {
    if (activeStep.primaryBtnAction === 'register') {
      if (isAuthenticated) {
        navigate('/paths');
      } else {
        openModal('signup');
      }
    } else if (activeStep.primaryBtnUrl) {
      navigate(activeStep.primaryBtnUrl);
    }
  };

  return (
    <div className="bg-white min-h-screen font-sans text-stone-800 selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="How It Works | NowScripts"
        description="Discover how NowScripts guides you from foundational ServiceNow platform administration to enterprise architecture, hands-on ITOM projects, and career success."
        canonicalUrl="https://www.nowscripts.in/how-it-works"
        schema={[
          createBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "How It Works", url: "/how-it-works" }
          ])
        ]}
      />

      {/* =========================================================================
          HERO HEADER (Matching Reference Screenshot: Centered with Orange Underline)
          ========================================================================= */}
      <section className="pt-16 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          
          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl md:text-[54px] font-normal text-stone-900 tracking-tight leading-tight mb-4">
            How it Works?
          </h1>

          {/* Orange Accent Underline Bar (Matching Screenshot) */}
          <div className="w-16 h-1 bg-[#ff4b2b] rounded-full mx-auto mb-6" />

          {/* Subtitle */}
          <p className="text-stone-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal">
            Discover how NowScripts guides you from foundational platform administration to enterprise architecture, hands-on ITOM projects, and career success.
          </p>

        </div>
      </section>

      {/* =========================================================================
          MAIN INTERACTIVE STEPPER (Two Columns Matching Reference Screenshot)
          ========================================================================= */}
      <section className="pb-20 sm:pb-28 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-start">
            
            {/* ---------------------------------------------------------------------
                LEFT COLUMN: Vertical Step Switcher Tabs (Matching Screenshot)
                --------------------------------------------------------------------- */}
            <div className="md:col-span-4 flex flex-row md:flex-col justify-center md:justify-start gap-6 md:gap-10 border-b md:border-b-0 md:border-r border-stone-100 pb-8 md:pb-0 md:pr-8 overflow-x-auto">
              {STEPS.map((step, idx) => {
                const IconComponent = step.icon;
                const isActive = idx === activeStepIndex;

                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveStepIndex(idx)}
                    className="flex flex-col items-center group text-center focus:outline-none transition-all shrink-0 cursor-pointer"
                  >
                    {/* Circular Icon Container */}
                    <div 
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
                        isActive 
                          ? 'bg-stone-900 text-white shadow-sm ring-4 ring-stone-100' 
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 group-hover:scale-105'
                      }`}
                    >
                      <IconComponent className="w-5 h-5 transition-transform" />
                    </div>

                    {/* Step Title Label */}
                    <span 
                      className={`text-xs sm:text-sm font-semibold mt-3 transition-colors ${
                        isActive 
                          ? 'text-stone-900' 
                          : 'text-stone-500 group-hover:text-stone-800'
                      }`}
                    >
                      {step.label}
                    </span>

                    {/* Active Orange Underline Bar (Matching Screenshot) */}
                    {isActive ? (
                      <div className="w-12 h-0.5 bg-[#ff4b2b] rounded-full mt-2 transition-all" />
                    ) : (
                      <div className="w-12 h-0.5 bg-transparent mt-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* ---------------------------------------------------------------------
                RIGHT COLUMN: Detailed Step Explanation & Actions (Matching Screenshot)
                --------------------------------------------------------------------- */}
            <div className="md:col-span-8 flex flex-col justify-start">
              
              {/* Step Detail Heading */}
              <h2 className="text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight mb-6">
                {activeStep.heading}
              </h2>

              {/* Step Paragraphs */}
              <div className="space-y-4 text-stone-600 text-sm sm:text-base leading-[1.85] font-normal mb-8">
                <p>{activeStep.paragraph1}</p>
                <p>{activeStep.paragraph2}</p>
              </div>

              {/* Step Highlights Checklist */}
              <div className="bg-[#FAF9F5] border border-stone-200/80 rounded-2xl p-5 sm:p-6 mb-10">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-3">
                  Key Takeaways
                </span>
                <ul className="space-y-2.5">
                  {activeStep.highlights.map((highlight, hIdx) => (
                    <li key={hIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700">
                      <CheckCircle2 className="w-4 h-4 text-[#ff4b2b] mt-0.5 shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons (Matching Screenshot Bottom Row) */}
              <div className="flex flex-wrap items-center gap-3.5">
                {/* Primary Button (Solid Orange Pill) */}
                <button
                  onClick={handlePrimaryClick}
                  className="px-8 py-3 rounded-full bg-[#ff4b2b] hover:bg-[#ea3e1e] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  {activeStep.primaryBtnText}
                </button>

                {/* Secondary Button (Outlined Pill) */}
                <Link
                  to={activeStep.secondaryBtnUrl}
                  className="px-8 py-3 rounded-full bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all active:scale-95"
                >
                  {activeStep.secondaryBtnText}
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          FOUNDER CREDIBILITY & REAL-WORLD PHILOSOPHY
          ========================================================================= */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FAF9F5] border-t border-stone-200/70">
        <div className="max-w-4xl mx-auto">
          
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200/80 shadow-xs mb-14">
            <h3 className="text-xl sm:text-2xl font-bold text-stone-900 mb-3 tracking-tight">
              Built for the real world
            </h3>
            <p className="text-stone-600 text-base sm:text-lg leading-relaxed italic">
              "I built NowScripts because I've gone through the ServiceNow learning curve myself. I know exactly how overwhelming the official documentation can be, which concepts actually come up in technical interviews, and what it takes to succeed on real enterprise implementations."
            </p>
            <p className="text-stone-900 font-bold mt-5 text-sm sm:text-base">
              — Kanam Ramu, Founder of NowScripts
            </p>
          </div>

          {/* Audience Specific Paths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
            
            {/* For Students & Career Switchers */}
            <div className="bg-white p-7 sm:p-8 rounded-2xl border border-stone-200/80 shadow-2xs">
              <div className="w-10 h-10 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center mb-5">
                <BookOpen className="w-5 h-5" />
              </div>
              <h4 className="text-xl font-bold text-stone-900 mb-2">For Beginners & Students</h4>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                If you are early in your tech journey, ServiceNow can feel intimidating. We guide you step-by-step from platform fundamentals to CSA certification, helping you avoid the trap of jumping into advanced scripting before mastering core configuration.
              </p>
            </div>

            {/* For Working Professionals */}
            <div className="bg-white p-7 sm:p-8 rounded-2xl border border-stone-200/80 shadow-2xs">
              <div className="w-10 h-10 bg-purple-50 text-purple-700 rounded-xl flex items-center justify-center mb-5">
                <Settings className="w-5 h-5" />
              </div>
              <h4 className="text-xl font-bold text-stone-900 mb-2">For Working Professionals</h4>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                If you are pivoting from another IT domain, your time is valuable. Our modules cut through the noise and focus strictly on what is asked in enterprise technical interviews and used on real production engagements.
              </p>
            </div>

          </div>

          {/* Final Call to Action */}
          <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#ff4b2b]/15 rounded-full blur-3xl pointer-events-none" />
            <h3 className="text-2xl sm:text-3xl font-bold mb-3 tracking-tight">
              Ready to Accelerate Your ServiceNow Career?
            </h3>
            <p className="text-stone-300 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Join thousands of developers mastering ServiceNow through structured learning, hands-on ITOM projects, and AI-powered interview practice.
            </p>
            <Link 
              to="/learn"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#ff4b2b] hover:bg-[#ea3e1e] text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <span>Start Learning for Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* Page Footer */}
      <DarkFooterSimple />
    </div>
  );
}
