type VercelRequest = { method?: string; query: Record<string, string | string[] | undefined>; body: unknown; headers: Record<string, string | string[] | undefined> };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => VercelResponse; setHeader: (name: string, value: string) => void };
import {fetchGitHubSnapshot, getClientKey, isRateLimited, setSecurityHeaders} from './_lib.js';
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== 'GET') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  const forceRefresh = req.query.refresh === '1';
  if (forceRefresh && isRateLimited(getClientKey(req, 'github-refresh'), 10)) {
    res.status(429).json({error: 'Too many sync requests. Please wait a moment and try again.'});
    return;
  }

  try {
    const snapshot = await fetchGitHubSnapshot(forceRefresh);
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(snapshot);
  } catch {
    res.status(502).json({error: 'Unable to fetch repositories from GitHub right now.'});
  }
}
