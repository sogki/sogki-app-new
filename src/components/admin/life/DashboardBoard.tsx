import { useCallback, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import type {
  DashboardLayout,
  DashboardWidgetId,
  DashboardWidgetSpan,
  InvestmentSnapshot,
  LifeDashboardPayload,
} from '../../../lib/lifeDashboard/types';
import {
  defaultDashboardLayout,
  OVERVIEW_WIDGET_IDS,
} from '../../../lib/lifeDashboard/defaults';
import { segmentDashboardOrder } from '../../../lib/lifeDashboard/masonry';
import DashboardWidgetShell from './DashboardWidgetShell';
import LifeWelcome from './LifeWelcome';
import LifeInvestments from './LifeInvestments';
import LifeGoals from './LifeGoals';
import LifeHabits from './LifeHabits';
import LifeReadingWidget from './LifeReading';
import LifeJobSearchWidget from './LifeJobSearch';
import LifeProjects from './LifeProjects';
import LifeNotes from './LifeNotes';
import LifeScans from './LifeScans';
import LifeWeatherWidget from './LifeWeather';
import LifeQuickActions from './LifeQuickActions';
import LifeAssistant from './LifeAssistant';

const OVERVIEW_SET = new Set<string>(OVERVIEW_WIDGET_IDS);

const TITLES: Record<(typeof OVERVIEW_WIDGET_IDS)[number], string> = {
  welcome: 'Welcome',
  assistant: 'Ei',
  investments: 'Investments',
  goals: 'Goals',
  habits: 'Habits',
  reading: 'Reading',
  jobSearch: 'Job Search',
  projects: 'Projects',
  notes: 'Notes',
  scans: 'Scans',
  weather: 'Weather',
  quickActions: 'Quick Actions',
};

/** Detail pages for life widgets that have a dedicated admin route. */
const DETAIL_HREF: Partial<Record<DashboardWidgetId, string>> = {
  scans: '/admin/scans',
  notes: '/admin/notes',
  reading: '/admin/reading',
  jobSearch: '/admin/job-search',
  goals: '/admin/goals',
  projects: '/admin/life-projects',
};

type DashboardBoardProps = {
  payload: LifeDashboardPayload;
  layout: DashboardLayout;
  investmentFallback: InvestmentSnapshot;
  onPayloadChange: (next: LifeDashboardPayload) => void;
  onLayoutChange: (next: DashboardLayout) => void;
  expandedId: DashboardWidgetId | null;
  onExpand: (id: DashboardWidgetId | null) => void;
  onDashboardMutate?: () => void;
};

export default function DashboardBoard({
  payload,
  layout,
  investmentFallback,
  onPayloadChange,
  onLayoutChange,
  expandedId,
  onExpand,
  onDashboardMutate,
}: DashboardBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } })
  );

  const defaults = defaultDashboardLayout();
  const rawOrder = layout.order?.length ? layout.order : defaults.order;
  const filtered = rawOrder.filter((id) => OVERVIEW_SET.has(id));
  const order = filtered.length ? filtered : defaults.order;
  const spans = useMemo(() => {
    const next = { ...defaultDashboardLayout().spans, ...(layout.spans ?? {}) };
    next.welcome = 4;
    next.assistant = 2;
    next.investments = 2;
    return next;
  }, [layout.spans]);

  const bands = useMemo(() => segmentDashboardOrder(order, spans), [order, spans]);
  const [activeId, setActiveId] = useState<DashboardWidgetId | null>(null);

  const patchPayload = useCallback(
    (partial: Partial<LifeDashboardPayload>) => {
      onPayloadChange({ ...payload, ...partial });
    },
    [onPayloadChange, payload]
  );

  const onDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as DashboardWidgetId);
  };

  const clearDrag = () => setActiveId(null);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    clearDrag();
    if (!over || active.id === over.id) return;
    const oldIndex = order.indexOf(active.id as DashboardWidgetId);
    const newIndex = order.indexOf(over.id as DashboardWidgetId);
    if (oldIndex < 0 || newIndex < 0) return;
    onLayoutChange({
      ...layout,
      order: arrayMove(order, oldIndex, newIndex),
    });
  };

  const renderWidget = (id: DashboardWidgetId, expanded: boolean) => {
    switch (id) {
      case 'welcome':
        return <LifeWelcome displayName={payload.displayName} />;
      case 'assistant':
        return (
          <LifeAssistant payload={payload} expanded={expanded} onDashboardMutate={onDashboardMutate} />
        );
      case 'investments':
        return <LifeInvestments fallback={investmentFallback} expanded={expanded} />;
      case 'goals':
        return (
          <LifeGoals
            goals={payload.goals}
            onChange={(goals) => patchPayload({ goals })}
            expanded={expanded}
          />
        );
      case 'habits':
        return (
          <LifeHabits
            habits={payload.habits}
            completions={payload.habitCompletions}
            onChange={(habits, habitCompletions) =>
              patchPayload({ habits, habitCompletions })
            }
            expanded={expanded}
          />
        );
      case 'reading':
        return (
          <LifeReadingWidget
            reading={payload.reading}
            onChange={(reading) => patchPayload({ reading })}
            expanded={expanded}
          />
        );
      case 'jobSearch':
        return (
          <LifeJobSearchWidget
            data={payload.jobSearch}
            onChange={(jobSearch) => patchPayload({ jobSearch })}
            expanded={expanded}
          />
        );
      case 'projects':
        return (
          <LifeProjects
            projects={payload.projects}
            onChange={(projects) => patchPayload({ projects })}
            expanded={expanded}
          />
        );
      case 'notes':
        return (
          <LifeNotes
            notes={payload.notes}
            onChange={(notes) => patchPayload({ notes })}
            expanded={expanded}
          />
        );
      case 'scans':
        return (
          <LifeScans
            scans={payload.scans ?? []}
            onChange={(scans) => patchPayload({ scans })}
            expanded={expanded}
          />
        );
      case 'weather':
        return <LifeWeatherWidget weather={payload.weather} />;
      case 'quickActions':
        return <LifeQuickActions links={payload.links} />;
      default:
        return null;
    }
  };

  const renderShell = (id: DashboardWidgetId) => (
    <DashboardWidgetShell
      key={id}
      id={id}
      title={TITLES[id as keyof typeof TITLES] ?? id}
      span={(spans[id] ?? 1) as DashboardWidgetSpan}
      expanded={false}
      bare={id === 'welcome'}
      detailTo={DETAIL_HREF[id]}
      onExpand={() => onExpand(id)}
      onCollapse={() => onExpand(null)}
    >
      {renderWidget(id, false)}
    </DashboardWidgetShell>
  );

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragCancel={clearDrag}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={order} strategy={rectSortingStrategy}>
          <div className="flex flex-col gap-4">
            {bands.map((band) => {
              if (band.kind === 'full') {
                return (
                  <div key={`full-${band.id}`} className="w-full">
                    {renderShell(band.id)}
                  </div>
                );
              }

              if (band.kind === 'featured') {
                return (
                  <div
                    key={`featured-${band.ids.join('-')}`}
                    className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
                  >
                    {band.ids.map((id) => (
                      <div key={id} className="min-w-0">
                        {renderShell(id)}
                      </div>
                    ))}
                  </div>
                );
              }

              return (
                <div
                  key={`flow-${band.ids.join('-')}`}
                  className="dashboard-flow columns-1 sm:columns-2 xl:columns-3"
                >
                  {band.ids.map((id) => (
                    <div key={id} className="dashboard-flow-item">
                      {renderShell(id)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={null}>
          {activeId ? (
            <div className="border-2 border-pulse bg-panel px-4 py-3 shadow-[0_0_24px_rgba(139,92,246,0.45)]">
              <p className="font-display text-sm text-ink">
                {TITLES[activeId as keyof typeof TITLES] ?? activeId}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-mist">
                Dragging
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {expandedId && OVERVIEW_SET.has(expandedId) && (
        <DashboardWidgetShell
          id={expandedId}
          title={TITLES[expandedId as keyof typeof TITLES] ?? expandedId}
          span={4}
          expanded
          detailTo={DETAIL_HREF[expandedId]}
          onExpand={() => {}}
          onCollapse={() => onExpand(null)}
        >
          {renderWidget(expandedId, true)}
        </DashboardWidgetShell>
      )}
    </>
  );
}
