import type { DashboardWidgetId, DashboardWidgetSpan } from './types';

export type MasonryBand =
  | { kind: 'full'; id: DashboardWidgetId }
  | { kind: 'featured'; ids: DashboardWidgetId[] }
  | { kind: 'flow'; ids: DashboardWidgetId[] };

/**
 * Board bands:
 * - full: welcome
 * - featured: bigger widgets (Ei, Investments)
 * - flow: compact cards in one CSS multi-column stream
 */
export function segmentDashboardOrder(
  order: DashboardWidgetId[],
  spans: Record<string, DashboardWidgetSpan | number>
): MasonryBand[] {
  const bands: MasonryBand[] = [];
  let flow: DashboardWidgetId[] = [];
  let featured: DashboardWidgetId[] = [];

  const flushFlow = () => {
    if (!flow.length) return;
    bands.push({ kind: 'flow', ids: flow });
    flow = [];
  };

  const flushFeatured = () => {
    if (!featured.length) return;
    bands.push({ kind: 'featured', ids: featured });
    featured = [];
  };

  for (const id of order) {
    const span = Number(spans[id] ?? 1);

    if (span >= 4) {
      flushFlow();
      flushFeatured();
      bands.push({ kind: 'full', id });
      continue;
    }

    if (span >= 2) {
      flushFlow();
      featured.push(id);
      continue;
    }

    flushFeatured();
    flow.push(id);
  }

  flushFeatured();
  flushFlow();
  return bands;
}
