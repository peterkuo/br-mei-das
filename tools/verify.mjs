import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class BR-only pt + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'pt']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['pt-BR', 'es-419']), 'pt');
  assert.equal(detectLanguage(['en-US', 'pt-BR']), 'en');
  assert.equal(detectLanguage(['es-419', 'pt-BR']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'pt-BR']), 'en');
  assert.equal(detectLanguage([], 'pt-PT'), 'pt');
});

test('MEI proportional limit, 20% excess trigger, and DAS-MEI math boundaries', () => {
  // Full year cap R$ 81,000, 20% trigger R$ 97,200
  const safe = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 52000, activity: 'services', taxYear: '2026' });
  assert.equal(safe.activeMonths, 12);
  assert.equal(safe.proportionalCap, 81000);
  assert.equal(safe.retroactiveTrigger, 97200);
  assert.equal(safe.headroom, 29000);
  assert.equal(safe.status, 'safe');
  assert.equal(safe.das.inss, 81.05);
  assert.equal(safe.das.iss, 5);
  assert.equal(safe.das.icms, 0);
  assert.equal(safe.das.total, 86.05);

  // Near cap >= 85% (68,850)
  const near = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 68850 });
  assert.equal(near.status, 'near');
  const exactCap = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 81000 });
  assert.equal(exactCap.status, 'near');
  assert.equal(exactCap.headroom, 0);

  // Excess <= 20% (81,001..97,200) -> next-year desenquadramento
  const over1 = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 81001 });
  assert.equal(over1.status, 'excess20');
  const atTrigger = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 97200 });
  assert.equal(atTrigger.status, 'excess20');
  assert.equal(atTrigger.bufferTo20, 0);

  // Excess > 20% (> 97,200) -> retroactive desenquadramento
  const retro = calc.computeMeiStatus({ openingMonth: 0, ytdRevenue: 97201 });
  assert.equal(retro.status, 'retroactive');

  // Prorated opening month (Jul = 6 active months -> R$ 40,500 cap, R$ 48,600 trigger)
  const midYear = calc.computeMeiStatus({ openingMonth: 7, ytdRevenue: 45000 });
  assert.equal(midYear.activeMonths, 6);
  assert.equal(midYear.proportionalCap, 40500);
  assert.equal(midYear.retroactiveTrigger, 48600);
  assert.equal(midYear.status, 'excess20');

  // Opened Dec (1 active month -> R$ 6,750 cap, R$ 8,100 trigger)
  const decOpen = calc.computeMeiStatus({ openingMonth: 12, ytdRevenue: 8200 });
  assert.equal(decOpen.activeMonths, 1);
  assert.equal(decOpen.proportionalCap, 6750);
  assert.equal(decOpen.retroactiveTrigger, 8100);
  assert.equal(decOpen.status, 'retroactive');

  // DAS-MEI 2026 & 2025 across all 3 activity combinations
  assert.equal(calc.computeDas('commerce', '2026').total, 82.05);
  assert.equal(calc.computeDas('services', '2026').total, 86.05);
  assert.equal(calc.computeDas('both', '2026').total, 87.05);
  assert.equal(calc.computeDas('commerce', '2025').total, 76.90);
  assert.equal(calc.computeDas('services', '2025').total, 80.90);
  assert.equal(calc.computeDas('both', '2025').total, 81.90);
});

test('one portable file with same version, full license, and dual funnel links inside dialog only', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=br-mei-das&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'br-mei-das');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=pt'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/br-mei-das/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=pt&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/br-mei-das/');
    assert.equal(u.searchParams.get('t'), 'br-mei-das');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///br-mei-das/index.html', 'http://localhost/br-mei-das/',
    'https://example.org/br-mei-das/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:br-mei-das:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('single-engine calc.js delegates to calculator-kit and exposes LAW_META + reviewDue check', () => {
  assert.equal(calc.LAW_META.region, 'BR');
  assert.equal(calc.LAW_META.taxYear, 2026);
  assert.equal(calc.LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-01-15');
  assert.ok(calc.LAW_META.authority.length > 0);
  assert.match(calc.LAW_META.officialUrl, /^https:\/\//);

  const before = calc.getLawReviewNotice(new Date('2027-01-15T12:00:00Z'));
  assert.equal(before.due, false);
  const after = calc.getLawReviewNotice(new Date('2027-01-16T12:00:00Z'));
  assert.equal(after.due, true);
  assert.equal(calc.computeMeiStatus({ ytdRevenue: 52000 }, { now: new Date('2027-01-16T12:00:00Z') }).das.total, 86.05);
});

test('strict ruleSet boundaries and raw-string revenue validation retract invalid inputs', () => {
  const y2025 = calc.evaluateStrict({ activity: 'services', openingMonth: 0, ytdRevenue: '52000.00' }, { evaluationDate: '2025-12-31' });
  assert.equal(y2025.ok, true);
  assert.equal(y2025.ruleSetId, 'br-mei-2025');
  assert.equal(y2025.outputs.dasTotal, 8090n);

  const y2026 = calc.evaluateStrict({ activity: 'services', openingMonth: 0, ytdRevenue: '52000.00' }, { evaluationDate: '2026-01-01' });
  assert.equal(y2026.ok, true);
  assert.equal(y2026.ruleSetId, 'br-mei-2026');
  assert.equal(y2026.outputs.dasTotal, 8605n);

  const y2027 = calc.evaluateStrict({ activity: 'services', openingMonth: 0, ytdRevenue: '52000.00' }, { evaluationDate: '2027-01-01' });
  assert.equal(y2027.ok, false);
  assert.equal(y2027.reason, 'date-outside-all-rulesets');

  assert.equal(calc.parseYtdRevenueStrict('52,000.50').value, 52000.5);
  for (const bad of ['', '-1', '52.000,50', '100.123', '300000.01', 'abc']) {
    assert.notEqual(calc.parseYtdRevenueStrict(bad).status, 'ok', 'Should reject ' + bad);
  }
});

test('non-destructive state.v1 <-> state.v2 migration preserves corrupt/future data and rolls back losslessly', () => {
  const makeStore = (init = {}) => {
    const map = new Map(Object.entries(init));
    return {
      getItem: k => map.has(k) ? map.get(k) : null,
      setItem: (k, v) => map.set(String(k), String(v)),
      removeItem: k => map.delete(k)
    };
  };

  // v1 -> v2 keeps v1 intact
  const s1 = makeStore({
    'br-mei-das.state.v1': JSON.stringify({ schemaVersion: 1, activity: 'both', openingMonth: 7, ytdRevenue: 45000, taxYear: '2025' })
  });
  const m1 = calc.migrateAndLoadState(s1);
  assert.equal(m1.status, 'migrated');
  assert.equal(m1.lockWrites, false);
  assert.deepEqual(m1.state, { activity: 'both', openingMonth: 7, ytdRevenue: 45000, taxYear: '2025' });
  assert.ok(s1.getItem('br-mei-das.state.v1') !== null);
  assert.equal(JSON.parse(s1.getItem('br-mei-das.state.v2')).schemaVersion, 2);

  // Corrupt v2 is preserved untouched (never overwritten from v1)
  const sCorrupt = makeStore({
    'br-mei-das.state.v1': JSON.stringify({ schemaVersion: 1, activity: 'commerce', openingMonth: 0, ytdRevenue: 1000, taxYear: '2026' }),
    'br-mei-das.state.v2': '{corrupt'
  });
  const mCorrupt = calc.migrateAndLoadState(sCorrupt);
  assert.equal(mCorrupt.status, 'corrupt-v2-preserved');
  assert.equal(mCorrupt.lockWrites, true);
  assert.equal(sCorrupt.getItem('br-mei-das.state.v2'), '{corrupt');

  // Future schema v3 is preserved untouched
  const futureRaw = JSON.stringify({ schemaVersion: 3, activity: 'services', openingMonth: 0, ytdRevenue: 9000, taxYear: '2026' });
  const sFuture = makeStore({ 'br-mei-das.state.v2': futureRaw });
  const mFuture = calc.migrateAndLoadState(sFuture);
  assert.equal(mFuture.status, 'future-v2-preserved');
  assert.equal(mFuture.lockWrites, true);
  assert.equal(sFuture.getItem('br-mei-das.state.v2'), futureRaw);

  // Bidirectional lossless projection v2 -> v1 -> v2
  const v2 = calc.transformV1ToV2({ activity: 'commerce', openingMonth: 12, ytdRevenue: 6750.5, taxYear: '2025' });
  const proj = calc.projectV2ToV1(v2);
  assert.equal(proj.lossless, true);
  assert.deepEqual(calc.transformV1ToV2(proj.v1State), v2);
});

test('calculator property invariants hold across representative inputs', () => {
  for (const taxYear of ['2025', '2026']) {
    for (const activity of ['commerce', 'services', 'both']) {
      for (const openingMonth of [0, 1, 4, 7, 10, 12]) {
        for (const ytdRevenue of [0, 6750, 40500, 68850, 81000, 81000.01, 97200, 97200.01, 300000]) {
          const r = calc.computeMeiStatus({ taxYear, activity, openingMonth, ytdRevenue });
          assert.equal(Math.round((r.headroom + r.config.ytdRevenue) * 100), Math.round(r.proportionalCap * 100));
          assert.equal(Math.round((r.das.inss + r.das.icms + r.das.iss) * 100), Math.round(r.das.total * 100));
          assert.equal(Math.round(r.excessAmount * 100), Math.max(0, Math.round((r.config.ytdRevenue - r.proportionalCap) * 100)));
          assert.equal(r.withinMeiCap, r.config.ytdRevenue <= r.proportionalCap);
        }
      }
    }
  }
});
