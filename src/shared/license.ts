import { LicenseState } from './types';

export type ProFeature =
  | 'studio_frames'
  | 'smart_zoom_spotlight'
  | 'interactive_demo_html'
  | 'long_poster_png'
  | 'white_label'
  | 'auto_privacy_regex'
  | 'ai_polisher';

export const DEMO_PRO_KEY = 'STEPCRAFT-PRO-DEMO-2026';

export const PRO_FEATURE_LIST: { id: ProFeature; en: string; zh: string }[] = [
  { id: 'studio_frames', en: 'Curated Studio Frame backgrounds & macOS chrome', zh: '摄影棚级渐变画框与 macOS 浏览器外壳' },
  { id: 'smart_zoom_spotlight', en: 'Smart Focus Zoom & Spotlight Dimming', zh: '智能聚焦放大与聚光灯暗角效果' },
  { id: 'interactive_demo_html', en: 'Self-contained Interactive Demo (.html) export', zh: '单文件离线交互式点击演示 (.html) 导出' },
  { id: 'long_poster_png', en: 'High-res vertical Long Poster (.png) export', zh: '高清一图流竖版长图 (.png) 导出' },
  { id: 'white_label', en: 'Remove watermark & custom brand footer', zh: '去水印与自定义品牌页脚' },
  { id: 'auto_privacy_regex', en: 'Custom regex auto-redaction rules', zh: '自定义正则表达式自动打码' },
  { id: 'ai_polisher', en: 'BYOK AI SOP polishing & multi-language translation', zh: '自带 Key AI 全文润色与多语言翻译' },
];

export function hasFeature(license: LicenseState, _feature: ProFeature): boolean {
  return Boolean(license?.isPro);
}

export interface ActivationResult {
  ok: boolean;
  state?: LicenseState;
  error?: string;
}

export async function activateLicenseKey(
  rawKey: string,
  instanceName = 'StepCraft Chrome Extension',
): Promise<ActivationResult> {
  const key = rawKey.trim().toUpperCase();
  if (!key) {
    return { ok: false, error: 'License key cannot be empty.' };
  }

  // Built-in preview/demo key so users can test every Pro feature offline
  if (key === DEMO_PRO_KEY) {
    return {
      ok: true,
      state: {
        isPro: true,
        key: DEMO_PRO_KEY,
        customerEmail: 'preview@stepcraft.local',
        activatedAt: Date.now(),
        mode: 'demo',
      },
    };
  }

  // Live Lemon Squeezy activation endpoint
  try {
    const res = await fetch('https://api.lemonsqueezy.com/v1/licenses/activate', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        license_key: rawKey.trim(),
        instance_name: instanceName,
      }),
    });
    const data = await res.json();
    if (res.ok && data?.activated) {
      return {
        ok: true,
        state: {
          isPro: true,
          key: rawKey.trim(),
          customerEmail: data?.meta?.customer_email || undefined,
          instanceId: data?.instance?.id || undefined,
          activatedAt: Date.now(),
          mode: 'lemonsqueezy',
        },
      };
    }
    return {
      ok: false,
      error: data?.error || 'Invalid license key. Try STEPCRAFT-PRO-DEMO-2026 to preview.',
    };
  } catch {
    return {
      ok: false,
      error: 'Unable to reach licensing server. Use STEPCRAFT-PRO-DEMO-2026 for offline preview.',
    };
  }
}
