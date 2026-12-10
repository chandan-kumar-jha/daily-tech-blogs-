function getIstParts(now) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    stamp: `${map.year}-${map.month}-${map.day}-${map.hour}${map.minute}`,
  };
}

/**
 * Builds Markdown blog and companion cover PNG paths and content.
 */
export function buildBlogFile({ title, slug, tags, blogMarkdown, now = new Date() }) {
  const { date, stamp } = getIstParts(now);
  const fileName = `${stamp}-${slug}.md`;
  const imageFileName = `${stamp}-${slug}.png`;
  const repoPath = `blogs/${fileName}`;
  const imageRepoPath = `blogs/images/${imageFileName}`;
  const safeTitle = title.replace(/"/g, '\\"');
  const tagList = tags.map((t) => `"${t.replace(/"/g, '')}"`).join(', ');

  const content = [
    '---',
    `title: "${safeTitle}"`,
    `date: "${date}"`,
    `tags: [${tagList}]`,
    '---',
    '',
    `![${title}](./images/${imageFileName})`,
    '',
    blogMarkdown,
    '',
  ].join('\n');

  return { fileName, imageFileName, repoPath, imageRepoPath, content };
}
