#!/usr/bin/env node
// Pivota sandbox example, Node 20+. Read before running. No package install.
// This client never calls a store, follows a redirect, or uses a production key.
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const host = 'https://sandbox.mcp.pivota.cc';
const portal = 'https://developer.pivota.cc/sandbox';
const docs = 'https://developer.pivota.cc/llms.txt';
const jwksFile = 'pivota-sandbox.jwks.json';
const cmd = 'node pivota-sandbox.mjs';
const terms = 'demo-v1';
const recovery = `If you cannot resume, verify with the portal or Pivota support that no purchase remains pending before using ${cmd} archive --verified.`;
const guide = `Use Node 20+ in a private terminal. Keep SANDBOX_AGENT_KEY in your local environment.
  ${cmd} preview             Walk through a fictional purchase offline. No key or account.
  ${cmd} search              Search the US catalog and preview a test item. No buyer needed.
  ${cmd} init                Create an issuer and export only the public verification key.
  ${cmd} checkout --confirm  Accept the displayed demo terms and start one simulation.
  ${cmd} resume              Check the same order, retrying the same request if necessary.
  ${cmd} reset               Clear a finished test and preview. Keep the issuer.
  ${cmd} archive --verified  Retire an unresolved local attempt only after portal or support verification.
  ${cmd} go-live             Review the go-live steps offline.
Keep ~/.pivota-sandbox private. Never share your test key, signing key or buyer links.`;
const launch = `Production readiness checklist (offline)
1. Verify a completed simulation in ${portal}.
2. Register your production buyer issuer under Settings, Buyer identity. Use a separate signing key for the sandbox.
3. Create an ak_live_ key on the API keys page.
4. The account owner accepts the partner terms at https://developer.pivota.cc/go-live.
   Purchases open on their own once every check passes, with daily starter limits at first. There is no review.
5. Live markets: US (USD), Canada (CAD), Hong Kong (HKD) and Japan (JPY). The sandbox serves US and USD only.
6. Poll get_order for the result. These purchases send no webhooks.
7. Commission programs are separate. Check CPS eligibility before promising commissions.
Full guide, no sign-in needed: ${docs}
This example only runs simulations. It cannot open live purchases.`;

class DemoError extends Error {}
function check(ok, message) {
  if (!ok) throw new DemoError(message);
}
const digest = data => createHash('sha256').update(data).digest('hex');
const money = minor => `$${(minor / 100).toFixed(2)}`;
const encoded = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const secret = /ak_(?:test_|live_)?[a-f0-9]{64}|eyJ[\w-]+\.[\w-]+\.[\w-]+/i;
const label = s => typeof s === 'string' && !secret.test(s) && !/https?:\/\//i.test(s)
  ? s.replace(/[\p{C}\p{Z}]/gu, ' ').trim().slice(0, 120) : '';

// Only the public JWKS goes in the current directory. The private key never leaves home.
function signer(directory, create) {
  const path = join(directory, 'issuer.pem');
  if (create && !existsSync(path)) {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    writeFileSync(path, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' });
  }
  check(existsSync(path), `Run ${cmd} init and register the public key before checkout.`);
  const info = lstatSync(path);
  check(info.isFile() && (process.platform === 'win32' || !(info.mode & 0o077)), 'Keep issuer.pem private (mode 600).');
  const key = createPrivateKey(readFileSync(path));
  const jwk = createPublicKey(key).export({ format: 'jwk' });
  const kid = digest(jwk.n).slice(0, 32);
  const iss = `urn:pivota:sandbox:demo:${kid}`;
  const aud = 'pivota-sandbox';
  const jwks = JSON.stringify({ keys: [{ ...jwk, kid, alg: 'RS256', use: 'sig' }] }, null, 2) + '\n';
  return {
    kid, iss, aud, jwks,
    token({ sub, sid }, time) {
      const iat = Math.floor(time / 1000);
      const header = encoded({ alg: 'RS256', typ: 'JWT', kid });
      const claims = encoded({ iss, aud, sub, sid, iat, exp: iat + 300 });
      const content = `${header}.${claims}`;
      return `${content}.${sign('RSA-SHA256', Buffer.from(content), key).toString('base64url')}`;
    },
  };
}

function setup(directory, cwd, log) {
  const { iss, aud, jwks } = signer(directory, true);
  const path = join(cwd, jwksFile);
  if (existsSync(path)) {
    check(lstatSync(path).isFile() && readFileSync(path, 'utf8') === jwks,
      `${jwksFile} is already in use. Run init from an empty directory.`);
  } else {
    writeFileSync(path, jwks, { flag: 'wx' });
  }
  log(`Host only ${jwksFile} at a public HTTPS URL that serves the JSON directly.
Keep the private signing key in ~/.pivota-sandbox. Never upload that directory.
At ${portal} choose Register buyer issuer. Enter these values and Save issuer.
Issuer (iss)     ${iss}
Public JWKS URL  Your hosted file URL
Audience (aud)   ${aud}
Signing          RS256, no additional scopes or authorized party
After reviewing the preview, run ${cmd} checkout --confirm.`);
}

// Never print response bodies or request headers. Error text can contain sensitive data.
function api(key, request, wait) {
  let id = 0;
  async function send(path, body, token) {
    const headers = { 'X-Agent-API-Key': key, Accept: 'application/json' };
    if (token) headers['X-Agent-User-JWT'] = token;
    if (body) headers['Content-Type'] = 'application/json';
    const read = body?.params?.name !== 'start_purchase';
    for (let attempt = 0; ; attempt++) {
      let response;
      try {
        response = await request(host + path, {
          method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body),
          cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(60_000),
        });
      } catch {
        if (!read || attempt >= 2) throw new DemoError('Sandbox connection failed or timed out.');
      }
      if (response?.status === 200) {
        check(!response.redirected, 'Unexpected sandbox redirect.');
        try { return await response.json(); }
        catch { throw new DemoError('The sandbox returned invalid JSON.'); }
      }
      const status = response?.status;
      const retry = response?.headers?.get('retry-after');
      const delay = retry ? (/^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now()) : 0;
      if (!read || attempt >= 2 || !(status == null || [408, 429, 500, 502, 503, 504].includes(status)) ||
          !Number.isFinite(delay) || delay > 60_000) {
        let hint = status === 401 || status === 403 ? ' Check the sandbox key and buyer issuer.' : '';
        if (!body) hint += ` No checkout example available. No purchase sent. Try ${cmd} preview offline.`;
        throw new DemoError(`Sandbox returned HTTP ${status}.${hint}`);
      }
      await wait(Math.max(2000 * 2 ** attempt, delay));
    }
  }

  async function call(name, args, token) {
    const body = { jsonrpc: '2.0', id: ++id, method: name ? 'tools/call' : 'tools/list' };
    if (name) body.params = { name, arguments: args };
    const reply = await send('/mcp', body, token);
    check(reply?.jsonrpc === '2.0' && reply.id === body.id && reply.result && !reply.error,
      'Invalid MCP response or JSON-RPC error. Check your sandbox permissions.');
    const result = reply.result;
    if (!name) return result.tools;
    check(result._meta?.sandbox === true, 'Missing sandbox marker. Stopping.');
    let data;
    try { data = JSON.parse(result.content[0].text); }
    catch { throw new DemoError('Malformed sandbox tool result.'); }
    check(data && typeof data === 'object' && data.sandbox !== false, 'Unexpected sandbox data.');
    if (result.isError || data.error) {
      const detail = data.error?.detail;
      const reason = detail?.refusal_code ?? data.error?.code;
      const code = typeof reason === 'string' && /^[a-z0-9_]{1,64}$/i.test(reason) && !secret.test(reason)
        ? reason : 'tool_error';
      if (name === 'get_product' && result.isError === true &&
          ['NO_MERCHANT_OFFER', 'PRODUCT_NOT_FOUND'].includes(data.error?.code)) return { product: null };
      const error = new DemoError(`${name} returned ${code}. Check the test key, issuer and item eligibility.`);
      // These specific MCP errors are raised before the gateway or backend opens a purchase.
      // A raw HTTP error, transport failure or ambiguous RPC response cannot establish that.
      const authRefusal = result.isError === true && (data.error?.code === 'USER_AUTH_REQUIRED' ||
        (data.error?.code === 'OPERATION_NOT_ALLOWED' &&
          ['agent_api_key_required', 'caller_credentials_rejected'].includes(detail?.reason)));
      if (result.isError === true && data.error?.code === 'OPERATION_NOT_ALLOWED' &&
          detail?.reason === 'purchase_idempotency_conflict') {
        error.conflict = true;
        // get_order supports these two rail IDs and returns a canonical pp_ order.
        if (typeof detail.purchase_id === 'string' && /^(ap|rp)_[0-9a-f]{24}$/.test(detail.purchase_id)) {
          error.railId = detail.purchase_id;
        }
      }
      error.refused = authRefusal || ['purchase_refused', 'purchase_price_changed', 'purchase_not_available'].includes(detail?.reason);
      throw error;
    }
    return data;
  }

  async function examples() {
    const data = await send('/sandbox/checkout-examples');
    check(data?.sandbox === true && Array.isArray(data.examples), 'Missing sandbox example marker or list.');
    check(data.examples.length <= 2, 'Unexpected sandbox example list. Stopping.');
    check(data.examples.length, `No verified sandbox products right now. No order started. Try ${cmd} preview offline or retry search later.`);
    return data.examples.map(selection);
  }
  return { call, examples };
}

// Copy only the exact selector and confirmed price. Ignore all links and extra fields.
function selection(item) {
  const { merchant_id, product_id, variant_id, expected_unit_price_minor, expected_currency, quantity } = item ?? {};
  check(typeof merchant_id === 'string' && /^merch_obs_[a-f0-9]{16}$/.test(merchant_id) &&
    typeof product_id === 'string' && /^sig_[a-f0-9]{32}$/.test(product_id) &&
    typeof variant_id === 'string' && /^[1-9]\d{0,19}$/.test(variant_id) && quantity === 1 &&
    expected_currency === 'USD' && Number.isSafeInteger(expected_unit_price_minor) && expected_unit_price_minor > 0,
    'Invalid sandbox product, variant or price. Stopping.');
  return {
    title: label(item.title), variant_title: label(item.variant_title),
    merchant_id, product_id, variant_id, quantity, expected_unit_price_minor, expected_currency,
  };
}

// The gateway resolves a product signature separately from the sandbox catalog.
// Match its seller, exact variant and USD price before showing or submitting a row.
async function matchesProduct(client, item) {
  const { merchant_id, product_id, variant_id } = item;
  const result = await client.call('get_product', { merchant_id, product_id });
  const product = result.product ?? result.data?.product ?? result;
  if ((product.product_id ?? product.id) !== product_id ||
      (product.merchant_id != null && product.merchant_id !== merchant_id) ||
      !Array.isArray(product.variants)) return false;
  const rows = product.variants.filter(v => String(v?.variant_id ?? v?.id) === variant_id);
  if (rows.length !== 1) return false;
  const variant = rows[0];
  if (variant.in_stock === false || variant.available === false ||
      ['out_of_stock', 'unavailable', 'sold_out'].includes(variant.availability)) return false;
  const price = variant.price?.current ?? variant.price ?? variant.pricing?.current;
  const amount = price?.amount ?? price;
  const currency = price?.currency ?? variant.currency ?? product.currency;
  if (currency !== 'USD' || !['string', 'number'].includes(typeof amount)) return false;
  const match = /^(\d+)(?:\.(\d{1,2})0*)?$/.exec(String(amount));
  return !!match && Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) === item.expected_unit_price_minor;
}

async function previewItem(client) {
  for (const item of await client.examples()) {
    if (await matchesProduct(client, item)) return item;
  }
  throw new DemoError(`No verified item matches the current catalog. Try ${cmd} preview offline or retry search later.`);
}

function purchase(item) {
  const { title, variant_title, ...offer } = item;
  const buyer = randomUUID();
  return {
    sub: `demo-${buyer}`, sid: randomUUID(),
    args: {
      ...offer, idempotency_key: randomUUID(), consent_version: terms,
      customer_email: `demo-${buyer}@example.com`,
      shipping_address: {
        name: 'Alex Sample', phone: '+14155550123', address_line1: '123 Example St',
        city: 'San Francisco', state: 'CA', postal_code: '94105', country: 'US',
      },
    },
  };
}

// Hand over every buyer step, whatever its kind: a new kind must not strand the buyer. The host list is the guard.
function actionLink(action, now) {
  const raw = action?.action_url;
  if (!raw) return;
  check(typeof raw === 'string' && /^https:\/\/(sandbox\.agenpaz\.com|sandbox\.collect\.prava\.space)\/[!-~]+$/.test(raw)
    && !raw.includes('\\'), 'Unexpected buyer URL. Stopping without opening it.');
  if (action.expires_at && !(Date.parse(action.expires_at) > now)) return;
  return raw;
}

function showStep({ order_id, status, totals }, log) {
  log(`${order_id}  ${status}`);
  if (totals?.currency !== 'USD') return;
  const total = status === 'completed' ? totals.final_total_minor : totals.quoted_total_minor;
  if (Number.isSafeInteger(total)) {
    log(`${status === 'completed' ? 'Simulated total' : 'Quote'}  ${money(total)} USD`);
  }
}

async function askBuyer() {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await terminal.question('Would the fictional shopper approve this quote? [y/N] ');
    return /^y(es)?$/i.test(answer.trim());
  } finally {
    terminal.close();
  }
}

async function acknowledgeArchive(phrase) {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return await terminal.question(`Type ${phrase} only after verifying no purchase remains pending. `);
  } finally {
    terminal.close();
  }
}

// Teach the same order states without reading a key, creating local state or contacting Pivota.
async function preview(log, choose) {
  const step = (status, totals) => showStep({ order_id: '[offline example]', status, totals }, log);
  log('Offline walkthrough • All responses are fictional. No sandbox order or readiness credit.');
  log('MerchPaz • Compare two offers for the same plum lip tint. Only the $11.99 offer supports this demo.');
  log('AgenPaz • start_purchase returns an order ID. Keep it and poll get_order after the requested delay.');
  step('routing');
  step('needs_payment_method');
  log('The test buyer would open a private card setup page and verify their device.');
  step('locking');
  const quote = { currency: 'USD', our_price_minor: 1199, shipping_minor: 999, tax_minor: 0, quoted_total_minor: 2198 };
  log('Item $11.99 + shipping $9.99 + tax $0.00');
  step('awaiting_buyer_authorization', quote);
  if (choose && !(await choose())) {
    log('Offline walkthrough stopped before approval. No request was sent.');
    return;
  }
  log('In this example the buyer approves the final amount. The agent waits for confirmation.');
  step('placing');
  step('completed', { currency: 'USD', final_total_minor: 2198 });
  log('End of offline example. Nothing was sent or saved. Run search with a sandbox key to begin a real test.');
}

async function monitor({ client, issuer, attempt, ensureCurrent, save, log, wait, now, fresh }) {
  const deadline = now() + 30 * 60_000;
  let lastStatus, lastStep;
  while (now() < deadline) {
    if (attempt.nextPoll > now()) await wait(attempt.nextPoll - now());
    ensureCurrent();
    let order;
    try {
      const token = issuer.token(attempt, now());
      const lookupId = attempt.orderId || attempt.railId;
      order = lookupId
        ? await client.call('get_order', { order_id: lookupId }, token)
        : await client.call('start_purchase', attempt.args, token);
    } catch (error) {
      if (error.conflict && !attempt.orderId && !attempt.conflict) {
        // Only a replay with the original buyer and persisted request can identify an earlier purchase.
        attempt.conflict = true;
        if (!fresh && error.railId) attempt.railId = error.railId;
        save(attempt);
        check(attempt.railId, 'Conflicting purchase. Verify the original attempt with Pivota support.');
        log('This request already has a purchase. Checking only its status, with buyer links withheld.');
        continue;
      }
      // A refusal on a retry does not prove that an earlier timed-out request failed.
      if (fresh && !attempt.orderId && error.refused) {
        save({ ...attempt, terminal: 'refused' });
        throw new DemoError(`${error.message} Run reset and search again.`);
      }
      throw error;
    }
    check(typeof order.order_id === 'string' && /^[\w-]{1,128}$/.test(order.order_id) && !secret.test(order.order_id) &&
      (!attempt.orderId || attempt.orderId === order.order_id), 'Missing or mismatched order ID.');
    if (attempt.conflict) {
      check(order.rail_purchase_id === attempt.railId && order.purchase_id === order.order_id &&
        /^pp_[0-9a-f]{24}$/.test(order.order_id), 'Cannot match this order to the earlier purchase.');
    }
    attempt.orderId = order.order_id;
    const status = order.status;
    const terminal = ['completed', 'failed', 'refused', 'expired'].includes(status);
    const seconds = order.poll_after_seconds ?? 5;
    if (!terminal && !(Number.isFinite(seconds) && seconds >= 0 && seconds <= 3600)) {
      save(attempt);
      throw new DemoError('Invalid polling interval.');
    }
    attempt.nextPoll = now() + Math.max(1, seconds) * 1000;
    if (terminal) attempt.terminal = status;
    save(attempt);
    check(terminal || ['accepted', 'routing', 'needs_payment_method', 'locking', 'awaiting_buyer_authorization', 'placing'].includes(status),
      'Unknown purchase state. Pause and check the developer portal.');
    if (lastStatus !== status) {
      showStep(order, log);
      lastStatus = status;
    }
    if (terminal) {
      check(status === 'completed', `Simulation ${status}. Run reset, then search for a fresh test.`);
      log(`Simulation completed. No real charge or merchant order. Choose Check status at ${portal}.`);
      return;
    }
    const link = !attempt.conflict && actionLink(order.next_action, now());
    // A status poll may mint a fresh URL for the same step. Do not re-open a consumed session.
    const kind = link && (/^[a-z_]{1,32}$/.test(order.next_action.kind) ? order.next_action.kind : 'next step');
    const step = link && `${status}-${kind}-${new URL(link).origin}`;
    if (link && lastStep !== step) {
      log(`Buyer action (${kind}). Open once in your usual browser. Use test data only.
Keep the URL private. Complete device verification and review the total before approving.
${link}`);
      lastStep = step;
    }
  }
  throw new DemoError('Still pending after 30 minutes.');
}

// Dependency injection keeps the offline tests separate from actual sandbox requests.
export async function run(args, {
  key, home = homedir(), cwd = process.cwd(),
  request = fetch, wait = sleep, now = Date.now, log = console.log, interactive = process.stdout.isTTY,
  choose = interactive && process.stdin.isTTY ? askBuyer : null,
  acknowledge = interactive && process.stdin.isTTY ? acknowledgeArchive : null,
} = {}) {
  const action = args.join(' ');
  if (['', '--help', 'help'].includes(action)) return log(guide);
  if (action === 'preview') return preview(log, choose);
  if (action === 'go-live') return log(launch);
  check(['init', 'search', 'checkout --confirm', 'resume', 'reset', 'archive --verified'].includes(action), guide);
  const directory = join(home, '.pivota-sandbox');
  if (!existsSync(directory)) mkdirSync(directory, { mode: 0o700 });
  const dir = lstatSync(directory);
  check(dir.isDirectory() && (process.platform === 'win32' || (!(dir.mode & 0o077) && dir.uid === process.getuid())),
    'Use a private ~/.pivota-sandbox directory (mode 700).');
  if (action === 'init') return setup(directory, cwd, log);

  const attemptFile = join(directory, 'attempt.json');
  const previewFile = join(directory, 'preview.json');
  const read = path => existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
  function write(path, data) {
    const temp = join(directory, randomUUID());
    writeFileSync(temp, JSON.stringify(data), { flag: 'wx', mode: 0o600 });
    renameSync(temp, path);
  }
  const previous = read(attemptFile);
  if (action === 'archive --verified') {
    check(interactive && acknowledge, 'Archiving needs a private interactive terminal and typed verification.');
    check(previous && !previous.terminal, 'No unresolved attempt to archive.');
    const phrase = `VERIFIED ${previous.args.idempotency_key.slice(-8)}`;
    log(`Stop all running copies of this sample. Verify this attempt in the portal or with Pivota support.
Order  ${previous.orderId || 'unknown'} • Started ${new Date(previous.created).toISOString()}
Archiving keeps a private local record. It cannot cancel, retry or confirm an order.`);
    check(await acknowledge(phrase) === phrase, 'Verification declined. The attempt is unchanged.');
    check(JSON.stringify(read(attemptFile)) === JSON.stringify(previous), 'Attempt changed. Check its status again.');
    if (existsSync(previewFile)) unlinkSync(previewFile);
    renameSync(attemptFile, join(directory, `verified-${now()}-${randomUUID()}.json`));
    return log('Local attempt archived privately. No requests sent. Review a fresh search before another simulation.');
  }
  if (action === 'reset') {
    check(!previous || previous.terminal, 'Pending order. Run resume before resetting.');
    if (existsSync(previewFile)) unlinkSync(previewFile);
    if (previous) unlinkSync(attemptFile);
    return log('Preview and finished test cleared. Your issuer is unchanged. Run search again.');
  }
  key ??= process.env.SANDBOX_AGENT_KEY;
  check(typeof key === 'string' && /^ak_test_[a-f0-9]{64}$/.test(key),
    `Set SANDBOX_AGENT_KEY to your sandbox key from ${portal}. Never use a production key here.`);
  const client = api(key, request, wait);
  const binding = digest(key);
  if (action === 'search') {
    if (existsSync(previewFile)) unlinkSync(previewFile);
    const tools = await client.call();
    const has = name => Array.isArray(tools) && tools.some(t => t.name === name);
    check(has('search_catalog'), 'The sandbox key lacks catalog access.');
    const results = await client.call('search_catalog', { query: 'niacinamide serum', market: 'US' });
    check(Array.isArray(results.products), 'Expected a sandbox product list.');
    const count = results.products.length;
    log(`MerchPaz returned ${count} ${count === 1 ? 'product' : 'products'} for “niacinamide serum” in the US sandbox.`);
    const title = label(results.products[0]?.title);
    if (title) log(`First match  ${title}`);
    check(has('get_product') && has('start_purchase') && has('get_order'), 'Search works. Check the sandbox key’s purchase access.');
    check(!previous, previous?.terminal ? 'Run reset before another order.' : 'Pending order. Run resume.');
    const item = await previewItem(client);
    write(previewFile, { item, binding });
    log(`Separate AgenPaz test item • ${[item.title, item.variant_title].filter(Boolean).join(' ')}
Seller ${item.merchant_id} • Product ${item.product_id} • Variant ${item.variant_id}
1 × ${money(item.expected_unit_price_minor)} USD before shipping and tax.
Demo terms (${terms}) • Use synthetic buyer data and a sandbox card only. No real order or charge.
By running checkout --confirm you agree to this simulation. Buyer approval of the final quote is separate.
Run ${cmd} init to set up your test buyer issuer.`);
    return;
  }

  check(interactive, 'Use a private interactive terminal. Buyer links must stay out of logs.');
  const issuer = signer(directory, false);
  let attempt = previous;
  if (action === 'checkout --confirm') {
    check(!previous, previous?.terminal ? 'Test already finished. Run reset for a new test.' : 'Pending order. Run resume.');
    const preview = read(previewFile);
    check(preview?.binding === binding, 'Preview a product with this test key first. Run search.');
    const current = await client.examples();
    const match = current.find(item => JSON.stringify(item) === JSON.stringify(preview.item));
    check(match && await matchesProduct(client, match), 'The test item or price changed. Run search and review the new preview.');
    attempt = { ...purchase(match), binding, kid: issuer.kid, created: now() };
    // Commit the exact request before sending. A concurrent checkout cannot start another attempt.
    writeFileSync(attemptFile, JSON.stringify(attempt), { flag: 'wx', mode: 0o600 });
  }
  check(attempt, 'No pending simulation. Begin with search.');
  check(!attempt.terminal, `Test already finished (${attempt.terminal}). Run reset before a new test.`);
  check(attempt.binding === binding && attempt.kid === issuer.kid, `Use the original sandbox key and issuer. ${recovery}`);
  check(!attempt.conflict || attempt.railId, `Conflicting purchase. ${recovery}`);
  check(attempt.orderId || attempt.railId || now() - attempt.created < 30 * 60_000, `Unknown outcome. ${recovery}`);
  log(`Only the buyer can approve. If interrupted, run ${cmd} resume.`);
  let snapshot = JSON.stringify(attempt);
  const ensureCurrent = () => check(JSON.stringify(read(attemptFile)) === snapshot,
    'Local attempt changed. Stop this session and verify status in the portal.');
  try {
    await monitor({
      client, issuer, attempt, wait, now, log, fresh: action === 'checkout --confirm',
      ensureCurrent,
      save: state => {
        ensureCurrent();
        write(attemptFile, state);
        snapshot = JSON.stringify(state);
      },
    });
  } catch (error) {
    const current = read(attemptFile);
    if (error instanceof DemoError && current && !current.terminal) {
      throw new DemoError(`${error.message} Recover only with ${cmd} resume. Never start a second purchase. ${recovery}`);
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).catch(error => {
    console.error(error instanceof DemoError ? error.message :
      'Unable to run. Check Node 20+, private file permissions and local state. Use resume for pending orders.');
    process.exitCode = 1;
  });
}
