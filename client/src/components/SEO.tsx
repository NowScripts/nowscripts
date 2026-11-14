import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  keywords?: string;
  type?: string;
  schema?: Record<string, any>;
}

export const SEO = ({ 
  title = "NowScripts : ServiceNow Development for Impact", 
  description = "NowScripts : ServiceNow Development for Impact. Master CSA, CAD, and ITSM with structured roadmaps, hands-on practice labs, and interactive interview preparation.", 
  canonicalUrl = "https://www.nowscripts.in",
  ogImage = "https://www.nowscripts.in/og-image.png",
  keywords,
  type = "website",
  schema
}: SEOProps) => {
  const fullTitle = title.includes('NowScripts') ? title : `${title} | NowScripts`;

  return (
    <Helmet>
      {/* Standard Metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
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
