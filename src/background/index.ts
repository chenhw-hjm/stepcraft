import {
  getGuide,
  getRecordingSession,
  getSettings,
  saveGuide,
  saveRecordingSession,
} from '../shared/db';
import {
  DEFAULT_BRAND_CONFIG,
  DEFAULT_RECORDING_SESSION,
  DEFAULT_STUDIO_STYLE,
  Guide,
  Step,
  createId,
} from '../shared/types';
import { shouldCoalesceStep } from '../content/coalescer';

async function syncTab(tabId: number) {
  const [session, settings] = await Promise.all([getRecordingSession(), getSettings()]);
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: 'SYNC_RECORDING_STATE',
      active: session.active && session.tabId === tabId,
      paused: session.paused,
      stepCount: session.stepCount,
      language: settings.language,
      privacy: settings.privacy,
    });
  } catch {
    // Tab might not allow injection (chrome://, Web Store, etc.)
  }
}

async function injectAndSync(tabId: number) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    });
  } catch {
    // Restricted page or already injected
  }
  await syncTab(tabId);
}

async function startRecording(tabId?: number) {
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const targetTabId = tabId ?? activeTab?.id;
  if (!targetTabId) return { ok: false, error: 'No active browser tab found.' };

  const settings = await getSettings();
  const isZh = settings.language === 'zh-CN';
  const now = Date.now();
  const guide: Guide = {
    id: createId('guide'),
    title: activeTab?.title
      ? isZh
        ? `${activeTab.title.slice(0, 32)} 操作指南`
        : `How to use ${activeTab.title.slice(0, 32)}`
      : isZh
        ? '新建操作指南'
        : 'New StepCraft Guide',
    description: '',
    createdAt: now,
    updatedAt: now,
    language: settings.language,
    steps: [],
    style: {
      ...DEFAULT_STUDIO_STYLE,
      zoomMode: settings.autoSmartZoom ? 'focus' : 'full',
    },
    brand: { ...DEFAULT_BRAND_CONFIG },
    tags: [],
  };
  await saveGuide(guide);

  const session = {
    active: true,
    paused: false,
    tabId: targetTabId,
    guideId: guide.id,
    stepCount: 0,
    startedAt: now,
  };
  await saveRecordingSession(session);
  await injectAndSync(targetTabId);
  return { ok: true, session, guideId: guide.id };
}

async function stopRecording(openEditor = true) {
  const session = await getRecordingSession();
  const guideId = session.guideId;
  const tabId = session.tabId;

  await saveRecordingSession({ ...DEFAULT_RECORDING_SESSION });
  if (tabId) {
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'SYNC_RECORDING_STATE', active: false });
    } catch {
      // ignore closed tabs
    }
  }

  if (openEditor && guideId) {
    const url = chrome.runtime.getURL(`editor.html?guideId=${encodeURIComponent(guideId)}`);
    await chrome.tabs.create({ url });
  }
  return { ok: true, guideId };
}

async function handleCaptureStep(stepPayload: Omit<Step, 'screenshotDataUrl'>, senderTabId?: number) {
  const session = await getRecordingSession();
  if (!session.active || session.paused || !session.guideId) {
    return { ok: false, stepCount: session.stepCount };
  }

  let screenshotDataUrl = '';
  try {
    screenshotDataUrl = await chrome.tabs.captureVisibleTab({ format: 'png' });
  } catch {
    screenshotDataUrl = '';
  }

  const guide = await getGuide(session.guideId);
  if (!guide) return { ok: false, stepCount: session.stepCount };

  const newStep: Step = {
    ...stepPayload,
    screenshotDataUrl,
    order: guide.steps.length + 1,
  };

  const prev = guide.steps[guide.steps.length - 1];
  const decision = shouldCoalesceStep(prev, newStep);
  if (decision.action === 'replace' && decision.merged) {
    guide.steps[guide.steps.length - 1] = decision.merged;
  } else if (decision.action === 'append') {
    guide.steps.push(newStep);
  }

  await saveGuide(guide);
  const nextSession = {
    ...session,
    stepCount: guide.steps.length,
    tabId: senderTabId ?? session.tabId,
  };
  await saveRecordingSession(nextSession);
  return { ok: true, stepCount: nextSession.stepCount };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    switch (msg?.type) {
      case 'START_RECORDING':
        sendResponse(await startRecording(msg.tabId));
        return;
      case 'STOP_RECORDING':
        sendResponse(await stopRecording(msg.openEditor !== false));
        return;
      case 'TOGGLE_PAUSE': {
        const s = await getRecordingSession();
        const next = { ...s, paused: !s.paused };
        await saveRecordingSession(next);
        if (next.tabId) await syncTab(next.tabId);
        sendResponse({ ok: true, paused: next.paused, stepCount: next.stepCount });
        return;
      }
      case 'UNDO_STEP': {
        const s = await getRecordingSession();
        if (s.guideId) {
          const g = await getGuide(s.guideId);
          if (g && g.steps.length > 0) {
            g.steps.pop();
            await saveGuide(g);
            s.stepCount = g.steps.length;
            await saveRecordingSession(s);
          }
        }
        sendResponse({ ok: true, stepCount: s.stepCount });
        return;
      }
      case 'CAPTURE_STEP':
        sendResponse(await handleCaptureStep(msg.step, sender.tab?.id));
        return;
      case 'GET_SESSION_STATE': {
        const [session, settings] = await Promise.all([getRecordingSession(), getSettings()]);
        sendResponse({ session, settings });
        return;
      }
      case 'OPEN_STUDIO': {
        const url = msg.guideId
          ? chrome.runtime.getURL(`editor.html?guideId=${encodeURIComponent(msg.guideId)}`)
          : chrome.runtime.getURL('editor.html');
        await chrome.tabs.create({ url });
        sendResponse({ ok: true });
        return;
      }
      default:
        sendResponse({ ok: false });
    }
  })().catch((err) => {
    sendResponse({ ok: false, error: String(err) });
  });
  return true;
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== 'complete') return;
  void (async () => {
    const session = await getRecordingSession();
    if (session.active && session.tabId === tabId) {
      await injectAndSync(tabId);
    }
  })();
});

chrome.commands.onCommand.addListener((command) => {
  void (async () => {
    const session = await getRecordingSession();
    if (command === 'toggle-recording') {
      if (session.active) {
        await stopRecording(true);
      } else {
        await startRecording();
      }
    } else if (command === 'manual-snap' && session.active && session.tabId) {
      try {
        await chrome.tabs.sendMessage(session.tabId, { type: 'TRIGGER_MANUAL_SNAP' });
      } catch {
        // ignore
      }
    }
  })();
});
