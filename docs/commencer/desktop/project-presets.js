export function normalizePresetObjectives(value) {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string')
    .map(item => item.trim().slice(0, 120)).filter(Boolean) : [];
}

export function resolveProjectPresetSettings(preferred, other = {}) {
  const winner = Number(other.presetObjectivesUpdatedAt || 0) > Number(preferred.presetObjectivesUpdatedAt || 0) ? other : preferred;
  const exportsWinner = Number(other.presetExportsUpdatedAt || 0) > Number(preferred.presetExportsUpdatedAt || 0) ? other : preferred;
  // Migrate only the untouched old factory pair. User-edited presets remain intact.
  const oldFactory = !Number(exportsWinner.presetExportsUpdatedAt || 0)
    && Array.isArray(exportsWinner.presetExports) && exportsWinner.presetExports.length === 2
    && exportsWinner.presetExports.some(p => p?.id === 'def_final' && p.name === 'Export final' && p.type === 'final')
    && exportsWinner.presetExports.some(p => p?.id === 'def_loop' && p.name === 'Loop' && p.type === 'starter');
  return { presetObjectives: normalizePresetObjectives(winner.presetObjectives),
    presetObjectivesUpdatedAt: Number(winner.presetObjectivesUpdatedAt || 0),
    presetExports: oldFactory ? [] : normalizePresetExports(exportsWinner.presetExports),
    presetExportsUpdatedAt: Number(exportsWinner.presetExportsUpdatedAt || 0) };
}

export const DEFAULT_PRESET_EXPORTS = [];
export function normalizePresetExports(value) {
  const seen = new Set();
  return (Array.isArray(value) ? value : DEFAULT_PRESET_EXPORTS)
    .filter(item => item && typeof item.id === 'string' && item.id && ['final', 'starter', 'version'].includes(item.type) && !seen.has(item.id) && seen.add(item.id))
    .map(item => ({ id: item.id, type: item.type === 'final' && String(item.name || '').trim() && String(item.name).trim() !== 'Export final' ? 'version' : item.type, name: String(item.name || '').trim().slice(0, 120) || (item.type === 'starter' ? 'Loop' : item.type === 'final' ? 'Export final' : 'Version') }));
}
export function createPresetExports(presets, makeId, now = Date.now()) {
  let firstFinal = true;
  return [{ id: 'preview', name: 'Preview', type: 'preview', url: '', isPlaceholder: false, createdAt: now },
    ...normalizePresetExports(presets).map((preset, i) => {
      const id = preset.type === 'final' && firstFinal ? 'final' : `export-preset-${makeId()}`;
      if (preset.type === 'final') firstFinal = false;
      return { id, name: preset.name, type: preset.type, url: '', isPlaceholder: true, createdAt: now + i + 1 };
    })];
}

// Creation only: never called when opening, syncing or saving an existing project.
export function createPresetObjectives(presets, makeId, now = Date.now()) {
  return normalizePresetObjectives(presets).map((name, order) => ({
    id: `objective-preset-${makeId()}`, name, title: name, duration: 30, durationMinutes: 30,
    xpProgress: 0, xpMax: 50, status: 'active', createdAt: now, order,
  }));
}
