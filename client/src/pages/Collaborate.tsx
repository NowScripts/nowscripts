import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Send, CheckCircle2, Sparkles, BookOpen, Award, ArrowRight, Code2, Globe } from 'lucide-react';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export default function Collaborate() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    linkedin: '',
    role: '',
    topicIdea: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-gray-900 font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title="Collaborate With Us - Write for NowScripts"
        description="NowScripts is growing and searching for collaborators! Are you a ServiceNow professional interested in writing content and expanding your reach? Partner with us."
        canonicalUrl="https://www.nowscripts.in/collaborate"
      />

      {/* Top Banner / Breadcrumb */}
      <div className="pt-6 pb-2 px-6 max-w-7xl mx-auto">
        <Breadcrumbs />
      </div>

      {/* Hero Section (Matching User Reference Layout) */}
      <section className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Heading and Pitch */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#111827] tracking-tight leading-[1.1] mb-6 uppercase">
              Collaborate With Us
            </h1>
            
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed font-normal mb-8">
              <strong className="text-gray-900 font-semibold">NowScripts is growing and searching for collaborators!</strong> Are you a ServiceNow professional interested in writing content looking to expand your reach?{' '}
              <a 
                href="#apply-form" 
                className="underline underline-offset-4 decoration-2 decoration-now-primary text-gray-900 font-semibold hover:text-now-primary transition-colors"
              >
                We'd like to hear from you.
              </a>
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a 
                href="#apply-form"
                className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white font-bold px-7 py-3.5 rounded-full transition-transform hover:scale-105 shadow-md text-sm"
              >
                Apply as a Contributor <ArrowRight className="w-4 h-4" />
              </a>
              <Link 
                to="/blogs"
                className="inline-flex items-center gap-2 bg-white hover:bg-gray-100 text-gray-800 border border-gray-200 font-semibold px-6 py-3.5 rounded-full transition-colors text-sm shadow-sm"
              >
                Browse Resources
              </Link>
            </div>
          </div>

          {/* Right Column: High-Tech NowScripts Collaboration Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200/80 bg-black group">
              <img 
                src="/images/collaborate-nowscripts.png" 
                alt="NowScripts ServiceNow Developer Collaboration" 
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-4 left-5 right-5 text-white/90 text-xs font-mono flex items-center justify-between">
                <span>✦ NowScripts Developer Ecosystem</span>
                <span className="text-[#ff416c] font-bold">#write-for-nowscripts</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Why Collaborate With NowScripts */}
      <section className="bg-white border-y border-gray-200/70 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-widest font-black text-now-primary mb-2 block">Why Partner With Us</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Turn Your Platform Knowledge into Community Impact</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-gray-100 flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-now-primary/10 text-now-primary flex items-center justify-center mb-6">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Global Developer Reach</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Put your guides, tips, and architectural patterns in front of thousands of active ServiceNow developers, administrators, and learners daily.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-gray-100 flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Author Recognition & Backlinks</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Every approved article features your author bio, LinkedIn profile, certifications, and portfolio badge to enhance your personal brand.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-gray-100 flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Hands-On Code Curation</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Our editorial team supports you with code testing, syntax formatting, diagrams, and publishing polish so your content shines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Topics We Are Looking For */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <span className="text-xs uppercase tracking-widest font-black text-now-primary mb-2 block">Content Focus</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-4">What Topics Can You Write About?</h2>
            <p className="text-gray-600 text-base leading-relaxed mb-6">
              We look for practical, real-world ServiceNow topics written with clear explanations, runnable script snippets, and architectural wisdom.
            </p>
            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex items-center gap-2.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Core ITSM, ITOM, HRSD, & Workplace Service Delivery
              </li>
              <li className="flex items-center gap-2.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Flow Designer, IntegrationHub & REST APIs
              </li>
              <li className="flex items-center gap-2.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Server-side Scripting & Client-callable GlideAjax
              </li>
              <li className="flex items-center gap-2.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Now Assist, GenAI & Virtual Agent in ServiceNow
              </li>
              <li className="flex items-center gap-2.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Certified System Administrator (CSA) & CAD prep guides
              </li>
            </ul>
          </div>

          {/* Form */}
          <div id="apply-form" className="lg:col-span-7 bg-white p-8 md:p-10 rounded-3xl border border-gray-200/80 shadow-lg">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Pitch Your Idea to Us</h3>
            <p className="text-sm text-gray-500 mb-6">Fill out this quick form and our editorial team will get back to you within 48 hours.</p>

            {formSubmitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center flex flex-col items-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-3" />
                <h4 className="text-xl font-bold text-emerald-900 mb-1">Thank You for Reaching Out!</h4>
                <p className="text-sm text-emerald-700 max-w-md">
                  We've received your pitch and are thrilled to collaborate with you. An editor from NowScripts will contact you soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Your Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Alex Taylor"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Email Address *</label>
                    <input 
                      type="email" 
                      required
                      placeholder="alex@company.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">LinkedIn or GitHub Profile</label>
                    <input 
                      type="text" 
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedin}
                      onChange={e => setFormData({ ...formData, linkedin: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">ServiceNow Role / Experience</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Senior Developer / CSA / CIS-ITSM"
                      value={formData.role}
                      onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Topic Idea / Outline *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Step-by-Step Guide: Implementing REST Integrations in Flow Designer"
                    value={formData.topicIdea}
                    onChange={e => setFormData({ ...formData, topicIdea: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Brief Message / Sample Links</label>
                  <textarea 
                    rows={4}
                    placeholder="Tell us a little about your experience or share links to any previous blogs/articles..."
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-now-primary/40 focus:bg-white transition-all resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md text-sm mt-2"
                >
                  Submit Collaboration Pitch <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <DarkFooterSimple />
    </div>
  );
}
