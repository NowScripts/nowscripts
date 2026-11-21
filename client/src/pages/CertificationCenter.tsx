import { motion } from "framer-motion";
import { ArrowRight, Award, Search, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "../components/SEO";
import { createBreadcrumbSchema } from "../utils/schemaHelper";

export default function CertificationCenter() {
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: "https://www.nowscripts.in/" },
    { name: "Certifications", url: "https://www.nowscripts.in/certifications" }
  ]);

  const certifications = [
    {
      title: "ServiceNow Certified System Administrator",
      abbr: "CSA",
      description: "The baseline certification for all ServiceNow professionals. Validates platform administration and configuration.",
      progress: 45,
      requiredModules: ["Fundamentals", "ITSM Module", "Administration"],
      color: "from-green-500 to-emerald-700",
      roadmapUrl: "/paths/system-administrator",
      interviewUrl: "/interview-prep/csa"
    },
    {
      title: "Certified Application Developer",
      abbr: "CAD",
      description: "Prove your ability to design and build custom applications, Business Rules, and Script Includes on the Now Platform.",
      progress: 10,
      requiredModules: ["JavaScript", "Glide APIs", "Advanced Development"],
      color: "from-blue-500 to-indigo-700",
      roadmapUrl: "/paths/developer-cad",
      interviewUrl: "/interview-prep/cad"
    },
    {
      title: "Certified Implementation Specialist - ITSM",
      abbr: "CIS-ITSM",
      description: "Master enterprise implementation across Incident, Problem, Change, Service Catalog, and Request Management.",
      progress: 0,
      requiredModules: ["ITSM Module", "CMDB", "Service Portal"],
      color: "from-purple-500 to-fuchsia-700",
      roadmapUrl: "/paths/it-service-management",
      interviewUrl: "/interview-prep/itsm"
    }
  ];

  return (
    <div className="bg-now-background min-h-screen text-white font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950 pb-20">
      <SEO 
        title="ServiceNow Certification Center | CSA, CAD & CIS-ITSM Exam Prep | NowScripts"
        description="Track your progress towards official ServiceNow certifications. Complete study roadmaps, exam blueprint domain coverage, and hands-on preparation for CSA, CAD, and CIS-ITSM credentials."
        canonicalUrl="https://www.nowscripts.in/certifications"
        schema={[breadcrumbSchema]}
      />
    
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-12">
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Certification Center</h1>
          <p className="text-xl text-now-muted max-w-2xl mx-auto">Track your progress towards official ServiceNow certifications based on your roadmap completion.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {certifications.map((cert, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-now-card border border-gray-800 rounded-3xl overflow-hidden relative group hover:border-gray-600 transition-colors flex flex-col justify-between"
            >
              <div>
                {/* Header Banner */}
                <div className={`h-32 bg-gradient-to-br ${cert.color} p-6 flex flex-col justify-between relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                    <span className="text-6xl font-black">{cert.abbr}</span>
                  </div>
                  <div className="relative z-10 flex justify-between items-end h-full">
                    <h2 className="text-2xl font-bold text-white w-2/3 leading-tight">{cert.title}</h2>
                    <div className="bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold">
                      {cert.progress}%
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-now-muted mb-6">{cert.description}</p>
                  
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Required Roadmaps</h4>
                  <ul className="space-y-3 mb-8">
                    {cert.requiredModules.map((req, j) => (
                      <li key={j} className="flex items-center gap-3 text-sm">
                        <div className={`w-2 h-2 rounded-full ${cert.progress > (j * 33) ? "bg-now-primary" : "bg-gray-700"}`}></div>
                        <span className={cert.progress > (j * 33) ? "text-gray-200" : "text-gray-500"}>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 pt-0 flex flex-col gap-2.5">
                <Link 
                  to={cert.roadmapUrl}
                  className="w-full py-2.5 rounded-full font-bold text-center text-sm bg-now-primary text-white hover:bg-now-primary/90 transition-all inline-flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>View Study Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link 
                  to={cert.interviewUrl}
                  className="w-full py-2 rounded-full font-semibold text-center text-xs bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 transition-colors inline-flex items-center justify-center gap-1"
                >
                  <span>Practice {cert.abbr} Interview Questions</span>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
