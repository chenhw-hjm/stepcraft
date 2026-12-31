import {
  Annotation,
  BackgroundPreset,
  BlurAnnotation,
  BrandConfig,
  ClickTarget,
  NormalizedPoint,
  NormalizedRect,
  Step,
  StudioStyle,
  ViewportMeta,
  ZoomMode,
} from './types';

export interface CropRegion {
  sx: number; // 0..1 relative to source screenshot
  sy: number;
  sw: number;
  sh: number;
}

export interface RenderLayout {
  canvasWidth: number;
  canvasHeight: number;
  frameX: number;
  frameY: number;
  frameW: number;
  frameH: number;
  imageX: number;
  imageY: number;
  imageW: number;
  imageH: number;
  crop: CropRegion;
}

export const STUDIO_BACKGROUNDS: Record<
  BackgroundPreset,
  { stops: [number, string][]; previewCss: string; darkChrome: boolean }
> = {
  aurora: {
    stops: [
      [0, '#4f46e5'],
      [0.48, '#7c3aed'],
      [1, '#ec4899'],
    ],
    previewCss: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 48%, #ec4899 100%)',
    darkChrome: false,
  },
  ocean: {
    stops: [
      [0, '#0f172a'],
      [0.52, '#0369a1'],
      [1, '#06b6d4'],
    ],
    previewCss: 'linear-gradient(135deg, #0f172a 0%, #0369a1 52%, #06b6d4 100%)',
    darkChrome: true,
  },
  sunset: {
    stops: [
      [0, '#fb7185'],
      [0.52, '#f97316'],
      [1, '#fbbf24'],
    ],
    previewCss: 'linear-gradient(135deg, #fb7185 0%, #f97316 52%, #fbbf24 100%)',
    darkChrome: false,
  },
  carbon: {
    stops: [
      [0, '#0f172a'],
      [0.55, '#1e293b'],
      [1, '#334155'],
    ],
    previewCss: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #334155 100%)',
    darkChrome: true,
  },
  paper: {
    stops: [
      [0, '#f8fafc'],
      [0.5, '#eef2ff'],
      [1, '#e2e8f0'],
    ],
    previewCss: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #e2e8f0 100%)',
    darkChrome: false,
  },
  none: {
    stops: [
      [0, '#ffffff'],
      [1, '#ffffff'],
    ],
    previewCss: '#f8fafc',
    darkChrome: false,
  },
};

export function computeFocusViewport(
  _viewport: ViewportMeta,
  clickTarget: ClickTarget | undefined,
  zoomMode: ZoomMode,
): CropRegion {
  if (zoomMode === 'full' || !clickTarget) {
    return { sx: 0, sy: 0, sw: 1, sh: 1 };
  }

  const sw = zoomMode === 'tight' ? 0.56 : 0.78;
  const sh = zoomMode === 'tight' ? 0.56 : 0.78;

  const cx = Math.max(0, Math.min(1, clickTarget.x));
  const cy = Math.max(0, Math.min(1, clickTarget.y));

  let sx = cx - sw / 2;
  let sy = cy - sh / 2;

  sx = Math.max(0, Math.min(1 - sw, sx));
  sy = Math.max(0, Math.min(1 - sh, sy));

  return { sx, sy, sw, sh };
}

export function mapNormPointToCanvas(pt: NormalizedPoint, layout: RenderLayout): { x: number; y: number } {
  const rx = (pt.x - layout.crop.sx) / layout.crop.sw;
  const ry = (pt.y - layout.crop.sy) / layout.crop.sh;
  return {
    x: layout.imageX + rx * layout.imageW,
    y: layout.imageY + ry * layout.imageH,
  };
}

export function mapCanvasPointToNorm(
  cx: number,
  cy: number,
  layout: RenderLayout,
): NormalizedPoint {
  const rx = (cx - layout.imageX) / layout.imageW;
  const ry = (cy - layout.imageY) / layout.imageH;
  return {
    x: Math.max(0, Math.min(1, layout.crop.sx + rx * layout.crop.sw)),
    y: Math.max(0, Math.min(1, layout.crop.sy + ry * layout.crop.sh)),
  };
}

export function mapNormRectToCanvas(rect: NormalizedRect, layout: RenderLayout) {
  const p1 = mapNormPointToCanvas({ x: rect.x, y: rect.y }, layout);
  const p2 = mapNormPointToCanvas({ x: rect.x + rect.w, y: rect.y + rect.h }, layout);
  return {
    x: p1.x,
    y: p1.y,
    w: p2.x - p1.x,
    h: p2.y - p1.y,
  };
}

export function computeRenderLayout(
  step: Step,
  style: StudioStyle,
  targetWidth = 1200,
): RenderLayout {
  const crop = computeFocusViewport(step.viewport, step.clickTarget, step.zoomOverride ?? style.zoomMode);
  const pad = style.backgroundPreset === 'none' ? 0 : Math.max(0, Math.round(style.padding));
  const chromeH = style.browserFrame && style.backgroundPreset !== 'none' ? 40 : 0;

  const vpAspect =
    step.viewport.width > 0 && step.viewport.height > 0
      ? step.viewport.height / step.viewport.width
      : 760 / 1280;

  const imageW = Math.max(320, targetWidth - pad * 2);
  const cropAspect = (vpAspect * crop.sh) / crop.sw;
  const imageH = Math.round(imageW * cropAspect);

  const frameX = pad;
  const frameY = pad;
  const frameW = imageW;
  const frameH = imageH + chromeH;

  return {
    canvasWidth: targetWidth,
    canvasHeight: frameH + pad * 2,
    frameX,
    frameY,
    frameW,
    frameH,
    imageX: frameX,
    imageY: frameY + chromeH,
    imageW,
    imageH,
    crop,
  };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load screenshot image'));
    img.src = src;
  });
}

function applyIrreversibleBlur(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  ann: BlurAnnotation,
  layout: RenderLayout,
) {
  const box = mapNormRectToCanvas(ann.rect, layout);
  const x = Math.max(layout.imageX, Math.round(box.x));
  const y = Math.max(layout.imageY, Math.round(box.y));
  const maxW = layout.imageX + layout.imageW - x;
  const maxH = layout.imageY + layout.imageH - y;
  const w = Math.min(maxW, Math.round(box.w));
  const h = Math.min(maxH, Math.round(box.h));
  if (w < 4 || h < 4) return;

  ctx.save();
  roundedRect(ctx, x, y, w, h, 8);
  ctx.clip();

  if (ann.blurStyle === 'mosaic') {
    const block = Math.max(6, Math.round(ann.intensity * 0.9));
    const tinyW = Math.max(2, Math.round(w / block));
    const tinyH = Math.max(2, Math.round(h / block));
    const off = document.createElement('canvas');
    off.width = tinyW;
    off.height = tinyH;
    const octx = off.getContext('2d');
    if (octx) {
      octx.drawImage(sourceCanvas, x, y, w, h, 0, 0, tinyW, tinyH);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, tinyW, tinyH, x, y, w, h);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.fillRect(x, y, w, h);
  } else {
    // True pixel blur + mild tint overlay so text cannot be recovered
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (octx) {
      octx.filter = `blur(${Math.max(6, ann.intensity)}px)`;
      octx.drawImage(sourceCanvas, x - 12, y - 12, w + 24, h + 24, -12, -12, w + 24, h + 24);
      ctx.drawImage(off, x, y, w, h);
    }
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();

  // Subtle dashed shield border indicating redacted area
  ctx.save();
  roundedRect(ctx, x, y, w, h, 8);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  strokeWidth: number,
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 16 + strokeWidth * 2;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = strokeWidth + 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawAnnotation(
  ctx: CanvasRenderingContext2D,
  ann: Annotation,
  step: Step,
  style: StudioStyle,
  layout: RenderLayout,
) {
  const accent = ann.color || style.accentColor || '#6366f1';

  if (ann.kind === 'highlight') {
    const r = mapNormRectToCanvas(ann.rect, layout);
    const sw = ann.strokeWidth ?? 3;
    ctx.save();
    roundedRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = accent + '1A';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = sw + 3;
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = sw;
    ctx.stroke();
    ctx.restore();
  } else if (ann.kind === 'arrow') {
    const p1 = mapNormPointToCanvas(ann.from, layout);
    const p2 = mapNormPointToCanvas(ann.to, layout);
    drawArrow(ctx, p1.x, p1.y, p2.x, p2.y, accent, ann.strokeWidth ?? 4);
  } else if (ann.kind === 'callout') {
    const pt = mapNormPointToCanvas({ x: ann.x, y: ann.y }, layout);
    ctx.save();
    ctx.font = '600 15px Inter, "PingFang SC", system-ui, sans-serif';
    const textW = ctx.measureText(ann.text).width;
    const bw = textW + 28;
    const bh = 36;
    const bx = Math.max(layout.imageX + 8, Math.min(layout.imageX + layout.imageW - bw - 8, pt.x - bw / 2));
    const by = Math.max(layout.imageY + 8, Math.min(layout.imageY + layout.imageH - bh - 8, pt.y - bh / 2));
    ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = accent;
    roundedRect(ctx, bx, by, bw, bh, 18);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(ann.text, bx + 14, by + bh / 2 + 0.5);
    ctx.restore();
  } else if (ann.kind === 'click') {
    const pt = mapNormPointToCanvas({ x: ann.x, y: ann.y }, layout);
    ctx.save();
    // Outer translucent glow ring
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = accent + '30';
    ctx.fill();

    // Inner solid crisp ring
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Center dot or step badge
    if (style.showStepBadge) {
      ctx.beginPath();
      ctx.arc(pt.x + 19, pt.y - 19, 13, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(step.order), pt.x + 19, pt.y - 18.5);
    }
    ctx.restore();
  }
}

export async function renderStepCanvas(
  step: Step,
  style: StudioStyle,
  brand: BrandConfig,
  options: { width?: number; showWatermark?: boolean; hideClickMarker?: boolean } = {},
): Promise<{ canvas: HTMLCanvasElement; layout: RenderLayout }> {
  const width = options.width ?? 1200;
  const layout = computeRenderLayout(step, style, width);

  const canvas = document.createElement('canvas');
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, layout };

  // 1. Studio Background
  const bg = STUDIO_BACKGROUNDS[style.backgroundPreset] ?? STUDIO_BACKGROUNDS.aurora;
  if (style.backgroundPreset === 'none') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
  } else {
    const grad = ctx.createLinearGradient(0, 0, layout.canvasWidth, layout.canvasHeight);
    for (const [stop, color] of bg.stops) grad.addColorStop(stop, color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);

    // Soft radial sheen
    const sheen = ctx.createRadialGradient(
      layout.canvasWidth * 0.2,
      layout.canvasHeight * 0.14,
      20,
      layout.canvasWidth * 0.2,
      layout.canvasHeight * 0.14,
      layout.canvasWidth * 0.65,
    );
    sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
  }

  // 2. Drop Shadow behind browser frame
  const radius = style.backgroundPreset === 'none' ? 0 : style.borderRadius;
  if (style.shadow && style.backgroundPreset !== 'none') {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#ffffff';
    roundedRect(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, radius);
    ctx.fill();
    ctx.restore();
  }

  // 3. Clip frame contents
  ctx.save();
  roundedRect(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, radius);
  ctx.clip();

  // macOS Browser Chrome
  const chromeH = layout.imageY - layout.frameY;
  if (chromeH > 0) {
    ctx.fillStyle = bg.darkChrome ? '#1e293b' : '#f1f5f9';
    ctx.fillRect(layout.frameX, layout.frameY, layout.frameW, chromeH);

    // Traffic lights
    const dots = ['#ef4444', '#f59e0b', '#22c55e'];
    dots.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(layout.frameX + 20 + i * 18, layout.frameY + chromeH / 2, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // URL pill
    const pillW = Math.min(540, layout.frameW * 0.56);
    const pillX = layout.frameX + (layout.frameW - pillW) / 2;
    ctx.fillStyle = bg.darkChrome ? 'rgba(255,255,255,0.08)' : '#ffffff';
    roundedRect(ctx, pillX, layout.frameY + 8, pillW, chromeH - 16, 8);
    ctx.fill();
    ctx.fillStyle = bg.darkChrome ? '#cbd5e1' : '#64748b';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortUrl = step.url ? step.url.replace(/^https?:\/\//, '').slice(0, 62) : 'stepcraft://local';
    ctx.fillText(shortUrl, pillX + pillW / 2, layout.frameY + chromeH / 2);
    ctx.textAlign = 'left';

    // Divider line
    ctx.fillStyle = bg.darkChrome ? 'rgba(255,255,255,0.08)' : '#e2e8f0';
    ctx.fillRect(layout.frameX, layout.imageY - 1, layout.frameW, 1);
  }

  // 4. Draw screenshot (or clean Note card placeholder)
  if (step.screenshotDataUrl) {
    try {
      const img = await loadImage(step.screenshotDataUrl);
      const sx = layout.crop.sx * img.width;
      const sy = layout.crop.sy * img.height;
      const sw = layout.crop.sw * img.width;
      const sh = layout.crop.sh * img.height;

      // Render zoomed image onto an intermediate canvas so blur filters read exact coordinates
      const baseCanvas = document.createElement('canvas');
      baseCanvas.width = layout.canvasWidth;
      baseCanvas.height = layout.canvasHeight;
      const bctx = baseCanvas.getContext('2d');
      if (bctx) {
        bctx.drawImage(img, sx, sy, sw, sh, layout.imageX, layout.imageY, layout.imageW, layout.imageH);
        ctx.drawImage(baseCanvas, 0, 0);

        // 5. Irreversible Pixel Redaction (Blur / Mosaic)
        for (const ann of step.annotations) {
          if (ann.kind === 'blur') {
            applyIrreversibleBlur(ctx, baseCanvas, ann, layout);
          }
        }
      }
    } catch {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(layout.imageX, layout.imageY, layout.imageW, layout.imageH);
    }
  } else {
    // Elegant Note step canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(layout.imageX, layout.imageY, layout.imageW, layout.imageH);
    ctx.fillStyle = style.accentColor;
    ctx.fillRect(layout.imageX + 64, layout.imageY + 120, 6, 120);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px Inter, "PingFang SC", system-ui, sans-serif';
    ctx.fillText(step.title.slice(0, 44), layout.imageX + 94, layout.imageY + 165);
    ctx.fillStyle = '#475569';
    ctx.font = '20px Inter, "PingFang SC", system-ui, sans-serif';
    ctx.fillText((step.description || '').slice(0, 72), layout.imageX + 94, layout.imageY + 215);
  }

  // 6. Spotlight Dimming around target
  if (style.spotlight && step.clickTarget && step.screenshotDataUrl) {
    const tr = step.clickTarget.rect
      ? mapNormRectToCanvas(step.clickTarget.rect, layout)
      : (() => {
          const p = mapNormPointToCanvas(step.clickTarget, layout);
          return { x: p.x - 56, y: p.y - 28, w: 112, h: 56 };
        })();

    const padSpotlight = 10;
    const cx = tr.x - padSpotlight;
    const cy = tr.y - padSpotlight;
    const cw = tr.w + padSpotlight * 2;
    const ch = tr.h + padSpotlight * 2;

    ctx.save();
    ctx.fillStyle = `rgba(15, 23, 42, ${Math.max(0.08, Math.min(0.85, style.spotlightOpacity))})`;
    ctx.beginPath();
    ctx.rect(layout.imageX, layout.imageY, layout.imageW, layout.imageH);
    const rad = Math.min(12, cw / 2, ch / 2);
    ctx.moveTo(cx + rad, cy);
    ctx.arcTo(cx + cw, cy, cx + cw, cy + ch, rad);
    ctx.arcTo(cx + cw, cy + ch, cx, cy + ch, rad);
    ctx.arcTo(cx, cy + ch, cx, cy, rad);
    ctx.arcTo(cx, cy, cx + cw, cy, rad);
    ctx.closePath();
    ctx.fill('evenodd');

    // Crisp rim around spotlight hole
    roundedRect(ctx, cx, cy, cw, ch, rad);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 7. Non-blur annotations (highlights, arrows, click markers, callouts)
  for (const ann of step.annotations) {
    if (ann.kind === 'blur') continue;
    if (ann.kind === 'click' && options.hideClickMarker) continue;
    drawAnnotation(ctx, ann, step, style, layout);
  }

  ctx.restore(); // end frame clip

  // Subtle glass border on frame
  if (style.backgroundPreset !== 'none') {
    ctx.save();
    roundedRect(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, radius);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // 8. Watermark / White-label badge
  const showBadge = options.showWatermark ?? !brand.hideWatermark;
  if (showBadge && style.backgroundPreset !== 'none' && layout.canvasHeight > 120) {
    const text = brand.hideWatermark && brand.brandName ? brand.brandName : 'Made with StepCraft';
    ctx.save();
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    const bx = layout.canvasWidth - tw - 32;
    const by = layout.canvasHeight - 32;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
    roundedRect(ctx, bx, by, tw + 20, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 10, by + 12.5);
    ctx.restore();
  }

  return { canvas, layout };
}

export async function renderStepToDataUrl(
  step: Step,
  style: StudioStyle,
  brand: BrandConfig,
  options: { width?: number; showWatermark?: boolean; hideClickMarker?: boolean } = {},
): Promise<{ dataUrl: string; layout: RenderLayout }> {
  const { canvas, layout } = await renderStepCanvas(step, style, brand, options);
  return { dataUrl: canvas.toDataURL('image/png'), layout };
}
