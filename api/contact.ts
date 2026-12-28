type VercelRequest = { method?: string; query: Record<string, string | string[] | undefined>; body: unknown; headers: Record<string, string | string[] | undefined> };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => VercelResponse; setHeader: (name: string, value: string) => void };
import {contactRequestSchema, getClientKey, isRateLimited, setSecurityHeaders} from './_lib';

export default function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  if (isRateLimited(getClientKey(req, 'contact'), 6)) {
    res.status(429).json({error: 'Too many submissions. Please wait a minute before sending again.'});
    return;
  }

  const parsed = contactRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({error: 'Please fill out all fields with a valid email and a message of at least 10 characters.'});
    return;
  }

  const {name, email, subject, message} = parsed.data;
  const mailtoParams = new URLSearchParams({
    subject: `[Portfolio] ${subject}`,
    body: `From: ${name} <${email}>\n\n${message}`,
  });

  res.status(200).json({
    ok: true,
    summary: {name, email, subject, receivedAt: new Date().toISOString()},
    mailtoUrl: `mailto:mdarifcse2025@gmail.com?${mailtoParams.toString()}`,
  });
}
