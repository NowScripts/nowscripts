import { useMemo } from 'react';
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
  title = "NowScripts — Where the ServiceNow Community Learns, Connects & Grows", 
  description = "Master ServiceNow development, administration, ITOM, and AI workflows with structured roadmaps, interactive lessons, CSA & CAD exam blueprints, and interview prep.", 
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
      const pathname = window.location.pathname;
      const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
      normalizedCanonical = cleanPath === '/' ? 'https://www.nowscripts.in/' : `https://www.nowscripts.in${cleanPath}`;
    } else {
      normalizedCanonical = "https://www.nowscripts.in/";
    }
  } else {
    // If passed as relative path, prepend base domain
    if (normalizedCanonical.startsWith('/')) {
      normalizedCanonical = `https://www.nowscripts.in${normalizedCanonical}`;
    }
    // Normalize: trailing slash for root only, strip trailing slash for sub-paths
    if (normalizedCanonical === 'https://www.nowscripts.in' || normalizedCanonical === 'https://www.nowscripts.in/') {
      normalizedCanonical = 'https://www.nowscripts.in/';
    } else if (normalizedCanonical.endsWith('/')) {
      normalizedCanonical = normalizedCanonical.replace(/\/+$/, '');
    }
  }

  // Ensure absolute OG / Twitter image URL
  const fullOgImage = ogImage.startsWith('http')
    ? ogImage
    : `https://www.nowscripts.in${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;

  // Determine robots meta directive
  const robotsDirective = noindex ? "noindex, nofollow" : (robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

  // Format schema: if array, group under a single valid @graph block removing duplicate @context
  const formattedSchema = useMemo(() => {
    if (!schema) return null;
    if (Array.isArray(schema)) {
      const validItems = schema.filter(item => item && typeof item === 'object' && Object.keys(item).length > 0);
      if (validItems.length === 0) return null;
      if (validItems.length === 1) return validItems[0];
      return {
        "@context": "https://schema.org",
        "@graph": validItems.map(item => {
          const { "@context": _, ...rest } = item;
          return rest;
        })
      };
    }
    return schema;
  }, [schema]);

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
      <meta property="og:image" content={fullOgImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={normalizedCanonical} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={fullOgImage} />

      {/* Schema.org JSON-LD */}
      {formattedSchema && (
        <script type="application/ld+json">
          {JSON.stringify(formattedSchema)}
        </script>
      )}
    </Helmet>
  );
};
