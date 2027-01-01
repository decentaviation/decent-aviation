interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    // 1. Canonicalize www.decentaviation.com -> https://decentaviation.com (single-hop 301)
    if (host === 'www.decentaviation.com') {
      const cleanPath =
        url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
      return Response.redirect(`https://decentaviation.com${cleanPath}${url.search}`, 301);
    }

    const response = await env.ASSETS.fetch(request);

    // 2. Prevent indexing of *.workers.dev preview domain at HTTP header level
    if (host.endsWith('.workers.dev')) {
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return response;
  },
};
