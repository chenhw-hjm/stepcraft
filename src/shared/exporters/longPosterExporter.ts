import { Guide } from '../types';
import { renderStepCanvas } from '../studioRenderer';

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (!text) return [];
  const lines: string[] = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export async function exportLongPosterPng(guide: Guide): Promise<string> {
  const W = 1080;
  const padX = 56;
  const cardW = W - padX * 2;
  const imgW = cardW - 48;

  const tempCanvas = document.createElement('canvas');
  const mctx = tempCanvas.getContext('2d')!;

  // Pre-render each Studio step frame & measure dynamic card heights
  const stepEntries: {
    canvas: HTMLCanvasElement;
    titleLines: string[];
    descLines: string[];
    drawH: number;
    cardH: number;
  }[] = [];

  for (let i = 0; i < guide.steps.length; i++) {
    const step = guide.steps[i];
    const { canvas } = await renderStepCanvas(step, guide.style, guide.brand, {
      width: imgW,
      showWatermark: false,
    });
    mctx.font = 'bold 28px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    const titleLines = wrapText(mctx, step.title, cardW - 116);
    mctx.font = '19px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    const descLines = wrapText(mctx, step.description || '', cardW - 116);
    const drawH = Math.round((canvas.height / canvas.width) * imgW);
    const textH = titleLines.length * 38 + (descLines.length ? descLines.length * 29 + 10 : 0);
    const cardH = Math.max(96, 36 + textH + 22 + drawH + 28);
    stepEntries.push({ canvas, titleLines, descLines, drawH, cardH });
  }

  const headerH = 260;
  const footerH = 110;
  const gap = 32;
  const totalH =
    headerH +
    stepEntries.reduce((sum, e) => sum + e.cardH + gap, 0) +
    footerH +
    36;

  const out = document.createElement('canvas');
  out.width = W;
  out.height = totalH;
  const ctx = out.getContext('2d')!;

  // Crisp page backdrop
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, W, totalH);

  // Hero Cover Banner
  const heroGrad = ctx.createLinearGradient(0, 0, W, headerH);
  heroGrad.addColorStop(0, '#0f172a');
  heroGrad.addColorStop(0.55, '#312e81');
  heroGrad.addColorStop(1, guide.style.accentColor || '#6366f1');
  ctx.fillStyle = heroGrad;
  ctx.fillRect(0, 0, W, headerH);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, padX, 46, 200, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#e0e7ff';
  ctx.font = 'bold 15px Inter, "PingFang SC", system-ui, sans-serif';
  ctx.fillText(`✦ ${guide.steps.length} STEPS · SOP GUIDE`, padX + 18, 68);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  const heroLines = wrapText(ctx, guide.title, W - padX * 2).slice(0, 2);
  heroLines.forEach((l, i) => ctx.fillText(l, padX, 134 + i * 52));

  if (guide.description) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '19px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.fillText(guide.description.slice(0, 56), padX, 218);
  }

  // Step Cards
  let y = headerH + 36;
  stepEntries.forEach((entry, idx) => {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, padX, y, cardW, entry.cardH, 24);
    ctx.fill();
    ctx.restore();

    // Number badge
    ctx.fillStyle = guide.style.accentColor || '#6366f1';
    roundRect(ctx, padX + 24, y + 30, 44, 44, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(idx + 1), padX + 46, y + 60);
    ctx.textAlign = 'left';

    // Title
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    let ty = y + 60;
    entry.titleLines.forEach((line) => {
      ctx.fillText(line, padX + 86, ty);
      ty += 38;
    });

    // Desc
    if (entry.descLines.length) {
      ty += 4;
      ctx.fillStyle = '#64748b';
      ctx.font = '19px Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
      entry.descLines.forEach((line) => {
        ctx.fillText(line, padX + 86, ty);
        ty += 29;
      });
    }

    // Rendered Studio Frame
    const imgY = y + entry.cardH - 28 - entry.drawH;
    ctx.save();
    roundRect(ctx, padX + 24, imgY, imgW, entry.drawH, 16);
    ctx.clip();
    ctx.drawImage(entry.canvas, padX + 24, imgY, imgW, entry.drawH);
    ctx.restore();

    y += entry.cardH + gap;
  });

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '600 18px Inter, "PingFang SC", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const footerText = guide.brand.hideWatermark
    ? guide.brand.footerText || guide.brand.brandName
    : 'Created locally with StepCraft · 100% Privacy-First';
  ctx.fillText(footerText, W / 2, totalH - 48);

  return out.toDataURL('image/png');
}
