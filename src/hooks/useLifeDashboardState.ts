import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLifeDashboard, saveLifeDashboard } from '../lib/lifeDashboard/api';
import {
  defaultDashboardLayout,
  defaultLifeDashboardPayload,
} from '../lib/lifeDashboard/defaults';
import type {
  DashboardLayout,
  LifeDashboardPayload,
} from '../lib/lifeDashboard/types';
import { useAdminToast } from '../context/AdminToastContext';

export function useLifeDashboardState() {
  const { toast } = useAdminToast();
  const [payload, setPayload] = useState<LifeDashboardPayload | null>(null);
  const [layout, setLayout] = useState<DashboardLayout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const latest = useRef<{ payload: LifeDashboardPayload; layout: DashboardLayout } | null>(
    null
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const state = await fetchLifeDashboard();
      setPayload(state.payload);
      setLayout(state.layout);
      latest.current = { payload: state.payload, layout: state.layout };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load dashboard';
      setError(msg);
      const fallbackPayload = defaultLifeDashboardPayload();
      const fallbackLayout = defaultDashboardLayout();
      setPayload(fallbackPayload);
      setLayout(fallbackLayout);
      latest.current = { payload: fallbackPayload, layout: fallbackLayout };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const scheduleSave = useCallback(() => {
    if (!latest.current) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const snap = latest.current;
      if (!snap) return;
      void saveLifeDashboard({ payload: snap.payload, layout: snap.layout }).catch((e) => {
        toast.error(e instanceof Error ? e.message : 'Failed to save dashboard');
      });
    }, 600);
  }, [toast]);

  const onPayloadChange = useCallback(
    (next: LifeDashboardPayload) => {
      setPayload(next);
      setError(null);
      if (!layout) return;
      latest.current = { payload: next, layout };
      scheduleSave();
    },
    [layout, scheduleSave]
  );

  const patchPayload = useCallback(
    (partial: Partial<LifeDashboardPayload>) => {
      if (!payload) return;
      onPayloadChange({ ...payload, ...partial });
    },
    [onPayloadChange, payload]
  );

  return {
    payload,
    layout,
    loading,
    error,
    load,
    onPayloadChange,
    patchPayload,
  };
}
