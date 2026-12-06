import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import ProgramRow from '../components/programs/ProgramRow';
import { PendingNotice } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { FORMAT_LABEL, LEVEL_LABEL, filterPrograms, usePrograms, type Format, type Level } from '../content';
import { useSeo } from '../lib/seo';
import styles from './Programs.module.css';

const LEVEL_ORDER: Level[] = ['beginner', 'returning', 'intermediate', 'experienced'];

export default function Programs() {
  useSeo({
    title: 'Yoga programs',
    path: '/programs',
    description: 'Yoga programs for beginners, returning students, intermediate and experienced practitioners, in the studio and online.',
  });
  const scope = useRef<HTMLDivElement>(null);
  const [params, setParams] = useSearchParams();
  const loaded = usePrograms();
  const all = useMemo(() => loaded ?? [], [loaded]);

  // Filters only offer values that actually exist in the data.
  const levels = LEVEL_ORDER.filter((l) => all.some((p) => p.levels.includes(l)));
  const formats = (['studio', 'online'] as Format[]).filter((f) => all.some((p) => p.formats.includes(f)));
  const level = levels.find((l) => l === params.get('level'));
  const format = formats.find((f) => f === params.get('format'));
  const list = useMemo(() => filterPrograms(all, { level, format }), [all, level, format]);

  useScrollReveal(scope, [level, format]);

  const set = (key: 'level' | 'format', value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <div ref={scope}>
      <PageHeader
        title={['Yoga programs']}
        crumbs={[{ to: '/programs', label: 'Programs' }]}
        intro="Every program lists who it is for, how long it lasts and whether you can take it in the studio, online, or both."
      />

      <section className={`section surface-ivory ${styles.body}`} aria-label="Program list">
        <div className="container">
          {all.length ? (
            <>
              <div className={styles.filters} role="group" aria-label="Filter programs">
                <fieldset className={styles.group}>
                  <legend className={styles.legend}>Your experience</legend>
                  <div className={styles.options}>
                    <FilterButton active={!level} onClick={() => set('level')}>
                      Any
                    </FilterButton>
                    {levels.map((l) => (
                      <FilterButton key={l} active={level === l} onClick={() => set('level', l)}>
                        {LEVEL_LABEL[l]}
                      </FilterButton>
                    ))}
                  </div>
                </fieldset>
                {formats.length > 1 ? (
                  <fieldset className={styles.group}>
                    <legend className={styles.legend}>Where</legend>
                    <div className={styles.options}>
                      <FilterButton active={!format} onClick={() => set('format')}>
                        Either
                      </FilterButton>
                      {formats.map((f) => (
                        <FilterButton key={f} active={format === f} onClick={() => set('format', f)}>
                          {FORMAT_LABEL[f]}
                        </FilterButton>
                      ))}
                    </div>
                  </fieldset>
                ) : null}
              </div>

              <p className={styles.count} aria-live="polite">
                {list.length === 1 ? '1 program' : `${list.length} programs`}
                {level || format ? ' match your choices' : ''}
              </p>

              {list.length ? (
                <div className={styles.list}>
                  {list.map((p) => (
                    <ProgramRow key={p.slug} program={p} headingLevel={2} />
                  ))}
                </div>
              ) : (
                <div className={styles.empty}>
                  <p>No program matches both choices yet.</p>
                  <button type="button" className={styles.reset} onClick={() => setParams({}, { replace: true })}>
                    Clear filters
                  </button>
                </div>
              )}
            </>
          ) : (
            <PendingNotice title="Our program list is being finalised.">
              We are confirming the classes for this season. Tell us your experience and the times that suit you, and we will tell you what is
              running.
            </PendingNotice>
          )}
        </div>
      </section>
      <FinalCta title={['Not sure where', 'to begin?']} />
    </div>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className={styles.option} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}
