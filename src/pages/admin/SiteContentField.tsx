import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminButton from '../../components/admin/AdminButton';
import { AdminCheckbox, AdminInput, AdminLabel, AdminTextarea } from '../../components/admin/AdminField';

type SiteContentItem = {
  id: string;
  key: string;
  value: unknown;
  content_type: string;
  label: string | null;
};

export function SiteContentField({
  item,
  onSave,
  saving,
}: {
  item: SiteContentItem;
  onSave: (key: string, value: unknown) => void;
  saving: boolean;
}) {
  const { toast } = useAdminToast();
  const [value, setValue] = useState(stringifyValue(item.value));

  useEffect(() => setValue(stringifyValue(item.value)), [item.value]);

  const handleSave = () => {
    const parsed = parseValue(value, item.content_type);
    if (parsed !== undefined) onSave(item.key, parsed);
    else toast.error('Invalid value');
  };

  if (item.content_type === 'boolean') {
    const boolVal = item.value === true || item.value === 'true';
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 py-1">
        <span className="text-sm text-ink">{item.label ?? item.key}</span>
        <AdminCheckbox
          label="Show"
          checked={boolVal}
          onChange={(e) => onSave(item.key, e.target.checked)}
        />
      </div>
    );
  }

  const isMultiline =
    item.content_type === 'richtext' ||
    (item.content_type === 'json' && typeof item.value === 'object');

  return (
    <div className="py-1">
      <AdminLabel>{item.label ?? item.key}</AdminLabel>
      <div className="flex gap-2">
        {isMultiline ? (
          <AdminTextarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={4}
            className="flex-1"
          />
        ) : (
          <AdminInput
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1"
          />
        )}
        <AdminButton
          type="button"
          variant="primary"
          size="sm"
          onClick={handleSave}
          disabled={saving}
          aria-label="Save"
          className="shrink-0 self-start"
        >
          <Save size={14} />
        </AdminButton>
      </div>
    </div>
  );
}

function stringifyValue(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  return JSON.stringify(v, null, 2);
}

function parseValue(s: string, contentType: string): unknown {
  const t = s.trim();
  if (contentType === 'boolean') return t === 'true' || t === '1';
  if (contentType === 'number') {
    const n = Number(t);
    return isNaN(n) ? undefined : n;
  }
  if (contentType === 'json') {
    try {
      return JSON.parse(t || 'null');
    } catch {
      return undefined;
    }
  }
  return t;
}
