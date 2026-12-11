type SectionRailProps = {
  label: string;
  index?: string;
};

export function SectionRail({ label, index }: SectionRailProps) {
  return (
    <div className="hidden shrink-0 lg:flex lg:w-12 lg:flex-col lg:items-center lg:gap-3">
      {index && (
        <span className="font-mono text-[10px] tracking-[0.18em] text-mist/70">{index}</span>
      )}
      <span className="section-rail text-lg">{label}</span>
    </div>
  );
}
