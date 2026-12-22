import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { run } from '../public/developers/pivota-sandbox.mjs';
const key = 'ak_test_' + 'a'.repeat(64);
const item = {
  merchant_id: 'merch_obs_' + 'a'.repeat(16), product_id: 'sig_' + 'b'.repeat(32), variant_id: '49888168182037',
  quantity: 1, expected_currency: 'USD', expected_unit_price_minor: 1199,
  title: 'Demo stick', variant_title: 'Warm', affiliate_url: 'https://store.example/',
};
const purchase = (status, extra) => ({
  status, order_id: 'pp_' + '1'.repeat(24), poll_after_seconds: 4, ...extra,
});
const card = 'https://sandbox.agenpaz.com/consent?a=private';
const approval = 'https://sandbox.collect.prava.space/approve?b=private';
const started = purchase('needs_payment_method', { next_action: { kind: 'card_binding', action_url: card } });
const awaiting = purchase('awaiting_buyer_authorization', {
  next_action: { kind: 'approval', action_url: approval },
  totals: { quoted_total_minor: 2198, currency: 'USD' },
});
const done = purchase('completed', { totals: { final_total_minor: 2198, currency: 'USD' } });
const confirm = 'checkout --confirm';

function mock(t) {
  const root = mkdtempSync(join(tmpdir(), 'pivota-runner-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, '.pivota-sandbox');
  const calls = [], output = [], delays = [];
  let clock = 1780000000000;
  const sandbox = {
    tools: ['search_catalog', 'get_product', 'start_purchase', 'get_order'],
    detail: ({ merchant_id, product_id }) => ({ product: {
      merchant_id, product_id, currency: 'USD',
      variants: [{ variant_id: item.variant_id, price: 11.99, in_stock: true }],
    } }),
    examples: [item],
    actions: [started, awaiting, done],
    marker: true,
    response: null,
  };
  async function request(url, { headers, body, ...options }) {
    const frame = body && JSON.parse(body);
    const name = !frame ? 'examples' : frame.params?.name || 'tools/list';
    calls.push({ name, args: frame?.params?.arguments, url, headers, ...options });
    const response = sandbox.response?.(name, frame);
    if (response) return response;
    if (!frame) return Response.json({ sandbox: sandbox.marker, examples: sandbox.examples });
    const wrap = result => Response.json({ id: frame.id, jsonrpc: '2.0', result });
    if (name === 'tools/list') return wrap({ tools: sandbox.tools.map(name => ({ name })) });
    const data = name === 'search_catalog' ? { products: [{ title: 'Serum' }] }
      : name === 'get_product' ? sandbox.detail(frame.params.arguments) : sandbox.actions.shift();
    if (data instanceof Error) throw data;
    if (data instanceof Response) return data;
    if (!data) throw new Error('Unexpected extra request');
    return wrap({
      _meta: { sandbox: sandbox.marker },
      content: [{ type: 'text', text: JSON.stringify(data) }],
      isError: !!data.error,
    });
  }
  function exec(action, options) {
    return run(action.split(' '), {
      home: root, cwd: root, key, request, log: s => output.push(s), interactive: true,
      now: () => clock, wait: async ms => { delays.push(ms); clock += ms; }, ...options,
    });
  }
  return {
    exec, calls, output, delays, sandbox, root, dir,
    jwks: join(root, 'pivota-sandbox.jwks.json'),
    setup: async () => { await exec('search'); await exec('init'); },
    starts: () => calls.filter(c => c.name === 'start_purchase'),
  };
}

test('offline instructions and live-key rejection make no network requests', async t => {
  const m = mock(t);
  await m.exec('go-live', { key: '' });
  const steps = m.output.at(-1);
  assert.match(steps, /open on their own once every check passes/);
  assert.match(steps, /US \(USD\), Canada \(CAD\), Hong Kong \(HKD\) and Japan \(JPY\)/);
  assert.match(steps, /https:\/\/developer\.pivota\.cc\/llms\.txt/);
  assert.doesNotMatch(steps, /requires approval|request live|webhook handling|starter limit/i);
  await m.exec('--help');
  for (const bad of ['', 'ak_live_' + 'f'.repeat(64), 'ak_test_short', key + '\n']) {
    await assert.rejects(m.exec('search', { key: bad }), /SANDBOX_AGENT_KEY/);
  }
  await assert.rejects(m.exec('checkout'), /checkout --confirm/);
  assert.equal(m.calls.length, 0);
});

test('offline preview describes the quote and honors the fictional buyer without state or network', async t => {
  const m = mock(t);
  for (const approve of [false, true, null]) {
    m.output.length = 0;
    await m.exec('preview', { key: '', choose: approve === null ? null : async () => approve });
    const output = m.output.join('\n');
    assert.match(output, /All responses are fictional/);
    assert.match(output, /Item \$11.99 \+ shipping \$9.99 \+ tax \$0.00/);
    assert.match(output, /awaiting_buyer_authorization/);
    assert.match(output, /Quote +\$21\.98/);
    assert.doesNotMatch(output, /https:|passed|Simulation completed|ak_test_/);
    if (approve === false) assert.doesNotMatch(output, /placing|completed/);
    else assert.match(output, /\[offline example\] +completed/);
    assert.equal(m.calls.length, 0);
    assert.deepEqual(readdirSync(m.root), []);
  }
});

test('key-only search uses sandbox requests without buyer credentials and strips links', async t => {
  const m = mock(t);
  await m.exec('search');
  assert.deepEqual(m.calls.map(c => c.name), ['tools/list', 'search_catalog', 'examples', 'get_product']);
  assert.deepEqual(m.calls[1].args, { query: 'niacinamide serum', market: 'US' });
  assert.equal(m.calls.at(-2).url, 'https://sandbox.mcp.pivota.cc/sandbox/checkout-examples');
  for (const r of m.calls) {
    assert.equal(r.headers['X-Agent-User-JWT'], undefined);
    assert.equal(r.headers['X-Agent-API-Key'], key);
    assert.equal(r.redirect, 'error');
    assert.equal(r.cache, 'no-store');
  }
  assert.match(m.output.join('\n'), /11\.99 USD/);
  assert.doesNotMatch(m.output.join('\n'), /store\.example|ak_test_/);
  assert.deepEqual(readdirSync(m.dir), ['preview.json']);
  await assert.rejects(m.exec(confirm), /init/);
});

test('sandbox and protocol guardrails stop before preview or purchase', async t => {
  const m = mock(t);
  m.sandbox.marker = false;
  await assert.rejects(m.exec('search'), /sandbox marker/);
  m.sandbox.marker = true;
  m.sandbox.tools = ['search_catalog'];
  await assert.rejects(m.exec('search'), /purchase access/);
  m.sandbox.response = (name, frame) => name === 'search_catalog' && Response.json({
    jsonrpc: '2.0', id: frame.id, error: { code: -32603, message: key },
  });
  await assert.rejects(m.exec('search'), /JSON-RPC/);
  m.sandbox.response = () => Response.redirect('https://example.com/');
  await assert.rejects(m.exec('search'), /HTTP 302/);
  assert.equal(m.starts().length, 0);
});

test('missing or untrusted examples never become checkout inputs', async t => {
  const m = mock(t);
  m.sandbox.response = name => name === 'examples' && Response.json({ sandbox: false, examples: [item] });
  await assert.rejects(m.exec('search'), /sandbox example marker/);
  m.sandbox.response = null;
  for (const change of [
    { expected_unit_price_minor: 0 }, { expected_unit_price_minor: 11.99 },
    { expected_currency: 'EUR' }, { merchant_id: 'external_seed' }, { quantity: 2 }, { variant_id: 'fake' },
  ]) {
    m.sandbox.examples = [{ ...item, ...change }];
    await assert.rejects(m.exec('search'), /Invalid sandbox product/);
  }
  m.sandbox.examples = [];
  await assert.rejects(m.exec('search'), /No verified.*preview offline/);
  assert.equal(existsSync(join(m.dir, 'preview.json')), false);
});

test('issuer exports only the public RSA key, reuses it, and preserves existing unrelated files', async t => {
  const m = mock(t);
  await m.exec('init');
  const published = readFileSync(m.jwks, 'utf8');
  const [jwk] = JSON.parse(published).keys;
  assert.deepEqual(Object.keys(jwk).sort(), ['alg', 'e', 'kid', 'kty', 'n', 'use']);
  assert.equal(jwk.kty, 'RSA');
  assert.equal(jwk.alg, 'RS256');
  assert.equal(createPublicKey({ key: jwk, format: 'jwk' }).asymmetricKeyDetails.modulusLength, 2048);
  assert.ok(m.output[0].includes(jwk.kid));
  if (process.platform !== 'win32') {
    assert.equal(statSync(m.dir).mode & 0o777, 0o700);
    assert.equal(statSync(join(m.dir, 'issuer.pem')).mode & 0o777, 0o600);
  }
  await m.exec('init');
  assert.equal(readFileSync(m.jwks, 'utf8'), published);
  writeFileSync(m.jwks, 'other');
  await assert.rejects(m.exec('init'), /already in use/);
  assert.equal(readFileSync(m.jwks, 'utf8'), 'other');
  assert.equal(m.calls.length, 0);
});

test('a purchase needs a private terminal, explicit confirmation, same test key and identical fresh offer', async t => {
  const m = mock(t);
  await m.exec('init');
  await assert.rejects(m.exec(confirm), /Preview/);
  await m.exec('search');
  await assert.rejects(m.exec(confirm, { interactive: false }), /private interactive/);
  await assert.rejects(m.exec('checkout --yes'), /checkout --confirm/);
  await assert.rejects(m.exec(confirm, { key: key.replace(/a+$/, 'b'.repeat(64)) }), /Preview/);
  for (const change of [{ expected_unit_price_minor: 100 }, { merchant_id: 'merch_obs_' + 'f'.repeat(16) }, { variant_id: '12' }]) {
    m.sandbox.examples = [{ ...item, ...change }];
    await assert.rejects(m.exec(confirm), /changed/);
  }
  m.sandbox.examples = [];
  await assert.rejects(m.exec(confirm), /No verified/);
  assert.equal(m.starts().length, 0);
});

test('completed simulation signs buyer calls, respects timing, and keeps secrets and action links out of state', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [started, started, awaiting, purchase('placing'), done];
  await m.exec(confirm);
  assert.deepEqual(m.delays, [4000, 4000, 4000, 4000]);
  const [jwk] = JSON.parse(readFileSync(m.jwks)).keys;
  const publicKey = createPublicKey({ format: 'jwk', key: jwk });
  const users = new Set();
  for (const call of m.calls) {
    if (call.name === 'examples') continue;
    assert.equal(call.url, 'https://sandbox.mcp.pivota.cc/mcp');
    assert.equal(call.method, 'POST');
    const token = call.headers['X-Agent-User-JWT'];
    if (!['start_purchase', 'get_order'].includes(call.name)) {
      assert.equal(token, undefined);
      continue;
    }
    const [head, claims, signature] = token.split('.');
    assert.ok(verify('RSA-SHA256', Buffer.from(head + '.' + claims), publicKey, Buffer.from(signature, 'base64url')));
    assert.equal(JSON.parse(Buffer.from(head, 'base64url')).kid, jwk.kid);
    const buyer = JSON.parse(Buffer.from(claims, 'base64url'));
    assert.equal(buyer.exp - buyer.iat, 300);
    assert.ok(m.output.join('\n').includes(buyer.iss));
    assert.equal(buyer.aud, 'pivota-sandbox');
    assert.ok(buyer.sub && buyer.sid);
    users.add(buyer.sub + buyer.sid);
  }
  assert.equal(users.size, 1);
  const [start] = m.starts();
  assert.equal(start.args.expected_unit_price_minor, item.expected_unit_price_minor);
  assert.equal(start.args.variant_id, item.variant_id);
  assert.equal(start.args.consent_version, 'demo-v1');
  assert.equal(start.args.affiliate_url, undefined);
  assert.equal(m.output.filter(s => s.includes(card)).length, 1);
  assert.equal(m.output.filter(s => s.includes(approval)).length, 1);
  assert.match(m.output.join('\n'), /Simulated total +\$21\.98/);
  assert.doesNotMatch(m.output.join('\n'), /PRIVATE KEY|ak_test_|eyJ/);
  const state = readFileSync(join(m.dir, 'attempt.json'), 'utf8');
  assert.doesNotMatch(state, /PRIVATE KEY|ak_test_|eyJ|https:\/\//);
  await assert.rejects(m.exec(confirm), /already finished/);
  await assert.rejects(m.exec('resume'), /already finished/);
  await m.exec('reset');
  assert.deepEqual(readdirSync(m.dir), ['issuer.pem']);
  assert.equal(m.starts().length, 1);
});

test('ambiguous create requires explicit resume with identical buyer, idempotency key and body', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [new Error(key), done];
  await assert.rejects(m.exec(confirm), /^Error: Sandbox connection failed.*resume/);
  await assert.rejects(m.exec('reset'), /Pending order/);
  await assert.rejects(m.exec(confirm), /Pending order/);
  assert.equal(m.starts().length, 1);
  await m.exec('resume');
  const [first, second] = m.starts();
  assert.deepEqual(first.args, second.args);
  assert.equal(first.headers['X-Agent-User-JWT'], second.headers['X-Agent-User-JWT']);
});

test('transient read failures honor retry timing and resume uses get_order only', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [
    purchase('routing'), new Response(null, { status: 429, headers: { 'retry-after': '10' } }),
    new Response(null, { status: 503 }), new Response(null, { status: 503 }), done,
  ];
  await assert.rejects(m.exec(confirm), /HTTP 503.*resume/);
  assert.deepEqual(m.delays, [4000, 10000, 4000]);
  await m.exec('resume');
  assert.equal(m.starts().length, 1);
  assert.equal(m.calls.at(-1).name, 'get_order');
});

test('terminal failures never report completion and refusal codes support recovery', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [
    { error: { detail: { reason: 'purchase_refused', refusal_code: 'row_variant_unverified' } } },
    purchase('failed'),
  ];
  await assert.rejects(m.exec(confirm), /row_variant_unverified/);
  await m.exec('reset');
  await m.exec('search');
  await assert.rejects(m.exec(confirm), /Simulation failed/);
  assert.notEqual(m.starts()[0].args.idempotency_key, m.starts()[1].args.idempotency_key);
  assert.ok(!m.output.join('').includes('Simulation completed'));
});

test('foreign links never reach the buyer, mismatched orders cannot succeed', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [
    purchase('needs_payment_method', { next_action: { kind: 'card_binding', action_url: 'https://sandbox.agenpaz.com.evil.example/private' } }),
    purchase('completed', { order_id: 'other' }),
  ];
  await assert.rejects(m.exec(confirm), /Unexpected buyer URL/);
  await assert.rejects(m.exec('resume'), /mismatched order ID/);
  assert.equal(m.starts().length, 1);
  assert.doesNotMatch(m.output.join('\n'), /evil\.example|a=private|Simulation completed/);
});

test('every buyer step is handed over whatever its kind, and a repeated step is shown once', async t => {
  const m = mock(t);
  await m.setup();
  const step = (status, kind, path) => purchase(status, { next_action: { kind, action_url: `https://sandbox.agenpaz.com/${path}` } });
  m.sandbox.actions = [
    step('needs_payment_method', 'card_choice', 'choose#t=one'),
    step('needs_payment_method', 'card_choice', 'choose#t=two'),
    step('needs_payment_method', 'card_binding', 'add#t=three'),
    step('routing', 'a_later_kind', 'later#t=four'),
    step('locking', 'Bad kind\n', 'odd#t=five'),
    step('placing', undefined, 'none#t=six'),
    step('awaiting_buyer_authorization', null, 'null#t=seven'),
    done,
  ];
  await m.exec(confirm);
  const output = m.output.join('\n');
  for (const link of ['choose#t=one', 'add#t=three', 'later#t=four', 'odd#t=five', 'none#t=six', 'null#t=seven']) assert.ok(output.includes(link), link);
  assert.ok(!output.includes('t=two') && !output.includes('Bad kind'));
  assert.equal(output.match(/Buyer action \(next step\)/g).length, 3);
  assert.doesNotMatch(output, /undefined|null\)/);
  assert.match(output, /Simulation completed/);
});

test('only definite buyer and caller authorization refusals on first creation unlock normal reset', async t => {
  const m = mock(t);
  await m.exec('init');
  for (const error of [
    { code: 'USER_AUTH_REQUIRED' },
    { code: 'OPERATION_NOT_ALLOWED', detail: { reason: 'caller_credentials_rejected' } },
    { code: 'OPERATION_NOT_ALLOWED', detail: { reason: 'agent_api_key_required' } },
  ]) {
    await m.exec('search');
    m.sandbox.actions = [{ error }];
    await assert.rejects(m.exec(confirm), /Run reset/);
    await m.exec('reset');
  }
  await m.exec('search');
  m.sandbox.actions = [new Response(null, { status: 401 }), { error: { code: 'USER_AUTH_REQUIRED' } }];
  await assert.rejects(m.exec(confirm), /HTTP 401.*resume/);
  await assert.rejects(m.exec('resume'), /USER_AUTH_REQUIRED.*resume/);
  await assert.rejects(m.exec('reset'), /Pending/);
});

test('ambiguous attempt after 30 minutes requires separate interactive verification and a fresh preview', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [new Error('lost response')];
  await assert.rejects(m.exec(confirm), /resume/);
  const snapshot = readFileSync(join(m.dir, 'attempt.json'), 'utf8');
  const before = m.calls.length;
  await assert.rejects(m.exec('resume', { now: () => 1780000000000 + 31 * 60000 }), /Unknown outcome.*archive --verified/);
  await assert.rejects(m.exec('reset'), /Pending/);
  await assert.rejects(m.exec('archive'), /archive --verified/);
  await assert.rejects(m.exec('archive --verified', { interactive: false, acknowledge: p => p }), /interactive/);
  await assert.rejects(m.exec('archive --verified', { acknowledge: null }), /interactive/);
  await assert.rejects(m.exec('archive --verified', { acknowledge: () => 'yes' }), /declined/);
  assert.equal(readFileSync(join(m.dir, 'attempt.json'), 'utf8'), snapshot);
  await m.exec('archive --verified', { key: '', acknowledge: p => p });
  const archived = readdirSync(m.dir).find(name => name.startsWith('verified-'));
  assert.ok(archived);
  assert.equal(readFileSync(join(m.dir, archived), 'utf8'), snapshot);
  if (process.platform !== 'win32') assert.equal(statSync(join(m.dir, archived)).mode & 0o777, 0o600);
  assert.equal(existsSync(join(m.dir, 'attempt.json')), false);
  assert.equal(existsSync(join(m.dir, 'preview.json')), false);
  await assert.rejects(m.exec(confirm), /Preview/);
  assert.equal(m.calls.length, before);
});

test('a rejected order read and rotated key preserve the old order until it is verified and archived', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [started, { error: { code: 'USER_AUTH_REQUIRED' } }];
  await assert.rejects(m.exec(confirm), /USER_AUTH_REQUIRED.*resume/);
  await assert.rejects(m.exec('reset'), /Pending/);
  const rotated = { key: 'ak_test_' + 'c'.repeat(64) };
  const before = m.calls.length;
  await assert.rejects(m.exec('resume', rotated), /original sandbox key.*archive --verified/);
  await m.exec('archive --verified', { ...rotated, acknowledge: p => p });
  assert.equal(m.calls.length, before);
  await m.exec('search', rotated);
  assert.equal(m.starts().length, 1);
});

const conflict = {
  error: { code: 'OPERATION_NOT_ALLOWED', detail: {
    reason: 'purchase_idempotency_conflict', purchase_id: 'rp_' + 'a'.repeat(24),
  } },
};

test('a retry conflict only reads the exact earlier purchase with the same buyer and withholds links', async t => {
  const m = mock(t);
  await m.setup();
  const ids = { rail_purchase_id: conflict.error.detail.purchase_id, purchase_id: done.order_id };
  m.sandbox.actions = [new Error('timeout'), conflict, { ...started, ...ids }, { ...done, ...ids }];
  await assert.rejects(m.exec(confirm), /resume/);
  await m.exec('resume');
  const reads = m.calls.filter(c => c.name === 'get_order');
  assert.deepEqual(reads.map(c => c.args.order_id), [ids.rail_purchase_id, ids.purchase_id]);
  assert.equal(reads[0].headers['X-Agent-User-JWT'], m.starts()[0].headers['X-Agent-User-JWT']);
  assert.equal(m.starts().length, 2);
  assert.ok(!m.output.join('').includes(card));
  assert.match(m.output.join('\n'), /Simulation completed/);
});

test('conflicts never accept an unrelated order or retry creation after a known conflict', async t => {
  const m = mock(t);
  await m.setup();
  m.sandbox.actions = [new Error('timeout'), conflict,
    { ...done, purchase_id: done.order_id, rail_purchase_id: 'rp_' + 'b'.repeat(24) }, done];
  await assert.rejects(m.exec(confirm), /resume/);
  await assert.rejects(m.exec('resume'), /Cannot match/);
  await assert.rejects(m.exec('resume'), /Cannot match/);
  assert.equal(m.starts().length, 2);
  assert.ok(!m.output.join('').includes('Simulation completed'));
  await m.exec('archive --verified', { acknowledge: p => p });
  await m.exec('search');
  m.sandbox.actions = [conflict];
  await assert.rejects(m.exec(confirm), /Conflicting purchase/);
  const before = m.calls.length;
  await assert.rejects(m.exec('resume'), /Conflicting purchase/);
  assert.equal(m.calls.length, before);
});

test('a shared signature skips the wrong seller and the purchase never substitutes another item', async t => {
  const m = mock(t);
  const second = { ...item, merchant_id: 'merch_obs_' + 'c'.repeat(16) };
  m.sandbox.examples = [item, second];
  let seller = second.merchant_id;
  m.sandbox.detail = ({ product_id }) => ({ data: { product: {
    product_id, merchant_id: seller,
    variants: [{ id: item.variant_id, price: { current: { amount: '11.9900', currency: 'USD' } } }],
  } } });
  await m.setup();
  assert.equal(m.calls.filter(c => c.name === 'get_product').length, 2);
  assert(m.output.join('\n').includes(seller));
  seller = item.merchant_id;
  await assert.rejects(m.exec(confirm), /item or price changed/);
  assert.equal(m.starts().length, 0);
  assert.equal(m.calls.at(-1).args.merchant_id, second.merchant_id);
});

test('ambiguous, unavailable or differently priced variants cannot reach checkout', async t => {
  const m = mock(t);
  const variant = { variant_id: item.variant_id, price: 11.99, currency: 'USD' };
  for (const variants of [
    [], [variant, variant], [{ ...variant, price: 11.999 }], [{ ...variant, currency: 'GBP' }],
    [{ ...variant, id: item.variant_id, variant_id: '111' }], [{ ...variant, in_stock: false }],
    [{ ...variant, price: 13.99 }], [{ ...variant, price: null }],
  ]) {
    m.sandbox.detail = args => ({ ...args, variants });
    await assert.rejects(m.exec('search'), /No verified item matches/);
  }
  assert.equal(m.starts().length, 0);
});
