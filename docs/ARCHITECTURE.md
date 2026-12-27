# Architecture

## Running end to end

The backend depends on an MCP server from a [separate repository](https://github.com/pbassilbaqapps/AI-Conversational-bot-MCP), which must be listening on `http://localhost:3002/mcp` **before** the backend starts. The URL is hardcoded in `src/MCPs/DefaultMCPClient.ts`. If the connection fails, `index.ts` logs the error and starts neither the Socket.IO server nor the REST API.

## Components

There are two servers on separate ports: Express (`API_PORT`, 3000), which only serves `GET /api/health`, and Socket.IO (`SOCKET_PORT`, 3001), which carries all chat traffic.

Message flow: `SocketService` -> `agentService.sendMessage()` -> `run()` on the master agent, with a per-request `RedisService` as its session -> handoff to the orders or users agent -> MCP tools.

- **Socket contract:** inbound payloads are JSON *strings*, not objects (`message_in`: `{message, sessionId}`; `clear_session`: `{sessionId}`). Replies, including errors and the session-cleared notice, are plain strings on `messages_updated`.
- **Agents:** the master agent (in `AgentService`) has no MCP tools and only routes through handoffs. The specialists in `src/handoffs/` share the single `defaultMCPClient`. `OPENAI_MODEL` affects only the master; specialists hardcode `gpt-4.1-mini`.
- **Prompts:** all instructions live in `src/constants/agents.ts`. The specialist prompts describe the MCP tools by name (`getOrder`, `getOrderStatus`, `createOrder`, `getUser`), so keep them in step with the MCP server. The master prompt requires a strict store-only scope and never revealing delegation to the user.
- **Memory:** `RedisService` implements the SDK's `Session` interface over a Redis list at `agent-session:<sessionId>`, with no TTL. The Redis client is owned by `AgentService` and shared across sessions.
- **Import-time side effects:** `agentService` and `defaultMCPClient` are singletons. Importing `AgentService` connects to Redis and throws if `OPENAI_API_KEY` is missing, which is why it loads `dotenv/config` itself.
