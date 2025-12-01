export const config = { runtime: 'edge' };

export default async function handler(req) {
  try {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api\/base44\//, '');
    const base = 'https://app.base44.com/api/';
    const target = base + path;

    const init = {
      method: req.method,
      headers: {
        'api_key': process.env.BASE44_API_KEY || '',
        'Content-Type': 'application/json',
      },
      body: ['GET','HEAD'].includes(req.method) ? undefined : await req.text(),
    };

    const resp = await fetch(target, init);
    return new Response(resp.body, {
      status: resp.status,
      headers: { 'Content-Type': resp.headers.get('Content-Type') || 'application/json' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'proxy_error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
