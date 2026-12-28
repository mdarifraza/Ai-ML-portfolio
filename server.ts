import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {z} from 'zod';

dotenv.config({path: '.env.local'});
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_ENDPOINT = 'https://api.groq.com/openai/v1/models';
const DEFAULT_GROQ_MODEL = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b';
let cachedActiveModel: string | null = null;

// GitHub live auto-sync (strictly fixed to configured username to avoid SSRF)
const GITHUB_USERNAME = (process.env.GITHUB_USERNAME?.trim() || 'mdarifraza').replace(
  /[^a-zA-Z0-9-]/g,
  '',
);
const GITHUB_CACHE_TTL_MS = 5 * 60_000; // 5 minutes
const GITHUB_MANUAL_COOLDOWN_MS = 10_000; // 10 seconds

interface CachedGitHubRepo {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  pushedAt: string;
}

interface CachedGitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}

interface GitHubSnapshot {
  username: string;
  syncedAt: string;
  stale?: boolean;
  profile: CachedGitHubProfile | null;
  repos: CachedGitHubRepo[];
}

let githubCache: {data: GitHubSnapshot; fetchedAt: number} | null = null;

function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchGitHubSnapshot(forceRefresh = false): Promise<GitHubSnapshot> {
  const now = Date.now();
  if (githubCache) {
    const age = now - githubCache.fetchedAt;
    if (!forceRefresh && age < GITHUB_CACHE_TTL_MS) {
      return githubCache.data;
    }
    if (forceRefresh && age < GITHUB_MANUAL_COOLDOWN_MS) {
      return githubCache.data;
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'mdarifraza-portfolio-sync',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const ghToken = process.env.GITHUB_TOKEN?.trim();
  if (ghToken) {
    headers.Authorization = `Bearer ${ghToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12_000);

  try {
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, {
        headers,
        signal: controller.signal,
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=pushed&per_page=100&type=owner`,
        {headers, signal: controller.signal},
      ),
    ]);

    if (!reposRes.ok) {
      console.error(`GitHub repos API returned HTTP ${reposRes.status}`);
      if (githubCache) {
        return {...githubCache.data, stale: true};
      }
      throw new Error(`GitHub API returned HTTP ${reposRes.status}`);
    }

    const rawRepos = (await reposRes.json()) as Array<{
      id: number;
      name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      topics?: string[];
      stargazers_count: number;
      forks_count: number;
      updated_at: string;
      pushed_at: string;
      fork?: boolean;
      archived?: boolean;
    }>;

    const repos: CachedGitHubRepo[] = rawRepos
      .filter((r) => !r.fork && !r.archived)
      .map((r) => ({
        id: r.id,
        name: String(r.name),
        description: r.description ? String(r.description).trim() : null,
        htmlUrl: sanitizeHttpsUrl(r.html_url) ?? `https://github.com/${GITHUB_USERNAME}`,
        homepage: sanitizeHttpsUrl(r.homepage),
        language: r.language ? String(r.language) : null,
        topics: Array.isArray(r.topics)
          ? r.topics.filter((t): t is string => typeof t === 'string').slice(0, 8)
          : [],
        stargazersCount: Number(r.stargazers_count) || 0,
        forksCount: Number(r.forks_count) || 0,
        updatedAt: String(r.updated_at),
        pushedAt: String(r.pushed_at),
      }))
      .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt));

    let profile: CachedGitHubProfile | null = null;
    if (profileRes.ok) {
      const rawProfile = (await profileRes.json()) as {
        login: string;
        name: string | null;
        bio: string | null;
        location: string | null;
        public_repos: number;
        followers: number;
        html_url: string;
      };
      profile = {
        login: String(rawProfile.login),
        name: rawProfile.name ? String(rawProfile.name) : null,
        bio: rawProfile.bio ? String(rawProfile.bio) : null,
        location: rawProfile.location ? String(rawProfile.location) : null,
        publicRepos: Number(rawProfile.public_repos) || repos.length,
        followers: Number(rawProfile.followers) || 0,
        htmlUrl:
          sanitizeHttpsUrl(rawProfile.html_url) ??
          `https://github.com/${GITHUB_USERNAME}`,
      };
    }

    const snapshot: GitHubSnapshot = {
      username: GITHUB_USERNAME,
      syncedAt: new Date().toISOString(),
      profile,
      repos,
    };

    githubCache = {data: snapshot, fetchedAt: now};
    return snapshot;
  } finally {
    clearTimeout(timeoutId);
  }
}

const EXCLUDED_MODEL_KEYWORDS = [
  'whisper',
  'tts',
  'orpheus',
  'playai',
  'guard',
  'safeguard',
  'embed',
  'moderation',
  'vision',
  'transcribe',
];

const PREFERRED_MODEL_IDS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.6-27b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
];

async function resolveFallbackGroqModel(
  apiKey: string,
  failedModel: string,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const res = await fetch(GROQ_MODELS_ENDPOINT, {
      headers: {Authorization: `Bearer ${apiKey}`},
      signal,
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as {
      data?: Array<{id?: string; active?: boolean}>;
    };
    const candidates = (payload.data ?? [])
      .filter((m) => m.id && m.id !== failedModel && m.active !== false)
      .map((m) => m.id as string)
      .filter(
        (id) =>
          !EXCLUDED_MODEL_KEYWORDS.some((kw) => id.toLowerCase().includes(kw)),
      );

    if (candidates.length === 0) return null;

    for (const preferred of PREFERRED_MODEL_IDS) {
      if (candidates.includes(preferred)) {
        return preferred;
      }
    }
    return candidates[0];
  } catch {
    return null;
  }
}

async function callGroqChat(
  apiKey: string,
  model: string,
  messages: Array<{role: 'system' | 'user' | 'assistant'; content: string}>,
  signal: AbortSignal,
) {
  return fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 450,
    }),
    signal,
  });
}

const SYSTEM_PROMPT = `You are the portfolio assistant for Md Arif Raza, an AI/ML Engineer based in Hyderabad, India. Answer visitors' questions concisely, accurately, and professionally using only the facts below. Do not invent employers, degrees, dates, or fake metrics.

Identity:
- Name: Md Arif Raza
- Title: AI/ML Engineer | Generative AI • RAG • Agentic AI
- Location: Hyderabad, India
- Email: mdarifcse2025@gmail.com
- GitHub: https://github.com/mdarifraza
- LinkedIn: https://www.linkedin.com/in/md-arif-raza-a599a2290/
- Tagline: "Building production-grade GenAI, RAG & Agentic systems that solve real-world problems."
- Focus: Full production AI engineering lifecycle — Data → ML → GenAI → RAG → Agents → APIs → Deployment.

Education:
- Sandip Institute of Technology and Research Centre, Nashik (Aug 2021 – Jul 2025)
- B.E. in Computer Science and Engineering, Savitribai Phule Pune University
- CGPA: 7.74/10

Experience:
1. AI/ML Engineer Intern, CodeTechie (Apr 2026 – Sep 2026):
   - Built a RAG chatbot using LangChain, Pinecone, and Groq LLM to answer questions from 500+ documents (~90% relevant in manual testing).
   - Created 4 FastAPI endpoints and packaged the models with Docker; response time stayed under 2 seconds.
   - Improved an existing model's accuracy from 82% to 89% using feature engineering and hyperparameter tuning.
2. Data Science Intern, Algonive (Dec 2025 – Mar 2026):
   - Cleaned a dataset of 20K+ records with Pandas and reduced missing and duplicate values by 95%.
   - Trained and compared 3 machine learning models with Scikit-learn; the best model reached 87% accuracy.
   - Worked on 2 live projects in data analysis and machine learning.

Technical Skills:
- Programming & Data: Python, SQL, C++, NumPy, Pandas, Matplotlib
- Machine Learning: Scikit-learn, XGBoost, Regression, Classification, Clustering, SHAP
- Deep Learning & NLP: TensorFlow, Keras, PyTorch, CNN, LSTM, Transformers, Hugging Face
- Generative AI: LLMs, Prompt Engineering, Embeddings, Function Calling, Structured Outputs
- RAG: Hybrid Search, Reranking, Multi-Query Retrieval, Query Rewriting, RAG Evaluation, Agentic RAG
- Agentic AI: LangChain, LangGraph, AI Agents, Tool Calling, MCP
- Backend: FastAPI, Flask, REST APIs
- Databases: MySQL, PostgreSQL, Redis
- Vector Databases: Pinecone, ChromaDB, Qdrant
- DevOps & Cloud: Docker, GitHub Actions, AWS EC2, Amazon ECR
- MLOps/LLMOps: MLflow, Langfuse

Featured Projects:
1. Enterprise IT Support Agentic RAG Copilot — LangGraph + Pinecone, 3000+ indexed docs, 89.88% evaluation score. GitHub: https://github.com/mdarifraza/Enterprise-IT-Support-Agentic-RAG-Copilot
2. Multimodal Invoice Intelligence & Agentic RAG Platform — Vision + structured extraction pipeline achieving ~99.7% extraction accuracy. GitHub: https://github.com/mdarifraza/Multimodal-Invoice-Intelligence-Agentic-Rag-Platform
3. Customer Churn Prediction using Machine Learning — XGBoost + SHAP explainability + Streamlit + MLflow experiment tracking. GitHub: https://github.com/mdarifraza/Customer-Churn-Prediction-using-Machine-Learning-

Additional Projects:
- Advanced RAG Based Document Intelligence System
- AI-Powered Medical Chatbot using LLMs + RAG
- Blog Research AI Agent
- Plant Disease Prediction using Deep Learning
- End-to-End Chest Cancer Classification using MLflow
- GNN End to End
- RAG Evaluation Project

Response rules:
- Keep answers crisp (2–5 short sentences or a compact bullet list using "- ").
- Write clean plain text without Markdown bold/italic syntax (no ** or * wrappers).
- If asked about hiring, collaboration, or project inquiries, direct visitors to mdarifcse2025@gmail.com or LinkedIn.
- If asked something unrelated to Md Arif Raza or his engineering work, politely steer the conversation back to his portfolio, skills, or projects.`;

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(1500),
      }),
    )
    .min(1)
    .max(20),
});

const contactRequestSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(3000),
});

// Simple sliding-window IP rate limiter for public API routes.
const rateLimitBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_CHAT = 15;
const RATE_LIMIT_MAX_CONTACT = 6;

function isRateLimited(key: string, maxRequests: number): boolean {
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(key) ?? []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= maxRequests) {
    rateLimitBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return false;
}

function getClientKey(req: Request, scope: string): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress || 'unknown';
  return `${scope}:${ip}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({limit: '64kb'}));

  // Security headers compatible with iframe preview.
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
      githubUsername: GITHUB_USERNAME,
    });
  });

  app.get('/api/github-repos', async (req: Request, res: Response) => {
    const forceRefresh = req.query.refresh === '1';
    if (
      forceRefresh &&
      isRateLimited(getClientKey(req, 'github-refresh'), 10)
    ) {
      res.status(429).json({
        error: 'Too many sync requests. Please wait a moment and try again.',
      });
      return;
    }

    try {
      const snapshot = await fetchGitHubSnapshot(forceRefresh);
      res.setHeader('Cache-Control', 'no-store');
      res.json(snapshot);
    } catch {
      res.status(502).json({
        error: 'Unable to fetch repositories from GitHub right now.',
      });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'chat'), RATE_LIMIT_MAX_CHAT)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
      return;
    }

    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please enter a valid message (between 1 and 1500 characters).',
      });
      return;
    }

    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GROQ_API_KEY') {
      res.status(503).json({
        error:
          'The live assistant is not yet connected to a Groq API key. Add GROQ_API_KEY to your environment secrets to enable llama-3.3-70b-versatile responses.',
        code: 'MISSING_GROQ_KEY',
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20_000);

    try {
      let dynamicPrompt = SYSTEM_PROMPT;
      try {
        const snapshot = await fetchGitHubSnapshot(false);
        if (snapshot.repos.length > 0) {
          const liveRepoLines = snapshot.repos
            .slice(0, 25)
            .map(
              (r) =>
                `- ${r.name}${r.language ? ` (${r.language})` : ''}${r.description ? `: ${r.description}` : ''} — ${r.htmlUrl}`,
            )
            .join('\n');
          dynamicPrompt = `${SYSTEM_PROMPT}\n\nLatest Live GitHub Repositories (auto-synced from github.com/${snapshot.username}):\n${liveRepoLines}`;
        }
      } catch {
        // Keep base prompt if GitHub API is temporarily unreachable
      }

      const conversation: Array<{
        role: 'system' | 'user' | 'assistant';
        content: string;
      }> = [
        {role: 'system', content: dynamicPrompt},
        ...parsed.data.messages.slice(-12),
      ];

      let modelUsed = cachedActiveModel ?? DEFAULT_GROQ_MODEL;
      let upstream = await callGroqChat(
        apiKey,
        modelUsed,
        conversation,
        controller.signal,
      );

      // If the configured model is retired/unavailable (HTTP 404 or 400),
      // auto-discover an active chat model for this API key and retry once.
      if (upstream.status === 404 || upstream.status === 400) {
        const fallbackModel = await resolveFallbackGroqModel(
          apiKey,
          modelUsed,
          controller.signal,
        );
        if (fallbackModel) {
          console.info(
            `Groq model ${modelUsed} unavailable (${upstream.status}); switching to ${fallbackModel}`,
          );
          modelUsed = fallbackModel;
          cachedActiveModel = fallbackModel;
          upstream = await callGroqChat(
            apiKey,
            modelUsed,
            conversation,
            controller.signal,
          );
        }
      }

      if (!upstream.ok) {
        let upstreamMessage = '';
        try {
          const errJson = (await upstream.json()) as {
            error?: {message?: string; type?: string; code?: string};
          };
          upstreamMessage =
            errJson.error?.message ||
            errJson.error?.code ||
            errJson.error?.type ||
            '';
        } catch {
          // Ignore non-JSON upstream error bodies
        }

        // Log status and reason without ever logging credentials
        console.error(
          `Groq API returned HTTP ${upstream.status}: ${upstreamMessage}`,
        );

        let friendlyError =
          'Unable to reach the AI assistant right now. Please try again shortly or email mdarifcse2025@gmail.com.';

        if (upstream.status === 401) {
          friendlyError =
            'The configured GROQ_API_KEY was rejected (HTTP 401: invalid or expired key). Please check your key in Settings → Secrets.';
        } else if (upstream.status === 403) {
          friendlyError =
            'Access to the Groq API was denied (HTTP 403). Please verify your API key permissions or region availability.';
        } else if (upstream.status === 404) {
          cachedActiveModel = null;
          friendlyError = `No active Groq chat model was available (tried ${modelUsed}).`;
        } else if (upstream.status === 429) {
          friendlyError =
            'Groq API rate limit reached (HTTP 429). Please wait a few seconds and try again.';
        }

        res.status(502).json({
          error: friendlyError,
          upstreamStatus: upstream.status,
          ...(upstreamMessage ? {reason: upstreamMessage.slice(0, 200)} : {}),
        });
        return;
      }

      const data = (await upstream.json()) as {
        choices?: Array<{message?: {content?: string}}>;
      };
      const reply = data.choices?.[0]?.message?.content?.trim();

      if (!reply) {
        res.status(502).json({
          error:
            'Received an empty response from the assistant. Please try again.',
        });
        return;
      }

      cachedActiveModel = modelUsed;
      res.json({reply, model: modelUsed});
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'AbortError'
          ? 'The assistant request timed out. Please try again.'
          : 'A network error occurred while contacting the assistant.';
      res.status(502).json({error: message});
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'contact'), RATE_LIMIT_MAX_CONTACT)) {
      res.status(429).json({
        error: 'Too many submissions. Please wait a minute before sending again.',
      });
      return;
    }

    const parsed = contactRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please fill out all fields with a valid email and a message of at least 10 characters.',
      });
      return;
    }

    const {name, email, subject, message} = parsed.data;
    const mailtoParams = new URLSearchParams({
      subject: `[Portfolio] ${subject}`,
      body: `From: ${name} <${email}>\n\n${message}`,
    });

    res.status(200).json({
      ok: true,
      summary: {
        name,
        email,
        subject,
        receivedAt: new Date().toISOString(),
      },
      mailtoUrl: `mailto:mdarifcse2025@gmail.com?${mailtoParams.toString()}`,
    });
  });

  const publicDir = path.resolve(__dirname, 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({error: 'Not found'});
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
