import type { ReactNode } from 'react';
import { SectionRail } from './SectionRail';

type PageHeaderProps = {
  kicker: string;
  title: string;
  description?: string;
  index?: string;
  children?: ReactNode;
};

export function PageHeader({ kicker, title, description, index, children }: PageHeaderProps) {
  return (
    <header className="mb-10 flex gap-6">
      <SectionRail label={kicker} index={index} />
      <div className="min-w-0">
        <p className="font-jp text-base text-mist lg:hidden">{kicker}</p>
        <h1 className="font-display mt-2 text-4xl text-ink sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">{description}</p>}
        {children}
      </div>
    </header>
  );
}
