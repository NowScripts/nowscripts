import type { Comparison, ComparisonCategory, ComparisonCategoryId } from './types';
import { itsmComparisons } from './itsmComparisons';
import { crmComparisons } from './crmComparisons';
import { careerComparisons } from './careerComparisons';

export type { Comparison, ComparisonCategory, ComparisonCategoryId } from './types';

export const COMPARISON_CATEGORIES: ComparisonCategory[] = [
  {
    id: 'itsm',
    label: 'ITSM platforms',
    description: 'Service management platforms compared by fit, depth, pricing model, and operational complexity.',
  },
  {
    id: 'crm',
    label: 'CRM and customer service',
    description: 'Where customer service platforms overlap with enterprise workflow platforms, and where they do not.',
  },
  {
    id: 'certifications',
    label: 'Certifications',
    description: 'ServiceNow credentials compared by exam scope, difficulty, and career signal.',
  },
  {
    id: 'training',
    label: 'Training',
    description: 'Official courses, budget courses, free resources, and how to combine them without wasting time.',
  },
];

export const ALL_COMPARISONS: Comparison[] = [
  ...itsmComparisons,
  ...crmComparisons,
  ...careerComparisons,
];

export const FEATURED_COMPARISONS: Comparison[] = ALL_COMPARISONS.filter(
  (comparison) => comparison.featured
);

export function getComparisonBySlug(slug: string | undefined): Comparison | undefined {
  if (!slug) return undefined;
  return ALL_COMPARISONS.find((comparison) => comparison.slug === slug);
}

export function getComparisonsByCategory(categoryId: ComparisonCategoryId): Comparison[] {
  return ALL_COMPARISONS.filter((comparison) => comparison.categoryId === categoryId);
}

export function getCategory(categoryId: ComparisonCategoryId): ComparisonCategory {
  return (
    COMPARISON_CATEGORIES.find((category) => category.id === categoryId) ??
    COMPARISON_CATEGORIES[0]
  );
}
