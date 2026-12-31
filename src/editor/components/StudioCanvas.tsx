import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  EyeOff,
  MessageSquare,
  MousePointer2,
  Square,
  Trash2,
  Eraser,
} from 'lucide-react';
import {
  Annotation,
  AnnotationTool,
  BrandConfig,
  Step,
  StudioStyle,
  createId,
} from '../../shared/types';
import { Dict } from '../../shared/i18n';
import {
  RenderLayout,
  mapCanvasPointToNorm,
  mapNormPointToCanvas,
  mapNormRectToCanvas,
  renderStepCanvas,
} from '../../shared/studioRenderer';

interface StudioCanvasProps {
  step: Step;
  style: StudioStyle;
  brand: BrandConfig;
  tool: AnnotationTool;
  onToolChange: (tool: AnnotationTool) => void;
  onUpdateStep: (step: Step) => void;
  blurStyle: 'gaussian' | 'mosaic';
  blurIntensity: number;
  t: Dict;
}

export function StudioCanvas({
  step,
  style,
  brand,
  tool,
  onToolChange,
  onUpdateStep,
  blurStyle,
  blurIntensity,
  t,
}: StudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const layoutRef = useRef<RenderLayout | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 1200, h: 740 });
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setSelectedId(null);
  }, [step.id]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { canvas, layout } = await renderStepCanvas(step, style, brand, { width: 1200 });
      if (cancelled || !canvasRef.current) return;
      const target = canvasRef.current;
      target.width = canvas.width;
      target.height = canvas.height;
      const ctx = target.getContext('2d');
      ctx?.drawImage(canvas, 0, 0);
      layoutRef.current = layout;
      setCanvasSize({ w: canvas.width, h: canvas.height });
    })();
    return () => {
      cancelled = true;
    };
  }, [step, style, brand]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvasSize.w / rect.width;
    const scaleY = canvasSize.h / rect.height;
    return {
      cx: (e.clientX - rect.left) * scaleX,
      cy: (e.clientY - rect.top) * scaleY,
    };
  };

  const hitTestAnnotation = (cx: number, cy: number): string | null => {
    const layout = layoutRef.current;
    if (!layout) return null;
    for (let i = step.annotations.length - 1; i >= 0; i--) {
      const ann = step.annotations[i];
      if (ann.kind === 'blur' || ann.kind === 'highlight') {
        const r = mapNormRectToCanvas(ann.rect, layout);
        if (cx >= r.x - 6 && cx <= r.x + r.w + 6 && cy >= r.y - 6 && cy <= r.y + r.h + 6) {
          return ann.id;
        }
      } else if (ann.kind === 'click' || ann.kind === 'callout') {
        const p = mapNormPointToCanvas({ x: ann.x, y: ann.y }, layout);
        if (Math.hypot(cx - p.x, cy - p.y) < 34) return ann.id;
      } else if (ann.kind === 'arrow') {
        const p1 = mapNormPointToCanvas(ann.from, layout);
        const p2 = mapNormPointToCanvas(ann.to, layout);
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len2 = dx * dx + dy * dy || 1;
        const proj = Math.max(0, Math.min(1, ((cx - p1.x) * dx + (cy - p1.y) * dy) / len2));
        if (Math.hypot(cx - (p1.x + proj * dx), cy - (p1.y + proj * dy)) < 18) return ann.id;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!layoutRef.current) return;
    const { cx, cy } = toCanvasCoords(e);

    if (tool === 'select') {
      const hit = hitTestAnnotation(cx, cy);
      setSelectedId(hit);
      return;
    }

    if (tool === 'callout') {
      const text = window.prompt(t.calloutPrompt, 'Important');
      if (text && text.trim()) {
        const pt = mapCanvasPointToNorm(cx, cy, layoutRef.current);
        const ann: Annotation = {
          id: createId('ann'),
          kind: 'callout',
          x: pt.x,
          y: pt.y,
          text: text.trim().slice(0, 40),
        };
        onUpdateStep({ ...step, annotations: [...step.annotations, ann] });
        setSelectedId(ann.id);
      }
      onToolChange('select');
      return;
    }

    dragStartRef.current = { x: cx, y: cy };
    setDragPreview({ x1: cx, y1: cy, x2: cx, y2: cy });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const { cx, cy } = toCanvasCoords(e);
    setDragPreview({
      x1: dragStartRef.current.x,
      y1: dragStartRef.current.y,
      x2: cx,
      y2: cy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !layoutRef.current) return;
    const { cx, cy } = toCanvasCoords(e);
    const start = dragStartRef.current;
    dragStartRef.current = null;
    setDragPreview(null);

    const dist = Math.hypot(cx - start.x, cy - start.y);
    if (dist < 14) return;

    const layout = layoutRef.current;
    const p1 = mapCanvasPointToNorm(start.x, start.y, layout);
    const p2 = mapCanvasPointToNorm(cx, cy, layout);

    let newAnn: Annotation | null = null;
    if (tool === 'blur') {
      newAnn = {
        id: createId('blur'),
        kind: 'blur',
        rect: {
          x: Math.min(p1.x, p2.x),
          y: Math.min(p1.y, p2.y),
          w: Math.max(0.02, Math.abs(p2.x - p1.x)),
          h: Math.max(0.02, Math.abs(p2.y - p1.y)),
        },
        blurStyle,
        intensity: blurIntensity,
      };
    } else if (tool === 'highlight') {
      newAnn = {
        id: createId('hl'),
        kind: 'highlight',
        rect: {
          x: Math.min(p1.x, p2.x),
          y: Math.min(p1.y, p2.y),
          w: Math.max(0.02, Math.abs(p2.x - p1.x)),
          h: Math.max(0.02, Math.abs(p2.y - p1.y)),
        },
        strokeWidth: 3,
      };
    } else if (tool === 'arrow') {
      newAnn = {
        id: createId('arr'),
        kind: 'arrow',
        from: p1,
        to: p2,
        strokeWidth: 4,
      };
    }

    if (newAnn) {
      onUpdateStep({ ...step, annotations: [...step.annotations, newAnn] });
      setSelectedId(newAnn.id);
    }
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    onUpdateStep({
      ...step,
      annotations: step.annotations.filter((a) => a.id !== selectedId),
    });
    setSelectedId(null);
  };

  const clearNonClickAnnotations = () => {
    onUpdateStep({
      ...step,
      annotations: step.annotations.filter((a) => a.kind === 'click'),
    });
    setSelectedId(null);
  };

  const tools: { id: AnnotationTool; label: string; icon: React.ReactNode }[] = [
    { id: 'select', label: t.toolSelect, icon: <MousePointer2 className="h-3.5 w-3.5" /> },
    { id: 'blur', label: t.toolBlur, icon: <EyeOff className="h-3.5 w-3.5" /> },
    { id: 'highlight', label: t.toolHighlight, icon: <Square className="h-3.5 w-3.5" /> },
    { id: 'arrow', label: t.toolArrow, icon: <ArrowUpRight className="h-3.5 w-3.5" /> },
    { id: 'callout', label: t.toolCallout, icon: <MessageSquare className="h-3.5 w-3.5" /> },
  ];

  // Selected annotation overlay box
  const selectedBox = (() => {
    if (!selectedId || !layoutRef.current) return null;
    const ann = step.annotations.find((a) => a.id === selectedId);
    if (!ann) return null;
    const layout = layoutRef.current;
    if (ann.kind === 'blur' || ann.kind === 'highlight') {
      const r = mapNormRectToCanvas(ann.rect, layout);
      return { left: r.x, top: r.y, w: r.w, h: r.h };
    }
    if (ann.kind === 'click' || ann.kind === 'callout') {
      const p = mapNormPointToCanvas({ x: ann.x, y: ann.y }, layout);
      return { left: p.x - 28, top: p.y - 28, w: 56, h: 56 };
    }
    const p1 = mapNormPointToCanvas(ann.from, layout);
    const p2 = mapNormPointToCanvas(ann.to, layout);
    return {
      left: Math.min(p1.x, p2.x) - 8,
      top: Math.min(p1.y, p2.y) - 8,
      w: Math.abs(p2.x - p1.x) + 16,
      h: Math.abs(p2.y - p1.y) + 16,
    };
  })();

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Floating Annotation Toolbar */}
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-panel">
        {tools.map((item) => (
          <button
            key={item.id}
            onClick={() => onToolChange(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              tool === item.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}

        <div className="mx-1 h-5 w-px bg-slate-200" />

        {selectedId && (
          <button
            onClick={deleteSelected}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.deleteAnnotation}
          </button>
        )}

        <button
          onClick={clearNonClickAnnotations}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
          title={t.clearAnnotations}
        >
          <Eraser className="h-3.5 w-3.5" />
          {t.clearAnnotations}
        </button>
      </div>

      {/* Studio Canvas Surface */}
      <div
        className={`relative w-full max-w-[960px] select-none overflow-hidden rounded-2xl shadow-studio ${
          tool === 'select' ? 'cursor-default' : 'cursor-crosshair'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <canvas ref={canvasRef} className="block h-auto w-full" />

        {/* Live selection outline */}
        {selectedBox && (
          <div
            className="pointer-events-none absolute rounded-lg border-2 border-dashed border-indigo-500 bg-indigo-500/10"
            style={{
              left: `${(selectedBox.left / canvasSize.w) * 100}%`,
              top: `${(selectedBox.top / canvasSize.h) * 100}%`,
              width: `${(selectedBox.w / canvasSize.w) * 100}%`,
              height: `${(selectedBox.h / canvasSize.h) * 100}%`,
            }}
          />
        )}

        {/* Drag drawing preview */}
        {dragPreview && tool !== 'arrow' && (
          <div
            className={`pointer-events-none absolute rounded-lg border-2 ${
              tool === 'blur'
                ? 'border-amber-400 bg-amber-400/25'
                : 'border-indigo-500 bg-indigo-500/15'
            }`}
            style={{
              left: `${(Math.min(dragPreview.x1, dragPreview.x2) / canvasSize.w) * 100}%`,
              top: `${(Math.min(dragPreview.y1, dragPreview.y2) / canvasSize.h) * 100}%`,
              width: `${(Math.abs(dragPreview.x2 - dragPreview.x1) / canvasSize.w) * 100}%`,
              height: `${(Math.abs(dragPreview.y2 - dragPreview.y1) / canvasSize.h) * 100}%`,
            }}
          />
        )}
        {dragPreview && tool === 'arrow' && (
          <svg
            viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <line
              x1={dragPreview.x1}
              y1={dragPreview.y1}
              x2={dragPreview.x2}
              y2={dragPreview.y2}
              stroke={style.accentColor}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
      <p className="mt-1 text-[11px] font-medium text-slate-500">{t.canvasHint}</p>
    </div>
  );
}
