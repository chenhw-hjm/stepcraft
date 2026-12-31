import { describe, expect, it } from 'vitest';
import {
  computeFocusViewport,
  computeRenderLayout,
  mapCanvasPointToNorm,
  mapNormPointToCanvas,
} from '../src/shared/studioRenderer';
import { DEFAULT_STUDIO_STYLE, Step } from '../src/shared/types';

const baseStep: Step = {
  id: 's1',
  order: 1,
  type: 'click',
  title: 'Test',
  description: '',
  url: 'https://example.com',
  pageTitle: 'Example',
  timestamp: 0,
  viewport: { width: 1280, height: 760, dpr: 2 },
  clickTarget: { x: 0.92, y: 0.12, label: 'Create' },
  annotations: [],
};

describe('studioRenderer math', () => {
  it('clamps smart focus crop cleanly inside [0, 1]', () => {
    const crop = computeFocusViewport(baseStep.viewport, baseStep.clickTarget, 'focus');
    expect(crop.sx).toBeGreaterThanOrEqual(0);
    expect(crop.sy).toBeGreaterThanOrEqual(0);
    expect(crop.sx + crop.sw).toBeCloseTo(1, 5);
    expect(crop.sy).toBe(0);
  });

  it('returns full frame when zoomMode is full', () => {
    const crop = computeFocusViewport(baseStep.viewport, baseStep.clickTarget, 'full');
    expect(crop).toEqual({ sx: 0, sy: 0, sw: 1, sh: 1 });
  });

  it('round-trips normalized <-> canvas coordinates accurately', () => {
    const layout = computeRenderLayout(baseStep, { ...DEFAULT_STUDIO_STYLE, zoomMode: 'tight' }, 1200);
    const original = { x: 0.86, y: 0.18 };
    const canvasPt = mapNormPointToCanvas(original, layout);
    const back = mapCanvasPointToNorm(canvasPt.x, canvasPt.y, layout);
    expect(back.x).toBeCloseTo(original.x, 4);
    expect(back.y).toBeCloseTo(original.y, 4);
  });
});
