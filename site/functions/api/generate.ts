// POST /api/generate — ingest URL/content and generate blog post via Gemini

const SYSTEM_PROMPT = `You are a blog post writer for a developer's personal site (dot8pixels.dev). 
The site owner is Napat Sri-ampun, a Python/Rust developer focused on finance, data engineering, AI tooling.

Given the content provided, write a well-structured blog post in Markdown with:
- A clear, engaging title
- 2-4 relevant tags
- A category (choose from: AI Trending, Tutorial, Project, Opinion, Finance)
- Proper markdown formatting (headings, code blocks, lists)
- Authoritative but conversational tone
- 500-1500 words

Return your response using EXACTLY this format with these delimiters:

===TITLE
Your Title Here
===DESCRIPTION
A 1-2 sentence description
===CATEGORY
AI Trending
===TAGS
python, data-science, ai
===CONTENT
Full markdown content here...
===END

Do not include any other text before or after the delimiters.`;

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
  const { url, content: rawContent } = body;

  let sourceContent = rawContent || '';

  if (url && !sourceContent) {
    try {
      const fetchRes = await fetch(url);
      sourceContent = await fetchRes.text();
      sourceContent = sourceContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      sourceContent = sourceContent.substring(0, 15000);
    } catch {
      return new Response(JSON.stringify({ error: 'Failed to fetch URL' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
  }

  if (!sourceContent) {
    return new Response(JSON.stringify({ error: 'No content provided' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const apiKey = env.GEMINI_API_KEY;
  const model = 'gemini-2.5-flash';

  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{
          parts: [{ text: `Generate a blog post from this content:\n\n${sourceContent}` }],
        }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 4000 },
      }),
    }
  );

  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    return new Response(JSON.stringify({ error: `Gemini API error: ${geminiRes.status}`, detail: errText }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const geminiData: any = await geminiRes.json();
  const rawOutput = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';

  // Parse delimiter-based format
  function extract(field: string): string {
    const regex = new RegExp(`===${field}\\n([\\s\\S]*?)(?=\\n===|$)`, 'i');
    const match = rawOutput.match(regex);
    return (match ? match[1].trim() : '');
  }

  const title = extract('TITLE');
  const description = extract('DESCRIPTION');
  const category = extract('CATEGORY');
  const tagsStr = extract('TAGS');
  const content = extract('CONTENT');

  if (!title || !content) {
    return new Response(JSON.stringify({ error: 'Failed to parse AI output', raw: rawOutput }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const tags = tagsStr.split(',').map((t: string) => t.trim()).filter(Boolean);

  return new Response(JSON.stringify({
    title,
    description,
    category: category || 'AI Trending',
    tags,
    content,
    pubDate: new Date().toISOString().split('T')[0],
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
