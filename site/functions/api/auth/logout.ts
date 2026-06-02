// GET /api/auth/logout — clear auth cookie
export async function onRequest() {
  const headers = new Headers();
  headers.set('Location', '/');
  headers.set('Set-Cookie', 'auth_token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
  return new Response('', { status: 302, headers });
}
