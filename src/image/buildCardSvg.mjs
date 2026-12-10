import { pickTheme } from './themes.mjs';
import { escXml, wrapLines } from './svgEscape.mjs';
import { buildCodePanel } from './buildCodePanel.mjs';

function buildBadges(highlights, theme) {
  return (highlights || []).slice(0, 3).map((item, idx) => {
    const bx = 60 + idx * 240;
    const text = escXml(String(item).slice(0, 22));
    return `<rect x="${bx}" y="508" width="224" height="36" rx="18" fill="${theme.pillBg}" stroke="${theme.accent}" stroke-opacity="0.35"/><text x="${bx + 112}" y="531" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="${theme.pillText}">${text}</text>`;
  }).join('');
}

/**
 * Builds a crisp 1200x630 dark-mode developer card SVG from generated blog data.
 */
export function buildCardSvg(blog, author = 'Chandan Kumar Jha • Frontend Engineer') {
  const theme = pickTheme(blog.slug || blog.title);
  const titleLines = wrapLines(blog.title, 42, 2);
  const titleSvg = titleLines.map((line, i) => (
    `<text x="60" y="${126 + i * 44}" font-family="sans-serif" font-size="36" font-weight="800" fill="#F8FAFC">${escXml(line)}</text>`
  )).join('');
  const subY = 126 + titleLines.length * 44 - 8;
  const before = buildCodePanel({
    x: 60, y: 248, width: 525, height: 232, label: blog.beforeLabel, lines: blog.beforeCode, isGood: false,
  });
  const after = buildCodePanel({
    x: 615, y: 248, width: 525, height: 232, label: blog.afterLabel, lines: blog.afterCode, isGood: true,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${theme.bgStart}"/><stop offset="100%" stop-color="${theme.bgEnd}"/></linearGradient>
    <radialGradient id="glow" cx="85%" cy="15%" r="55%"><stop offset="0%" stop-color="${theme.glow}" stop-opacity="0.22"/><stop offset="100%" stop-color="${theme.glow}" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#94A3B8" fill-opacity="0.14"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#glow)"/><rect width="1200" height="630" fill="url(#dots)"/>
  <rect x="60" y="42" width="250" height="32" rx="16" fill="${theme.pillBg}" stroke="${theme.accent}" stroke-opacity="0.5"/>
  <text x="185" y="63" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" letter-spacing="1.2" fill="${theme.pillText}">${escXml(blog.category || 'FRONTEND')}</text>
  ${titleSvg}
  <text x="60" y="${subY}" font-family="sans-serif" font-size="19" fill="#94A3B8">${escXml(String(blog.subtitle || '').slice(0, 88))}</text>
  ${before}${after}${buildBadges(blog.highlights, theme)}
  <line x1="60" y1="564" x2="1140" y2="564" stroke="#334155" stroke-opacity="0.6"/>
  <text x="60" y="596" font-family="sans-serif" font-size="16" font-weight="600" fill="#CBD5E1">${escXml(author)}</text>
  <text x="1140" y="596" text-anchor="end" font-family="monospace" font-size="15" fill="${theme.accent}">github.com/chandan-kumar-jha</text>
</svg>`;
}
