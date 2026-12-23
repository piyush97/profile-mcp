# profile-mcp — Talk to my work, not my bio.

Piyush Mehta's work, exposed as an [MCP](https://modelcontextprotocol.io) server: public repos, writing, engineering decisions, and grounded answers with citations. It is read-only and needs no token.

## Endpoint

```
POST https://piyushmehta.com/mcp   # Streamable HTTP, stateless
```

The source of truth is [PiyushMehta.com](https://github.com/piyush97/PiyushMehta.com) (`src/pages/mcp.ts`, `src/utils/mcp/`); make changes there. This repository holds the install guide and the legacy standalone Worker at `https://profile-mcp.me-038.workers.dev/mcp` (liveness: `GET /health`), which does not have every tool listed here.

The examples use `piyush97` as the server name. Any name works.

## Install

### Claude Code

```bash
claude mcp add --transport http piyush97 https://piyushmehta.com/mcp
```

Add `--scope user` to make it available in every project. To share it through a repository, commit `.mcp.json` at the root:

```json
{
  "mcpServers": {
    "piyush97": { "type": "http", "url": "https://piyushmehta.com/mcp" }
  }
}
```

### Codex

```bash
codex mcp add piyush97 --url https://piyushmehta.com/mcp
```

Or add to `~/.codex/config.toml`:

```toml
[mcp_servers.piyush97]
url = "https://piyushmehta.com/mcp"
```

Codex may print that the server "may or may not require login". It does not.

### Cursor

`~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "piyush97": { "url": "https://piyushmehta.com/mcp" }
  }
}
```

### Pi

```bash
pi mcp add piyush97 --url https://piyushmehta.com/mcp
pi mcp list
```

That writes a user-level entry to `~/.pi/agent/mcp.json` (add `-l` to write the project `.pi/mcp.json` instead). To edit by hand, use the standard `mcpServers` shape:

```json
{
  "mcpServers": {
    "piyush97": {
      "url": "https://piyushmehta.com/mcp",
      "description": "Piyush Mehta's repos, writing, decisions, and grounded answers — live from GitHub and piyushmehta.com."
    }
  }
}
```

Run `/reload` after editing outside a session, or `/mcp` inside one to inspect the connection. Pi names the tools `mcp__piyush97__<tool>` (e.g. `mcp__piyush97__search_writing`).

### OpenCode

Add to `~/.config/opencode/opencode.json` (user-level) or `opencode.json` at the project root:

```json
{
  "mcp": {
    "piyush97": {
      "type": "remote",
      "url": "https://piyushmehta.com/mcp",
      "enabled": true
    }
  }
}
```

No auth is needed — the server is public and read-only. Run `opencode mcp list` to confirm the connection, then ask for anything the tools cover, e.g. "Use piyush97 to find Piyush's homelab notes."

### VS Code (GitHub Copilot)

`~/.copilot/mcp-config.json`, or `.mcp.json` at the workspace root:

```json
{
  "mcpServers": {
    "piyush97": {
      "type": "http",
      "url": "https://piyushmehta.com/mcp",
      "tools": ["*"]
    }
  }
}
```

Older setups that still use `.vscode/mcp.json` take the same `type` and `url` under a top-level `servers` key.

### Claude Desktop and claude.ai

1. Open [the connectors page](https://claude.ai/customize/connectors).
2. Click **+ Add**, then **Add custom connector**.
3. Enter `https://piyushmehta.com/mcp` and finish the prompts. No sign-in is needed.
4. In a chat, open the **+** menu, then **Connectors**, and turn it on.

If your setup only starts local (stdio) servers, bridge to the endpoint with [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "piyush97": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://piyushmehta.com/mcp"]
    }
  }
}
```

### MCP Inspector

```bash
# Web UI: choose Streamable HTTP and enter the endpoint URL
npx -y @modelcontextprotocol/inspector

# Command line
npx -y @modelcontextprotocol/inspector --cli https://piyushmehta.com/mcp --transport http --method tools/list
```

## Call it from code

### Python

Save as `client.py` and run `uv run client.py`:

```python
# /// script
# dependencies = ["mcp"]
# ///
import asyncio

from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client


async def main():
    async with streamable_http_client("https://piyushmehta.com/mcp") as (read, write, *_):
        async with ClientSession(read, write) as session:
            await session.initialize()
            print([t.name for t in (await session.list_tools()).tools])
            result = await session.call_tool("search_writing", {"query": "agent cost"})
            print(result.content[0].text)


asyncio.run(main())
```

### TypeScript

Install `@modelcontextprotocol/sdk`, then save as `client.ts`:

```ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const client = new Client({ name: 'example', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL('https://piyushmehta.com/mcp')));
console.log((await client.listTools()).tools.map((t) => t.name));
const result = await client.callTool({ name: 'search_writing', arguments: { query: 'agent cost' } });
console.log(result.structuredContent);
await client.close();
```

### curl

The server keeps no session, so each request stands alone.

```bash
curl -sS https://piyushmehta.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'

curl -sS https://piyushmehta.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"ask_piyush","arguments":{"question":"What is his current role?"}}}'
```

## Tools

Results carry `structuredContent` alongside the text.

| Tool | Arguments | What it returns |
|---|---|---|
| `profile_summary` | none | Role, location, counts, and what he is open to |
| `list_repos` | `query`, `language`, `limit` (1–20, default 10), `cursor` | Public repos with language, stars, topics, last push |
| `get_repo` | `name` (required) | One repo; has a UI card |
| `latest_posts` | `limit` (1–10, default 5), `cursor` | Newest posts from the RSS feed |
| `search_writing` | `query` (required), `limit` (1–10, default 5) | BM25 search over published posts: best passage per post, score, URL |
| `get_decision` | `topic` | Curated decisions with context, tradeoff, evidence link |
| `contributions` | none | About six months of GitHub contributions: total, weeks, busiest day and week, streaks |
| `homelab_status` | none | State of piyushmehta.com and its data store; homelab hosts are `not_reported`. Has a UI grid |
| `decision_graph` | none | Which repo or post backs each decision |
| `ask_piyush` | `question` (required, up to 500 characters) | A grounded answer (`mode: "model"`) or quoted passages (`mode: "retrieval"`), with citations |

For the next page of `list_repos` or `latest_posts`, pass the returned `nextCursor` as `cursor` and keep the other arguments the same.

## Resources, prompt, and UI cards

| Resource | Contents |
|---|---|
| `profile://bio` | Short bio (Markdown) |
| `profile://decisions` | Curated decisions (JSON) |
| `profile://repos` | Live repo list (JSON) |
| `profile://posts` | Latest posts (JSON) |
| `ui://repo-card` | MCP App card for `get_repo` |
| `ui://homelab-status` | MCP App grid for `homelab_status` |

Hosts that support [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) render the two `ui://` resources. Other hosts show the text result.

The `interview-me` prompt takes an optional `role`: `hiring-manager` (default), `homelabber`, or `peer`. The server can only ask for the role through elicitation on a transport that keeps the client's capabilities, which this stateless endpoint does not, so pass `role` explicitly.

## OAuth discovery

The server has no OAuth and never returns 401. These documents exist for clients that probe for them, and name no authorization server or endpoints:

- `https://piyushmehta.com/.well-known/oauth-protected-resource`
- `https://piyushmehta.com/.well-known/oauth-protected-resource/mcp`
- `https://piyushmehta.com/.well-known/oauth-authorization-server`

Because the last one has no `authorization_endpoint` or `token_endpoint`, a client that validates it strictly against RFC 8414 rejects it. Connecting to `/mcp` does not require it.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `405` on `GET /mcp` | Expected when the request accepts `text/event-stream`: there is no server push stream. Send `POST`. |
| `406 Not Acceptable` on `POST` | Send `Accept: application/json, text/event-stream`. |
| `ask_piyush` returns `mode: "retrieval"` | A written answer was not available: over the limit (4 per minute and 20 per day per IP, 100 per day in total), the model or rate-limit store was unavailable, or the question could not be answered from the sources. |
| Repo tools fail or lag | GitHub data is cached for 5 minutes. Without a `GITHUB_TOKEN`, the server shares GitHub's unauthenticated limit of 60 requests per hour. |
| Client asks you to log in | No login exists. Remove any token or OAuth settings for this server. |

If you run your own copy, `GITHUB_TOKEN` is optional and raises the GitHub API limit. A rejected token falls back to unauthenticated requests.

## Develop

Work on the canonical server happens in PiyushMehta.com:

```bash
bun install --frozen-lockfile
bun test tests/mcp.test.ts
bun run build
```

The commands below are for the legacy Worker in this repository:

```bash
npm install
npm run dev          # wrangler dev --port 8787
npm test             # unit checks, then live checks against :8787
npm run typecheck
npx wrangler secret put GITHUB_TOKEN   # optional: raise API rate limit
npm run deploy
```

## How it fits

Built on the same pattern as [mcp-server-typescript-starter](https://github.com/piyush97/mcp-server-typescript-starter) and the [Building an MCP Server in TypeScript](https://piyushmehta.com/blog/building-mcp-server-typescript) write-up, minus stdio: stateless, SDK transport, Zod-validated inputs. Curated decisions are hand-written and each carries a link you can check.
