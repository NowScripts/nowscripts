export type ComparisonCategoryId =
  | 'itsm'
  | 'crm'
  | 'certifications'
  | 'training';

export interface ComparisonCategory {
  id: ComparisonCategoryId;
  label: string;
  description: string;
}

export interface ComparisonVerdict {
  option: string;
  headline: string;
  body: string;
}

export interface ComparisonTableRow {
  label: string;
  values: string[];
}

export interface ComparisonTable {
  columns: string[];
  rows: ComparisonTableRow[];
}

export interface ComparisonSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export interface ComparisonFaq {
  question: string;
  answer: string;
}

export interface ComparisonLink {
  label: string;
  to: string;
  description: string;
}

export interface ComparisonSource {
  label: string;
  url: string;
}

export interface Comparison {
  slug: string;
  categoryId: ComparisonCategoryId;
  title: string;
  seoTitle: string;
  description: string;
  summary: string;
  published: string;
  updated: string;
  updatedISO: string;
  readTime: string;
  keywords: string[];
  entities: string[];
  intro: string[];
  verdicts: ComparisonVerdict[];
  table: ComparisonTable;
  sections: ComparisonSection[];
  faqs: ComparisonFaq[];
  related: ComparisonLink[];
  sources: ComparisonSource[];
  featured?: boolean;
}
