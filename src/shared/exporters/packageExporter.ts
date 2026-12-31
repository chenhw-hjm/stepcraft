import { Guide, createId } from '../types';

export interface StepCraftPackage {
  format: 'stepcraft-guide';
  version: 1;
  exportedAt: number;
  guide: Guide;
}

export function serializeGuidePackage(guide: Guide): string {
  const pkg: StepCraftPackage = {
    format: 'stepcraft-guide',
    version: 1,
    exportedAt: Date.now(),
    guide,
  };
  return JSON.stringify(pkg, null, 2);
}

export function parseGuidePackage(rawJson: string): Guide {
  const parsed = JSON.parse(rawJson) as Partial<StepCraftPackage> & Partial<Guide>;
  const candidate = parsed.format === 'stepcraft-guide' && parsed.guide ? parsed.guide : (parsed as Guide);
  if (!candidate || typeof candidate.title !== 'string' || !Array.isArray(candidate.steps)) {
    throw new Error('Invalid .stepcraft.json package file.');
  }
  const now = Date.now();
  return {
    ...candidate,
    id: createId('guide'),
    createdAt: candidate.createdAt || now,
    updatedAt: now,
    steps: candidate.steps.map((s, idx) => ({
      ...s,
      id: s.id || createId('step'),
      order: idx + 1,
      annotations: Array.isArray(s.annotations) ? s.annotations : [],
    })),
  };
}
