import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

const source = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
const origin = 'https://example.test';

function worker(fetch) {
  const handlers = new Map();
  const deleted = [];
  let claimed = false;
  const self = {
    location: { origin },
    clients: { claim() { claimed = true; } },
    addEventListener(name, handler) { handlers.set(name, handler); }
  };
  const caches = {
    keys: async () => ['hoe-old', 'himalayan-odyssey-old', 'unrelated'],
    delete: async key => deleted.push(key)
  };
  runInNewContext(source, { self, caches, fetch, URL, Response });
  return {
    async activate() {
      let work;
      handlers.get('activate')({ waitUntil(promise) { work = promise; } });
      await work;
      assert.equal(claimed, true);
      assert.deepEqual(deleted.sort(), ['himalayan-odyssey-old', 'hoe-old']);
    },
    request(path, mode = 'cors', method = 'GET') {
      let response;
      const request = { url: new URL(path, origin).href, method, mode };
      handlers.get('fetch')({ request, respondWith(promise) { response = promise; } });
      return response;
    }
  };
}

test('activation clears only obsolete site caches and claims clients', async () => {
  await worker().activate();
});

test('navigation and static assets revalidate against the network', async () => {
  const calls = [];
  const app = worker(async (request, options) => {
    calls.push([request.url, options.cache]);
    return new Response('fresh');
  });
  for (const [path, mode] of [['/trip/', 'navigate'], ['/tour.js?v=1', 'cors'], ['/card.webp', 'cors']]) {
    const response = await app.request(path, mode);
    assert.equal(await response.text(), 'fresh');
    assert.deepEqual(calls.at(-1), [new URL(path, origin).href, 'no-cache']);
  }
  assert.equal(app.request('https://elsewhere.test/card.webp'), undefined);
  assert.equal(app.request('/booking', 'navigate', 'POST'), undefined);
  assert.equal(calls.length, 3);
});

test('offline navigation returns a non-cacheable reconnect message', async () => {
  const app = worker(async () => { throw new Error('offline'); });
  const response = await app.request('/trip/', 'navigate');
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.match(await response.text(), /offline.*reconnect/i);
});
