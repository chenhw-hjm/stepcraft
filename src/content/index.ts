import { BlurAnnotation, Language, PrivacySettings, DEFAULT_PRIVACY_SETTINGS, Step, createId } from '../shared/types';
import { extractSemanticInfo, buildStepTitle } from './semanticName';
import { maskSensitiveValue } from './coalescer';
import { scanPageForSensitiveRegions } from './privacyShield';
import { RecordingHud } from './hud';

declare global {
  interface Window {
    __stepCraftInjected?: boolean;
  }
}

if (!window.__stepCraftInjected) {
  window.__stepCraftInjected = true;

  let active = false;
  let paused = false;
  let lang: Language = 'zh-CN';
  let privacySettings: PrivacySettings = { ...DEFAULT_PRIVACY_SETTINGS };
  let manualBlurs: BlurAnnotation[] = [];
  let lastInputTimer: number | null = null;

  const hud = new RecordingHud({
    onTogglePause: () => {
      chrome.runtime.sendMessage({ type: 'TOGGLE_PAUSE' }, (res) => {
        if (res) {
          paused = Boolean(res.paused);
          hud.update(res.stepCount ?? 0, paused);
        }
      });
    },
    onManualSnap: () => {
      void captureEventStep('manual_snap');
    },
    onUndo: () => {
      chrome.runtime.sendMessage({ type: 'UNDO_STEP' }, (res) => {
        if (res) hud.update(res.stepCount ?? 0, paused);
      });
    },
    onFinish: () => {
      chrome.runtime.sendMessage({ type: 'STOP_RECORDING' });
    },
    onAddManualBlur: (blur) => {
      manualBlurs.push(blur);
    },
  });

  function getViewport() {
    return {
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      dpr: window.devicePixelRatio || 1,
    };
  }

  function showClickRipple(clientX: number, clientY: number) {
    const ripple = document.createElement('div');
    ripple.style.cssText = `
      position:fixed; left:${clientX}px; top:${clientY}px; width:28px; height:28px;
      margin:-14px 0 0 -14px; border-radius:999px; border:3px solid #6366f1;
      background:rgba(99,102,241,0.18); pointer-events:none; z-index:2147483645;
      transition: transform 320ms ease-out, opacity 320ms ease-out;
    `;
    document.body.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(2.1)';
      ripple.style.opacity = '0';
    });
    setTimeout(() => ripple.remove(), 340);
  }

  async function captureEventStep(
    type: Step['type'],
    el?: Element,
    coords?: { clientX: number; clientY: number },
    extra?: { valuePreview?: string; keyLabel?: string },
  ) {
    if (!active || paused) return;

    const vp = getViewport();
    const info = el ? extractSemanticInfo(el, lang) : { label: document.title || location.hostname, role: 'page', selector: '' };

    const rectRaw = el?.getBoundingClientRect();
    const clickTarget =
      coords || rectRaw
        ? {
            x: coords ? Math.max(0, Math.min(1, coords.clientX / vp.width)) : rectRaw ? (rectRaw.left + rectRaw.width / 2) / vp.width : 0.5,
            y: coords ? Math.max(0, Math.min(1, coords.clientY / vp.height)) : rectRaw ? (rectRaw.top + rectRaw.height / 2) / vp.height : 0.5,
            rect:
              rectRaw && rectRaw.width > 0 && rectRaw.height > 0
                ? {
                    x: Math.max(0, rectRaw.left / vp.width),
                    y: Math.max(0, rectRaw.top / vp.height),
                    w: Math.min(1, rectRaw.width / vp.width),
                    h: Math.min(1, rectRaw.height / vp.height),
                  }
                : undefined,
            label: info.label,
            selector: info.selector,
          }
        : undefined;

    const autoBlurs = scanPageForSensitiveRegions(document, privacySettings);
    const annotations: Step['annotations'] = [...autoBlurs, ...manualBlurs];
    if (clickTarget && (type === 'click' || type === 'dblclick')) {
      annotations.push({
        id: createId('ann'),
        kind: 'click',
        x: clickTarget.x,
        y: clickTarget.y,
        label: clickTarget.label,
      });
    }

    const title =
      type === 'manual_snap'
        ? lang === 'zh-CN'
          ? `查看页面「${document.title || location.hostname}」`
          : `Inspect "${document.title || location.hostname}"`
        : buildStepTitle(
            type === 'note' ? 'click' : type,
            {
              label: extra?.keyLabel || info.label,
              landmark: info.landmark,
              valuePreview: extra?.valuePreview,
            },
            lang,
          );

    const stepPayload: Omit<Step, 'screenshotDataUrl'> = {
      id: createId('step'),
      order: 1,
      type,
      title,
      description: '',
      url: location.href,
      pageTitle: document.title,
      timestamp: Date.now(),
      viewport: vp,
      clickTarget,
      annotations,
    };

    await hud.withHidden(async () => {
      chrome.runtime.sendMessage({ type: 'CAPTURE_STEP', step: stepPayload }, (res) => {
        if (res && typeof res.stepCount === 'number') {
          hud.update(res.stepCount, paused);
        }
      });
    });
  }

  function onPointerDown(e: PointerEvent) {
    if (!active || paused || e.button !== 0) return;
    const target = e.target as Element | null;
    if (!target || target.closest('#stepcraft-hud-root')) return;
    showClickRipple(e.clientX, e.clientY);
    void captureEventStep('click', target, { clientX: e.clientX, clientY: e.clientY });
  }

  function onInput(e: Event) {
    if (!active || paused) return;
    const el = e.target as HTMLInputElement | HTMLTextAreaElement | null;
    if (!el || el.closest('#stepcraft-hud-root')) return;
    if (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') return;

    if (lastInputTimer) window.clearTimeout(lastInputTimer);
    lastInputTimer = window.setTimeout(() => {
      const masked = maskSensitiveValue(el.value || '', {
        inputType: el.getAttribute('type') || undefined,
        fieldName: el.getAttribute('name') || el.id || undefined,
        autocomplete: el.getAttribute('autocomplete') || undefined,
      });
      void captureEventStep('input', el, undefined, { valuePreview: masked });
    }, 650);
  }

  function onChange(e: Event) {
    if (!active || paused) return;
    const el = e.target as HTMLSelectElement | null;
    if (!el || el.tagName !== 'SELECT' || el.closest('#stepcraft-hud-root')) return;
    const label = el.selectedOptions?.[0]?.textContent?.trim() || el.value;
    void captureEventStep('select', el, undefined, { valuePreview: label });
  }

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('input', onInput, true);
  document.addEventListener('change', onChange, true);

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'SYNC_RECORDING_STATE') {
      active = Boolean(msg.active);
      paused = Boolean(msg.paused);
      if (msg.language) lang = msg.language;
      if (msg.privacy) privacySettings = msg.privacy;
      if (active) {
        hud.mount(msg.stepCount ?? 0, paused, lang);
      } else {
        manualBlurs = [];
        hud.unmount();
      }
      sendResponse({ ok: true });
      return true;
    }
    if (msg?.type === 'TRIGGER_MANUAL_SNAP') {
      void captureEventStep('manual_snap');
      sendResponse({ ok: true });
      return true;
    }
    return false;
  });

  // Auto-sync state on initial injection or navigation
  chrome.runtime.sendMessage({ type: 'GET_SESSION_STATE' }, (res) => {
    if (res?.session?.active) {
      active = true;
      paused = Boolean(res.session.paused);
      if (res.settings?.language) lang = res.settings.language;
      if (res.settings?.privacy) privacySettings = res.settings.privacy;
      hud.mount(res.session.stepCount ?? 0, paused, lang);
    }
  });
}
