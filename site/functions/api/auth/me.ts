// GET /api/auth/me — check auth status
function b64decode(str: string): string {
  return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
}

async function verifyJWT(token: string, secret: string): Promise<Record<string, unknown> | null> {
  try {
    const [header, payload, signature] = token.split('.');
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const sigBytes = Uint8Array.from(b64decode(signature) as any, (c: string) => c.charCodeAt(0) as any);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(`${header}.${payload}`));
    if (!valid) return null;
    const decoded = JSON.parse(b64decode(payload));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch { return null; }
}

export async function onRequest(context: any) {
  const { env, request } = context;
  const cookieHeader = request.headers.get('Cookie') || '';
  const cookies: Record<string, string> = {};
  cookieHeader.split('; ').filter(Boolean).forEach((c: string) => {
    const idx = c.indexOf('=');
    if (idx > 0) cookies[c.slice(0, idx)] = c.slice(idx + 1);
  });

  const token = cookies.auth_token;
  if (!token) return Response.json({ authenticated: false });

  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (!payload) return Response.json({ authenticated: false });

  return Response.json({ authenticated: true, user: payload });
}
