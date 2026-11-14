/**
 * Generates an ID/slug from a string, e.g., "What is Cloud Computing" -> "what-is-cloud-computing"
 */
export function generateSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}
