import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// The provider call lives in the inbox server module; the route only wires it up.
const routePath = new URL( '../src/features/inbox/server/gemini-client.js', import.meta.url );
const composerPath = new URL( '../src/features/inbox/components/AiDraftToolbar/AiDraftToolbar.jsx', import.meta.url );

test( 'AI reply route uses a server-side Gemini key and native provider endpoint', async () => {
  const source = await readFile( routePath, 'utf8' );

  assert.match( source, /GEMINI_API_KEY/ );
  assert.match( source, /generativelanguage\.googleapis\.com/ );
  assert.match( source, /x-goog-api-key/ );
  assert.doesNotMatch( source, /OPENAI_API_KEY|api\.openai\.com/ );
} );

test( 'AI reply route defaults to a stable Gemini Flash model', async () => {
  const source = await readFile( routePath, 'utf8' );

  assert.match( source, /GEMINI_REPLY_MODEL/ );
  assert.match( source, /gemini-3\.8-flash/ );
} );

test( 'Gemini drafting is stateless and disclosed at the point of use', async () => {
  const [routeSource, composerSource] = await Promise.all( [
    readFile( routePath, 'utf8' ),
    readFile( composerPath, 'utf8' )
  ] );

  assert.match( routeSource, /store:\s*false/ );
  // The composer names whichever provider is active before any text is sent.
  assert.match( composerSource, /\/api\/admin\/ai-provider/ );
  assert.match( composerSource, /Their message is sent to \$\{provider\?\.label/ );
} );

test( 'Groq is the free default provider and Gemini the fallback, keys stay on the server', async () => {
  const [groq, provider] = await Promise.all( [
    readFile( new URL( '../src/features/inbox/server/groq-client.js', import.meta.url ), 'utf8' ),
    readFile( new URL( '../src/features/inbox/server/ai-provider.js', import.meta.url ), 'utf8' )
  ] );
  assert.match( groq, /process\.env\.GROQ_API_KEY/ );
  assert.match( groq, /api\.groq\.com\/openai\/v1\/chat\/completions/ );
  assert.match( groq, /GROQ_REPLY_MODEL/ );
  assert.ok( provider.indexOf( 'id: \'groq\'' ) < provider.indexOf( 'id: \'gemini\'' ), 'Groq is tried first' );
  assert.match( provider, /label: 'Google Gemini'/ );
} );
