import { buildBlogPrompt } from './blogPrompt.mjs';
import { generateJson } from './geminiClient.mjs';

function sanitizeSlug(raw, fallback) {
  const source = (raw || fallback || 'daily-dev-post').toLowerCase();
  const cleaned = source.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return cleaned.slice(0, 60) || 'daily-dev-post';
}

/**
 * Generates a validated blog post and LinkedIn post for a given topic.
 */
export async function generateBlog({ topic, apiKey, model, fetchImpl = fetch }) {
  const prompt = buildBlogPrompt(topic);
  const result = await generateJson({ apiKey, model, prompt, fetchImpl });

  const title = typeof result.title === 'string' ? result.title.trim() : '';
  const blogMarkdown = typeof result.blogMarkdown === 'string'
    ? result.blogMarkdown.trim()
    : '';
  const linkedInPost = typeof result.linkedInPost === 'string'
    ? result.linkedInPost.trim()
    : '';

  if (!title || !blogMarkdown || !linkedInPost) {
    throw new Error('Gemini output missing title, blogMarkdown, or linkedInPost');
  }

  const tags = Array.isArray(result.tags)
    ? result.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
    : ['webdev', 'javascript', 'programming'];

  return {
    title,
    slug: sanitizeSlug(result.slug, title),
    tags,
    blogMarkdown,
    linkedInPost,
  };
}
