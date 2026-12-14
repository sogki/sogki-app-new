export default function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="border border-dashed border-mist/40 bg-void px-6 py-10 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      {description && <p className="mt-2 text-sm text-white/55">{description}</p>}
    </div>
  );
}
