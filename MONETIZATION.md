# StepCraft 商业化变现落地手册 / Monetization Playbook

StepCraft 采用独立开发者最稳健的 **Open-Core（免费核心引流 + Pro 一次买断）** 模式：**零服务器成本、卖出即纯利润**。

---

## 1. 定价策略（Pricing Matrix）

| 版本 | 海外定价 (USD) | 国内定价 (CNY) | 包含权益 |
| :--- | :---: | :---: | :--- |
| **Free 免费版** | $0 | ¥0 | 完整录制、智能命名、自动打码基础规则、导出 Markdown ZIP / 飞书 Notion 富文本 / PDF / JSON（带轻柔 `Made with StepCraft` 角标） |
| **Pro 个人买断版** | **$19 一次买断**（早鸟 $12） | **¥49 一次买断**（早鸟 ¥29） | 解锁全部 Pro：去水印与自定义品牌页脚、**单文件交互式点击演示 (`.html`)**、**高清一图流竖版长图 (`.png`)**、自定义正则打码、自带 Key AI 全文润色与翻译 |
| **Team 团队版**（可选 V2） | $79（5 席位） | ¥199（5 席位） | 共享品牌水印预设 + 导出统一团队模板 JSON |

> 对比 Scribe ($23–$29/**人/月**)、Tango ($20/**人/月**)、Supademo ($27/**月**)，**一次买断 $19 / ¥49** 对个人开发者、产品经理、客服主管、老师和自媒体博主几乎是“闭眼冲”的价格。

---

## 2. 10 分钟接通收款（零后端）

### 海外收款：Lemon Squeezy（已内置对接代码！）
代码位置：[`src/shared/license.ts`](./src/shared/license.ts) — 已经写好了 `https://api.lemonsqueezy.com/v1/licenses/activate` 真实激活请求！
1. 注册 [Lemon Squeezy](https://www.lemonsqueezy.com/) 并完成身份认证；
2. 创建一个 **Single Payment（一次性买断）** 商品：`StepCraft Pro — Lifetime License`（建议定价 $19，前 50 名放一个 `EARLY40` 折扣码）；
3. 在商品设置里勾选 **Generate License Keys**；
4. 发布前在 `src/shared/license.ts` 中删除/替换演示码 `STEPCRAFT-PRO-DEMO-2026`，并将“购买 Pro”链接指向你的 Lemon Squeezy Checkout URL。

### 国内收款：爱发电 / 面包多 / 个人微信小店
1. 上架一个「StepCraft Pro 永久授权码」数字商品（¥49 / 早鸟 ¥29）；
2. 用一个小 Cloudflare Worker（免费额度每天 10 万次请求）存授权码列表并提供 `/activate` 验证接口，在 `src/shared/license.ts` 里加一行 fallback 校验即可。

---

## 3. Chrome Web Store 上架清单

- [ ] 注册 Chrome Web Store 开发者账号（一次性 $5）
- [ ] 上传 `release/stepcraft-v1.0.0-chrome.zip`
- [ ] 准备 1280×800 商店宣传图（可直接复用 `docs/assets/` 截图）
- [ ] 填写隐私声明：**明确强调“所有截图、步骤、AI Key 均 100% 存储在用户本地浏览器，无自有服务器收集任何数据”**（极容易过审且转化率高）
- [ ] 上线后同步提交 **Edge 扩展商店**（免费！）与 **Firefox 附加组件商店**（免费！）

---

## 4. 可直接复制的冷启动宣发文案

### 小红书 / 即刻 / B站 动态（中文爆款角度）
> **标题：写操作手册不用再一张张截图画红框了！我搓了个离线插件，点一遍直接出长图+互动演示**
>
> 平时教同事操作后台、写产品说明书，最烦截 20 张图再一个个画红框标 1234，关键是公司后台有客户手机号和密钥，还不敢传云端工具。
>
> 于是干脆做了个 **StepCraft** Chrome 插件（开源 + 100% 本地运行）：
> 1. 点「开始录制」，正常操作网页一圈
> 2. 自动给每一步套上 Screen Studio 同款渐变画框 + 聚光灯高亮
> 3. 自动识别邮箱/手机号/API Key **不可逆像素打码**
> 4. 一键导出 **Markdown / 飞书 Notion / 竖版一图流长图 / 离线可点击互动演示 HTML**
>
> GitHub 开源地址放评论区，装上就能用～觉得好用点个 Star ✨

### Product Hunt / Reddit (`r/chrome_extensions`, `r/SideProject`, `r/productivity`)
> **I built a local-first Chrome extension that turns clicks into Screen-Studio-styled SOPs, interactive Supademo-style HTML demos, and vertical infographics — no cloud, no $29/mo subscription.**
>
> I love tools like Scribe and Tango, but I kept hitting 3 walls:
> 1. Raw full-viewport screenshots look ugly and need manual cropping.
> 2. My clients don't want internal dashboards / API keys uploaded to third-party clouds.
> 3. Paying $23–$29/seat/month just to document a workflow feels insane.
>
> So I shipped **StepCraft** (MV3, React, TypeScript, Canvas 2D, MIT open-core):
> - **Studio Frame Renderer**: 6 gradient backgrounds, macOS chrome, smart focus zoom & spotlight dimming
> - **Auto-Privacy Shield**: Detects emails, phones, cards, passwords & API keys (`sk-`, `ghp_`, JWT) and burns true pixel blur/mosaic into exports
> - **6 Client-Side Exports**: Markdown ZIP, Notion/Feishu Rich Copy, single-file offline Interactive Demo HTML, Vertical Long Poster PNG, Print PDF, and lossless `.stepcraft.json`
>
> Demo Pro key (offline preview): `STEPCRAFT-PRO-DEMO-2026`
> GitHub: https://github.com/chenhw-hjm/stepcraft
