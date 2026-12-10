interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  RESEND_API_KEY?: string;
}

interface EnquiryBody {
  referenceCode?: string;
  service?: string;
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  summary?: string;
  honeypot?: string;
  submittedAfterMs?: number;
}

const ipRateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) return true;
  entry.count += 1;
  return false;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/enquiry' && request.method === 'POST') {
      try {
        const origin = request.headers.get('Origin') || '';
        const allowedOrigin =
          !origin ||
          origin.includes('decentaviation.com') ||
          origin.includes('decentaviation.workers.dev') ||
          origin.includes('localhost');
        if (!allowedOrigin) {
          return Response.json({ ok: false, error: 'Forbidden origin.' }, { status: 403 });
        }

        const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (isRateLimited(clientIp)) {
          return Response.json(
            { ok: false, error: 'Too many requests. Please wait a few minutes.' },
            { status: 429 },
          );
        }

        const body = (await request.json()) as EnquiryBody;

        // Honeypot & minimum form-fill time check
        if (body.honeypot && body.honeypot.trim().length > 0) {
          return Response.json({ ok: true });
        }
        if (typeof body.submittedAfterMs === 'number' && body.submittedAfterMs < 1500) {
          return Response.json({ ok: false, error: 'Submission too fast.' }, { status: 400 });
        }

        if (!env.RESEND_API_KEY) {
          return Response.json(
            { ok: false, error: 'Email service not configured (missing RESEND_API_KEY).' },
            { status: 500 },
          );
        }

        const ref = (body.referenceCode || 'DAV').trim();
        const name = (body.name || '').trim();
        const phone = (body.phone || 'N/A').trim();
        const senderEmail = (body.email || '').trim();
        const service = (body.service || 'CONTACT').trim();
        const details = (body.message || body.summary || '').trim();

        if (name.length < 2 || details.length < 3) {
          return Response.json({ ok: false, error: 'Missing required enquiry details.' }, { status: 400 });
        }

        const payload: Record<string, unknown> = {
          from: 'Decent Aviation <query@decentaviation.com>',
          to: ['query@decentaviation.com', 'decentaviation@gmail.com'],
          subject: `Travel Enquiry [${ref}] - ${service} (${name})`,
          text: [
            `Reference: ${ref}`,
            `Service: ${service}`,
            `Name: ${name}`,
            `Phone / WhatsApp: ${phone}`,
            `Sender Email: ${senderEmail || 'N/A'}`,
            '',
            'Details:',
            details,
          ].join('\n'),
        };

        if (senderEmail && senderEmail !== 'N/A' && senderEmail.includes('@')) {
          payload.reply_to = senderEmail;
        }

        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errText = await res.text();
          return Response.json({ ok: false, error: errText }, { status: 502 });
        }

        return Response.json({ ok: true });
      } catch {
        return Response.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
