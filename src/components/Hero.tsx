import {motion} from 'framer-motion';
import {ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail} from 'lucide-react';
import {useState} from 'react';
import {HERO_METRICS, PROFILE} from '../data/portfolio';

export function ProfilePortrait({
  sizeClass,
  roundedClass = 'rounded-full',
  alt,
}: {
  sizeClass: string;
  roundedClass?: string;
  alt: string;
}) {
  const [imgSrc, setImgSrc] = useState<string>(PROFILE.photoUrl);
  const [failedCompletely, setFailedCompletely] = useState(false);

  const handleError = () => {
    if (imgSrc === PROFILE.photoUrl) {
      setImgSrc(PROFILE.fallbackPhotoUrl);
    } else {
      setFailedCompletely(true);
    }
  };

  if (failedCompletely) {
    return (
      <div
        className={`${sizeClass} ${roundedClass} flex items-center justify-center bg-gradient-to-br from-navy-900 via-slate-900 to-cyan-950 font-display text-4xl font-bold text-cyan-300 border border-cyan-400/25`}
      >
        AR
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={`${sizeClass} ${roundedClass} object-cover object-top`}
    />
  );
}

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24"
    >
      <div
        aria-hidden="true"
        className="grid-backdrop pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-[-8rem] h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-[-10rem] h-[24rem] w-[24rem] rounded-full bg-blue-600/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Column */}
          <motion.div
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7"
          >
            <p className="text-sm font-medium tracking-wide text-cyan-300/90">
              <span>{PROFILE.title}</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">
                ·
              </span>
              <span className="text-slate-300">{PROFILE.location}</span>
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
              Engineering production{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                GenAI, RAG &amp; Agentic
              </span>{' '}
              systems.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {PROFILE.tagline} Focused on reliable retrieval pipelines, stateful
              multi-agent orchestration, explainable machine learning, and clean
              cloud-ready deployment.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-cyan-300 hover:shadow-[0_0_28px_-6px_rgba(34,211,238,0.65)]"
              >
                Explore Projects
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-400/25 bg-slate-900/40 px-6 py-3 text-sm font-medium text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-cyan-400/45 hover:text-cyan-200"
              >
                Start a Conversation
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-cyan-300"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-cyan-300"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-cyan-300"
              >
                <Mail className="h-4 w-4" />
                <span>{PROFILE.email}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Framed Portrait Column */}
          <motion.div
            initial={{opacity: 0, scale: 0.96}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="flex flex-col items-center lg:col-span-5 lg:items-end"
          >
            <div className="relative flex flex-col items-center">
              {/* Soft atmospheric glow behind portrait */}
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/25 via-cyan-400/20 to-sky-300/10 blur-2xl"
              />
              {/* Outer hairline ring */}
              <div className="relative rounded-full border border-cyan-300/25 bg-[#081224]/70 p-2.5 shadow-[0_30px_80px_-28px_rgba(14,165,233,0.45)] backdrop-blur-md">
                <div className="overflow-hidden rounded-full border border-slate-400/15 bg-navy-950">
                  <ProfilePortrait
                    sizeClass="h-64 w-64 sm:h-76 sm:w-76 lg:h-[22rem] lg:w-[22rem]"
                    roundedClass="rounded-full"
                    alt="Portrait of Md Arif Raza, AI/ML Engineer wearing clear glasses and a formal navy suit"
                  />
                </div>
              </div>
              <p className="relative mt-5 text-center text-xs tracking-wide text-slate-400">
                {PROFILE.name}
                <span aria-hidden="true" className="mx-2 text-slate-600">
                  ·
                </span>
                {PROFILE.specialties}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Full-width proof metrics strip below hero split */}
        <motion.div
          initial={{opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1]}}
          className="mt-16 border-t border-slate-400/15 pt-8 sm:mt-20"
        >
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <dt className="font-mono text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                  {metric.value}
                </dt>
                <dd className="text-xs text-slate-400 sm:text-sm">
                  {metric.label}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
