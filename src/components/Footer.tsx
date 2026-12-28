import {PROFILE} from '../data/portfolio';

export function Footer() {
  return (
    <footer className="border-t border-slate-400/10 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs text-slate-400 sm:flex-row sm:items-center lg:px-8">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}
          <span aria-hidden="true" className="mx-2 text-slate-600">
            ·
          </span>
          {PROFILE.location}
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-cyan-300"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-cyan-300"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            className="transition-colors hover:text-cyan-300"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
