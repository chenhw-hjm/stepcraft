import JSZip from 'jszip';
import { Guide } from '../types';
import { renderStepToDataUrl } from '../studioRenderer';

export function buildMarkdown(guide: Guide, imagePaths?: string[]): string {
  const lines: string[] = [];
  lines.push(`# ${guide.title}`);
  lines.push('');
  if (guide.description) {
    lines.push(guide.description);
    lines.push('');
  }
  lines.push(`> ${guide.language === 'zh-CN' ? '共' : 'Total'} ${guide.steps.length} ${guide.language === 'zh-CN' ? '个步骤 · 本地生成于 StepCraft' : 'steps · Generated locally with StepCraft'}`);
  lines.push('');

  guide.steps.forEach((step, idx) => {
    lines.push(`## ${idx + 1}. ${step.title}`);
    lines.push('');
    if (step.description) {
      lines.push(step.description);
      lines.push('');
    }
    if (step.url) {
      lines.push(`- **URL:** \`${step.url}\``);
      lines.push('');
    }
    const imgPath = imagePaths?.[idx];
    if (imgPath) {
      lines.push(`![Step ${idx + 1}: ${step.title}](${imgPath})`);
      lines.push('');
    }
    if (step.tip) {
      lines.push(`> **Tip:** ${step.tip}`);
      lines.push('');
    }
  });

  if (!guide.brand.hideWatermark) {
    lines.push('---');
    lines.push('*Created with [StepCraft](https://github.com/chenhw-hjm/stepcraft) — 100% local & privacy-first.*');
  } else if (guide.brand.footerText) {
    lines.push('---');
    lines.push(`*${guide.brand.footerText}*`);
  }

  return lines.join('\n');
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function exportMarkdownZip(guide: Guide): Promise<Blob> {
  const zip = new JSZip();
  const imgDir = zip.folder('images')!;
  const paths: string[] = [];

  for (let i = 0; i < guide.steps.length; i++) {
    const step = guide.steps[i];
    const num = String(i + 1).padStart(2, '0');
    const relPath = `images/step-${num}.png`;
    paths.push(relPath);
    const { dataUrl } = await renderStepToDataUrl(step, guide.style, guide.brand, { width: 1200 });
    const base64 = dataUrl.split(',')[1] || '';
    imgDir.file(`step-${num}.png`, base64, { base64: true });
  }

  zip.file('guide.md', buildMarkdown(guide, paths));
  return zip.generateAsync({ type: 'blob' });
}

export async function buildRichHtmlForClipboard(guide: Guide): Promise<{ html: string; text: string }> {
  const parts: string[] = [];
  parts.push(`<h1>${escapeHtml(guide.title)}</h1>`);
  if (guide.description) parts.push(`<p>${escapeHtml(guide.description)}</p>`);

  for (let i = 0; i < guide.steps.length; i++) {
    const step = guide.steps[i];
    const { dataUrl } = await renderStepToDataUrl(step, guide.style, guide.brand, { width: 1000 });
    parts.push(`<h2>${i + 1}. ${escapeHtml(step.title)}</h2>`);
    if (step.description) parts.push(`<p>${escapeHtml(step.description)}</p>`);
    parts.push(`<p><img src="${dataUrl}" alt="Step ${i + 1}" style="max-width:100%;border-radius:10px;border:1px solid #e2e8f0;" /></p>`);
    if (step.tip) {
      parts.push(`<blockquote style="border-left:4px solid #6366f1;padding:8px 12px;background:#eef2ff;color:#312e81;"><strong>Tip:</strong> ${escapeHtml(step.tip)}</blockquote>`);
    }
  }

  return {
    html: parts.join('\n'),
    text: buildMarkdown(guide),
  };
}
