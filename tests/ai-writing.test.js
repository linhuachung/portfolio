import assert from 'node:assert/strict';
import test from 'node:test';
import { foldText, truthFlags } from '../src/features/content-studio/utils/truth-check.js';
import { wordDiff } from '../src/features/content-studio/utils/word-diff.js';
import { buildWritingPrompt, normalizeWritingRequest, parseWritingResponse, writingSources } from '../src/features/content-studio/utils/writing-request.js';

const roleRequest = notes => normalizeWritingRequest( {
  kind: 'role',
  field: 'both',
  mode: 'draft',
  notes,
  record: { company: 'NAB Innovation Centre Vietnam', role: 'Software Engineer (Frontend)', stack: ['TypeScript', 'React', 'Jest'], summary: '', contributions: [''], logo: '/secret.png', slug: 'nab', end: null }
} );

test( 'only the allowed facts of the form are sent', () => {
  const request = roleRequest( 'onboarding forms' );
  assert.deepEqual( Object.keys( request.facts ).sort(), ['company', 'role', 'stack'] );
  assert.ok( !JSON.stringify( request ).includes( 'secret.png' ) );
  assert.throws( () => normalizeWritingRequest( { kind: 'role', field: 'both', mode: 'draft', record: {} } ), /notes first/ );
  assert.throws( () => normalizeWritingRequest( { kind: 'user', field: 'summary' } ), /which record/ );
  const prompt = buildWritingPrompt( request );
  assert.match( prompt, /Never add a placeholder/ );
  assert.match( prompt, /Vietnamese/ );
  assert.match( prompt, /"summary":\["option 1","option 2","option 3"\]/ );
} );

test( 'drafts are read back as options with their own flags, cut to the limits', () => {
  const request = roleRequest( 'xây dựng form onboarding nhiều bước bằng React' );
  const raw = '```json\n{"summary":["Builds multi-step onboarding forms with React for NAB.","Led a team of 8 to rebuild onboarding.","x"],"contributions":[["Built multi-step onboarding forms in React [TBD]"],["Increased conversion by 30%"]]}\n```';
  const { summary, contributions } = parseWritingResponse( raw, request );
  assert.equal( summary.length, 3 );
  assert.deepEqual( summary[0].flags, [] );
  assert.deepEqual( summary[1].flags.map( item => item.token ).sort(), ['8', 'Led'] );
  assert.equal( contributions[0].text[0], 'Built multi-step onboarding forms in React', 'placeholders are stripped' );
  assert.deepEqual( contributions[1].flags.map( item => item.token ).sort(), ['30%', 'Increased'] );
  assert.throws( () => parseWritingResponse( 'not json', request ), /could not be read/ );
  assert.ok( writingSources( request ).includes( 'React' ) );
} );

test( 'the truth check accepts what the notes and form say, in any language, and flags the rest', () => {
  const sources = ['Làm form onboarding cho NAB 3 tháng, dùng React', 'TypeScript, React, Jest'];
  assert.deepEqual( truthFlags( 'Built onboarding forms for NAB with React and TypeScript over 3 months.', sources ), [] );
  const flags = truthFlags( 'Led 5 engineers on Next.js work for Westpac, saving $20k.', sources );
  assert.deepEqual( flags.map( item => item.token ).sort(), ['$20k', '5', 'Led', 'Next.js', 'Westpac', 'saving'] );
  // A word in the notes that only starts like a claim does not cover it; another form of the verb does.
  assert.deepEqual( truthFlags( 'Led the ledger work.', ['worked on the ledger'] ).map( item => item.token ), ['Led'] );
  assert.deepEqual( truthFlags( 'Led the team.', ['tôi lead team'] ), [] );
  // Amounts written as words, and results claims, need the notes too; trailing punctuation is not part of a number.
  assert.deepEqual( truthFlags( 'Improved two flows in 2023.', ['flows, 2023'] ).map( item => item.token ).sort(), ['Improved', 'two'] );
  assert.deepEqual( truthFlags( 'Shipped in 2024.', ['2024'] ).map( item => item.token ), ['Shipped'] );
  assert.equal( foldText( 'Hồ Chí Minh Đà Nẵng' ), 'ho chi minh da nang' );
} );

test( 'a polish shows exactly which words changed', () => {
  assert.deepEqual( wordDiff( 'I build form for bank', 'I built forms for a bank' ), [
    { type: 'same', text: 'I' },
    { type: 'removed', text: 'build form' },
    { type: 'added', text: 'built forms' },
    { type: 'same', text: 'for' },
    { type: 'added', text: 'a' },
    { type: 'same', text: 'bank' }
  ] );
} );
