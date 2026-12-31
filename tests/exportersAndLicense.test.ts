import { describe, expect, it } from 'vitest';
import { buildInteractiveHtmlDocument, escapeHtml } from '../src/shared/exporters/interactiveHtmlExporter';
import { buildMarkdown } from '../src/shared/exporters/markdownExporter';
import { activateLicenseKey, DEMO_PRO_KEY, hasFeature } from '../src/shared/license';
import { parseGuidePackage, serializeGuidePackage } from '../src/shared/exporters/packageExporter';
import { DEFAULT_BRAND_CONFIG, DEFAULT_STUDIO_STYLE, Guide } from '../src/shared/types';

const mockGuide: Guide = {
  id: 'g1',
  title: 'Deploy <script>alert(1)</script> App',
  description: 'A "safe" guide',
  createdAt: 1,
  updatedAt: 2,
  language: 'en',
  style: DEFAULT_STUDIO_STYLE,
  brand: DEFAULT_BRAND_CONFIG,
  tags: [],
  steps: [
    {
      id: 's1',
      order: 1,
      type: 'click',
      title: 'Click "Deploy"',
      description: 'Start rollout',
      url: 'https://vercel.com',
      pageTitle: 'Vercel',
      timestamp: 1,
      viewport: { width: 1280, height: 760, dpr: 2 },
      annotations: [],
      tip: 'Check env vars first',
    },
  ],
};

describe('exporters & license', () => {
  it('escapes XSS vectors in interactive HTML export', () => {
    expect(escapeHtml('<script>"test"</script>')).toBe('&lt;script&gt;&quot;test&quot;&lt;/script&gt;');
    const html = buildInteractiveHtmlDocument(mockGuide, [
      {
        order: 1,
        title: mockGuide.title,
        description: 'safe',
        url: 'https://vercel.com',
        imageDataUrl: 'data:image/png;base64,AA==',
        hotspot: { leftPct: 50, topPct: 40, label: 'Deploy' },
      },
    ]);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('modeDemoBtn');
    expect(html).toContain('demoHotspot');
    expect(html).toContain('\\u003cscript>');
  });

  it('builds crisp markdown and round-trips .stepcraft.json package', () => {
    const md = buildMarkdown(mockGuide, ['images/step-01.png']);
    expect(md).toContain('![Step 1: Click "Deploy"](images/step-01.png)');
    expect(md).toContain('> **Tip:** Check env vars first');

    const serialized = serializeGuidePackage(mockGuide);
    const restored = parseGuidePackage(serialized);
    expect(restored.title).toBe(mockGuide.title);
    expect(restored.steps).toHaveLength(1);
    expect(restored.id).not.toBe(mockGuide.id); // assigns fresh id on import
  });

  it('unlocks Pro features with built-in demo key', async () => {
    expect(hasFeature({ isPro: false }, 'interactive_demo_html')).toBe(false);
    const res = await activateLicenseKey(DEMO_PRO_KEY);
    expect(res.ok).toBe(true);
    expect(res.state?.isPro).toBe(true);
    expect(hasFeature(res.state!, 'interactive_demo_html')).toBe(true);
  });
});
