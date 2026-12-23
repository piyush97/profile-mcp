# profile-mcp — Talk to my work, not my bio.

Piyush Mehta's GitHub profile, exposed as an [MCP](https://modelcontextprotocol.io) server on Cloudflare Workers. Repos, writing, and engineering decisions come live from the GitHub API and `piyushmehta.com/rss.xml` — no stored snapshot to go stale.

## Endpoint

```
POST https://piyushmehta.com/mcp   # Streamable HTTP
```

The canonical endpoint is served by [PiyushMehta.com](https://github.com/piyush97/PiyushMehta.com) (`src/pages/mcp.ts`, `src/utils/mcp/`); make changes there. The standalone Worker in this repo stays up as a legacy alternative: `https://profile-mcp.me-038.workers.dev/mcp` (liveness: `GET /health`).

## Tools

| Tool | What it answers |
|---|---|
| `profile_summary` | Who, where, current role, counts (live) |
| `list_repos` | `query` + `language` + `limit` (default 10) |
| `get_repo` | One repo by name |
| `latest_posts` | Latest blog posts from RSS |
| `search_writing` | Ranked post search by title/excerpt |
| `get_decision` | Curated decisions with context, tradeoff, evidence link |

## Resources & prompt

- `profile://bio`, `profile://decisions`, `profile://repos`, `profile://posts`
- Prompt `interview-me` (`hiring-manager` | `homelabber` | `peer`) — screen me using only the tools above.

## Install it

**Claude Code / Codex / Cursor (remote):**

```json
{ "mcpServers": { "piyush97": { "type": "http", "url": "https://piyushmehta.com/mcp" } } }
```

**Claude Desktop** (`claude_desktop_config.json` — same `mcpServers` shape, `type: "url"`).

## Develop

```bash
npm install
npm run dev          # wrangler dev --port 8787
npm test             # unit checks, then live checks against :8787
npm run typecheck
npx wrangler secret put GITHUB_TOKEN   # optional: raise API rate limit
npm run deploy
```

## How it fits

Built on the same pattern as [mcp-server-typescript-starter](https://github.com/piyush97/mcp-server-typescript-starter) and the [Building an MCP Server in TypeScript](https://piyushmehta.com/blog/building-mcp-server-typescript) write-up, minus stdio: one stateless Worker, SDK transport, Zod-validated inputs. Decisions in `src/data.ts` are hand-written and each carries a verifiable link — nothing invented.
