import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BinderShowcaseCarousel } from './BinderShowcaseCarousel';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { smoothEase } from '../lib/motionPresets';
import { collectionStats, masterSets, type MasterSetProgress } from '../data/pokemonCollection';
import {
  fetchBinderShowcases,
  fetchCollectionMasterSetEntries,
  type BinderShowcase,
  type BinderShowcaseSet,
  type CollectionMasterSetEntry,
} from '../lib/siteData';

type SetRow = MasterSetProgress | BinderShowcaseSet;

function setRowDescription(row: SetRow): string | null {
  const d = 'description' in row ? row.description : undefined;
  if (d == null || typeof d !== 'string') return null;
  const t = d.trim();
  return t ? t : null;
}

function ProgressTrack({ pct, delay }: { pct: number; delay: number }) {
  return (
    <div className="mt-4 h-2 overflow-hidden border border-mist/25 bg-[#090812]">
      <motion.div
        className="h-full bg-pulse"
        initial={{ width: 0 }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1.1, ease: smoothEase, delay }}
      />
    </div>
  );
}

function MasterSetBar({ row, index }: { row: SetRow; index: number }) {
  const pct = Math.min(100, Math.round((row.completed / row.total) * 100));
  const blurb = setRowDescription(row);
  return (
    <article className="border border-mist/30 bg-void px-5 py-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="min-w-0 font-display text-xl text-ink">{row.name}</h3>
        <p className="shrink-0 font-mono text-lg tabular-nums text-ink">{pct}%</p>
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
        {row.completed} / {row.total}
      </p>
      {blurb ? <p className="mt-3 text-sm leading-relaxed text-white/65">{blurb}</p> : null}
      <ProgressTrack pct={pct} delay={0.12 + index * 0.05} />
    </article>
  );
}

function DirectPercentMasterSetCard({ entry, index }: { entry: CollectionMasterSetEntry; index: number }) {
  const pct = Math.min(100, Math.max(0, Math.round(Number(entry.progress_percent) || 0)));
  const blurb = entry.description?.trim() || null;
  const sub = entry.subtitle?.trim() || null;
  return (
    <article className="border border-mist/30 bg-void px-5 py-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="min-w-0 font-display text-xl text-ink">{entry.title}</h3>
        <p className="shrink-0 font-mono text-lg tabular-nums text-ink">{pct}%</p>
      </div>
      {sub ? (
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">{sub}</p>
      ) : null}
      {blurb ? <p className="mt-3 text-sm leading-relaxed text-white/65">{blurb}</p> : null}
      <ProgressTrack pct={pct} delay={0.12 + index * 0.05} />
    </article>
  );
}

export const PokemonCollection: React.FC = () => {
  const { siteContent } = useSiteData();
  const [binderShowcases, setBinderShowcases] = useState<BinderShowcase[]>([]);
  const [collectionMasterSets, setCollectionMasterSets] = useState<CollectionMasterSetEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchBinderShowcases(), fetchCollectionMasterSetEntries()])
      .then(([binders, masterRows]) => {
        if (!cancelled) {
          setBinderShowcases(binders);
          setCollectionMasterSets(masterRows);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBinderShowcases([]);
          setCollectionMasterSets([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setsTitle = getString(siteContent, 'collection.master_sets_completion_title', 'Master set completion');
  const setsIntro = getString(siteContent, 'collection.master_sets_completion_intro', '').trim();

  return (
    <div aria-label="Pokemon TCG collection">
      {collectionStats.length > 0 && (
        <div className="mb-14 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {collectionStats.map((stat) => (
            <div key={stat.label} className="border border-mist/30 bg-void px-5 py-6 text-center">
              <p className="font-display text-4xl tabular-nums text-ink">{stat.value}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {collectionMasterSets.length > 0 && (
        <section>
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="font-micro text-mist/80">02 / SETS</p>
            <h2 className="font-display mt-3 text-3xl text-ink sm:text-4xl">{setsTitle}</h2>
            {setsIntro ? <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65">{setsIntro}</p> : null}
          </div>
          <div className={`grid grid-cols-1 gap-3 ${collectionMasterSets.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {collectionMasterSets.map((entry, index) => (
              <DirectPercentMasterSetCard key={entry.id} entry={entry} index={index} />
            ))}
          </div>
        </section>
      )}

      {masterSets.length > 0 && (
        <section className={collectionMasterSets.length > 0 ? 'mt-14' : undefined}>
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="font-micro text-mist/80">02 / SETS</p>
            <h2 className="font-display mt-3 text-3xl text-ink sm:text-4xl">Master set progress</h2>
          </div>
          <div className={`grid grid-cols-1 gap-3 ${masterSets.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {masterSets.map((set, index) => (
              <MasterSetBar key={set.id} row={set} index={index} />
            ))}
          </div>
        </section>
      )}

      {binderShowcases.length > 0 && (
        <section className="mt-16 border-t border-mist/25 pt-16">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="font-micro text-mist/80">03 / BINDERS</p>
            <h2 className="font-display mt-3 text-3xl text-ink sm:text-4xl">Binder showcase</h2>
          </div>

          <div className="space-y-8">
            {binderShowcases.map((showcase) => {
              const sets = showcase.binder_showcase_sets ?? [];
              return (
                <article key={showcase.id} className="border border-mist/30 bg-void px-5 py-6 sm:px-6 sm:py-8">
                  <header className="mb-6 border-b border-mist/20 pb-5">
                    <h3 className="font-display text-2xl text-ink sm:text-3xl">{showcase.title}</h3>
                    {showcase.description ? (
                      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/65">{showcase.description}</p>
                    ) : null}
                  </header>

                  <BinderShowcaseCarousel images={showcase.binder_showcase_images ?? []} alt={showcase.title} />

                  {sets.length > 0 ? (
                    <div className="mt-8">
                      <h4 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">Master sets</h4>
                      <div className={`grid grid-cols-1 gap-3 ${sets.length > 1 ? 'md:grid-cols-2' : ''}`}>
                        {sets.map((row, index) => (
                          <MasterSetBar key={row.id} row={row} index={index} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
