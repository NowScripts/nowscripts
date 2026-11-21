import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { ChevronLeft } from 'lucide-react';
import { SEO } from '../components/SEO';

export default function CareerDetail() {
  const { id } = useParams();

  useEffect(() => {
    document.title = "Career Details - NowScripts";
    window.scrollTo(0, 0);
  }, [id]);

  if (id === 'servicenow-sme') {
    return (
      <div className="min-h-screen bg-[#F7F9FC] font-sans text-[#333333] flex flex-col justify-between">
        <SEO 
          title="Role Currently Unavailable | Careers | NowScripts"
          description="The ServiceNow Subject Matter Expert position is currently being updated and is not accepting applications right now."
          noindex={true}
        />
        <div className="max-w-md mx-auto px-6 pt-36 md:pt-44 pb-20 text-center">
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h1 className="text-2xl font-bold text-[#0B2538] mb-2">Role Currently Unavailable</h1>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              The <strong>ServiceNow SME</strong> position is currently being updated and is not accepting applications right now. Please check back later.
            </p>
            <Link 
              to="/careers" 
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B2538] hover:bg-black text-white rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Careers</span>
            </Link>
          </div>
        </div>
        <DarkFooterSimple />
      </div>
    );
  }

  const roleTitle = id ? id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Career Opening";

  return (
    <div className="min-h-screen bg-white font-sans text-[#333333]">
      <SEO 
        title={`${roleTitle} | Careers | NowScripts`}
        description={`Join NowScripts as a ${roleTitle}. Help us build the ultimate learning platform and developer roadmap for the ServiceNow ecosystem.`}
        canonicalUrl={`https://www.nowscripts.in/careers/${id}`}
      />
      {/* Intro Section */}
      <div className="max-w-4xl mx-auto px-6 pt-32 md:pt-40 pb-12 md:pb-16 text-center border-b border-gray-100">
        <div className="flex justify-center mb-6">
          <Link to="/careers" className="inline-flex items-center text-[#FF5A5F] hover:text-[#E82C45] font-medium text-sm transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Careers
          </Link>
        </div>
        <h1 className="text-3xl md:text-5xl font-black mb-6 text-[#0B2538] capitalize tracking-tight">
          {id ? id.replace(/-/g, ' ') : "Software Engineer, Intern"}
        </h1>
        <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Join us in building the ultimate platform to master ServiceNow, build real projects, and prepare for interviews.
        </p>
      </div>

      {/* 2-Column Section */}
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16 flex flex-col md:flex-row gap-12 md:gap-20">
        {/* Left Sidebar (Quick Facts) */}
        <div className="w-full md:w-1/3 flex flex-col gap-10">
          <div>
            <h3 className="font-bold text-lg mb-3 text-[#0B2538]">Team</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Content & Education
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3 text-[#0B2538]">Job Type</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Full-Time / Contract
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3 text-[#0B2538]">Location</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Remote
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3 text-[#0B2538]">Role</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Subject Matter Expert
            </p>
          </div>
          <Link 
            to={`/careers/${id}/apply`}
            className="bg-[#FF5A5F] hover:bg-[#E82C45] text-white text-center font-bold py-3 px-8 rounded shadow-sm transition-colors text-sm w-full block"
          >
            Apply Now
          </Link>
        </div>

        {/* Right Content */}
        <div className="w-full md:w-2/3">
          <div className="text-[#333333] text-sm space-y-8 leading-relaxed mb-10">
            
            <section>
              <h2 className="text-xl font-bold mb-3 text-[#0B2538]">Who we are</h2>
              <h3 className="text-md font-bold mb-2">About NowScripts</h3>
              <p className="text-gray-600 mb-4">
                NowScripts is an interactive educational platform for ServiceNow professionals. Thousands of developers, administrators, and architects use NowScripts to practice on real-world simulators, build enterprise projects, and ace their certifications. Our mission is to democratize ServiceNow education and put high-quality, hands-on learning within everyone's reach.
              </p>
            </section>

            <section>
              <h3 className="text-md font-bold mb-2">About the team</h3>
              <p className="text-gray-600 mb-4">
                Our Content & Education team is responsible for crafting the technical labs, interview scenarios, and coursework that thousands of learners rely on to build their careers. You will be working alongside passionate developers to turn complex ServiceNow concepts into digestible, hands-on learning experiences.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3 text-[#0B2538]">What you'll do</h2>
              <p className="text-gray-600 mb-4">
                As a ServiceNow Subject Matter Expert (SME), you will be the technical brain behind our courses and practice labs. You will design real-world business requirements and build the solution guides for them. You'll ensure our content is technically accurate, follows ServiceNow best practices, and truly prepares learners for their exams and jobs.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3 text-[#0B2538]">Responsibilities</h2>
              <ul className="list-disc pl-5 text-gray-600 space-y-2 marker:text-[#FF5A5F]">
                <li>Design and develop hands-on practice labs and project scenarios for ServiceNow developers.</li>
                <li>Write clear, technically accurate solution guides and explanations for complex platform features.</li>
                <li>Review and validate AI-generated content and interview questions for technical accuracy.</li>
                <li>Stay up to date with the latest ServiceNow releases and ensure our platform reflects modern best practices.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3 text-[#0B2538]">Who you are</h2>
              <p className="text-gray-600 mb-4">
                We're looking for a highly skilled ServiceNow developer who loves mentoring, writing, and explaining technical concepts clearly to others.
              </p>
              
              <h3 className="text-md font-bold mb-2 mt-4">Minimum requirements</h3>
              <ul className="list-disc pl-5 text-gray-600 space-y-2 marker:text-[#FF5A5F]">
                <li><strong>Certifications:</strong> Must be certified in both CSA (Certified System Administrator) and CAD (Certified Application Developer).</li>
                <li><strong>Technical Skills:</strong> Exceptional proficiency in Flow Designer, Integrations (REST/SOAP), Client Scripts, Business Rules, and Script Includes.</li>
                <li>Strong written communication skills with the ability to explain complex technical solutions simply.</li>
                <li>Ability to work independently and manage content creation pipelines.</li>
              </ul>

              <h3 className="text-md font-bold mb-2 mt-6">Preferred qualifications</h3>
              <ul className="list-disc pl-5 text-gray-600 space-y-2 marker:text-[#FF5A5F]">
                <li>Experience mentoring junior developers or teaching technical courses.</li>
                <li>Additional mainline certifications (CIS-ITSM, CIS-HR, CTA).</li>
                <li>Familiarity with Service Portal and UI Builder (UIB).</li>
              </ul>
            </section>

          </div>
          
          <Link 
            to={`/careers/${id}/apply`}
            className="bg-[#FF5A5F] hover:bg-[#E82C45] text-white text-center font-bold py-3 px-8 rounded shadow-sm transition-colors text-sm w-full md:w-auto inline-block mt-4"
          >
            Apply Now
          </Link>
        </div>
      </div>

      {/* Similar Openings - HIDDEN (Only 1 role currently open) 
      <div className="bg-[#FAFAFA] py-16 md:py-24 border-t border-gray-100">
          ...
      </div> 
      */}
      
      <DarkFooterSimple />
    </div>
  );
}
