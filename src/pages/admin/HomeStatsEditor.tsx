import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import AdminButton from '../../components/admin/AdminButton';
import { AdminInput, AdminLabel } from '../../components/admin/AdminField';

export type HomeStatRow = {
  value: number;
  suffix: string;
  label: string;
  labelJp: string;
};

function normalizeStats(value: unknown): HomeStatRow[] {
  if (!Array.isArray(value)) return [];
  return value.map((row) => {
    const r = row && typeof row === 'object' ? (row as Record<string, unknown>) : {};
    return {
      value: typeof r.value === 'number' ? r.value : Number(r.value) || 0,
      suffix: typeof r.suffix === 'string' ? r.suffix : '',
      label: typeof r.label === 'string' ? r.label : '',
      labelJp: typeof r.labelJp === 'string' ? r.labelJp : '',
    };
  });
}

type HomeStatsEditorProps = {
  value: unknown;
  onSave: (next: HomeStatRow[]) => void;
  saving?: boolean;
};

export default function HomeStatsEditor({ value, onSave, saving }: HomeStatsEditorProps) {
  const [rows, setRows] = useState<HomeStatRow[]>(() => normalizeStats(value));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setRows(normalizeStats(value));
    setDirty(false);
  }, [value]);

  const updateRow = (index: number, patch: Partial<HomeStatRow>) => {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
    setDirty(true);
  };

  const moveRow = (index: number, delta: number) => {
    const next = index + delta;
    if (next < 0 || next >= rows.length) return;
    setRows((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(next, 0, item!);
      return copy;
    });
    setDirty(true);
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { value: 0, suffix: '+', label: 'New stat', labelJp: '' },
    ]);
    setDirty(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <AdminLabel>Stats</AdminLabel>
          <p className="text-xs text-white/50">Value, suffix, and labels — no JSON required.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminButton type="button" size="sm" variant="secondary" onClick={addRow}>
            <Plus size={14} />
            Add stat
          </AdminButton>
          <AdminButton
            type="button"
            size="sm"
            variant="primary"
            disabled={saving || !dirty}
            onClick={() => onSave(rows)}
          >
            <Save size={14} />
            {saving ? 'Saving…' : 'Save stats'}
          </AdminButton>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="border border-dashed border-mist/30 bg-[#090812] px-4 py-8 text-center text-sm text-white/45">
          No stats yet. Add one to get started.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, index) => (
            <li key={index} className="border border-mist/25 bg-[#090812] p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-mist/70">
                  Stat {index + 1}
                </p>
                <div className="flex gap-1">
                  <AdminButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveRow(index, -1)}
                  >
                    <ArrowUp size={14} />
                  </AdminButton>
                  <AdminButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Move down"
                    disabled={index === rows.length - 1}
                    onClick={() => moveRow(index, 1)}
                  >
                    <ArrowDown size={14} />
                  </AdminButton>
                  <AdminButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Remove stat"
                    onClick={() => removeRow(index)}
                  >
                    <Trash2 size={14} />
                  </AdminButton>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <AdminLabel>Value</AdminLabel>
                  <AdminInput
                    type="number"
                    value={row.value}
                    onChange={(e) => updateRow(index, { value: Number(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <AdminLabel>Suffix</AdminLabel>
                  <AdminInput
                    type="text"
                    value={row.suffix}
                    placeholder="+ / %"
                    onChange={(e) => updateRow(index, { suffix: e.target.value })}
                  />
                </div>
                <div>
                  <AdminLabel>Label</AdminLabel>
                  <AdminInput
                    type="text"
                    value={row.label}
                    onChange={(e) => updateRow(index, { label: e.target.value })}
                  />
                </div>
                <div>
                  <AdminLabel>Label (JP)</AdminLabel>
                  <AdminInput
                    type="text"
                    value={row.labelJp}
                    onChange={(e) => updateRow(index, { labelJp: e.target.value })}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
