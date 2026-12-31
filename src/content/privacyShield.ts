import { BlurAnnotation, PrivacySettings, createId } from '../shared/types';

export interface SensitiveMatch {
  reason: string;
  match: string;
}

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const CN_PHONE_RE = /(?<!\d)1[3-9]\d{9}(?!\d)/;
const INTL_PHONE_RE = /\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/;
const CARD_RE = /(?<!\d)(?:\d{4}[\s-]?){3}\d{4}(?!\d)/;
const API_KEY_RE =
  /(sk-(?:live|test|proj)?-?[a-zA-Z0-9_-]{16,}|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})/;

export function detectSensitiveText(
  text: string,
  settings: PrivacySettings,
): SensitiveMatch | null {
  if (!settings.enabled || !text || text.length < 4) return null;

  if (settings.apiKeys) {
    const m = text.match(API_KEY_RE);
    if (m) return { reason: 'api-key', match: m[0] };
  }
  if (settings.emails) {
    const m = text.match(EMAIL_RE);
    if (m) return { reason: 'email', match: m[0] };
  }
  if (settings.cards) {
    const m = text.match(CARD_RE);
    if (m) return { reason: 'card', match: m[0] };
  }
  if (settings.phones) {
    const m = text.match(CN_PHONE_RE) || text.match(INTL_PHONE_RE);
    if (m) return { reason: 'phone', match: m[0] };
  }
  if (settings.customRegex?.trim()) {
    try {
      const re = new RegExp(settings.customRegex.trim());
      const m = text.match(re);
      if (m) return { reason: 'custom', match: m[0] };
    } catch {
      // ignore invalid user regex gracefully
    }
  }
  return null;
}

function addBoxIfVisible(
  results: BlurAnnotation[],
  rect: DOMRect,
  vw: number,
  vh: number,
  settings: PrivacySettings,
  reason: string,
) {
  if (rect.width < 8 || rect.height < 8) return;
  if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= vw || rect.top >= vh) return;

  const padX = 4;
  const padY = 3;
  const x = Math.max(0, (rect.left - padX) / vw);
  const y = Math.max(0, (rect.top - padY) / vh);
  const w = Math.min(1 - x, (rect.width + padX * 2) / vw);
  const h = Math.min(1 - y, (rect.height + padY * 2) / vh);

  // Deduplicate heavily overlapping boxes
  const duplicate = results.some(
    (b) =>
      Math.abs(b.rect.x - x) < 0.01 &&
      Math.abs(b.rect.y - y) < 0.01 &&
      Math.abs(b.rect.w - w) < 0.02,
  );
  if (duplicate) return;

  results.push({
    id: createId('blur'),
    kind: 'blur',
    rect: { x, y, w, h },
    blurStyle: settings.blurStyle,
    intensity: settings.blurIntensity,
    autoDetected: true,
    reason,
  });
}

function scanRoot(
  root: Document | ShadowRoot,
  vw: number,
  vh: number,
  settings: PrivacySettings,
  results: BlurAnnotation[],
) {
  // 1. Sensitive inputs (password, email, tel, credit card, API key values)
  const inputs = root.querySelectorAll('input, textarea');
  inputs.forEach((node) => {
    const el = node as HTMLInputElement | HTMLTextAreaElement;
    if (results.length >= 24) return;
    if (el.closest('#stepcraft-hud-root')) return;

    const type = (el.getAttribute('type') || '').toLowerCase();
    const ac = (el.getAttribute('autocomplete') || '').toLowerCase();
    const value = el.value || '';

    let reason: string | null = null;
    if (settings.passwords && (type === 'password' || ac.includes('password'))) {
      reason = 'password';
    } else if (settings.cards && ac.includes('cc-')) {
      reason = 'card';
    } else if (value) {
      reason = detectSensitiveText(value, settings)?.reason ?? null;
    }

    if (reason) {
      addBoxIfVisible(results, el.getBoundingClientRect(), vw, vh, settings, reason);
    }
  });

  // 2. Custom CSS selectors
  if (settings.customSelectors?.trim()) {
    const selectors = settings.customSelectors
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sel of selectors) {
      try {
        root.querySelectorAll(sel).forEach((el) => {
          if (results.length >= 24) return;
          addBoxIfVisible(results, el.getBoundingClientRect(), vw, vh, settings, 'selector');
        });
      } catch {
        // ignore invalid selector
      }
    }
  }

  // 3. Visible text nodes containing emails, phones, cards, API keys
  const doc = root instanceof Document ? root : root.ownerDocument;
  if (!doc) return;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let textNode: Node | null;
  let inspected = 0;
  while ((textNode = walker.nextNode()) && inspected < 450 && results.length < 24) {
    inspected++;
    const parent = textNode.parentElement;
    if (!parent || parent.closest('#stepcraft-hud-root')) continue;
    const tag = parent.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || tag === 'noscript') continue;
    const content = textNode.textContent?.trim() || '';
    if (!content) continue;

    const hit = detectSensitiveText(content, settings);
    if (hit) {
      addBoxIfVisible(results, parent.getBoundingClientRect(), vw, vh, settings, hit.reason);
    }
  }

  // 4. Recurse into open Shadow DOMs
  root.querySelectorAll('*').forEach((el) => {
    if (el.id === 'stepcraft-hud-root') return;
    if (el.shadowRoot && results.length < 24) {
      scanRoot(el.shadowRoot, vw, vh, settings, results);
    }
  });
}

export function scanPageForSensitiveRegions(
  doc: Document,
  settings: PrivacySettings,
): BlurAnnotation[] {
  if (!settings.enabled) return [];
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const results: BlurAnnotation[] = [];
  scanRoot(doc, vw, vh, settings, results);
  return results;
}
