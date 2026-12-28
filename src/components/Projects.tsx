import {AnimatePresence, motion} from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Bot,
  FileSearch,
  Gauge,
  Github,
  Layers,
  Network,
  RefreshCw,
  ScanEye,
  Star,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  PROJECTS,
  type GitHubRepo,
  type GitHubSnapshot,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';

const CATEGORY_TABS: ProjectCategory[] = [
  'All',
  'Agentic AI',
  'RAG & GenAI',
  'ML & Deep Learning',
];

function normalizeRepoName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function prettifyRepoTitle(name: string): string {
  return name
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatUpdatedDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return '';
  return new Date(parsed).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function inferCategory(repo: GitHubRepo): Exclude<ProjectCategory, 'All'> {
  const text = `${repo.name} ${repo.description ?? ''} ${repo.topics.join(' ')}`.toLowerCase();
  if (/(agent|langgraph|mcp|tool|autonomous)/.test(text)) {
    return 'Agentic AI';
  }
  if (/(rag|llm|genai|langsmith|langchain|eval|prompt|document|talk)/.test(text)) {
    return 'RAG & GenAI';
  }
  return 'ML & Deep Learning';
}

function inferMotif(repo: GitHubRepo): ProjectItem['motif'] {
  const text = `${repo.name} ${repo.description ?? ''}`.toLowerCase();
  if (/(agent|mcp|langgraph)/.test(text)) return 'agent';
  if (/(medical|cancer|health|disease)/.test(text)) return 'medical';
  if (/(eval|bench|metric)/.test(text)) return 'eval';
  if (/(gnn|graph|network)/.test(text)) return 'graph';
  if (/(vision|image|plant|cnn)/.test(text)) return 'vision';
  return 'rag';
}

function ProjectMotifIcon({motif}: {motif?: ProjectItem['motif']}) {
  const iconProps = {className: 'h-5 w-5 text-cyan-300', strokeWidth: 1.75};
  switch (motif) {
    case 'rag':
      return <Layers {...iconProps} />;
    case 'medical':
      return <Activity {...iconProps} />;
    case 'agent':
      return <Bot {...iconProps} />;
    case 'vision':
      return <ScanEye {...iconProps} />;
    case 'cancer':
      return <FileSearch {...iconProps} />;
    case 'graph':
      return <Network {...iconProps} />;
    case 'eval':
      return <Gauge {...iconProps} />;
    default:
      return <Layers {...iconProps} />;
  }
}

function ProjectImage({project}: {project: ProjectItem}) {
  const [failed, setFailed] = useState(false);

  if (!project.image || failed) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[#07142b] via-[#0a1c3b] to-[#051020] p-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10">
            <ProjectMotifIcon motif={project.motif ?? 'rag'} />
          </div>
          <p className="font-display text-sm font-medium text-slate-300">
            {project.category}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-950">
      <img
        src={project.image}
        alt={project.imageAlt ?? project.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060d1c]/85 via-[#060d1c]/15 to-transparent"
      />
    </div>
  );
}

function ProjectModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const updatedLabel = project?.githubMeta?.pushedAt
    ? formatUpdatedDate(project.githubMeta.pushedAt)
    : '';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, scale: 0.96, y: 16}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 10}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            onClick={(event) => event.stopPropagation()}
            className="glass-surface relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-400/20 bg-slate-950/75 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <X className="h-5 w-5" />
            </button>

            {project.image && <ProjectImage project={project} />}

            <div className="p-6 sm:p-8">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-cyan-300">
                <span>{project.category}</span>
                {project.metric && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {project.metric}
                    </span>
                  </>
                )}
                {project.githubMeta?.language && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="text-slate-300">
                      {project.githubMeta.language}
                    </span>
                  </>
                )}
                {updatedLabel && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      Updated {updatedLabel}
                    </span>
                  </>
                )}
                {project.githubMeta && project.githubMeta.stargazersCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-slate-200 tabular-nums">
                      <Star className="h-3 w-3 text-cyan-300" />
                      {project.githubMeta.stargazersCount}
                    </span>
                  </>
                )}
              </p>

              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {project.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {project.description}
              </p>

              {project.architecture.length > 0 && (
                <div className="mt-6 border-t border-slate-400/15 pt-5">
                  <h4 className="font-display text-sm font-semibold text-white">
                    Architecture &amp; Key Highlights
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {project.architecture.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.stack.length > 0 && (
                <div className="mt-6 border-t border-slate-400/15 pt-5">
                  <h4 className="font-display text-xs font-semibold text-slate-400">
                    Technologies &amp; Topics
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                >
                  <Github className="h-4 w-4" />
                  View on GitHub
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/35 px-5 py-2.5 text-sm font-medium text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white"
                  >
                    Live Demo
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-400/20 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-300/40 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [githubSnapshot, setGithubSnapshot] = useState<GitHubSnapshot | null>(
    null,
  );
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [showAllSynced, setShowAllSynced] = useState(false);

  const fetchGitHub = useCallback(async (forceRefresh = false) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const url = forceRefresh
        ? '/api/github-repos?refresh=1'
        : '/api/github-repos';
      const response = await fetch(url);
      if (!response.ok) {
        const err = (await response.json().catch(() => ({}))) as {error?: string};
        setSyncError(err.error ?? 'Could not sync GitHub repositories.');
        return;
      }
      const data = (await response.json()) as GitHubSnapshot;
      setGithubSnapshot(data);
    } catch {
      setSyncError('Could not reach GitHub sync service right now.');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void fetchGitHub(false);
  }, [fetchGitHub]);

  // Merge live GitHub data onto curated projects AND discover any new GitHub repos automatically.
  const {mergedCuratedProjects, extraGitHubProjects} = useMemo(() => {
    const repoMap = new Map<string, GitHubRepo>();
    for (const repo of githubSnapshot?.repos ?? []) {
      repoMap.set(normalizeRepoName(repo.name), repo);
    }

    const matchedKeys = new Set<string>();

    const curated = PROJECTS.map((project): ProjectItem => {
      if (!project.githubRepo) return project;
      const key = normalizeRepoName(project.githubRepo);
      const liveRepo = repoMap.get(key);
      if (!liveRepo) return project;
      matchedKeys.add(key);

      const combinedStack = Array.from(
        new Set([
          ...project.stack,
          ...liveRepo.topics.map((t) => t.replace(/-/g, ' ')),
          ...(liveRepo.language ? [liveRepo.language] : []),
        ]),
      );

      return {
        ...project,
        githubUrl: liveRepo.htmlUrl,
        liveUrl: liveRepo.homepage,
        // Keep rich curated copy when GitHub repo has no description, otherwise use live GitHub update
        description: liveRepo.description || project.description,
        stack: combinedStack,
        githubMeta: liveRepo,
      };
    });

    const extras = (githubSnapshot?.repos ?? [])
      .filter((repo) => !matchedKeys.has(normalizeRepoName(repo.name)))
      .map((repo): ProjectItem => {
        const category = inferCategory(repo);
        const updatedLabel = formatUpdatedDate(repo.pushedAt);
        return {
          id: `gh-${repo.id}`,
          githubRepo: repo.name,
          title: prettifyRepoTitle(repo.name),
          subtitle:
            repo.description ||
            `${repo.language ? `${repo.language} repository` : 'Public repository'}${updatedLabel ? ` · Updated ${updatedLabel}` : ''}`,
          category,
          featured: false,
          description:
            repo.description ||
            `Automatically synced from github.com/${githubSnapshot?.username ?? 'mdarifraza'}/${repo.name}. Add a description or topics on GitHub and click Sync GitHub to update this card automatically.`,
          architecture: [
            `Repository synced live from GitHub (${repo.name})`,
            ...(repo.language ? [`Primary language: ${repo.language}`] : []),
            ...(updatedLabel ? [`Last code push: ${updatedLabel}`] : []),
          ],
          stack: Array.from(
            new Set([
              ...(repo.language ? [repo.language] : []),
              ...repo.topics,
            ]),
          ),
          githubUrl: repo.htmlUrl,
          liveUrl: repo.homepage,
          motif: inferMotif(repo),
          githubMeta: repo,
        };
      });

    return {mergedCuratedProjects: curated, extraGitHubProjects: extras};
  }, [githubSnapshot]);

  const featuredProjects = useMemo(() => {
    return mergedCuratedProjects.filter(
      (project) =>
        project.featured &&
        (activeCategory === 'All' || project.category === activeCategory),
    );
  }, [mergedCuratedProjects, activeCategory]);

  const additionalProjects = useMemo(() => {
    return mergedCuratedProjects.filter(
      (project) =>
        !project.featured &&
        (activeCategory === 'All' || project.category === activeCategory),
    );
  }, [mergedCuratedProjects, activeCategory]);

  const filteredSyncedExtras = useMemo(() => {
    return extraGitHubProjects.filter(
      (project) =>
        activeCategory === 'All' || project.category === activeCategory,
    );
  }, [extraGitHubProjects, activeCategory]);

  const visibleSyncedExtras = showAllSynced
    ? filteredSyncedExtras
    : filteredSyncedExtras.slice(0, 6);

  const syncedTimeLabel = githubSnapshot?.syncedAt
    ? new Date(githubSnapshot.syncedAt).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section
      id="projects"
      className="relative border-t border-slate-400/10 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-cyan-300/90">
              Selected Work
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Production AI systems &amp; live GitHub builds.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              Automatically synced with{' '}
              <a
                href={`https://github.com/${githubSnapshot?.username ?? 'mdarifraza'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-200"
              >
                github.com/{githubSnapshot?.username ?? 'mdarifraza'}
              </a>
              {githubSnapshot && (
                <>
                  {' '}
                  · {githubSnapshot.repos.length} public repos
                  {syncedTimeLabel ? ` · synced ${syncedTimeLabel}` : ''}
                </>
              )}
              . New pushes and updates appear here automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => void fetchGitHub(true)}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-400/20 bg-navy-950/80 px-3.5 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors hover:border-cyan-400/45 hover:text-cyan-200 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
              />
              {syncing ? 'Syncing...' : 'Sync GitHub'}
            </button>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-400/15 bg-navy-950/80 p-1"
            >
              {CATEGORY_TABS.map((tab) => {
                const active = activeCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(tab)}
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
        </div>

        {syncError && (
          <p className="mt-4 text-xs text-amber-300/90">
            {syncError} Showing saved portfolio projects instead.
          </p>
        )}

        {/* Flagship Featured Projects */}
        {featuredProjects.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {featuredProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{opacity: 0, y: 16}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, scale: 0.97}}
                  transition={{
                    duration: 0.28,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group glass-surface glass-surface-hover flex flex-col overflow-hidden rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400"
                  >
                    <ProjectImage project={project} />

                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs text-slate-400">
                        <span className="font-medium text-cyan-300">
                          {project.category}
                        </span>
                        {project.metric && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-slate-600">
                              ·
                            </span>
                            <span className="font-mono text-slate-200 tabular-nums">
                              {project.metric}
                            </span>
                          </>
                        )}
                      </p>

                      <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-white transition-colors group-hover:text-cyan-200">
                        {project.title}
                      </h3>

                      <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
                        {project.description}
                      </p>

                      <p className="mt-5 text-xs text-slate-500">
                        {project.stack.slice(0, 4).join(' · ')}
                        {project.githubMeta?.pushedAt && (
                          <>
                            {' · '}
                            <span className="font-mono tabular-nums">
                              {formatUpdatedDate(project.githubMeta.pushedAt)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between border-t border-slate-400/12 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200 whitespace-nowrap"
                    >
                      Inspect Architecture
                    </button>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white whitespace-nowrap"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Curated Additional Projects */}
        {additionalProjects.length > 0 && (
          <div className="mt-16">
            <div className="mb-6 flex items-baseline justify-between border-b border-slate-400/12 pb-4">
              <h3 className="font-display text-xl font-semibold text-white">
                More Featured Engineering Builds
              </h3>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {additionalProjects.length} projects
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {additionalProjects.map((project) => (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{opacity: 0, y: 12}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, scale: 0.97}}
                    transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                    className="group glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-6"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/8">
                          <ProjectMotifIcon motif={project.motif} />
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300" />
                      </div>

                      <p className="mt-5 text-xs font-medium text-cyan-300/85">
                        {project.category}
                        {project.githubMeta?.pushedAt && (
                          <span className="font-mono text-slate-400 tabular-nums">
                            {' '}
                            · {formatUpdatedDate(project.githubMeta.pushedAt)}
                          </span>
                        )}
                      </p>
                      <h4 className="mt-1.5 font-display text-base font-semibold leading-snug text-white transition-colors group-hover:text-cyan-200">
                        {project.title}
                      </h4>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                        {project.subtitle}
                      </p>
                      <p className="mt-5 text-xs text-slate-500">
                        {project.stack.slice(0, 4).join(' · ')}
                      </p>
                    </button>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Automatically Synced Live GitHub Repositories */}
        {visibleSyncedExtras.length > 0 && (
          <div className="mt-16">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-400/12 pb-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Auto-Synced from GitHub
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Any new repository, description, topic, or push on GitHub
                  automatically appears here.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {filteredSyncedExtras.length} repositories
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleSyncedExtras.map((project) => (
                <article
                  key={project.id}
                  className="group glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-slate-400">
                        <span className="text-cyan-300/90">
                          {project.githubMeta?.language ?? project.category}
                        </span>
                        {project.githubMeta?.pushedAt && (
                          <span className="font-mono tabular-nums">
                            {' '}
                            · {formatUpdatedDate(project.githubMeta.pushedAt)}
                          </span>
                        )}
                      </p>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-cyan-300" />
                    </div>

                    <h4 className="mt-2 font-display text-sm font-semibold leading-snug text-white transition-colors group-hover:text-cyan-200">
                      {project.title}
                    </h4>

                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                      {project.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate font-mono">
                        {project.githubRepo}
                      </span>
                      {project.githubMeta &&
                        project.githubMeta.stargazersCount > 0 && (
                          <span className="inline-flex shrink-0 items-center gap-1 pl-2 font-mono text-slate-300 tabular-nums">
                            <Star className="h-3 w-3 text-cyan-300" />
                            {project.githubMeta.stargazersCount}
                          </span>
                        )}
                    </div>
                  </button>
                </article>
              ))}
            </div>

            {filteredSyncedExtras.length > 6 && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllSynced((prev) => !prev)}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-400/20 bg-navy-950/70 px-5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
                >
                  {showAllSynced
                    ? 'Show fewer repositories'
                    : `Show all ${filteredSyncedExtras.length} synced repositories`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
