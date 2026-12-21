/**
 * Shared helpers for rendering stone finishing stage labels (Honed / Mirror / Polishing)
 * consistently across Project Details, Manual Approval, Quick Actions, Stage Workspace, and Dispatch.
 */

export const formatStageDisplayLabel = (stageKey?: string | null): string => {
  const trimmed = String(stageKey || '').trim();
  if (!trimmed) return 'Polishing';
  const lower = trimmed.toLowerCase();
  if (lower.includes('honed')) return 'Honed';
  if (lower.includes('mirror')) return 'Mirror';
  if (lower.startsWith('polishing')) return 'Polishing';
  return trimmed;
};

export const getPolishingLabelForSlabs = (slabs?: any[] | null): string => {
  const list = Array.isArray(slabs) ? slabs : [];
  let hasHoned = false;
  let hasMirror = false;

  for (const s of list) {
    const req = Array.isArray(s?.requiredStages) ? s.requiredStages : [];
    for (const stg of req) {
      const lower = String(stg || '').toLowerCase();
      if (lower.includes('honed')) hasHoned = true;
      else if (lower.includes('mirror')) hasMirror = true;
    }
  }

  if (hasHoned && hasMirror) return 'Honed / Mirror';
  if (hasHoned) return 'Honed';
  if (hasMirror) return 'Mirror';
  return 'Polishing';
};

export const getStageColumnMatch = (requiredStages: string[], colKey: string): boolean => {
  if (colKey === 'Polishing - Honed') {
    return requiredStages.includes('Polishing - Honed');
  }
  if (colKey === 'Polishing - Mirror') {
    return requiredStages.includes('Polishing - Mirror');
  }
  if (colKey === 'Polishing') {
    return requiredStages.some((s) => s === 'Polishing');
  }
  return requiredStages.includes(colKey);
};
