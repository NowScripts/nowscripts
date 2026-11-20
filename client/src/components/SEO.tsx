import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  keywords?: string;
  type?: string;
  noindex?: boolean;
  robots?: string;
  schema?: Record<string, any> | Array<Record<string, any>>;
}

export const SEO = ({ 
  title = "NowScripts : ServiceNow Development for Impact", 
  description = "NowScripts : ServiceNow Development for Impact. Master CSA, CAD, and ITSM with structured roadmaps, hands-on practice labs, and interactive interview preparation.", 
  canonicalUrl,
  ogImage = "https://www.nowscripts.in/og-image.png",
  keywords,
  type = "website",
  noindex = false,
  robots,
  schema
}: SEOProps) => {
  const fullTitle = title.includes('NowScripts') ? title : `${title} | NowScripts`;

  // Compute canonical URL dynamically if not explicitly provided
  let normalizedCanonical = canonicalUrl;
  if (!normalizedCanonical) {
    if (typeof window !== 'undefined') {
      const cleanPath = window.location.pathname === '/' ? '' : window.location.pathname.replace(/\/+$/, '');
      normalizedCanonical = `https://www.nowscripts.in${cleanPath}`;
    } else {
      normalizedCanonical = "https://www.nowscripts.in";
    }
  } else {
    // Normalize provided URL: strip trailing slash if not root
    if (normalizedCanonical !== 'https://www.nowscripts.in' && normalizedCanonical.endsWith('/')) {
      normalizedCanonical = normalizedCanonical.slice(0, -1);
    }
  }

  // Determine robots meta directive
  const robotsDirective = noindex ? "noindex, nofollow" : (robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

  return (
    <Helmet>
      {/* Standard Metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robotsDirective} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={normalizedCanonical} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={normalizedCanonical} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={normalizedCanonical} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={ogImage} />

      {/* Schema.org JSON-LD */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
};
