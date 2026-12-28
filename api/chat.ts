type VercelRequest = { method?: string; query: Record<string, string | string[] | undefined>; body: unknown; headers: Record<string, string | string[] | undefined> };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => VercelResponse; setHeader: (name: string, value: string) => void };
import {
  callGroqChat,
  chatRequestSchema,
  fetchGitHubSnapshot,
  getCachedActiveModel,
  getClientKey,
  isRateLimited,
  resolveFallbackGroqModel,
  setCachedActiveModel,
  setSecurityHeaders,
  SYSTEM_PROMPT,
  DEFAULT_GROQ_MODEL,
} from './_lib.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  if (isRateLimited(getClientKey(req, 'chat'), 15)) {
    res.status(429).json({error: 'Too many requests. Please wait a moment and try again.'});
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({error: 'Please enter a valid message (between 1 and 1500 characters).'});
    return;
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GROQ_API_KEY') {
    res.status(503).json({
      error: 'The live assistant is not yet connected to a Groq API key. Add GROQ_API_KEY to your Vercel environment variables.',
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
        const liveRepoLines = snapshot.repos.slice(0, 25).map((r) =>
          `- ${r.name}${r.language ? ` (${r.language})` : ''}${r.description ? `: ${r.description}` : ''} — ${r.htmlUrl}`,
        ).join('\n');
        dynamicPrompt = `${SYSTEM_PROMPT}\n\nLatest Live GitHub Repositories (auto-synced from github.com/${snapshot.username}):\n${liveRepoLines}`;
      }
    } catch {
      // Keep the static portfolio prompt if GitHub is unavailable.
    }

    const conversation: Array<{role: 'system' | 'user' | 'assistant'; content: string}> = [
      {role: 'system', content: dynamicPrompt},
      ...parsed.data.messages.slice(-12),
    ];

    let modelUsed = getCachedActiveModel() ?? DEFAULT_GROQ_MODEL;
    let upstream = await callGroqChat(apiKey, modelUsed, conversation, controller.signal);

    if (upstream.status === 404 || upstream.status === 400) {
      const fallbackModel = await resolveFallbackGroqModel(apiKey, modelUsed, controller.signal);
      if (fallbackModel) {
        modelUsed = fallbackModel;
        setCachedActiveModel(fallbackModel);
        upstream = await callGroqChat(apiKey, modelUsed, conversation, controller.signal);
      }
    }

    if (!upstream.ok) {
      let upstreamMessage = '';
      try {
        const errJson = await upstream.json() as {error?: {message?: string; type?: string; code?: string}};
        upstreamMessage = errJson.error?.message || errJson.error?.code || errJson.error?.type || '';
      } catch {}

      let friendlyError = 'Unable to reach the AI assistant right now. Please try again shortly or email mdarifcse2025@gmail.com.';
      if (upstream.status === 401) friendlyError = 'The configured GROQ_API_KEY was rejected (HTTP 401: invalid or expired key). Please check your Vercel environment variable.';
      else if (upstream.status === 403) friendlyError = 'Access to the Groq API was denied (HTTP 403). Please verify your API key permissions or region availability.';
      else if (upstream.status === 404) { setCachedActiveModel(null); friendlyError = `No active Groq chat model was available (tried ${modelUsed}).`; }
      else if (upstream.status === 429) friendlyError = 'Groq API rate limit reached (HTTP 429). Please wait a few seconds and try again.';

      res.status(502).json({error: friendlyError, upstreamStatus: upstream.status, ...(upstreamMessage ? {reason: upstreamMessage.slice(0, 200)} : {})});
      return;
    }

    const data = await upstream.json() as {choices?: Array<{message?: {content?: string}}>} ;
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      res.status(502).json({error: 'Received an empty response from the assistant. Please try again.'});
      return;
    }

    setCachedActiveModel(modelUsed);
    res.status(200).json({reply, model: modelUsed});
  } catch (error) {
    const message = error instanceof Error && error.name === 'AbortError'
      ? 'The assistant request timed out. Please try again.'
      : 'A network error occurred while contacting the assistant.';
    res.status(502).json({error: message});
  } finally {
    clearTimeout(timeoutId);
  }
}
