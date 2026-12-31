import {
  DEFAULT_BRAND_CONFIG,
  DEFAULT_STUDIO_STYLE,
  Guide,
  Language,
  createId,
} from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawDashboardShell(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  activeNav: string,
  title: string,
  subtitle: string,
) {
  // Background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);

  // Sidebar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 232, H);

  // Brand mark
  const grad = ctx.createLinearGradient(24, 24, 56, 56);
  grad.addColorStop(0, '#6366f1');
  grad.addColorStop(1, '#a855f7');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, 24, 24, 34, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('A', 35, 47);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Acme Cloud', 70, 41);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Workspace · Pro', 70, 57);

  const navItems = ['Overview', 'Team & Roles', 'API Keys', 'Webhooks', 'Audit Logs', 'Billing'];
  navItems.forEach((item, idx) => {
    const ny = 104 + idx * 46;
    if (item === activeNav) {
      ctx.fillStyle = 'rgba(99, 102, 241, 0.22)';
      drawRoundedRect(ctx, 14, ny - 22, 204, 38, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 14px system-ui, sans-serif';
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 14px system-ui, sans-serif';
    }
    ctx.fillText('●  ' + item, 28, ny + 2);
  });

  // Top Header
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(232, 0, W - 232, 68);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(232, 68, W - 232, 1);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(title, 268, 36);
  ctx.fillStyle = '#64748b';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(subtitle, 268, 56);

  // User avatar pill on top right
  ctx.fillStyle = '#f1f5f9';
  drawRoundedRect(ctx, W - 196, 18, 164, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#6366f1';
  ctx.beginPath();
  ctx.arc(W - 178, 35, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('CW', W - 187, 39);
  ctx.fillStyle = '#334155';
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText('alex@acme.dev', W - 158, 39);
}

function renderScene(stepIndex: number): string {
  const W = 1280;
  const H = 760;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (stepIndex === 0) {
    drawDashboardShell(ctx, W, H, 'Overview', 'Workspace Overview', 'Monitor team usage, API traffic & security health');

    // KPI Cards
    const kpis = [
      { label: 'Active API Keys', value: '12', delta: '+2 this week', color: '#4f46e5' },
      { label: 'Monthly Requests', value: '1.48M', delta: '+18.4%', color: '#059669' },
      { label: 'Avg Latency', value: '42 ms', delta: '-6 ms', color: '#0284c7' },
      { label: 'Security Score', value: '98 / 100', delta: 'Healthy', color: '#7c3aed' },
    ];
    kpis.forEach((k, i) => {
      const cx = 268 + i * 246;
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, cx, 98, 228, 126, 14);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '500 13px system-ui, sans-serif';
      ctx.fillText(k.label, cx + 22, 130);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillText(k.value, cx + 22, 174);
      ctx.fillStyle = k.color;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(k.delta, cx + 22, 202);
    });

    // Chart Panel
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 268, 250, 966, 300, 16);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('API Traffic (Last 14 Days)', 296, 286);

    const bars = [48, 62, 54, 78, 92, 84, 110, 128, 102, 146, 158, 134, 172, 186];
    bars.forEach((bh, i) => {
      const bx = 304 + i * 64;
      const by = 508 - bh;
      const bg = ctx.createLinearGradient(bx, by, bx, 508);
      bg.addColorStop(0, '#6366f1');
      bg.addColorStop(1, '#c7d2fe');
      ctx.fillStyle = bg;
      drawRoundedRect(ctx, bx, by, 38, bh, 8);
      ctx.fill();
    });

    // Bottom Quick Action card
    ctx.fillStyle = '#eef2ff';
    drawRoundedRect(ctx, 268, 578, 966, 130, 16);
    ctx.fill();
    ctx.fillStyle = '#312e81';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('Recommended: Rotate production keys every 90 days', 300, 628);
    ctx.fillStyle = '#4338ca';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Open API Keys in the left navigation to issue a scoped secret key with IP allowlisting.', 300, 658);
  } else if (stepIndex === 1) {
    drawDashboardShell(ctx, W, H, 'API Keys', 'API Keys & Tokens', 'Create, scope, and revoke access tokens for your apps');

    // Primary CTA button at top right of main panel
    ctx.fillStyle = '#4f46e5';
    drawRoundedRect(ctx, 1020, 96, 214, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('+  Create New API Key', 1052, 124);

    // Search bar
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 268, 96, 360, 46, 10);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Search keys by name or owner...', 288, 124);

    // Table card
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 268, 168, 966, 480, 16);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();

    // Header row
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(269, 169, 964, 52);
    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('KEY NAME', 298, 200);
    ctx.fillText('SCOPE', 590, 200);
    ctx.fillText('OWNER', 790, 200);
    ctx.fillText('STATUS', 1060, 200);

    const rows = [
      ['Production Gateway', 'read:all · write:events', 'ops@acme.dev', 'Active', '#10b981'],
      ['Analytics Pipeline', 'read:metrics', 'data@acme.dev', 'Active', '#10b981'],
      ['Staging CI Runner', 'deploy:staging', 'ci@acme.dev', 'Expiring', '#f59e0b'],
      ['Legacy Webhook Sync', 'read:hooks', 'admin@acme.dev', 'Revoked', '#ef4444'],
    ];
    rows.forEach(([name, scope, owner, status, dot], i) => {
      const ry = 266 + i * 94;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(292, ry - 44, 918, 1);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText(name, 298, ry);
      ctx.fillStyle = '#475569';
      ctx.font = '13px monospace';
      ctx.fillText(scope, 590, ry);
      ctx.fillStyle = '#334155';
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText(owner, 790, ry);

      ctx.fillStyle = dot + '22';
      drawRoundedRect(ctx, 1054, ry - 18, 92, 28, 14);
      ctx.fill();
      ctx.fillStyle = dot;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText('● ' + status, 1068, ry);
    });
  } else if (stepIndex === 2) {
    // Modal dialog backdrop
    drawDashboardShell(ctx, W, H, 'API Keys', 'API Keys & Tokens', 'Create, scope, and revoke access tokens for your apps');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(0, 0, W, H);

    // Modal card
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 330, 128, 620, 504, 20);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Create Scoped API Key', 376, 186);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Grant minimum required permissions for production safety.', 376, 214);

    // Field 1: Key Name
    ctx.fillStyle = '#334155';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Key Name', 376, 266);
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, 376, 278, 528, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('checkout-service-prod', 396, 308);

    // Field 2: Owner Email (sensitive - auto blurred!)
    ctx.fillStyle = '#334155';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Security Alert Email', 376, 362);
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, 376, 374, 528, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('security-lead@acme-corp.com', 396, 404);

    // Field 3: Permission chips
    ctx.fillStyle = '#334155';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Permissions Scope', 376, 458);
    const chips = ['read:orders ✓', 'write:invoices ✓', 'admin:billing'];
    chips.forEach((chip, i) => {
      const selected = i < 2;
      ctx.fillStyle = selected ? '#eef2ff' : '#f1f5f9';
      drawRoundedRect(ctx, 376 + i * 172, 472, 158, 40, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#6366f1' : '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = selected ? '#4338ca' : '#64748b';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(chip, 396 + i * 172, 497);
    });

    // Buttons
    ctx.fillStyle = '#f1f5f9';
    drawRoundedRect(ctx, 646, 556, 114, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Cancel', 680, 584);

    ctx.fillStyle = '#4f46e5';
    drawRoundedRect(ctx, 774, 556, 130, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Generate Key', 794, 584);
  } else {
    drawDashboardShell(ctx, W, H, 'API Keys', 'API Keys & Tokens', 'Key successfully created — copy it now');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 320, 178, 640, 404, 20);
    ctx.fill();

    // Success icon
    ctx.fillStyle = '#dcfce7';
    ctx.beginPath();
    ctx.arc(406, 248, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('✓', 394, 258);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Your new API key is ready', 454, 244);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('For security reasons, we will not display this secret again.', 454, 270);

    // Secret key box (auto redacted!)
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, 376, 326, 528, 72, 12);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 17px monospace';
    ctx.fillText('sk-live-98fA42b7K0mP3xQ9vL2wZ8rT6yH1', 398, 368);

    // Copy button
    ctx.fillStyle = '#4f46e5';
    drawRoundedRect(ctx, 376, 424, 200, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Copy Secret Key', 420, 452);

    ctx.fillStyle = '#f1f5f9';
    drawRoundedRect(ctx, 594, 424, 150, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Done', 650, 452);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('🛡  StepCraft Auto-Privacy Shield detected & blurred your API secret!', 376, 524);
  }

  return canvas.toDataURL('image/png');
}

export function createSampleGuide(lang: Language = 'zh-CN'): Guide {
  const isZh = lang === 'zh-CN';
  const now = Date.now();
  const vp = { width: 1280, height: 760, dpr: 2 };

  return {
    id: createId('guide'),
    title: isZh ? '如何安全创建团队 API 密钥' : 'Create a Scoped Team API Key Safely',
    description: isZh
      ? '一份带智能聚焦、聚光灯高亮和自动敏感打码的示范教程，可直接体验导出交互演示与一图流长图。'
      : 'A showcase workflow demonstrating smart zoom, spotlight dimming, and auto-redacted secrets.',
    createdAt: now,
    updatedAt: now,
    language: lang,
    style: { ...DEFAULT_STUDIO_STYLE },
    brand: { ...DEFAULT_BRAND_CONFIG },
    tags: ['API', 'Security', 'SOP'],
    steps: [
      {
        id: createId('step'),
        order: 1,
        type: 'click',
        title: isZh ? '点击左侧导航栏中的「API Keys」' : 'Click "API Keys" in the left sidebar',
        description: isZh
          ? '登录控制台后，从左侧深色导航栏进入密钥管理页面。'
          : 'From the workspace overview, open API Keys in the left navigation rail.',
        url: 'https://console.acme.dev/overview',
        pageTitle: 'Acme Cloud — Overview',
        timestamp: now - 12000,
        screenshotDataUrl: renderScene(0),
        viewport: vp,
        clickTarget: {
          x: 0.09,
          y: 0.258,
          rect: { x: 0.011, y: 0.228, w: 0.16, h: 0.052 },
          label: 'API Keys',
          selector: 'nav a[href="/api-keys"]',
        },
        annotations: [
          {
            id: createId('ann'),
            kind: 'click',
            x: 0.09,
            y: 0.258,
            label: 'API Keys',
          },
        ],
        tip: isZh ? '建议普通开发者只申请最小权限密钥，避免使用超级管理员 Token。' : 'Follow least-privilege scoping for every integration.',
      },
      {
        id: createId('step'),
        order: 2,
        type: 'click',
        title: isZh ? '点击右上角「+ Create New API Key」按钮' : 'Click "+ Create New API Key"',
        description: isZh
          ? '在密钥列表页右上角打开新建密钥弹窗。'
          : 'Open the scoped key creation modal from the top-right action button.',
        url: 'https://console.acme.dev/api-keys',
        pageTitle: 'Acme Cloud — API Keys',
        timestamp: now - 8000,
        screenshotDataUrl: renderScene(1),
        viewport: vp,
        clickTarget: {
          x: 0.88,
          y: 0.156,
          rect: { x: 0.797, y: 0.126, w: 0.167, h: 0.061 },
          label: '+ Create New API Key',
          selector: 'button.create-key',
        },
        annotations: [
          {
            id: createId('ann'),
            kind: 'click',
            x: 0.88,
            y: 0.156,
            label: 'Create',
          },
        ],
      },
      {
        id: createId('step'),
        order: 3,
        type: 'input',
        title: isZh ? '填写名称并勾选权限后点击「Generate Key」' : 'Name the key, pick scopes, and click "Generate Key"',
        description: isZh
          ? '输入服务名称（如 checkout-service-prod），注意下方邮箱已被自动隐私护盾模糊打码。'
          : 'Notice how StepCraft Auto-Privacy Shield automatically blurred the alert email address before export.',
        url: 'https://console.acme.dev/api-keys/new',
        pageTitle: 'Acme Cloud — Create API Key',
        timestamp: now - 4000,
        screenshotDataUrl: renderScene(2),
        viewport: vp,
        clickTarget: {
          x: 0.656,
          y: 0.761,
          rect: { x: 0.604, y: 0.731, w: 0.102, h: 0.061 },
          label: 'Generate Key',
          selector: 'button.submit-key',
        },
        annotations: [
          {
            id: createId('ann'),
            kind: 'blur',
            rect: { x: 0.303, y: 0.498, w: 0.215, h: 0.048 },
            blurStyle: 'gaussian',
            intensity: 14,
            autoDetected: true,
            reason: 'email',
          },
          {
            id: createId('ann'),
            kind: 'highlight',
            rect: { x: 0.289, y: 0.614, w: 0.268, h: 0.066 },
            strokeWidth: 3,
          },
          {
            id: createId('ann'),
            kind: 'click',
            x: 0.656,
            y: 0.761,
            label: 'Generate Key',
          },
        ],
      },
      {
        id: createId('step'),
        order: 4,
        type: 'click',
        title: isZh ? '点击「Copy Secret Key」保存密钥（已自动打码）' : 'Click "Copy Secret Key" (auto-redacted in guide)',
        description: isZh
          ? '密钥只会显示一次，请存入 1Password 或环境变量。截图中的 sk-live 密钥已自动执行不可逆模糊处理。'
          : 'Store the secret in your vault immediately. The live sk-live token is permanently redacted in rendered exports.',
        url: 'https://console.acme.dev/api-keys/created',
        pageTitle: 'Acme Cloud — Key Ready',
        timestamp: now,
        screenshotDataUrl: renderScene(3),
        viewport: vp,
        clickTarget: {
          x: 0.372,
          y: 0.588,
          rect: { x: 0.294, y: 0.558, w: 0.156, h: 0.061 },
          label: 'Copy Secret Key',
          selector: 'button.copy-secret',
        },
        annotations: [
          {
            id: createId('ann'),
            kind: 'blur',
            rect: { x: 0.302, y: 0.442, w: 0.39, h: 0.072 },
            blurStyle: 'mosaic',
            intensity: 14,
            autoDetected: true,
            reason: 'api-key',
          },
          {
            id: createId('ann'),
            kind: 'click',
            x: 0.372,
            y: 0.588,
            label: 'Copy',
          },
        ],
        tip: isZh ? '点击右上角「交互演示预览」或「导出工坊」可体验 Supademo 互动模式与一图流长图！' : 'Hit "Interactive Demo" above to test the Supademo click-through player!',
      },
    ],
  };
}
