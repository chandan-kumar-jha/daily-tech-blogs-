/**
 * Builds a senior-engineer prompt returning blog, LinkedIn post, and visual card data.
 * @param {string} topic
 */
export function buildBlogPrompt(topic) {
  return [
    `Write a sharp, senior-engineer technical blog, visual code card, and LinkedIn post on: "${topic}".`,
    'Ban AI cliches ("game-changer", "delve", "unlock", "in today\'s fast-paced world", "revolutionize").',
    'Return ONLY valid JSON with these exact keys:',
    '{',
    '  "title": "Specific technical title (max 70 chars)",',
    '  "slug": "kebab-case-url-slug",',
    '  "category": "SHORT UPPERCASE TAG e.g. REACT PATTERNS or WEB PERF",',
    '  "subtitle": "1 crisp practical takeaway line (max 85 chars)",',
    '  "tags": ["tag1", "tag2", "tag3"],',
    '  "beforeLabel": "Before: Naive Pattern (max 28 chars)",',
    '  "beforeCode": ["3-5 short code lines, max 36 chars each"],',
    '  "afterLabel": "After: Production Fix (max 28 chars)",',
    '  "afterCode": ["3-5 short code lines, max 36 chars each"],',
    '  "highlights": ["3 short badge texts, max 20 chars each"],',
    '  "blogMarkdown": "700-1000 word Markdown with ## The Problem, ## Why It Matters, ## Production Pattern (with code block), ## Edge Cases, ## TL;DR",',
    '  "linkedInPost": "160-240 word plain-text post"',
    '}',
    'Rules for linkedInPost:',
    '- Scroll-stopping 2-line hook naming a real production pain point.',
    '- Include a crisp ❌ Before vs ✅ After comparison or concrete engineering insight.',
    '- End with a specific developer discussion question + 3 to 5 hashtags.',
    '- Plain text ONLY: NO markdown bold (**), NO headings (#), NO [text](url).',
  ].join('\n');
}
