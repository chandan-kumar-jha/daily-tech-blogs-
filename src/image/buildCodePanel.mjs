import { escXml } from './svgEscape.mjs';

/**
 * Builds an SVG glassmorphic Before/After code comparison panel.
 */
export function buildCodePanel({ x, y, width, height, label, lines, isGood }) {
  const accent = isGood ? '#10B981' : '#F43F5E';
  const headerBg = isGood ? '#0B251E' : '#26111B';
  const codeColor = isGood ? '#D1FAE5' : '#FFE4E6';
  const badgeIcon = isGood
    ? `<circle cx="${x + 24}" cy="${y + 22}" r="8" fill="${accent}"/><path d="M${x + 20} ${y + 22} l3 3 l5 -6" stroke="#062118" stroke-width="2.2" fill="none"/>`
    : `<circle cx="${x + 24}" cy="${y + 22}" r="8" fill="${accent}"/><path d="M${x + 20.5} ${y + 18.5} l7 7 M${x + 27.5} ${y + 18.5} l-7 7" stroke="#2B0912" stroke-width="2.2" fill="none"/>`;

  const codeRows = (lines || []).slice(0, 5).map((line, i) => {
    const ly = y + 76 + i * 28;
    const num = `<text x="${x + 18}" y="${ly}" font-family="monospace" font-size="14" fill="#64748B">${i + 1}</text>`;
    const text = `<text x="${x + 42}" y="${ly}" font-family="monospace" font-size="15.5" fill="${codeColor}">${escXml(String(line).slice(0, 40))}</text>`;
    return `${num}${text}`;
  }).join('');

  return [
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="14" fill="#0B1120" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>`,
    `<path d="M${x + 14} ${y} h${width - 28} a14 14 0 0 1 14 14 v30 h-${width} v-30 a14 14 0 0 1 14 -14 z" fill="${headerBg}"/>`,
    badgeIcon,
    `<text x="${x + 42}" y="${y + 27}" font-family="sans-serif" font-size="16" font-weight="700" fill="${accent}">${escXml(label)}</text>`,
    codeRows,
  ].join('');
}
