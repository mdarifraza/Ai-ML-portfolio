import {motion} from 'framer-motion';
import {LIFECYCLE_STAGES, PROFILE} from '../data/portfolio';
import {ProfilePortrait} from './Hero';

export function About() {
  return (
    <section
      id="about"
      className="relative border-t border-slate-400/10 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left intro & smaller portrait */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-wide text-cyan-300/90">
              About
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              From raw data to reliable production AI.
            </h2>

            <div className="mt-8 flex items-center gap-5">
              <div className="shrink-0 overflow-hidden rounded-2xl border border-cyan-400/25 bg-navy-950 p-1">
                <ProfilePortrait
                  sizeClass="h-20 w-20"
                  roundedClass="rounded-xl"
                  alt="Md Arif Raza headshot"
                />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-white">
                  {PROFILE.name}
                </p>
                <p className="mt-0.5 text-sm text-slate-400">
                  {PROFILE.title} · {PROFILE.location}
                </p>
                <p className="mt-1 text-xs text-cyan-300/85">
                  GenAI · RAG Architecture · Agentic Systems
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right narrative */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="space-y-5 text-[15px] leading-[1.72] text-slate-300 sm:text-base lg:col-span-7"
          >
            <p>
              I am an AI/ML Engineer based in Hyderabad, India, focused on
              designing and shipping end-to-end intelligent systems that hold up
              beyond notebook prototypes. My work spans the full engineering
              lifecycle—data pipelines, classical ML and deep learning,
              retrieval-augmented generation, stateful AI agents, API
              engineering, and containerized deployment.
            </p>
            <p>
              Rather than treating LLMs as isolated prompt wrappers, I approach
              Generative AI as a rigorous systems problem. I pair hybrid search,
              query rewriting, reranking, and structured outputs with explicit
              evaluation harnesses and observability via MLflow and Langfuse so
              retrieval accuracy, latency, and faithfulness remain measurable in
              production.
            </p>
            <p className="text-slate-400">
              Recent highlights include an Enterprise IT Support Agentic RAG
              Copilot indexed over 3,000+ documents at 89.88% evaluation quality
              and a Multimodal Invoice Intelligence platform achieving ~99.7%
              extraction accuracy.
            </p>
          </motion.div>
        </div>

        {/* End-to-end engineering lifecycle */}
        <motion.div
          initial={{opacity: 0, y: 16}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
          className="mt-16 glass-surface rounded-2xl p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 border-b border-slate-400/12 pb-5 sm:flex-row sm:items-baseline">
            <h3 className="font-display text-lg font-semibold text-white">
              End-to-End Production Architecture
            </h3>
            <p className="text-xs text-slate-400">
              Data → ML → GenAI → RAG → Agents → APIs → Deployment
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {LIFECYCLE_STAGES.map((stage) => (
              <div key={stage.step} className="space-y-2">
                <span className="font-mono text-xs font-medium text-cyan-400 tabular-nums">
                  {stage.step}
                </span>
                <h4 className="font-display text-sm font-semibold text-slate-100">
                  {stage.name}
                </h4>
                <p className="text-xs leading-relaxed text-slate-400">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
