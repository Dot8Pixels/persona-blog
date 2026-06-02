// POST /api/publish — save generated blog post to GitHub repo, triggering auto-deploy

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80);
}

export async function onRequest(context: any) {
  const { env, request } = context;

  // Auth check
  const cookieHeader = request.headers.get('Cookie') || '';
  if (!cookieHeader.includes('auth_token=')) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  const body: any = await request.json();
  const { title, description, category, tags, content, pubDate } = body;

  if (!title || !content) {
    return new Response(JSON.stringify({ error: 'Title and content are required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const slug = slugify(title);
  const date = (pubDate || new Date().toISOString().split('T')[0]);
  const tagsStr = (tags || []).map((t: string) => `"${t}"`).join(', ');

  const frontmatter = [
    '---',
    `title: >-`,
    `  ${title.replace(/\n/g, ' ').trim()}`,
    `description: >-`,
    `  ${(description || '').replace(/\n/g, ' ').trim()}`,
    `pubDate: ${date}`,
    `category: "${category || 'AI Trending'}"`,
    `tags: [${tagsStr}]`,
    'draft: false',
    '---',
    '',
  ].join('\n');

  const fullMarkdown = frontmatter + content;
  const filePath = `site/src/content/blog/${slug}.md`;
  const repo = 'Dot8Pixels/persona-blog';
  const branch = 'main';
  const token = env.GITHUB_TOKEN;
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'persona-blog-publisher/1.0',
  };

  // First check if file already exists
  let sha: string | undefined;
  const checkRes = await fetch(`${apiUrl}?ref=${branch}`, { headers });
  if (checkRes.ok) {
    const existing: any = await checkRes.json();
    sha = existing.sha;
  }

  // Create or update the file
  const contentB64 = btoa(unescape(encodeURIComponent(fullMarkdown)));
  const commitRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: sha ? `Update blog post: ${title}` : `New blog post: ${title}`,
      content: contentB64,
      sha,
      branch,
    }),
  });

  if (!commitRes.ok) {
    const errText = await commitRes.text();
    return new Response(JSON.stringify({ error: `GitHub API error: ${commitRes.status}`, detail: errText }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const commitData: any = await commitRes.json();

  return new Response(JSON.stringify({
    ok: true,
    slug,
    url: `https://github.com/${repo}/blob/main/${filePath}`,
    commit: commitData.commit?.sha,
    message: sha ? 'Post updated!' : 'Post published! Cloudflare will rebuild in ~30s.',
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
