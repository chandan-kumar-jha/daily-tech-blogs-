import path from 'node:path';
import { loadConfig } from './config/env.mjs';
import { generateBlog } from './ai/generateBlog.mjs';
import { getNextTopic } from './topics/nextTopic.mjs';
import { writeTopics, markTopicUsed } from './topics/topicStore.mjs';
import { buildBlogFile } from './github/buildBlogFile.mjs';
import { writeLocalBlog } from './github/writeLocalBlog.mjs';
import { saveBlogToGithub } from './github/saveBlog.mjs';
import { renderCardPng } from './image/renderCardPng.mjs';
import { resolveAuthorUrn } from './linkedin/resolveAuthorUrn.mjs';
import { uploadImage } from './linkedin/uploadImage.mjs';
import { publishPost } from './linkedin/publishPost.mjs';

async function run() {
  const publishingEnabled = false;
  if (!publishingEnabled) {
    console.log('Publishing is disabled.');
    return;
  }
  const config = loadConfig();
  const topicsPath = path.join(process.cwd(), 'topics.json');
  const next = await getNextTopic({
    topicsPath, apiKey: config.geminiApiKey, model: config.geminiModel,
    cooldownMinutes: config.cooldownMinutes, forceRun: config.forceRun, dryRun: config.dryRun,
  });
  if (next.skipped) {
    console.log(`Already published ${next.minutesSinceLast}m ago (< ${config.cooldownMinutes}m cooldown). Skipping.`);
    return;
  }

  console.log(`Generating blog for topic: "${next.topic}"`);
  const generated = await generateBlog({ topic: next.topic, apiKey: config.geminiApiKey, model: config.geminiModel });
  const blogFile = buildBlogFile(generated);
  const pngBuffer = renderCardPng(generated);

  if (config.dryRun) {
    await writeLocalBlog({ repoPath: 'preview.png', content: pngBuffer });
    console.log('[DRY RUN]', { title: generated.title, path: blogFile.repoPath, preview: 'preview.png' });
    console.log(generated.linkedInPost);
    return;
  }

  const blogUrl = await saveBlogToGithub({ config, blogFile, title: generated.title, imageBuffer: pngBuffer });
  const authorUrn = await resolveAuthorUrn({ accessToken: config.linkedInToken, configuredUrn: config.linkedInPersonUrn });
  const imageUrn = await uploadImage({
    accessToken: config.linkedInToken, authorUrn, apiVersion: config.linkedInApiVersion, pngBuffer,
  });
  const postId = await publishPost({
    accessToken: config.linkedInToken, authorUrn, apiVersion: config.linkedInApiVersion,
    linkedInPost: generated.linkedInPost, blogUrl, imageUrn, altText: generated.title,
  });
  console.log(`Published to LinkedIn: ${postId}`);
  await writeTopics(topicsPath, markTopicUsed(next.store, next.topic));
}
run().catch((err) => { console.error(err.message); process.exit(1); });
