import {AnimatePresence, motion} from 'framer-motion';
import {useMemo, useState} from 'react';
import {SKILL_GROUPS, type SkillGroup} from '../data/portfolio';

type DomainFilter = 'All' | SkillGroup['domain'];

const DOMAIN_TABS: DomainFilter[] = [
  'All',
  'GenAI & Agents',
  'Core & ML',
  'Infrastructure',
];

export function Skills() {
  const [activeDomain, setActiveDomain] = useState<DomainFilter>('All');

  const visibleGroups = useMemo(() => {
    if (activeDomain === 'All') return SKILL_GROUPS;
    return SKILL_GROUPS.filter((group) => group.domain === activeDomain);
  }, [activeDomain]);

  return (
    <section
      id="skills"
      className="relative border-t border-slate-400/10 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-cyan-300/90">
              Technical Stack
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Specialized across the modern AI &amp; MLOps lifecycle.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              Eleven core disciplines covering statistical modeling, deep
              learning, hybrid RAG pipelines, multi-agent orchestration, and
              cloud deployment.
            </p>
          </div>

          {/* Interactive segmented filter control */}
          <div
            role="tablist"
            aria-label="Filter skills by engineering domain"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-400/15 bg-navy-950/80 p-1 self-start lg:self-auto"
          >
            {DOMAIN_TABS.map((tab) => {
              const active = activeDomain === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDomain(tab)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-cyan-400 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleGroups.map((group) => (
              <motion.article
                key={group.id}
                layout
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, scale: 0.97}}
                transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                className="glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <p className="text-xs font-medium text-cyan-300/80">
                    {group.domain}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                    {group.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-slate-300">
                    {group.skills.map((skill, index) => (
                      <span key={skill}>
                        <span className="text-slate-200">{skill}</span>
                        {index < group.skills.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="mx-2 text-slate-600"
                          >
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
