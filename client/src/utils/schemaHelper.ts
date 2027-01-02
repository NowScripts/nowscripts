/**
 * Schema.org Structured Data Generators for NowScripts
 * Adheres strictly to Schema.org standards without fabricating
 * ratings, reviews, prices, or false completion statistics.
 */

export const ORGANIZATION_ID = "https://www.nowscripts.in/#organization";
export const WEBSITE_ID = "https://www.nowscripts.in/#website";

export const BASE_ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  "name": "NowScripts",
  "url": "https://www.nowscripts.in/",
  "logo": "https://www.nowscripts.in/nowscripts-logo-dark.png",
  "description": "Where the ServiceNow Community Learns, Connects, and Grows. Independent learning platform for ServiceNow developers, administrators, and architects.",
  "sameAs": [
    "https://www.linkedin.com/company/nowscripts",
    "https://github.com/NowScripts",
    "https://discord.gg/BjEYHTwnc"
  ]
};

export const BASE_WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  "name": "NowScripts",
  "url": "https://www.nowscripts.in/",
  "publisher": {
    "@id": ORGANIZATION_ID
  },
  "inLanguage": "en-US"
};

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Generates valid BreadcrumbList structured data with absolute URLs
 */
export function createBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url.startsWith('http') ? item.url : `https://www.nowscripts.in${item.url.startsWith('/') ? '' : '/'}${item.url}`
    }))
  };
}

export interface BlogPostingOptions {
  headline: string;
  description: string;
  url: string;
  imageUrl: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
}

/**
 * Generates valid BlogPosting schema for published editorial articles
 */
export function createBlogPostingSchema({
  headline,
  description,
  url,
  imageUrl,
  datePublished,
  dateModified,
  authorName = "NowScripts Editorial Team"
}: BlogPostingOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;
  const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `https://www.nowscripts.in${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${fullUrl}#article`,
    "headline": headline,
    "description": description,
    "url": fullUrl,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": fullUrl
    },
    "image": fullImageUrl,
    "datePublished": datePublished,
    "dateModified": dateModified || datePublished,
    "author": {
      "@type": "Organization",
      "name": authorName,
      "url": "https://www.nowscripts.in/"
    },
    "publisher": {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      "name": "NowScripts",
      "url": "https://www.nowscripts.in/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.nowscripts.in/nowscripts-logo-dark.png"
      }
    }
  };
}

export interface ArticleSchemaOptions {
  headline: string;
  description: string;
  url: string;
  imageUrl?: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  about?: string[];
}

/**
 * Generates Article schema for editorial comparison and research pages.
 * Does not fabricate reviews, ratings, or endorsements.
 */
export function createArticleSchema({
  headline,
  description,
  url,
  imageUrl,
  datePublished,
  dateModified,
  authorName = "NowScripts Editorial Team",
  about
}: ArticleSchemaOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;
  const fullImageUrl = imageUrl
    ? (imageUrl.startsWith('http') ? imageUrl : `https://www.nowscripts.in${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`)
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${fullUrl}#article`,
    "headline": headline,
    "description": description,
    "url": fullUrl,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": fullUrl
    },
    ...(fullImageUrl ? { "image": fullImageUrl } : {}),
    "datePublished": datePublished,
    "dateModified": dateModified || datePublished,
    "author": {
      "@type": "Organization",
      "name": authorName,
      "url": "https://www.nowscripts.in/"
    },
    "publisher": {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      "name": "NowScripts",
      "url": "https://www.nowscripts.in/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.nowscripts.in/nowscripts-logo-dark.png"
      }
    },
    ...(about && about.length > 0
      ? { "about": about.map((name) => ({ "@type": "Thing", "name": name })) }
      : {})
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Generates FAQPage schema from visible on-page questions and answers.
 */
export function createFaqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };
}

export interface ItemListEntry {
  name: string;
  url: string;
  description?: string;
}

export interface ItemListSchemaOptions {
  name: string;
  description?: string;
  url: string;
  items: ItemListEntry[];
}

/**
 * Generates ItemList schema for hubs and comparison indexes.
 */
export function createItemListSchema({
  name,
  description,
  url,
  items
}: ItemListSchemaOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${fullUrl}#itemlist`,
    "name": name,
    ...(description ? { "description": description } : {}),
    "url": fullUrl,
    "numberOfItems": items.length,
    "itemListElement": items.map((item, index) => {
      const itemUrl = item.url.startsWith('http')
        ? item.url
        : `https://www.nowscripts.in${item.url.startsWith('/') ? '' : '/'}${item.url}`;
      return {
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "url": itemUrl,
        ...(item.description ? { "description": item.description } : {})
      };
    })
  };
}

export interface CollectionPageSchemaOptions {
  name: string;
  description: string;
  url: string;
  items: ItemListEntry[];
}

/**
 * Generates CollectionPage schema with an embedded ItemList for content hubs.
 */
export function createCollectionPageSchema({
  name,
  description,
  url,
  items
}: CollectionPageSchemaOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;
  const itemList = createItemListSchema({ name, description, url, items });
  const { "@context": _context, ...itemListWithoutContext } = itemList;

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${fullUrl}#collection`,
    "name": name,
    "description": description,
    "url": fullUrl,
    "isPartOf": {
      "@id": WEBSITE_ID
    },
    "mainEntity": itemListWithoutContext
  };
}

export interface CourseSchemaOptions {
  name: string;
  description: string;
  url: string;
  educationalLevel?: string;
}

/**
 * Generates verified Course schema for learning paths
 * Never fabricates ratings, reviews, prices, or instructors
 */
export function createCourseSchema({
  name,
  description,
  url,
  educationalLevel
}: CourseSchemaOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${fullUrl}#course`,
    "name": name,
    "description": description,
    "url": fullUrl,
    "provider": {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      "name": "NowScripts",
      "url": "https://www.nowscripts.in/"
    },
    "isAccessibleForFree": true,
    ...(educationalLevel ? { "educationalLevel": educationalLevel } : {})
  };
}

export interface LearningResourceOptions {
  name: string;
  description: string;
  url: string;
  category?: string;
  isPartOfCourseUrl?: string;
  isPartOfCourseName?: string;
}

/**
 * Generates verified LearningResource schema for individual lessons
 */
export function createLearningResourceSchema({
  name,
  description,
  url,
  category,
  isPartOfCourseUrl,
  isPartOfCourseName
}: LearningResourceOptions) {
  const fullUrl = url.startsWith('http') ? url : `https://www.nowscripts.in${url.startsWith('/') ? '' : '/'}${url}`;

  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "@id": `${fullUrl}#resource`,
    "name": name,
    "description": description,
    "url": fullUrl,
    "learningResourceType": "Lesson",
    "educationalUse": "Instruction",
    "provider": {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      "name": "NowScripts",
      "url": "https://www.nowscripts.in/"
    },
    "isAccessibleForFree": true,
    ...(category ? { "genre": category } : {})
  };

  if (isPartOfCourseUrl) {
    const parentCourseFullUrl = isPartOfCourseUrl.startsWith('http')
      ? isPartOfCourseUrl
      : `https://www.nowscripts.in${isPartOfCourseUrl.startsWith('/') ? '' : '/'}${isPartOfCourseUrl}`;

    schema.isPartOf = {
      "@type": "Course",
      "@id": `${parentCourseFullUrl}#course`,
      "name": isPartOfCourseName || "ServiceNow Learning Path",
      "url": parentCourseFullUrl
    };
  }

  return schema;
}
