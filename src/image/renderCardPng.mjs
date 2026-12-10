import { Resvg } from '@resvg/resvg-js';
import { buildCardSvg } from './buildCardSvg.mjs';

/**
 * Renders the 1200x630 technical Before/After card into a PNG Buffer.
 */
export function renderCardPng(blog) {
  const svg = buildCardSvg(blog);
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: { loadSystemFonts: true, defaultFontFamily: 'DejaVu Sans' },
  });
  return resvg.render().asPng();
}
