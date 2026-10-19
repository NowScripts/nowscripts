import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, ExternalLink, Users } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export default function AboutUs() {
  useEffect(() => {
    document.title = "About NowScripts - Where ServiceNow Developers Learn & Build";
  }, []);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Flat No. 101, Sri Sai Krishna Residency, H. No. 1-2-234/13, Arvind Nagar Colony, Domalguda, Himayatnagar, Hyderabad, Telangana 500029"
  )}`;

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
        "name": "About",
        "item": "https://www.nowscripts.in/about"
      }
    ]
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "NowScripts",
    "url": "https://www.nowscripts.in/",
    "logo": "https://www.nowscripts.in/images/servicenow-logo.png",
    "founder": [
      {
        "@type": "Person",
        "name": "Kanam Ramu",
        "jobTitle": "Founder",
        "sameAs": "https://www.linkedin.com/in/kanamramu581/"
      }
    ],
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Flat No. 101, Sri Sai Krishna Residency, H. No. 1-2-234/13, Arvind Nagar Colony, Domalguda",
      "addressLocality": "Himayatnagar, Hyderabad",
      "addressRegion": "Telangana",
      "postalCode": "500029",
      "addressCountry": "IN"
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-80px)] text-[#1e293b] font-sans selection:bg-[#ff4b2b]/15 selection:text-[#ff4b2b] w-full overflow-hidden">
      <SEO 
        title="About NowScripts | The ServiceNow Learning & Career Platform"
        description="Learn about NowScripts, our mission, founders, and team building practical, production-grade learning resources for ServiceNow professionals worldwide."
        canonicalUrl="https://www.nowscripts.in/about"
        schema={[
          breadcrumbSchema,
          organizationSchema,
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "About NowScripts",
            "description": "Building practical ServiceNow learning paths, production scripts, and career roadmaps.",
            "url": "https://www.nowscripts.in/about"
          }
        ]}
      />

      {/* =========================================================================
          SECTION 1: ABOUT NOWSCRIPTS (Clean centered editorial style matching Userflow)
          ========================================================================= */}
      <section className="pt-16 md:pt-24 pb-16 px-6 max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-[#1e293b] mb-10 tracking-tight text-center">
          About NowScripts
        </h1>

        <div className="space-y-6 text-[16px] sm:text-[17px] text-[#475569] leading-[1.8] font-normal">
          <p>
            NowScripts is an independent platform, based in Hyderabad, India. We build comprehensive, production-grade learning resources, interactive roadmaps, and developer accelerators for ServiceNow professionals worldwide.
          </p>

          <p>
            We simply want to build the best and most useful platform out there, and provide exceptional hands-on guidance. You get to learn directly from practitioners who design, build, and troubleshoot ServiceNow instances in real-world enterprise environments. We personally vouch for your success and practical skill mastery.
          </p>

          <p>
            We're lean, community-driven, and focused on quality engineering. We're in this for the long haul to empower developers, administrators, and architects at every step of their career.
          </p>

          <p>
            If you have questions, or if we can do anything to help you on your ServiceNow journey, please{' '}
            <Link to="/contact" className="text-[#0284c7] hover:underline font-medium">
              get in touch
            </Link>
            .
          </p>

          <p className="pt-2">
            Thank you for using NowScripts! <span role="img" aria-label="hands folded">🙏</span>
          </p>

          <p className="pt-2 text-[#334155] font-normal">
            — <a href="https://www.linkedin.com/in/kanamramu581/" target="_blank" rel="noopener noreferrer" className="text-[#0284c7] hover:underline font-semibold">Kanam Ramu</a>, founder of NowScripts
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: TEAM (Clean light background with 4 circular member portraits)
          ========================================================================= */}
      <section className="bg-[#F8FAFC] border-y border-slate-200/70 py-16 md:py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[#1e293b] mb-12 md:mb-16 tracking-tight">
            Team
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 text-center">
            
            {/* Member 1: Kanam Ramu */}
            <div className="flex flex-col items-center group">
              <div className="relative mb-4">
                <img
                  src="/images/founder.png"
                  alt="Kanam Ramu - Founder of NowScripts"
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover shadow-sm border-4 border-white transition-transform duration-200 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <h3 className="font-bold text-[#1e293b] text-lg sm:text-[19px] leading-tight">
                Kanam Ramu
              </h3>
              <p className="text-sm text-[#64748b] font-medium mt-1">
                Founder
              </p>
              <div className="flex items-center gap-2 mt-3 opacity-90 group-hover:opacity-100 transition-opacity">
                <a
                  href="https://www.linkedin.com/in/kanamramu581/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kanam Ramu on LinkedIn"
                  className="w-7 h-7 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity"
                  title="Connect on LinkedIn"
                >
                  in
                </a>
                <a
                  href="mailto:kanamram@gmail.com"
                  aria-label="Email Kanam Ramu"
                  className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-300 transition-colors"
                  title="Send Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Member 2: Balu Nagulapalli */}
            <div className="flex flex-col items-center group">
              <div className="relative mb-4">
                <img
                  src="/images/balu-nagulapalli.jpg"
                  alt="Balu Nagulapalli - Operations"
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover shadow-sm border-4 border-white transition-transform duration-200 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <h3 className="font-bold text-[#1e293b] text-lg sm:text-[19px] leading-tight">
                Balu Nagulapalli
              </h3>
              <p className="text-sm text-[#64748b] font-medium mt-1">
                Operations
              </p>
              <div className="flex items-center gap-2 mt-3 opacity-90 group-hover:opacity-100 transition-opacity">
                <a
                  href="https://www.linkedin.com/in/balu-nagulapalli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Balu Nagulapalli on LinkedIn"
                  className="w-7 h-7 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity"
                  title="Connect on LinkedIn"
                >
                  in
                </a>
                <a
                  href="mailto:balunagulapalli22@gmail.com"
                  aria-label="Email Balu Nagulapalli"
                  className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-300 transition-colors"
                  title="Send Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Member 3: Placeholder (Other member to be added later) */}
            <div className="flex flex-col items-center group">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-slate-200/80 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mb-4 transition-colors group-hover:border-slate-400">
                <Users className="w-8 h-8 text-slate-400/80" />
                <span className="text-[11px] font-semibold text-slate-500 mt-1 uppercase tracking-wider">New</span>
              </div>
              <h3 className="font-bold text-[#475569] text-lg sm:text-[19px] leading-tight">
                Team Member
              </h3>
              <p className="text-sm text-[#94a3b8] font-medium mt-1">
                Coming Soon
              </p>
              <div className="mt-3">
                <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
                  Engineering
                </span>
              </div>
            </div>

            {/* Member 4: Placeholder (Other member to be added later) */}
            <div className="flex flex-col items-center group">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-slate-200/80 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mb-4 transition-colors group-hover:border-slate-400">
                <Users className="w-8 h-8 text-slate-400/80" />
                <span className="text-[11px] font-semibold text-slate-500 mt-1 uppercase tracking-wider">New</span>
              </div>
              <h3 className="font-bold text-[#475569] text-lg sm:text-[19px] leading-tight">
                Team Member
              </h3>
              <p className="text-sm text-[#94a3b8] font-medium mt-1">
                Coming Soon
              </p>
              <div className="mt-3">
                <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
                  Content & Community
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: WHERE IS NOWSCRIPTS? (Dual-panel maps matching Userflow layout)
          ========================================================================= */}
      <section className="py-16 md:py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1e293b] mb-3 tracking-tight">
              Where is NowScripts?
            </h2>
            <p className="text-base sm:text-lg text-[#64748b] max-w-2xl mx-auto font-normal">
              We're headquartered in Hyderabad, with a growing global community of ServiceNow learners and developers.
            </p>
          </div>

          {/* Dual Map View (City View & Neighborhood HQ View) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            
            {/* Map 1: Hyderabad, India Regional View */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm flex flex-col h-[340px] sm:h-[400px]">
              {/* Map Title / View Button Bar (Matches Userflow Google Maps header) */}
              <div className="absolute top-3 left-3 z-10">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Hyderabad,+Telangana"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-sm text-xs font-semibold text-slate-800 rounded-md shadow-sm border border-slate-200 hover:bg-white hover:text-[#0284c7] transition-all"
                >
                  <span>View larger map</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Top-Right Badge */}
              <div className="absolute top-3 right-3 z-10">
                <span className="inline-flex items-center px-2.5 py-1 bg-slate-900/80 backdrop-blur-sm text-white text-[11px] font-semibold rounded-md shadow-sm">
                  Hyderabad, India
                </span>
              </div>

              {/* Embedded Map */}
              <iframe
                title="Hyderabad City Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=78.32,17.30,78.58,17.50&layer=mapnik&marker=17.4042,78.4878"
                className="w-full h-full border-0"
                loading="lazy"
              />

              {/* Center Map Pin Overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 animate-ping absolute" />
                  <MapPin className="w-8 h-8 text-[#ea4335] fill-[#ea4335] drop-shadow-md relative z-10 -translate-y-4" />
                </div>
              </div>

              {/* Bottom Attribution */}
              <div className="absolute bottom-2 left-2 z-10 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-slate-600 font-medium">
                © OpenStreetMap contributors
              </div>
            </div>

            {/* Map 2: Domalguda / Himayatnagar Street View */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm flex flex-col h-[340px] sm:h-[400px]">
              {/* Map Title / View Button Bar */}
              <div className="absolute top-3 left-3 z-10">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-sm text-xs font-semibold text-slate-800 rounded-md shadow-sm border border-slate-200 hover:bg-white hover:text-[#0284c7] transition-all"
                >
                  <span>View larger map</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Top-Right Badge */}
              <div className="absolute top-3 right-3 z-10">
                <span className="inline-flex items-center px-2.5 py-1 bg-red-600/90 backdrop-blur-sm text-white text-[11px] font-semibold rounded-md shadow-sm">
                  NowScripts HQ
                </span>
              </div>

              {/* Embedded Map */}
              <iframe
                title="Domalguda Himayatnagar HQ Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=78.4810,17.3990,78.4950,17.4095&layer=mapnik&marker=17.4042,78.4878"
                className="w-full h-full border-0"
                loading="lazy"
              />

              {/* Center Map Pin Overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 animate-ping absolute" />
                  <MapPin className="w-8 h-8 text-[#ea4335] fill-[#ea4335] drop-shadow-md relative z-10 -translate-y-4" />
                </div>
              </div>

              {/* Bottom Attribution */}
              <div className="absolute bottom-2 left-2 z-10 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-slate-600 font-medium">
                © OpenStreetMap contributors
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Footer */}
      <DarkFooterSimple />
    </div>
  );
}
