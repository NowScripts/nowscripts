import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientRoot = path.join(__dirname, '..');
const publicDir = path.join(clientRoot, 'public');
const BASE_URL = 'https://www.nowscripts.in';

const sitemapIndexPath = path.join(publicDir, 'sitemap_index.xml');
const rootSitemapPath = path.join(publicDir, 'sitemap.xml');
const pageSitemapPath = path.join(publicDir, 'page-sitemap.xml');
const courseSitemapPath = path.join(publicDir, 'course-sitemap.xml');
const blogSitemapPath = path.join(publicDir, 'blog-sitemap.xml');
const compareSitemapPath = path.join(publicDir, 'compare-sitemap.xml');
const communitySitemapPath = path.join(publicDir, 'community-sitemap.xml');

// Helper to get last mod date fast using fs.statSync
const gitModCache = new Map();
const getGitLastMod = (filePath) => {
  if (gitModCache.has(filePath)) return gitModCache.get(filePath);
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      const mod = stats.mtime.toISOString().split('T')[0];
      gitModCache.set(filePath, mod);
      return mod;
    }
  } catch (err) {
    // fallback
  }
  const today = new Date().toISOString().split('T')[0];
  gitModCache.set(filePath, today);
  return today;
};

const createUrlXml = (url, lastmod, changefreq, priority) => `  <url>
    <loc>${url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

const wrapUrlSet = (urls) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

// 1. Core Public Pages Sitemap (Excluding login, private, redirects)
function generatePageSitemap() {
  const routes = [
    { path: '/', file: 'src/pages/UnAuthHome.tsx', priority: '1.0', freq: 'daily' },
    { path: '/about', file: 'src/pages/AboutUs.tsx', priority: '0.8', freq: 'monthly' },
    { path: '/newsletter', file: 'src/pages/Newsletter.tsx', priority: '0.8', freq: 'weekly' },
    { path: '/interview-prep', file: 'src/pages/InterviewPrepDashboard.tsx', priority: '0.9', freq: 'weekly' },
    { path: '/careers', file: 'src/pages/Careers.tsx', priority: '0.8', freq: 'weekly' },
    { path: '/support', file: 'src/pages/Support.tsx', priority: '0.5', freq: 'monthly' },
    { path: '/how-it-works', file: 'src/pages/HowItWorks.tsx', priority: '0.6', freq: 'monthly' },
    { path: '/contact', file: 'src/pages/Contact.tsx', priority: '0.5', freq: 'monthly' },
    { path: '/terms', file: 'src/pages/Terms.tsx', priority: '0.2', freq: 'yearly' },
    { path: '/privacy', file: 'src/pages/Privacy.tsx', priority: '0.2', freq: 'yearly' },
    { path: '/collaborate', file: 'src/pages/Collaborate.tsx', priority: '0.5', freq: 'monthly' },
    { path: '/startups', file: 'src/pages/StartupsUnder.tsx', priority: '0.5', freq: 'monthly' }
  ];

  const urls = routes.map(route => {
    const absoluteFilePath = path.join(clientRoot, route.file.replace(/\//g, path.sep));
    const lastmod = getGitLastMod(absoluteFilePath);
    return createUrlXml(`${BASE_URL}${route.path}`, lastmod, route.freq, route.priority);
  });

  fs.writeFileSync(pageSitemapPath, wrapUrlSet(urls));
  console.log(`✅ Generated page-sitemap.xml (${urls.length} URLs)`);
}

// Helper to extract roadmap slugs from roadmapsData.ts
function getRoadmapSlugs() {
  const filePath = path.join(clientRoot, 'src', 'data', 'roadmapsData.ts');
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const matches = content.matchAll(/slug:\s*['"]([a-zA-Z0-9-]+)['"]/g);
  return Array.from(matches, m => m[1]);
}

// Helper to extract now assist lesson slugs from nowAssistLessons.tsx
function getNowAssistLessonSlugs() {
  const filePath = path.join(clientRoot, 'src', 'data', 'nowAssistLessons.tsx');
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const matches = content.matchAll(/slug:\s*['"]([a-zA-Z0-9-]+)['"]/g);
  return [...new Set(Array.from(matches, m => m[1]))];
}

function getMarkdownFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const absoluteFile = path.join(dir, file);
    const stat = fs.statSync(absoluteFile);
    if (stat && stat.isDirectory()) {
      results = results.concat(getMarkdownFiles(absoluteFile));
    } else if (file.endsWith('.md')) {
      results.push(absoluteFile);
    }
  });
  return results;
}

// 2. Learning Paths, Modules & Lessons Sitemap
function generateCourseSitemap() {
  const urls = [];
  const today = new Date().toISOString().split('T')[0];

  // Base learning catalog & paths hub
  const baseRoutes = [
    { path: '/paths', file: 'src/pages/RoadmapDashboard.tsx', priority: '1.0', freq: 'weekly' },
    { path: '/learn', file: 'src/pages/LearnCatalog.tsx', priority: '0.9', freq: 'weekly' },
  ];

  baseRoutes.forEach(route => {
    const absoluteFilePath = path.join(clientRoot, route.file.replace(/\//g, path.sep));
    const lastmod = getGitLastMod(absoluteFilePath);
    urls.push(createUrlXml(`${BASE_URL}${route.path}`, lastmod, route.freq, route.priority));
  });

  // All 44 Official ServiceNow Learning Paths
  const roadmapsFilePath = path.join(clientRoot, 'src', 'data', 'roadmapsData.ts');
  const roadmapsLastMod = getGitLastMod(roadmapsFilePath);
  const roadmapSlugs = getRoadmapSlugs();
  roadmapSlugs.forEach(slug => {
    urls.push(createUrlXml(`${BASE_URL}/paths/${slug}`, roadmapsLastMod, 'weekly', '0.85'));
  });

  // Now Assist & Agentic AI Curriculum Lessons
  const lessonsFilePath = path.join(clientRoot, 'src', 'data', 'nowAssistLessons.tsx');
  const lessonsLastMod = getGitLastMod(lessonsFilePath);
  const nowAssistSlugs = getNowAssistLessonSlugs();
  nowAssistSlugs.forEach(lessonSlug => {
    urls.push(createUrlXml(`${BASE_URL}/paths/now-assist-ai-agent/lessons/${lessonSlug}`, lessonsLastMod, 'weekly', '0.8'));
  });

  // Dynamic Markdown Lessons from src/content/learn
  const contentDir = path.join(clientRoot, 'src', 'content', 'learn');
  if (fs.existsSync(contentDir)) {
    const mdFiles = getMarkdownFiles(contentDir);
    mdFiles.forEach(file => {
      const relativePath = path.relative(contentDir, file).replace(/\\/g, '/');
      const parts = relativePath.split('/');
      
      // parts: [categorySlug, lessonSlug.md]
      if (parts.length === 2 && parts[0] !== '_orphaned') {
        const categorySlug = parts[0];
        const lessonSlug = parts[1].replace('.md', '');
        const routePath = `/learn/${categorySlug}/${lessonSlug}`;
        const lastmod = getGitLastMod(file);
        urls.push(createUrlXml(`${BASE_URL}${routePath}`, lastmod, 'weekly', '0.7'));
      }
    });
  }

  // Active verified interview preparation modules from public/content/interview-prep/index.json
  const interviewPrepCategories = ['2026-guide', 'interview-questions', 'scenario', 'references'];
  interviewPrepCategories.forEach(catId => {
    urls.push(createUrlXml(`${BASE_URL}/interview-prep/${catId}`, today, 'weekly', '0.8'));
  });

  fs.writeFileSync(courseSitemapPath, wrapUrlSet(urls));
  console.log(`✅ Generated course-sitemap.xml (${urls.length} URLs including 44 learning paths & Now Assist curriculum)`);
}

// 3. Blogs Sitemap
function generateBlogSitemap() {
  const blogsFilePath = path.join(clientRoot, 'src', 'pages', 'Blogs.tsx');
  const blogsLastMod = getGitLastMod(blogsFilePath);

  const blogRoutes = [
    { path: '/blogs', priority: '0.9', freq: 'weekly' },
    { path: '/blogs/servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row', priority: '0.9', freq: 'weekly' },
    { path: '/blogs/why-law-firms-choose-servicenow-partner', priority: '0.8', freq: 'monthly' }
  ];

  const urls = blogRoutes.map(b => createUrlXml(`${BASE_URL}${b.path}`, blogsLastMod, b.freq, b.priority));
  fs.writeFileSync(blogSitemapPath, wrapUrlSet(urls));
  console.log(`✅ Generated blog-sitemap.xml (${urls.length} URLs)`);
}

// 4. ServiceNow Comparisons Sitemap
function getComparisonSlugs() {
  const comparisonsDir = path.join(clientRoot, 'src', 'data', 'comparisons');
  if (!fs.existsSync(comparisonsDir)) return [];

  const contents = fs
    .readdirSync(comparisonsDir)
    .filter((file) => file.endsWith('.ts'))
    .map((file) => fs.readFileSync(path.join(comparisonsDir, file), 'utf-8'))
    .join('\n');

  const matches = contents.matchAll(/slug:\s*['"]([a-z0-9-]+)['"]/g);
  return [...new Set(Array.from(matches, (match) => match[1]))];
}

function generateCompareSitemap() {
  const comparisonsIndexPath = path.join(clientRoot, 'src', 'data', 'comparisons', 'index.ts');
  const lastmod = getGitLastMod(comparisonsIndexPath);
  const slugs = getComparisonSlugs();

  const urls = [
    createUrlXml(`${BASE_URL}/compare`, lastmod, 'weekly', '0.9'),
    ...slugs.map((slug) =>
      createUrlXml(`${BASE_URL}/compare/${slug}`, lastmod, 'monthly', '0.8')
    )
  ];

  fs.writeFileSync(compareSitemapPath, wrapUrlSet(urls));
  console.log(`Generated compare-sitemap.xml (${urls.length} URLs)`);
}

// 5. Community & Interview Experiences Sitemap
function generateCommunitySitemap() {
  const routes = [
    { path: '/community', file: 'src/pages/Community.tsx', priority: '0.8', freq: 'daily' },
    { path: '/interviews', file: 'src/pages/InterviewExperiences.tsx', priority: '0.8', freq: 'daily' },
  ];

  const urls = routes.map(route => {
    const absoluteFilePath = path.join(clientRoot, route.file.replace(/\//g, path.sep));
    const lastmod = getGitLastMod(absoluteFilePath);
    return createUrlXml(`${BASE_URL}${route.path}`, lastmod, route.freq, route.priority);
  });

  fs.writeFileSync(communitySitemapPath, wrapUrlSet(urls));
  console.log(`✅ Generated community-sitemap.xml (${urls.length} URLs)`);
}

// 5. Sitemap Index (and mirror to sitemap.xml)
function generateSitemapIndex() {
  const today = new Date().toISOString().split('T')[0];
  
  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/page-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/course-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/blog-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/compare-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/community-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;

  fs.writeFileSync(sitemapIndexPath, indexXml);
  fs.writeFileSync(rootSitemapPath, indexXml);
  console.log('✅ Generated sitemap_index.xml and mirrored to sitemap.xml');
}

function run() {
  console.log('🚀 Generating modern SEO sitemaps for NowScripts...');
  generatePageSitemap();
  generateCourseSitemap();
  generateBlogSitemap();
  generateCompareSitemap();
  generateCommunitySitemap();
  generateSitemapIndex();
  console.log('🎉 All sitemaps successfully generated and synchronized!');
}

run();
