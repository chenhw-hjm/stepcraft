import { BlurAnnotation, Language, createId } from '../shared/types';

export interface HudCallbacks {
  onTogglePause: () => void;
  onManualSnap: () => void;
  onUndo: () => void;
  onFinish: () => void;
  onAddManualBlur: (blur: BlurAnnotation) => void;
}

export class RecordingHud {
  private host: HTMLDivElement | null = null;
  private shadow: ShadowRoot | null = null;
  private stepCountEl: HTMLElement | null = null;
  private statusTextEl: HTMLElement | null = null;
  private pauseBtn: HTMLButtonElement | null = null;
  private blurBtn: HTMLButtonElement | null = null;
  private paused = false;
  private blurPicking = false;
  private lang: Language = 'zh-CN';
  private highlightBox: HTMLDivElement | null = null;
  private hoverCleanup: (() => void) | null = null;

  constructor(private callbacks: HudCallbacks) {}

  mount(stepCount: number, paused: boolean, lang: Language = 'zh-CN') {
    this.paused = paused;
    this.lang = lang;
    if (this.host && document.body.contains(this.host)) {
      this.update(stepCount, paused);
      return;
    }

    const host = document.createElement('div');
    host.id = 'stepcraft-hud-root';
    host.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:auto;';
    const shadow = host.attachShadow({ mode: 'open' });

    const isZh = lang === 'zh-CN';
    shadow.innerHTML = `
      <style>
        .bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 10px 8px 14px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.92);
          backdrop-filter: blur(14px);
          color: #f8fafc;
          font-family: Inter, 'PingFang SC', system-ui, sans-serif;
          font-size: 13px;
          box-shadow: 0 20px 50px rgba(15, 23, 42, 0.45), 0 0 0 1px rgba(255,255,255,0.12);
          user-select: none;
          cursor: grab;
        }
        .bar:active { cursor: grabbing; }
        .dot {
          width: 9px; height: 9px; border-radius: 999px;
          background: #ef4444;
          box-shadow: 0 0 0 4px rgba(239,68,68,0.28);
          animation: scPulse 1.4s ease-in-out infinite;
        }
        .dot.paused { background: #f59e0b; box-shadow: 0 0 0 4px rgba(245,158,11,0.25); animation: none; }
        @keyframes scPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.25); opacity: 0.7; }
        }
        .count {
          font-weight: 700;
          color: #c7d2fe;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(99, 102, 241, 0.25);
          font-size: 12px;
        }
        .sep { width: 1px; height: 18px; background: rgba(255,255,255,0.14); margin: 0 2px; }
        button {
          border: none;
          background: rgba(255,255,255,0.09);
          color: #f8fafc;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 140ms ease;
          white-space: nowrap;
        }
        button:hover { background: rgba(255,255,255,0.18); }
        button.active { background: #f59e0b; color: #0f172a; }
        button.finish {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          padding: 6px 14px;
        }
        button.finish:hover { filter: brightness(1.08); }
      </style>
      <div class="bar" id="bar">
        <span class="dot" id="dot"></span>
        <span id="status">${isZh ? '录制中' : 'REC'}</span>
        <span class="count" id="count">${stepCount}</span>
        <span class="sep"></span>
        <button id="pauseBtn">${isZh ? '暂停' : 'Pause'}</button>
        <button id="snapBtn">${isZh ? '抓拍' : 'Snap'}</button>
        <button id="blurBtn">${isZh ? '点选打码' : 'Blur'}</button>
        <button id="undoBtn">${isZh ? '撤销' : 'Undo'}</button>
        <button class="finish" id="finishBtn">${isZh ? '完成' : 'Finish'}</button>
      </div>
    `;

    this.host = host;
    this.shadow = shadow;
    this.stepCountEl = shadow.getElementById('count');
    this.statusTextEl = shadow.getElementById('status');
    this.pauseBtn = shadow.getElementById('pauseBtn') as HTMLButtonElement;
    this.blurBtn = shadow.getElementById('blurBtn') as HTMLButtonElement;

    this.pauseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onTogglePause();
    });
    shadow.getElementById('snapBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onManualSnap();
    });
    this.blurBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleBlurPicker();
    });
    shadow.getElementById('undoBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onUndo();
    });
    shadow.getElementById('finishBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onFinish();
    });

    this.enableDrag(host, shadow.getElementById('bar')!);
    document.body.appendChild(host);
    this.update(stepCount, paused);
  }

  private enableDrag(host: HTMLDivElement, handle: HTMLElement) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).tagName === 'BUTTON') return;
      dragging = true;
      const rect = host.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      host.style.transform = 'none';
      host.style.bottom = 'auto';
      host.style.left = `${origLeft}px`;
      host.style.top = `${origTop}px`;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nx = Math.max(8, Math.min(window.innerWidth - 120, origLeft + e.clientX - startX));
      const ny = Math.max(8, Math.min(window.innerHeight - 60, origTop + e.clientY - startY));
      host.style.left = `${nx}px`;
      host.style.top = `${ny}px`;
    });

    handle.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  private toggleBlurPicker() {
    this.blurPicking = !this.blurPicking;
    this.blurBtn?.classList.toggle('active', this.blurPicking);
    if (!this.blurPicking) {
      this.stopBlurPicker();
      return;
    }

    const box = document.createElement('div');
    box.style.cssText =
      'position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #f59e0b;background:rgba(245,158,11,0.18);border-radius:6px;transition:all 80ms ease;';
    document.body.appendChild(box);
    this.highlightBox = box;

    const onMove = (e: MouseEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el.closest('#stepcraft-hud-root')) return;
      const r = el.getBoundingClientRect();
      box.style.left = `${r.left}px`;
      box.style.top = `${r.top}px`;
      box.style.width = `${r.width}px`;
      box.style.height = `${r.height}px`;
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el || el.closest('#stepcraft-hud-root')) return;
      e.preventDefault();
      e.stopPropagation();
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      this.callbacks.onAddManualBlur({
        id: createId('blur'),
        kind: 'blur',
        rect: {
          x: Math.max(0, r.left / vw),
          y: Math.max(0, r.top / vh),
          w: Math.min(1, r.width / vw),
          h: Math.min(1, r.height / vh),
        },
        blurStyle: 'gaussian',
        intensity: 16,
        reason: 'manual',
      });
      // Visual blur feedback directly on page for this session
      el.style.filter = 'blur(8px)';
      this.stopBlurPicker();
    };

    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    this.hoverCleanup = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('click', onClick, true);
    };
  }

  private stopBlurPicker() {
    this.blurPicking = false;
    this.blurBtn?.classList.remove('active');
    this.highlightBox?.remove();
    this.highlightBox = null;
    this.hoverCleanup?.();
    this.hoverCleanup = null;
  }

  update(stepCount: number, paused: boolean) {
    this.paused = paused;
    const isZh = this.lang === 'zh-CN';
    if (this.stepCountEl) this.stepCountEl.textContent = String(stepCount);
    if (this.statusTextEl) {
      this.statusTextEl.textContent = paused ? (isZh ? '已暂停' : 'PAUSED') : isZh ? '录制中' : 'REC';
    }
    const dot = this.shadow?.getElementById('dot');
    dot?.classList.toggle('paused', paused);
    if (this.pauseBtn) {
      this.pauseBtn.textContent = paused ? (isZh ? '继续' : 'Resume') : isZh ? '暂停' : 'Pause';
    }
  }

  async withHidden<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.host) return fn();
    this.host.style.visibility = 'hidden';
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      return await fn();
    } finally {
      if (this.host) this.host.style.visibility = 'visible';
    }
  }

  unmount() {
    this.stopBlurPicker();
    this.host?.remove();
    this.host = null;
    this.shadow = null;
  }
}
