/** Solid panel for a group of admin fields. */
export function AdminSectionCard({
  label,
  children,
  className = '',
}: {
  label?: string;
  labelJp?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden border border-mist/30 bg-void ${className}`}>
      <div className="relative">
        {label && <h3 className="font-display px-4 pt-4 pb-2 text-sm text-ink">{label}</h3>}
        {children}
      </div>
    </div>
  );
}
