import { Guide } from '../types';
import { renderStepToDataUrl } from '../studioRenderer';
import { escapeHtml } from './interactiveHtmlExporter';

export async function openPrintPdfView(guide: Guide): Promise<void> {
  const rendered: { order: number; title: string; description: string; tip?: string; src: string }[] = [];
  for (let i = 0; i < guide.steps.length; i++) {
    const s = guide.steps[i];
    const { dataUrl } = await renderStepToDataUrl(s, guide.style, guide.brand, { width: 1100 });
    rendered.push({
      order: i + 1,
      title: s.title,
      description: s.description,
      tip: s.tip,
      src: dataUrl,
    });
  }

  const win = window.open('', '_blank', 'width=1024,height=780');
  if (!win) {
    throw new Error('Popup blocked — please allow popups for PDF printing.');
  }

  const footerText = guide.brand.hideWatermark
    ? escapeHtml(guide.brand.footerText || guide.brand.brandName)
    : 'StepCraft · 100% Local SOP Guide';

  win.document.write(`<!doctype html>
<html><head><meta charset="utf-8"/><title>${escapeHtml(guide.title)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: Inter, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif; color: #0f172a; margin: 0; }
  h1 { font-size: 26px; margin: 0 0 8px; }
  .desc { color: #475569; margin: 0 0 24px; font-size: 14px; }
  .step { break-inside: avoid; page-break-inside: avoid; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; margin-bottom: 18px; }
  .step-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .badge { background: ${escapeHtml(guide.style.accentColor || '#6366f1')}; color: #fff; width: 26px; height: 26px; border-radius: 8px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; }
  h2 { font-size: 16px; margin: 0; }
  p { font-size: 13px; color: #475569; margin: 4px 0 10px; }
  img { width: 100%; border-radius: 10px; display: block; }
  .tip { margin-top: 8px; padding: 8px 12px; background: #eef2ff; border-left: 3px solid #6366f1; font-size: 12px; color: #312e81; }
  footer { text-align: center; margin-top: 24px; font-size: 11px; color: #94a3b8; }
</style></head>
<body>
  <h1>${escapeHtml(guide.title)}</h1>
  ${guide.description ? `<p class="desc">${escapeHtml(guide.description)}</p>` : ''}
  ${rendered
    .map(
      (s) => `<section class="step">
    <div class="step-head"><span class="badge">${s.order}</span><h2>${escapeHtml(s.title)}</h2></div>
    ${s.description ? `<p>${escapeHtml(s.description)}</p>` : ''}
    <img src="${s.src}" alt="${escapeHtml(s.title)}"/>
    ${s.tip ? `<div class="tip"><strong>Tip:</strong> ${escapeHtml(s.tip)}</div>` : ''}
  </section>`,
    )
    .join('')}
  <footer>${footerText}</footer>
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body></html>`);
  win.document.close();
}
