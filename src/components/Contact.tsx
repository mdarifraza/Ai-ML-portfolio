import {motion} from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {PROFILE} from '../data/portfolio';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface SubmissionSuccess {
  summary: {
    name: string;
    email: string;
    subject: string;
  };
  mailtoUrl: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function Contact() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        summary?: SubmissionSuccess['summary'];
        mailtoUrl?: string;
      };

      if (!response.ok || !data.ok || !data.summary || !data.mailtoUrl) {
        setError(data.error ?? 'Unable to validate your message. Please try again.');
        return;
      }

      setSuccess({summary: data.summary, mailtoUrl: data.mailtoUrl});
      setForm(INITIAL_FORM);
    } catch {
      setError('A network error occurred. You can also reach out directly by email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-slate-400/10 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left direct channels */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-wide text-cyan-300/90">
              Contact
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Let&apos;s build something dependable.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Available for AI/ML engineering roles, RAG architecture reviews,
              and collaborative GenAI product builds. Reach out directly or send
              a structured brief via the form.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-navy-950/60 px-4 py-3.5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex min-w-0 items-center gap-3 text-sm text-slate-100 transition-colors hover:text-cyan-300"
                >
                  <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-400/20 px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyan-300" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 px-1 text-sm text-slate-400">
                <MapPin className="h-4 w-4 shrink-0 text-cyan-400/80" />
                <span>{PROFILE.location}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-400/25 bg-slate-900/50 px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-400/45 hover:text-cyan-200 whitespace-nowrap"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-400/25 bg-slate-900/50 px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-400/45 hover:text-cyan-200 whitespace-nowrap"
              >
                <Github className="h-4 w-4" />
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>

          {/* Right contact form */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7"
          >
            <div className="glass-surface rounded-2xl p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => setForm({...form, name: e.target.value})}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-lg border border-slate-400/20 bg-navy-950/75 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={180}
                      value={form.email}
                      onChange={(e) => setForm({...form, email: e.target.value})}
                      placeholder="you@company.com"
                      className="mt-2 w-full rounded-lg border border-slate-400/20 bg-navy-950/75 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    value={form.subject}
                    onChange={(e) => setForm({...form, subject: e.target.value})}
                    placeholder="AI engineering role, RAG project, or collaboration"
                    className="mt-2 w-full rounded-lg border border-slate-400/20 bg-navy-950/75 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={3000}
                    value={form.message}
                    onChange={(e) => setForm({...form, message: e.target.value})}
                    placeholder="Share a quick overview of what you are building or hiring for."
                    className="mt-2 w-full resize-y rounded-lg border border-slate-400/20 bg-navy-950/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-400/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
                  >
                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="rounded-lg border border-cyan-400/30 bg-cyan-950/35 px-4 py-3.5 text-sm text-cyan-100"
                  >
                    <p className="font-medium">
                      Thanks, {success.summary.name}. Your message draft is ready.
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Because no outbound mail relay is attached yet, open your
                      email client below to deliver it directly to{' '}
                      {PROFILE.email}.
                    </p>
                    <a
                      href={success.mailtoUrl}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
                    >
                      Send via Email Client
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Preparing Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
