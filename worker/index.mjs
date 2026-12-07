const fieldLengths = { name: 55, category: 32, detail: 240, associated: 180 };
const suggestionFields = ['category', 'detail', 'associated'];
const jsonResponse = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function completeConceptRequest(request, env, url) {
  if (request.method !== 'POST')
    return jsonResponse({ error: 'Use POST to request suggestions.' }, 405);
  if (
    request.headers.get('Origin') !== url.origin ||
    !request.headers.get('oai-authenticated-user-id')
  ) {
    return jsonResponse({ error: 'Sign in to request AI suggestions.' }, 403);
  }
  if (!env.OPENAI_API_KEY)
    return jsonResponse(
      { error: 'Cloud AI completion needs an OpenAI API connection.' },
      503
    );
  let draft, missing;
  try {
    const body = await request.text();
    if (body.length > 4096) throw new Error();
    ({ draft, missing } = JSON.parse(body));
    if (
      !draft ||
      !Array.isArray(missing) ||
      !missing.length ||
      new Set(missing).size !== missing.length ||
      missing.some(
        (field) => !suggestionFields.includes(field) || draft[field]
      ) ||
      !draft.name?.trim() ||
      Object.entries(fieldLengths).some(
        ([field, limit]) =>
          typeof draft[field] !== 'string' || draft[field].length > limit
      )
    )
      throw new Error();
    draft = Object.fromEntries(
      Object.keys(fieldLengths).map((field) => [field, draft[field]])
    );
  } catch {
    return jsonResponse(
      { error: 'Enter a concept name and leave at least one field blank.' },
      400
    );
  }
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.OPENAI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL || 'gpt-4.1-mini',
        store: false,
        instructions: completionInstructions,
        input: JSON.stringify({ draft, missing }),
        max_output_tokens: 400,
        text: {
          format: {
            type: 'json_schema',
            name: 'concept_suggestions',
            strict: true,
            schema: completionSchema
          }
        }
      }),
      signal: AbortSignal.timeout(18000)
    });
    if (!response.ok)
      return jsonResponse(
        { error: 'The AI provider could not generate suggestions.' },
        502
      );
    const result = await response.json();
    const output = result.output
      ?.flatMap((item) => item.content || [])
      .find((item) => item.type === 'output_text')?.text;
    const answer = JSON.parse(output);
    return jsonResponse(
      Object.fromEntries(
        missing.map((field) => [
          field,
          typeof answer[field] === 'string'
            ? answer[field].trim().slice(0, fieldLengths[field])
            : ''
        ])
      )
    );
  } catch {
    return jsonResponse(
      { error: 'The AI provider did not return usable suggestions.' },
      502
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/complete-concept')
      return completeConceptRequest(request, env, url);
    if (!['GET', 'HEAD'].includes(request.method))
      return new Response(null, { status: 405 });
    const asset = Object.hasOwn(assets, url.pathname)
      ? assets[url.pathname]
      : undefined;
    if (!asset) return new Response('Not found', { status: 404 });
    const [type, content] = asset;
    return new Response(request.method === 'HEAD' ? null : content, {
      headers: { 'Content-Type': type }
    });
  }
};
