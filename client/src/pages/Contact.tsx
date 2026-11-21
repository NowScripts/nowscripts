import React, { useState, useEffect } from 'react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Contact Us - NowScripts";
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setSubmitted(false), 5000);
    }, 600);
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.nowscripts.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Contact",
        "item": "https://www.nowscripts.in/contact"
      }
    ]
  };

  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": "Contact NowScripts",
    "description": "Get in touch with the NowScripts team for questions, feedback, partnerships, or support.",
    "url": "https://www.nowscripts.in/contact",
    "mainEntity": {
      "@type": "Organization",
      "name": "NowScripts",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Flat No. 101, Sri Sai Krishna Residency, H. No. 1-2-234/13, Arvind Nagar Colony, Domalguda",
        "addressLocality": "Himayatnagar, Hyderabad",
        "addressRegion": "Telangana",
        "postalCode": "500029",
        "addressCountry": "IN"
      },
      "email": "support@nowscripts.com"
    }
  };

  return (
    <div className="bg-[#EDEDED] min-h-[calc(100vh-80px)] text-[#222222] font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950 flex flex-col justify-between">
      <SEO 
        title="Contact Us | NowScripts"
        description="Have a question or want to collaborate? Contact the NowScripts team directly."
        canonicalUrl="https://www.nowscripts.in/contact"
        schema={[breadcrumbSchema, contactPageSchema]}
      />

      {/* Main Section */}
      <main className="flex-1 flex items-center justify-center py-16 sm:py-24 md:py-28 px-6 lg:px-12">
        <div className="w-full max-w-[1060px] grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-start">
          
          {/* =========================================================================
              LEFT COLUMN: Contact Info & Socials
              ========================================================================= */}
          <div className="flex flex-col pt-2 md:pt-4">
            <h1 className="text-4xl sm:text-5xl font-normal text-[#1A1A1A] tracking-tight mb-8">
              Contact Us
            </h1>

            <div className="text-[15px] sm:text-[16px] text-[#444444] leading-[1.7] space-y-1 mb-8">
              <p className="font-normal text-[#2A2A2A]">Our mailing address is:</p>
              <p>NowScripts, Flat No. 101, Sri Sai Krishna Residency,</p>
              <p>H. No. 1-2-234/13, Arvind Nagar Colony,</p>
              <p>Domalguda, Himayatnagar,</p>
              <p>Hyderabad, Telangana, 500029, India</p>
              <p className="pt-2 text-[#2A2A2A]">
                Email: <a href="mailto:support@nowscripts.com" className="hover:underline">support@nowscripts.com</a>
              </p>
            </div>

            {/* Social Icons (Clean minimalist glyphs matching reference) */}
            <div className="flex items-center gap-5 text-[#2A2A2A] pt-1">
              {/* Facebook */}
              <a
                href="https://facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
                aria-label="Facebook"
                title="Facebook"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.325V1.325C24 .597 23.403 0 22.675 0z"/>
                </svg>
              </a>

              {/* Twitter / X */}
              <a
                href="https://twitter.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
                aria-label="Twitter"
                title="Twitter"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.936 9.936 0 0024 4.59z"/>
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
                aria-label="Instagram"
                title="Instagram"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/nowscripts"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: Tagline & Clean Form
              ========================================================================= */}
          <div className="flex flex-col">
            <div className="text-[15px] sm:text-[16px] text-[#444444] leading-[1.4] mb-6">
              <p>Great vision without great people is irrelevant.</p>
              <p>Let's work together.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Field 1: Name */}
              <div>
                <input
                  type="text"
                  required
                  placeholder="Enter your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-[#D5D5D5] rounded-none px-4 py-3 text-[14px] sm:text-[15px] text-[#222222] placeholder:text-[#999999] focus:outline-none focus:border-[#888888] transition-colors"
                />
              </div>

              {/* Field 2: Email */}
              <div>
                <input
                  type="email"
                  required
                  placeholder="Enter a valid email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-[#D5D5D5] rounded-none px-4 py-3 text-[14px] sm:text-[15px] text-[#222222] placeholder:text-[#999999] focus:outline-none focus:border-[#888888] transition-colors"
                />
              </div>

              {/* Field 3: Message */}
              <div>
                <textarea
                  required
                  rows={5}
                  placeholder="Enter your message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white border border-[#D5D5D5] rounded-none px-4 py-3 text-[14px] sm:text-[15px] text-[#222222] placeholder:text-[#999999] focus:outline-none focus:border-[#888888] transition-colors resize-y min-h-[130px]"
                />
              </div>

              {/* Field 4: Submit Button (warm tan/sand color matching reference) */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#D4BA85] hover:bg-[#C9AD78] active:bg-[#BEA16C] text-[#2A2314] px-9 py-2.5 text-[14px] font-normal tracking-wide transition-colors disabled:opacity-70 rounded-none shadow-none"
                >
                  {isSubmitting ? 'sending...' : 'submit'}
                </button>
              </div>

              {/* Success Notification */}
              {submitted && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm animate-in fade-in duration-200">
                  Thank you! Your message has been received. We will get back to you shortly.
                </div>
              )}
            </form>
          </div>

        </div>
      </main>

      {/* Footer */}
      <DarkFooterSimple />
    </div>
  );
}
