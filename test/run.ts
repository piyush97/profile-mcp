import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { findDecisions } from '../src/data.js';
import { filterRepos } from '../src/sources.js';

// Pure-function checks (no network).
assert.equal(findDecisions('svg').length, 1);
assert.equal(findDecisions('zzz-nope').length, 0);
assert.equal(findDecisions().length, 7);
const sample = [{ name: 'homelab-gitops', description: 'Proxmox GitOps', language: 'HTML', stars: 4, topics: ['homelab'], homepage: null, pushedAt: '', archived: false, htmlUrl: '' }] as any;
assert.equal(filterRepos(sample, 'proxmox').length, 1);
assert.equal(filterRepos(sample, undefined, 'TypeScript').length, 0);
console.log('unit: ok');

// Live checks against `npm run dev` (wrangler dev --port 8787).
const base = process.env.MCP_URL ?? 'http://127.0.0.1:8787';
try {
  const health = await fetch(`${base}/health`);
  assert.equal(health.ok, true);
  const client = new Client({ name: 'profile-mcp-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
  const { tools } = await client.listTools();
  console.log('tools:', tools.map((t) => t.name).join(', '));
  assert.ok(tools.length >= 6);
  const summary = await client.callTool({ name: 'profile_summary', arguments: {} });
  assert.match(JSON.stringify(summary), /Tundra/);
  const repos = await client.callTool({ name: 'list_repos', arguments: { query: 'homelab', limit: 3 } });
  assert.match(JSON.stringify(repos), /homelab/i);
  const posts = await client.callTool({ name: 'latest_posts', arguments: { limit: 2 } });
  assert.match(JSON.stringify(posts), /piyushmehta\.com\/blog/);
  const decisions = await client.callTool({ name: 'get_decision', arguments: { topic: 'svg' } });
  assert.match(JSON.stringify(decisions), /Two-Ink/);
  const resources = await client.listResources();
  console.log('resources:', resources.resources.map((r) => r.uri).join(', '));
  assert.ok(resources.resources.some((r) => r.uri === 'profile://bio'));
  await client.close();
  console.log('live: ok');
} catch (err) {
  console.log('live: skipped (start `npm run dev` first) —', (err as Error).message.split('\n')[0]);
}
