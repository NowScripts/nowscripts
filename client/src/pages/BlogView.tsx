import React from 'react';
import { Calendar, Eye } from 'lucide-react';
import { useParams, Navigate } from 'react-router-dom';

const BLOG_DATA: Record<string, any> = {
  'brazil-release': {
    title: 'Claim Your Brazil Developer Passport Badge Here! 🎖️',
    date: 'September 14, 2026',
    views: '539 Live Views',
    heroImage: '/dev-passport-brazil.png',
    author: {
      name: 'laurenmcman',
      role: 'Administrator',
      time: '7 hours ago',
      avatar: 'L'
    },
    toc: [
      { id: 'intro', label: 'Claim Your Badge' },
      { id: 'instructions', label: 'Instructions' },
      { id: 'question-1', label: 'Question 1' },
      { id: 'question-2', label: 'Question 2' },
      { id: 'thats-it', label: "That's It!" }
    ],
    content: (
      <>
        <h2 id="intro" className="!text-2xl font-bold text-white mb-4 !mt-0">Claim Your Brazil Developer Passport Badge Here! 🎖️</h2>
        <p className="mb-5">
          The Developer Passport for ServiceNow's Brazil release is officially underway, meaning that if you've taken the time to tune in to one of the <a href="https://www.servicenow.com/community/developer-passport-blog/introducing-the-developer-passport-brazil-release-preview/ba-p/3586556" target="_blank" rel="noopener noreferrer">eleven livestreams</a>, you've earned more than just knowledge. 
        </p>
        <p className="mb-8">
          If you're reading this between now and September 25th, you can also walk away with a very limited edition badge for your Community profile. Here's how you claim it...
        </p>

        <h3 id="instructions" className="!text-xl font-bold mt-8 mb-4">Instructions</h3>
        <p className="mb-8">
          Using the comment section of this blog, between September 14th and September 25th 2026, answer the two questions below. Once your comment has been posted and after the time period for responding has ended, our team will add the Developer Passport Brazil badge to your Community profile automatically.
        </p>

        <h3 id="question-1" className="!text-xl font-bold mt-8 mb-4">Question 1</h3>
        <p className="mb-8">
          How helpful was the Developer Passport in understanding what's coming for builders and developers in the Brazil release, and how to use said enhancements?
        </p>

        <h3 id="question-2" className="!text-xl font-bold mt-8 mb-4">Question 2</h3>
        <p className="mb-8">
          Which developer products would you most like to see additional content about in the weeks following the Developer Passport? Do you prefer any specific medium (e.g. blogs, videos, PDFs, etc.)?
        </p>

        <h3 id="thats-it" className="!text-xl font-bold mt-8 mb-3 text-white">That's It!</h3>
        <p className="mb-3">
          We're excited to hear your thoughts and feelings about this Developer Passport. Thank you for tuning in!
        </p>
        <p className="font-semibold text-[#e879f9] mb-12">
          Survey Window: September 14th - September 25th
        </p>
      </>
    )
  },
  'brazil-pdi': {
    title: "Upgrade to a Brazil PDI: What's New?",
    date: 'September 15, 2026',
    views: '1,024 Live Views',
    heroImage: '/upgrade-pdi-brazil.png',
    author: {
      name: 'NowScripts Team',
      role: 'Editor',
      time: '2 hours ago',
      avatar: 'N'
    },
    toc: [
      { id: 'intro', label: 'Brazil PDIs Arriving' },
      { id: 'sdk', label: 'SDK & Fluent' },
      { id: 'build-agent', label: 'Build Agent' },
      { id: 'flows', label: 'Flows Updates' },
      { id: 'studio', label: 'ServiceNow Studio' }
    ],
    content: (
      <>
        <h2 id="intro" className="!text-2xl font-bold text-white mb-4 !mt-0">Brazil PDIs Arrive on September 24th! 🚀</h2>
        <p className="mb-5">
          We are officially in the preview season for ServiceNow's Brazil release! Personal Developer Instances (PDIs) will get the Brazil update starting <strong>September 24th</strong>. 
        </p>
        <p className="mb-8">
          Whether you are upgrading your current instance or spinning up a brand new one, you might be wondering: <em>What cool new features are actually inside?</em> Here is a simplified breakdown of the biggest developer tools coming your way.
        </p>

        <h3 id="sdk" className="!text-xl font-bold mt-8 mb-4">1. SDK & Fluent</h3>
        <p className="mb-4">
          Building and deploying code just got easier with these core enhancements:
        </p>
        <ul className="list-disc pl-5 mb-8 space-y-2">
          <li><strong>New APIs:</strong> Including RestMessage, Alias, AliasTemplate, RetryPolicy, and DataLookup.</li>
          <li><strong>Easy Deletions:</strong> You can now delete records simply and declaratively using <code>Now.del()</code>.</li>
          <li><strong>CLI Upgrades:</strong> Three new terminal commands: <code>now-sdk cicd</code>, <code>now-sdk query</code>, and <code>now-sdk explain</code>.</li>
        </ul>

        <h3 id="build-agent" className="!text-xl font-bold mt-8 mb-4">2. Build Agent (AI)</h3>
        <p className="mb-4">
          The AI capabilities in ServiceNow are expanding rapidly to help you write and manage logic:
        </p>
        <ul className="list-disc pl-5 mb-8 space-y-2">
          <li>Create and manage Background Scripting tasks seamlessly.</li>
          <li>Custom rules and skills are now supported.</li>
          <li>New options for large language models and automated Playbook generation.</li>
        </ul>

        <h3 id="flows" className="!text-xl font-bold mt-8 mb-4">3. Flows</h3>
        <p className="mb-8">
          Debugging workflows has always been a challenge, but Brazil introduces <strong>Input Modification via the Flow Debugger</strong>, allowing you to test and tweak data inputs on the fly without having to restart your tests from scratch.
        </p>

        <h3 id="studio" className="!text-xl font-bold mt-8 mb-4">4. ServiceNow Studio</h3>
        <p className="mb-4">
          The new IDE experience is getting massive quality-of-life updates:
        </p>
        <ul className="list-disc pl-5 mb-8 space-y-2">
          <li><strong>Vibe Coding Mode:</strong> A sleek, distraction-free interface.</li>
          <li><strong>Instant Routing:</strong> Right-click any record or component in the platform to instantly open it inside Studio.</li>
          <li><strong>Raw Editing:</strong> Browse and edit raw source files directly (true IDE capabilities).</li>
          <li><strong>Source Control V2:</strong> Better Git integration and branching.</li>
        </ul>

        <p className="mb-12">
          Once the Brazil release drops on the 24th, give these features a spin! Let us know what you think is the most helpful addition to your developer toolbelt.
        </p>
      </>
    )
  },
  'agentic-workflows': {
    title: "The Rise of Agentic Workflows in ServiceNow",
    date: 'September 3, 2026',
    views: '8,442 Live Views',
    heroImage: '/agentic-ai-blog.jpg',
    author: {
      name: 'NowScripts AI Lab',
      role: 'Research',
      time: '3 days ago',
      avatar: 'A'
    },
    toc: [
      { id: 'evolution', label: 'The Evolution of AI' },
      { id: 'what-is-agentic', label: 'What is an Agentic Workflow?' },
      { id: 'impact', label: 'Impact on Developers' },
      { id: 'guardrails', label: 'Security & Guardrails' }
    ],
    content: (
      <>
        <h2 id="evolution" className="!text-2xl font-bold text-white mb-4 !mt-0">The Evolution from Chat to Action</h2>
        <p className="mb-5">
          For the past year, generative AI in the enterprise has mostly been conversational. We ask Now Assist a question, it summarizes a ticket, or maybe generates a snippet of code. It is helpful, but it still requires a human driver at the wheel.
        </p>
        <p className="mb-8">
          Enter <strong>Agentic Workflows</strong>. The next frontier in ServiceNow's AI strategy isn't just about chatting; it's about giving AI the autonomy to take complex, multi-step actions on your behalf to resolve IT issues before you even log in.
        </p>

        <h3 id="what-is-agentic" className="!text-xl font-bold mt-8 mb-4">What is an Agentic Workflow?</h3>
        <p className="mb-4">
          Unlike a traditional Flow Designer flow—which follows a rigid "If X, then Y" path—an agentic workflow provides an AI agent with a goal, a set of available tools, and the autonomy to figure out the steps required to achieve that goal.
        </p>
        <p className="mb-8">
          For example, if an employee reports a broken laptop, an Agentic AI doesn't just trigger an approval workflow. It checks warranty status, checks local inventory via API, calculates shipping times, texts the user a few options, orders the replacement, and closes the ticket—all dynamically adapting if an API fails or inventory is out of stock.
        </p>

        <h3 id="impact" className="!text-xl font-bold mt-8 mb-4">Impact on ServiceNow Developers</h3>
        <p className="mb-4">
          As a developer, your job is going to fundamentally shift from writing rigid logic flows to <strong>building tools and skills</strong> for AI agents to use.
        </p>
        <ul className="list-disc pl-5 mb-8 space-y-2">
          <li><strong>Building Skills:</strong> You will write specific REST integrations or Scripts that act as "tools" the AI can reach for when it encounters a problem.</li>
          <li><strong>Orchestration:</strong> You will spend more time defining the overarching goals and less time mapping out every single edge-case node in a diagram.</li>
        </ul>

        <h3 id="guardrails" className="!text-xl font-bold mt-8 mb-4">Security & Guardrails</h3>
        <p className="mb-8">
          Giving AI autonomy sounds scary to governance teams. That is why ServiceNow is heavily investing in AI Guardrails. Developers will define strict boundaries: what data the AI can read, which systems it is allowed to update, and exactly when it must pause and ask a human for approval (Human-in-the-Loop). 
        </p>

        <p className="mb-12">
          Agentic Workflows aren't just a buzzword—they are actively being deployed in Xanadu and refined for Brazil. Start thinking about your processes not as rigid flowcharts, but as goals waiting to be achieved.
        </p>
      </>
    )
  }
};

export default function BlogView() {
  const { slug } = useParams();
  const blog = BLOG_DATA[slug || 'brazil-release'];

  if (!blog) {
    return <Navigate to="/blogs" replace />;
  }

  return (
    <div className="bg-[#fcfaf6] min-h-screen pt-16">
      {/* Blog Hero Section */}
      <div className="bg-[#242424] w-full relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-stretch min-h-[400px]">
          
          {/* Left Side: Title & Meta */}
          <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center relative">
            <div className="absolute top-16 left-24 w-12 h-12 bg-gray-300 rounded-full z-0 opacity-80"></div>
            <div className="absolute top-28 left-40 w-4 h-4 bg-gray-200 rounded-full z-0 opacity-60"></div>
            <div className="absolute bottom-4 -left-10 w-48 h-48 bg-gradient-to-tr from-[#ffb199] to-[#ff6a88] rounded-full z-0 opacity-90 blur-[1px]"></div>
            
            <div className="relative z-10 pl-4 md:pl-12">
              <h1 className="text-white text-3xl md:text-[38px] font-sans font-medium mb-8 leading-tight tracking-wide">
                {blog.title}
              </h1>
              <div className="flex items-center text-gray-400 text-sm font-medium gap-6">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {blog.date}
                </span>
                <span className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  {blog.views}
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Graphic Hero */}
          <div className="w-full md:w-1/2 bg-gradient-to-br from-[#5b2b73] to-[#793c94] relative flex items-center justify-center p-12 min-h-[300px]">
             <div className="absolute right-8 top-0 text-black/10 text-[320px] font-black leading-none pointer-events-none select-none italic font-serif -rotate-12">?</div>
             
             {/* Main Graphic */}
             <img 
               src={blog.heroImage} 
               alt={blog.title} 
               className="w-56 md:w-64 h-auto relative z-10 drop-shadow-2xl hover:scale-105 transition-transform duration-500 rounded-2xl" 
             />
          </div>
          
        </div>
      </div>
      
      {/* Blog Content Section with TOC layout */}
      <div className="bg-[#1e1e1e] w-full text-gray-300 border-t border-gray-800">
        <div className="max-w-[1440px] mx-auto px-8 md:px-16 py-20 grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Left Column: Table of Contents */}
          <div className="lg:col-span-3 hidden lg:block">
            <div className="sticky top-28 border-l border-gray-700/50 pl-6">
              <h3 className="text-white text-lg font-bold mb-5">Table of Contents</h3>
              <ul className="space-y-3 text-[14px] font-medium text-gray-400">
                {blog.toc.map((item: any) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Main Content */}
          <div className="lg:col-span-9 max-w-4xl">
            <div className="prose prose-invert max-w-none prose-headings:text-[#e879f9] prose-a:text-blue-400 hover:prose-a:text-blue-300 text-[15px] text-gray-300">
              {blog.content}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
