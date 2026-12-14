export default function ToolShell({
  title,
  teaches,
  outbound = false,
  children,
}: {
  title: string;
  teaches: string;
  outbound?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <p className="mt-2 text-sm text-white/60">{teaches}</p>
      </div>
      {outbound && (
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          Only use against systems you own or have explicit permission to test.
        </div>
      )}
      {children}
    </div>
  );
}
