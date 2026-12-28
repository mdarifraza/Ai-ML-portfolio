import {motion} from 'framer-motion';
import {Briefcase, GraduationCap} from 'lucide-react';
import {EDUCATION, EXPERIENCE} from '../data/portfolio';

export function Experience() {
  return (
    <section
      id="experience"
      className="relative border-t border-slate-400/10 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Experience Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-cyan-300/90">
            Experience
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Hands-on engineering across RAG, APIs &amp; ML.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Applied internship experience delivering production-ready retrieval
            chatbots, FastAPI services, data pipelines, and tuned predictive
            models.
          </p>
        </div>

        {/* Experience Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {EXPERIENCE.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.2}}
              transition={{
                duration: 0.42,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/8">
                      <Briefcase
                        className="h-4.5 w-4.5 text-cyan-300"
                        strokeWidth={1.75}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-sm text-cyan-300/90">
                        {item.company}
                      </p>
                    </div>
                  </div>
                  <p className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                    {item.period}
                  </p>
                </div>

                {/* Outcome summary line */}
                <p className="mt-5 border-t border-slate-400/12 pt-4 font-mono text-xs text-slate-300 tabular-nums">
                  {item.metrics.join(' · ')}
                </p>

                <ul className="mt-5 space-y-3">
                  {item.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 border-t border-slate-400/12 pt-4 text-xs text-slate-500">
                {item.stack.join(' · ')}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Education Section */}
        <div id="education" className="mt-20 scroll-mt-24">
          <div className="mb-8 flex flex-col justify-between gap-2 border-b border-slate-400/12 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wide text-cyan-300/90">
                Education
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Academic Foundation
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {EDUCATION.map((edu) => (
              <motion.article
                key={edu.institution}
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.25}}
                transition={{duration: 0.42, ease: [0.16, 1, 0.3, 1]}}
                className="glass-surface glass-surface-hover flex flex-col justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/8">
                    <GraduationCap
                      className="h-5 w-5 text-cyan-300"
                      strokeWidth={1.75}
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white sm:text-xl">
                      {edu.institution}, {edu.location}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-200 sm:text-base">
                      {edu.degree}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {edu.university}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-1 border-t border-slate-400/12 pt-4 sm:items-end sm:border-t-0 sm:pt-0 sm:text-right shrink-0">
                  <p className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                    {edu.period}
                  </p>
                  <p className="font-mono text-base font-medium text-cyan-300 tabular-nums whitespace-nowrap">
                    CGPA: {edu.cgpa}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
