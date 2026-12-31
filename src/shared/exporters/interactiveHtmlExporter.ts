import { Guide } from '../types';
import { mapNormPointToCanvas, renderStepToDataUrl } from '../studioRenderer';

export interface RenderedDemoStep {
  order: number;
  title: string;
  description: string;
  tip?: string;
  url: string;
  imageDataUrl: string;
  hotspot?: { leftPct: number; topPct: number; label: string };
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildInteractiveHtmlDocument(guide: Guide, renderedSteps: RenderedDemoStep[]): string {
  const isZh = guide.language === 'zh-CN';
  const safeTitle = escapeHtml(guide.title);
  const safeDesc = escapeHtml(guide.description);
  const footerText = guide.brand.hideWatermark
    ? escapeHtml(guide.brand.footerText || guide.brand.brandName)
    : 'Created locally with StepCraft · 100% Privacy-First';

  // Escape '<' inside JSON so </script> can never break out
  const stepsJson = JSON.stringify(renderedSteps).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${safeTitle}</title>
<style>
  :root {
    --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; --muted: #64748b;
    --border: #e2e8f0; --accent: ${escapeHtml(guide.style.accentColor || '#6366f1')};
  }
  [data-theme="dark"] {
    --bg: #0b1120; --surface: #111827; --text: #f1f5f9; --muted: #94a3b8;
    --border: #1e293b;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Inter, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif; background: var(--bg); color: var(--text); }
  header {
    position: sticky; top: 0; z-index: 40; display: flex; align-items: center; justify-content: space-between;
    padding: 14px 24px; background: color-mix(in srgb, var(--surface) 88%, transparent);
    backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); gap: 16px; flex-wrap: wrap;
  }
  .brand { font-weight: 800; font-size: 15px; display: flex; align-items: center; gap: 8px; }
  .pill { display: inline-flex; padding: 3px; background: var(--bg); border: 1px solid var(--border); border-radius: 999px; gap: 2px; }
  .pill button {
    border: none; background: transparent; color: var(--muted); padding: 7px 14px; border-radius: 999px;
    font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .pill button.active { background: var(--accent); color: #fff; }
  .icon-btn {
    border: 1px solid var(--border); background: var(--surface); color: var(--text);
    padding: 7px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .layout { max-width: 1180px; margin: 0 auto; padding: 28px 20px 64px; display: grid; grid-template-columns: 260px 1fr; gap: 28px; }
  @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } .toc { display: none; } }
  .toc { position: sticky; top: 82px; align-self: start; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px; }
  .toc h3 { margin: 0 0 12px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
  .toc a { display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 10px; color: var(--text); text-decoration: none; font-size: 13px; }
  .toc a:hover { background: var(--bg); }
  .hero h1 { margin: 0 0 8px; font-size: 30px; letter-spacing: -0.02em; }
  .hero p { margin: 0 0 24px; color: var(--muted); font-size: 15px; line-height: 1.6; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 24px; margin-bottom: 24px; box-shadow: 0 8px 24px -16px rgba(15,23,42,.18); }
  .card-head { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 14px; }
  .num { width: 32px; height: 32px; border-radius: 10px; background: var(--accent); color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .card h2 { margin: 0; font-size: 19px; }
  .card p { margin: 6px 0 0; color: var(--muted); font-size: 14px; line-height: 1.6; }
  .card img { width: 100%; display: block; border-radius: 14px; margin-top: 14px; cursor: zoom-in; }
  .tip { margin-top: 14px; padding: 12px 14px; border-left: 4px solid var(--accent); background: color-mix(in srgb, var(--accent) 8%, var(--surface)); border-radius: 8px; font-size: 13px; }
  /* Interactive Demo Mode */
  .demo-wrap { max-width: 1080px; margin: 28px auto 64px; padding: 0 20px; display: none; }
  .demo-wrap.active { display: block; }
  .guide-wrap.hidden { display: none; }
  .progress { height: 6px; background: var(--border); border-radius: 999px; overflow: hidden; margin-bottom: 18px; }
  .progress > div { height: 100%; background: var(--accent); transition: width 260ms ease; }
  .stage { position: relative; border-radius: 20px; overflow: hidden; border: 1px solid var(--border); background: var(--surface); box-shadow: 0 24px 60px -20px rgba(15,23,42,.35); }
  .stage img { width: 100%; display: block; user-select: none; }
  .hotspot { position: absolute; transform: translate(-50%, -50%); cursor: pointer; z-index: 10; }
  .hotspot-core { width: 34px; height: 34px; border-radius: 999px; background: var(--accent); border: 3px solid #fff; box-shadow: 0 8px 20px rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 13px; }
  .hotspot-ring { position: absolute; inset: 0; border-radius: 999px; border: 3px solid var(--accent); animation: hPulse 1.7s infinite; }
  @keyframes hPulse { 0% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(2.2); opacity: 0; } }
  .hotspot-tip { position: absolute; left: 50%; top: calc(100% + 12px); transform: translateX(-50%); white-space: nowrap; background: #0f172a; color: #fff; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; box-shadow: 0 12px 28px rgba(0,0,0,.35); }
  .demo-bar { display: flex; align-items: center; justify-content: space-between; margin-top: 18px; gap: 12px; flex-wrap: wrap; }
  .btn-primary { background: var(--accent); color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 700; cursor: pointer; }
  .btn-ghost { background: var(--surface); color: var(--text); border: 1px solid var(--border); padding: 10px 16px; border-radius: 10px; font-weight: 600; cursor: pointer; }
  .lightbox { position: fixed; inset: 0; background: rgba(15,23,42,.88); display: none; align-items: center; justify-content: center; z-index: 90; padding: 24px; cursor: zoom-out; }
  .lightbox.open { display: flex; }
  .lightbox img { max-width: 96vw; max-height: 92vh; border-radius: 12px; }
  footer { text-align: center; padding: 24px; color: var(--muted); font-size: 13px; }
</style>
</head>
<body>
<header>
  <div class="brand">✦ ${safeTitle}</div>
  <div style="display:flex;align-items:center;gap:10px;">
    <div class="pill">
      <button id="modeGuideBtn" class="active">${isZh ? '图文 SOP' : 'SOP Guide'}</button>
      <button id="modeDemoBtn">${isZh ? '交互演示' : 'Interactive Demo'}</button>
    </div>
    <button id="themeBtn" class="icon-btn">◐</button>
  </div>
</header>

<div id="guideWrap" class="guide-wrap">
  <div class="layout">
    <aside class="toc">
      <h3>${isZh ? '步骤目录' : 'Steps'}</h3>
      ${renderedSteps.map((s) => `<a href="#step-${s.order}"><strong>${s.order}.</strong> <span>${escapeHtml(s.title)}</span></a>`).join('\n      ')}
    </aside>
    <main>
      <div class="hero">
        <h1>${safeTitle}</h1>
        ${safeDesc ? `<p>${safeDesc}</p>` : ''}
      </div>
      ${renderedSteps
        .map(
          (s) => `<article class="card" id="step-${s.order}">
        <div class="card-head">
          <div class="num">${s.order}</div>
          <div>
            <h2>${escapeHtml(s.title)}</h2>
            ${s.description ? `<p>${escapeHtml(s.description)}</p>` : ''}
          </div>
        </div>
        <img src="${s.imageDataUrl}" alt="${escapeHtml(s.title)}" onclick="openLightbox(this.src)" />
        ${s.tip ? `<div class="tip"><strong>💡 ${isZh ? '提示' : 'Tip'}:</strong> ${escapeHtml(s.tip)}</div>` : ''}
      </article>`,
        )
        .join('\n      ')}
    </main>
  </div>
</div>

<div id="demoWrap" class="demo-wrap">
  <div class="progress"><div id="demoProg" style="width:0%"></div></div>
  <div class="stage">
    <img id="demoImg" alt="demo step" />
    <div id="demoHotspot" class="hotspot" style="display:none">
      <div class="hotspot-ring"></div>
      <div class="hotspot-core" id="hsNum">1</div>
      <div class="hotspot-tip" id="hsTip"></div>
    </div>
  </div>
  <div class="demo-bar">
    <div>
      <strong id="demoStepTitle" style="font-size:17px;"></strong>
      <div id="demoStepDesc" style="color:var(--muted);font-size:13px;margin-top:4px;"></div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button class="btn-ghost" id="prevBtn">${isZh ? '← 上一步' : '← Prev'}</button>
      <button class="btn-ghost" id="autoBtn">${isZh ? '自动播放' : 'Auto Play'}</button>
      <button class="btn-primary" id="nextBtn">${isZh ? '下一步 →' : 'Next →'}</button>
    </div>
  </div>
</div>

<div id="lightbox" class="lightbox" onclick="this.classList.remove('open')"><img id="lightboxImg" alt="zoom"/></div>
<footer>${footerText}</footer>

<script>
const STEPS = ${stepsJson};
let idx = 0;
let timer = null;

function openLightbox(src){
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightbox').classList.add('open');
}

function renderDemo(){
  const s = STEPS[idx];
  if (!s) return;
  document.getElementById('demoImg').src = s.imageDataUrl;
  document.getElementById('demoStepTitle').textContent = s.order + '. ' + s.title;
  document.getElementById('demoStepDesc').textContent = s.description || '';
  document.getElementById('demoProg').style.width = (((idx + 1) / STEPS.length) * 100) + '%';
  const hs = document.getElementById('demoHotspot');
  if (s.hotspot) {
    hs.style.display = 'block';
    hs.style.left = s.hotspot.leftPct + '%';
    hs.style.top = s.hotspot.topPct + '%';
    document.getElementById('hsNum').textContent = s.order;
    document.getElementById('hsTip').textContent = s.hotspot.label || s.title;
  } else {
    hs.style.display = 'none';
  }
}

function next(){ idx = (idx + 1) % STEPS.length; renderDemo(); }
function prev(){ idx = (idx - 1 + STEPS.length) % STEPS.length; renderDemo(); }

document.getElementById('demoHotspot').onclick = next;
document.getElementById('nextBtn').onclick = next;
document.getElementById('prevBtn').onclick = prev;
document.getElementById('autoBtn').onclick = function(){
  if (timer) { clearInterval(timer); timer = null; this.textContent = ${JSON.stringify(isZh ? '自动播放' : 'Auto Play')}; }
  else { timer = setInterval(next, 2600); this.textContent = ${JSON.stringify(isZh ? '暂停' : 'Pause')}; }
};

document.getElementById('modeGuideBtn').onclick = function(){
  this.classList.add('active');
  document.getElementById('modeDemoBtn').classList.remove('active');
  document.getElementById('guideWrap').classList.remove('hidden');
  document.getElementById('demoWrap').classList.remove('active');
};
document.getElementById('modeDemoBtn').onclick = function(){
  this.classList.add('active');
  document.getElementById('modeGuideBtn').classList.remove('active');
  document.getElementById('guideWrap').classList.add('hidden');
  document.getElementById('demoWrap').classList.add('active');
  renderDemo();
};
document.getElementById('themeBtn').onclick = function(){
  const cur = document.documentElement.getAttribute('data-theme');
  document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
};
window.addEventListener('keydown', (e) => {
  if (!document.getElementById('demoWrap').classList.contains('active')) return;
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') prev();
});
renderDemo();
</script>
</body>
</html>`;
}

export async function renderGuideForInteractiveHtml(guide: Guide): Promise<RenderedDemoStep[]> {
  const rendered: RenderedDemoStep[] = [];
  for (let i = 0; i < guide.steps.length; i++) {
    const step = guide.steps[i];
    const { dataUrl, layout } = await renderStepToDataUrl(step, guide.style, guide.brand, {
      width: 1200,
      hideClickMarker: true,
    });
    let hotspot: RenderedDemoStep['hotspot'];
    if (step.clickTarget) {
      const pt = mapNormPointToCanvas({ x: step.clickTarget.x, y: step.clickTarget.y }, layout);
      hotspot = {
        leftPct: Number(((pt.x / layout.canvasWidth) * 100).toFixed(2)),
        topPct: Number(((pt.y / layout.canvasHeight) * 100).toFixed(2)),
        label: step.clickTarget.label || step.title,
      };
    }
    rendered.push({
      order: i + 1,
      title: step.title,
      description: step.description,
      tip: step.tip,
      url: step.url,
      imageDataUrl: dataUrl,
      hotspot,
    });
  }
  return rendered;
}

export async function exportInteractiveHtml(guide: Guide): Promise<string> {
  const steps = await renderGuideForInteractiveHtml(guide);
  return buildInteractiveHtmlDocument(guide, steps);
}
