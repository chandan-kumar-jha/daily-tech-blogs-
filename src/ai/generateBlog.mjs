import { buildBlogPrompt } from './blogPrompt.mjs';
import { generateJson } from './geminiClient.mjs';

function sanitizeSlug(raw, fallback) {
  const source = (raw || fallback || 'daily-dev-post').toLowerCase();
  return source.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'daily-dev-post';
}

function normalizeLines(arr, fallback) {
  if (!Array.isArray(arr) || arr.length === 0) return fallback;
  return arr.slice(0, 5).map((l) => String(l).slice(0, 40));
}

function str(val, fallback, maxLen) {
  return (typeof val === 'string' && val.trim() ? val.trim() : fallback).slice(0, maxLen);
}

/**
 * Generates validated blog, LinkedIn post, and visual card fields for a topic.
 */
export async function generateBlog({ topic, apiKey, model, fetchImpl = fetch }) {
  const result = await generateJson({ apiKey, model, prompt: buildBlogPrompt(topic), fetchImpl });
  const title = str(result.title, '', 90);
  const blogMarkdown = typeof result.blogMarkdown === 'string' ? result.blogMarkdown.trim() : '';
  const linkedInPost = typeof result.linkedInPost === 'string' ? result.linkedInPost.trim() : '';

  if (!title || !blogMarkdown || !linkedInPost) {
    throw new Error('Gemini output missing title, blogMarkdown, or linkedInPost');
  }

  return {
    title,
    slug: sanitizeSlug(result.slug, title),
    category: str(result.category, 'FRONTEND ENGINEERING', 24).toUpperCase(),
    subtitle: str(result.subtitle, topic, 90),
    tags: Array.isArray(result.tags)
      ? result.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
      : ['webdev', 'javascript', 'frontend'],
    beforeLabel: str(result.beforeLabel, 'Before: Fragile Pattern', 30),
    beforeCode: normalizeLines(result.beforeCode, ['// Legacy workaround', 'const state = manualSync();']),
    afterLabel: str(result.afterLabel, 'After: Clean Pattern', 30),
    afterCode: normalizeLines(result.afterCode, ['// Native modern API', 'const state = cleanPattern();']),
    highlights: normalizeLines(result.highlights, ['Zero Boilerplate', 'Cleaner State', 'Production Ready']).slice(0, 3),
    blogMarkdown,
    linkedInPost,
  };
}
