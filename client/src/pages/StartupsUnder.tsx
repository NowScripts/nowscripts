import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, Cpu, Database, ExternalLink, Sparkles, Layers, ShieldCheck, 
  ArrowRight, Globe, Zap, CheckCircle2, ChevronRight, Terminal, Server, Bot, Activity
} from 'lucide-react';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Startup {
  id: string;
  name: string;
  tagline: string;
  category: string;
  badge: string;
  badgeColor: string;
  logoBg: string;
  website: string;
  stats: { label: string; value: string }[];
  overview: string;
  keyProducts: { title: string; desc: string }[];
  servicenowIntegration: {
    title: string;
    description: string;
    benefits: string[];
    exampleSnippet: string;
  };
  architectureFlow: string[];
}

export default function StartupsUnder() {
  const [activeTab, setActiveTab] = useState<'all' | 'sarvam-ai' | 'mongodb'>('all');

  const startups: Startup[] = [
    {
      id: 'sarvam-ai',
      name: 'Sarvam AI',
      tagline: 'Foundational Generative AI & Multilingual Voice Intelligence for India and Beyond',
      category: 'Foundational GenAI & Voice AI',
      badge: 'GenAI Pioneer',
      badgeColor: 'bg-gradient-to-r from-orange-500/10 to-amber-500/10 text-orange-600 border-orange-500/30',
      logoBg: 'from-orange-500 to-amber-600',
      website: 'https://www.sarvam.ai/',
      stats: [
        { label: 'Languages Supported', value: '10+ Indic' },
        { label: 'Voice Latency', value: '<400ms' },
        { label: 'Enterprise Focus', value: 'B2B & GovTech' },
        { label: 'Funding Backing', value: '$41M+ (Lightspeed, Peak XV)' }
      ],
      overview: 'Sarvam AI is an Indian foundational AI lab developing state-of-the-art Large Language Models (LLMs) and voice intelligence engineered specifically for India’s rich linguistic diversity. By combining speech-to-text, generative text synthesis, and natural voice translation, Sarvam makes enterprise automation accessible to millions of vernacular speakers.',
      keyProducts: [
        {
          title: 'Sarvam-1 & Sarvam-2 LLMs',
          desc: 'High-throughput 2B and 7B language models trained on massive Indic corpora, outperforming generic English models on vernacular grammar and domain nuance.'
        },
        {
          title: 'Saaras & Bulbul Voice Engines',
          desc: 'Industrial-grade Speech-to-Text (STT) and expressive Text-to-Speech (TTS) models with localized accent recognition across Hindi, Tamil, Telugu, Kannada, Bengali, and Marathi.'
        },
        {
          title: 'Samvaad Agentic Platform',
          desc: 'Conversational orchestrator that connects voice streams to enterprise backends, APIs, and ticket systems with human-like turn-taking.'
        }
      ],
      servicenowIntegration: {
        title: 'ServiceNow + Sarvam AI Voice Self-Service Architecture',
        description: 'Organizations deploying ServiceNow across regional manufacturing hubs, field service sites, and branch offices integrate Sarvam AI voice APIs to deliver zero-friction, voice-first incident logging and ticket tracking.',
        benefits: [
          'Voice-to-Incident: Field workers can call or speak into a mobile app in Hindi or Telugu to describe hardware damage; Sarvam STT transcribes and auto-categorizes the incident.',
          'Virtual Agent Regional Translation: Automatically translate incoming ServiceNow chat messages between English-speaking agents and vernacular end users in real time.',
          'Multi-Lingual Knowledge Generation: Automatically convert resolved English KB articles into 10 regional dialects to improve self-help deflection.'
        ],
        exampleSnippet: `// ServiceNow Script Include / Outbound REST to Sarvam AI STT
var SarvamVoiceClient = Class.create();
SarvamVoiceClient.prototype = {
  initialize: function() {
    this.apiKey = gs.getProperty('sarvam.ai.api_key');
    this.endpoint = 'https://api.sarvam.ai/speech-to-text';
  },

  transcribeAudioPayload: function(base64Audio, languageCode) {
    var sm = new sn_ws.RESTMessageV2();
    sm.setEndpoint(this.endpoint);
    sm.setHttpMethod('POST');
    sm.setRequestHeader('api-subscription-key', this.apiKey);
    sm.setRequestHeader('Content-Type', 'application/json');
    
    var body = {
      model: 'saaras:v1',
      language_code: languageCode || 'hi-IN',
      audio: base64Audio
    };
    sm.setRequestBody(JSON.stringify(body));
    
    var response = sm.execute();
    var responseBody = JSON.parse(response.getBody());
    return responseBody.transcript;
  }
};`
      },
      architectureFlow: [
        'User speaks into Mobile Agent / Telephony Kiosk (Regional Dialect)',
        'Audio Stream sent to Sarvam Saaras STT API (<400ms turnaround)',
        'Structured transcription delivered to ServiceNow Flow Designer trigger',
        'Now Assist evaluates intent, creates [incident] record, and responds in audio via Bulbul TTS'
      ]
    },
    {
      id: 'mongodb',
      name: 'MongoDB',
      tagline: 'The Modern Developer Data Platform Powering Enterprise Scale, Vector Search & High-Velocity Telemetry',
      category: 'Enterprise Data Platform & Vector DB',
      badge: 'Data Cloud Leader',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
      logoBg: 'from-emerald-500 to-teal-700',
      website: 'https://www.mongodb.com/',
      stats: [
        { label: 'Global Customers', value: '50,000+' },
        { label: 'Data Model', value: 'Flexible JSON / BSON' },
        { label: 'Deployment', value: 'Atlas Multi-Cloud' },
        { label: 'AI Capabilities', value: 'Atlas Vector Search' }
      ],
      overview: 'MongoDB is the premier document database and developer data platform. Built around a flexible JSON schema and distributed architecture, MongoDB Atlas unifies operational data, full-text search, event streams, and AI vector search into a single developer-friendly ecosystem that scales seamlessly across AWS, Azure, and Google Cloud.',
      keyProducts: [
        {
          title: 'MongoDB Atlas Multi-Cloud',
          desc: 'Managed document database that automates provisioning, sharding, encryption, backups, and cross-region high availability.'
        },
        {
          title: 'Atlas Vector Search',
          desc: 'Integrated vector search engine for storing embeddings and running approximate nearest neighbor (ANN) queries alongside standard transactional filters.'
        },
        {
          title: 'Atlas Stream Processing & Triggers',
          desc: 'Event-driven real-time stream analysis to detect threshold anomalies and push notifications to ServiceNow IntegrationHub webhooks.'
        }
      ],
      servicenowIntegration: {
        title: 'ServiceNow + MongoDB IntegrationHub Ecosystem',
        description: 'Enterprises connect ServiceNow with MongoDB Atlas to bridge transactional workflow automation with high-volume telemetry, customer data platforms, and AI knowledge retrieval.',
        benefits: [
          'High-Volume Telemetry Offloading: Offload raw ITOM monitoring metrics, sensor telemetry, and detailed application audit logs into MongoDB Atlas to prevent CMDB table bloat.',
          'Bi-Directional Sync: Keep ServiceNow Customer Service Management (CSM) customer records synchronized with real-time application user databases.',
          'GenAI RAG Knowledge Pipelines: Query high-dimensional vector embeddings stored in MongoDB Atlas directly from ServiceNow Flow Designer to power contextual Now Assist answers.'
        ],
        exampleSnippet: `// Flow Designer / IntegrationHub REST Step: Query MongoDB Atlas Data API
var payload = {
  "dataSource": "Cluster0",
  "database": "enterprise_telemetry",
  "collection": "ci_health_metrics",
  "filter": {
    "ci_id": current.cmdb_ci.getDisplayValue(),
    "timestamp": { "$gte": new Date(Date.now() - 3600000).toISOString() }
  },
  "sort": { "timestamp": -1 },
  "limit": 50
};

var restMessage = new sn_ws.RESTMessageV2();
restMessage.setEndpoint('https://data.mongodb-api.com/app/data-abc/endpoint/data/v1/action/find');
restMessage.setHttpMethod('POST');
restMessage.setRequestHeader('apiKey', gs.getProperty('mongodb.atlas.api_key'));
restMessage.setRequestHeader('Content-Type', 'application/json');
restMessage.setRequestBody(JSON.stringify(payload));

var response = restMessage.execute();
var results = JSON.parse(response.getBody()).documents;`
      },
      architectureFlow: [
        'Application & IoT Microservices emit events to MongoDB Atlas',
        'Atlas Triggers detect anomalies or threshold breaches in time-series data',
        'Webhook pushes alert event payload to ServiceNow IntegrationHub [em_event]',
        'ServiceNow Event Management correlates alerts and auto-generates high-priority Incident'
      ]
    }
  ];

  const filteredStartups = activeTab === 'all' 
    ? startups 
    : startups.filter(s => s.id === activeTab);

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-gray-900 font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title="Startups Under NowScripts - Sarvam AI & MongoDB"
        description="Explore pioneering technology companies shaping modern enterprise intelligence: Sarvam AI's Indic GenAI models and MongoDB's Atlas developer data platform and ServiceNow integrations."
        canonicalUrl="https://www.nowscripts.in/startups"
      />

      {/* Top Breadcrumb */}
      <div className="pt-6 pb-2 px-6 max-w-7xl mx-auto">
        <Breadcrumbs />
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#facc15]" /> Spotlight Series
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-[1.1] mb-6">
            STARTUPS UNDER NOWSCRIPTS
          </h1>
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed font-normal mb-8">
            Deep-dive into breakthrough technology platforms powering the next era of enterprise cloud architecture, developer experience, and ServiceNow workflow intelligence.
          </p>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                activeTab === 'all' 
                  ? 'bg-black text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              All Featured Companies (2)
            </button>
            <button
              onClick={() => setActiveTab('sarvam-ai')}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                activeTab === 'sarvam-ai' 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              1. Sarvam AI
            </button>
            <button
              onClick={() => setActiveTab('mongodb')}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                activeTab === 'mongodb' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              2. MongoDB
            </button>
          </div>
        </div>
      </section>

      {/* Startups List */}
      <section className="max-w-7xl mx-auto px-6 pb-24 space-y-20">
        {filteredStartups.map((startup, idx) => (
          <article 
            key={startup.id} 
            id={startup.id}
            className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden scroll-mt-24"
          >
            {/* Header Banner */}
            <div className="p-8 md:p-12 border-b border-gray-100 bg-gradient-to-br from-slate-50 via-white to-gray-50">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${startup.logoBg} text-white flex items-center justify-center font-black text-2xl shadow-lg`}>
                    {startup.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
                        {startup.name}
                      </h2>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${startup.badgeColor}`}>
                        {startup.badge}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm font-medium mt-1">
                      {startup.category}
                    </p>
                  </div>
                </div>

                <a
                  href={startup.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-full text-sm font-bold transition-transform hover:scale-105 self-start lg:self-center shadow-md"
                >
                  Visit Official Website <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed max-w-4xl">
                {startup.tagline}
              </p>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-200/60">
                {startup.stats.map((stat, sIdx) => (
                  <div key={sIdx} className="bg-white/80 p-4 rounded-xl border border-gray-100 shadow-sm">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      {stat.label}
                    </div>
                    <div className="text-base md:text-lg font-black text-gray-900">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Content Body */}
            <div className="p-8 md:p-12 space-y-12">
              
              {/* Overview */}
              <div>
                <h3 className="text-sm uppercase tracking-widest font-black text-gray-400 mb-3">
                  Company Mission & Technology Overview
                </h3>
                <p className="text-gray-700 text-base md:text-lg leading-relaxed">
                  {startup.overview}
                </p>
              </div>

              {/* Core Innovations / Products Grid */}
              <div>
                <h3 className="text-sm uppercase tracking-widest font-black text-gray-400 mb-4">
                  Core Innovations & Product Architecture
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {startup.keyProducts.map((prod, pIdx) => (
                    <div key={pIdx} className="p-6 rounded-2xl bg-[#FAF9F6] border border-gray-100 flex flex-col justify-between">
                      <div>
                        <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-bold text-sm mb-4">
                          0{pIdx + 1}
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-2">
                          {prod.title}
                        </h4>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {prod.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ServiceNow Integration Deep Dive */}
              <div className="rounded-2xl border border-gray-200 bg-[#0F172A] text-white p-8 md:p-10 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-white/10 text-emerald-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-tight">
                    {startup.servicenowIntegration.title}
                  </h3>
                </div>

                <p className="text-slate-300 text-base leading-relaxed mb-6 max-w-4xl">
                  {startup.servicenowIntegration.description}
                </p>

                {/* Integration Benefits */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  {startup.servicenowIntegration.benefits.map((benefit, bIdx) => (
                    <div key={bIdx} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-200 leading-relaxed font-medium">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Code Sample */}
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-[#020617]">
                  <div className="px-4 py-2.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" /> Integration Implementation Code
                    </span>
                    <span>ServiceNow Glide REST / Flow Action</span>
                  </div>
                  <pre className="p-5 text-xs md:text-sm font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    <code>{startup.servicenowIntegration.exampleSnippet}</code>
                  </pre>
                </div>

                {/* Step Flow */}
                <div className="mt-8 pt-8 border-t border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                    End-to-End Execution Pipeline
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {startup.architectureFlow.map((step, fIdx) => (
                      <div key={fIdx} className="flex flex-col p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                        <span className="text-[10px] font-mono font-bold text-emerald-400 mb-1">
                          STEP {fIdx + 1}
                        </span>
                        <span className="text-xs text-slate-300 leading-relaxed">
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </article>
        ))}
      </section>

      {/* Footer CTA */}
      <section className="bg-black text-white py-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black mb-4">
            Building an Enterprise Startup or Integration?
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto mb-8 text-base leading-relaxed">
            Partner with NowScripts to feature your platform, showcase architecture guides, and reach thousands of verified ServiceNow architects, admins, and developers.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/collaborate"
              className="inline-flex items-center gap-2 bg-white text-black font-bold px-7 py-3.5 rounded-full hover:bg-gray-100 transition-transform hover:scale-105 text-sm"
            >
              Collaborate With Us <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-2 bg-transparent text-white border border-gray-700 font-semibold px-6 py-3.5 rounded-full hover:bg-gray-900 transition-colors text-sm"
            >
              Browse All Resources
            </Link>
          </div>
        </div>
      </section>

      <DarkFooterSimple />
    </div>
  );
}
