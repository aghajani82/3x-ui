export const CLIENT_COLUMN_WIDTHS_KEY = 'clientsColumnWidths';

export const CLIENT_COLUMN_WIDTH_LIMITS: Record<string, { min: number; max: number }> = {
  actions: { min: 120, max: 360 },
  enable: { min: 64, max: 150 },
  online: { min: 76, max: 190 },
  email: { min: 130, max: 480 },
  group: { min: 80, max: 280 },
  inboundIds: { min: 110, max: 380 },
  traffic: { min: 170, max: 520 },
  speed: { min: 96, max: 280 },
  remaining: { min: 90, max: 240 },
  expiryTime: { min: 90, max: 240 },
};

export function clampClientColumnWidth(key: string, value: number, fallback: number): number {
  const limits = CLIENT_COLUMN_WIDTH_LIMITS[key];
  if (!limits) return fallback;
  if (!Number.isFinite(value)) return fallback;
  return Math.max(limits.min, Math.min(limits.max, Math.round(value)));
}

export function readClientColumnWidths(): Record<string, number> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(CLIENT_COLUMN_WIDTHS_KEY) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};

    const widths: Record<string, number> = {};
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value !== 'number' || !Number.isFinite(value)) continue;
      const limits = CLIENT_COLUMN_WIDTH_LIMITS[key];
      if (!limits) continue;
      widths[key] = clampClientColumnWidth(key, value, limits.min);
    }
    return widths;
  } catch {
    return {};
  }
}

export function saveClientColumnWidth(key: string, width: number): void {
  if (!CLIENT_COLUMN_WIDTH_LIMITS[key]) return;
  try {
    const widths = readClientColumnWidths();
    widths[key] = clampClientColumnWidth(key, width, CLIENT_COLUMN_WIDTH_LIMITS[key].min);
    localStorage.setItem(CLIENT_COLUMN_WIDTHS_KEY, JSON.stringify(widths));
  } catch {
    // Resizing remains functional for this visit when browser storage is unavailable.
  }
}
