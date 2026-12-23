import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createProfileServer } from './server.js';
import type { Env } from './sources.js';

/** Cloudflare Worker entry: stateless Streamable HTTP MCP endpoint at POST /mcp. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') return Response.json({ ok: true, server: 'profile-mcp', endpoint: '/mcp' });
    if (url.pathname !== '/mcp' || request.method !== 'POST') {
      return Response.json({ error: 'POST /mcp for MCP (Streamable HTTP). GET /health for liveness.' }, { status: request.method === 'GET' ? 200 : 405 });
    }
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await createProfileServer(env).connect(transport);
    return transport.handleRequest(request);
  },
};
