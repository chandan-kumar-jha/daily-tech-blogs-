/**
 * Builds the structured JSON prompt for generating a blog and LinkedIn post.
 * @param {string} topic
 */
export function buildBlogPrompt(topic) {
  return [
    `Write a practical developer blog and matching LinkedIn post on: "${topic}".`,
    'Return ONLY valid JSON with these exact keys:',
    '{',
    '  "title": "Compelling technical title (max 80 chars)",',
    '  "slug": "kebab-case-url-slug",',
    '  "tags": ["tag1", "tag2", "tag3"],',
    '  "blogMarkdown": "500-800 word Markdown blog with headings and 1 code block",',
    '  "linkedInPost": "150-240 word LinkedIn post in plain text only"',
    '}',
    'Rules for linkedInPost:',
    '- Strong opening hook in the first 2 lines.',
    '- Short scannable paragraphs with practical takeaways.',
    '- Plain text ONLY: NO markdown bold (**), NO headings (#), NO [link](url).',
    '- End with 3 to 5 relevant hashtags.',
  ].join('\n');
}
