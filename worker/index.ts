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
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/enquiry' && request.method === 'POST') {
      try {
        const body = (await request.json()) as EnquiryBody;
        if (!env.RESEND_API_KEY) {
          return Response.json(
            { ok: false, error: 'Email service not configured (missing RESEND_API_KEY).' },
            { status: 500 },
          );
        }

        const ref = (body.referenceCode || 'DAV').trim();
        const name = (body.name || 'Guest').trim();
        const phone = (body.phone || 'N/A').trim();
        const senderEmail = (body.email || '').trim();
        const service = (body.service || 'CONTACT').trim();
        const details = (body.message || body.summary || '').trim();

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
