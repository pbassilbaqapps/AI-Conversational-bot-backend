# AI Conversational Bot Backend

## 1. What the project is about

This project is a Node.js, Express and TypeScript backend for a conversational bot integrated with OpenAI.

The server exposes a REST API to check that it is running and a Socket.IO server to receive messages in real time. Messages are handled by a main OpenAI agent, which delegates to an orders agent or a users agent. These two agents use the tools of an MCP server, and the history of each conversation is stored in Redis.

Main features:

- Express server on the port set by `API_PORT` or, by default, `3000`.
- `GET /api/health` endpoint to check that the server is up.
- Socket.IO server on the port set by `SOCKET_PORT` or, by default, `3001`.
- Main agent with delegation (handoffs) to the orders and users agents.
- Session memory in Redis, separated by `sessionId`.
- Connection to an MCP server at `http://localhost:3002/mcp`.

## 2. How to run it

### Prerequisites

- Node in the version specified in `.nvmrc`: `v26.15.1`.
- Docker Desktop, to run Redis.
- The [MCP server project](https://github.com/pbassilbaqapps/AI-Conversational-bot-MCP).
- An OpenAI API key.

### Step 1: install the dependencies

```bash
npm install
```

### Step 2: configure the environment variables

Create a `.env` file using `.env.example` as a reference:

```env
API_PORT=3000
SOCKET_PORT=3001
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=your_preferred_model
REDIS_URL=redis://localhost:6379
OLIMPICA_COREEB_MCP_API_KEY=
```

| Variable | Required | Default value | What it is for |
| --- | --- | --- | --- |
| `API_PORT` | No | `3000` | REST API port. |
| `SOCKET_PORT` | No | `3001` | Socket.IO port. |
| `OPENAI_API_KEY` | Yes | | OpenAI API key. |
| `OPENAI_MODEL` | No | `gpt-4.1-mini` | Model of the main agent. |
| `REDIS_URL` | No | `redis://localhost:6379` | Redis connection. |
| `OLIMPICA_COREEB_MCP_API_KEY` | No | | The code does not use it yet. |

### Step 3: start Redis

```bash
npm run docker:compose
```

This creates a container called `Redis` on port `6379`, with the data persisted in a volume.

### Step 4: start the MCP server

In the MCP project folder:

```bash
npm install
npm run dev
```

The MCP server must be available at `http://localhost:3002/mcp` **before** starting the backend. If the connection fails, neither the API nor the socket starts.

### Step 5: run the backend

Development mode (with watch):

```bash
npm run dev
```

Without watch mode:

```bash
npm start
```

Debug mode (the VS Code configuration in `.vscode/launch.json` is also available):

```bash
npm run debug
```

Compile TypeScript and run the compiled version:

```bash
npm run build
npm run start:compiled
```

## 3. What to keep in mind when running it

- The `.env` file must include `OPENAI_API_KEY`; if it is not defined, the application fails on startup.
- `OPENAI_MODEL` only changes the model of the main agent. The orders and users agents always use `gpt-4.1-mini`.
- The MCP server URL is hardcoded in `src/MCPs/DefaultMCPClient.ts`.

### How to use the Socket

- The client must connect to `http://localhost:3001` (or to the port defined in `SOCKET_PORT`).
- Messages are sent as a JSON-formatted string.

| Emitted event | Content | Response event |
| --- | --- | --- |
| `message_in` | `{"message": "...", "sessionId": "..."}` | `messages_updated` |
| `clear_session` | `{"sessionId": "..."}` | `messages_updated` |
| `test` | Any value | `test_response` |

- `message_in` sends a message to the bot.
- `clear_session` deletes the session history from Redis.
- `test` is used to check that socket communication works.

Usage example from a Socket.IO client:

```ts
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

const messageObject = {
  message: "Hello!",
  sessionId: "12345",
};

socket.on("messages_updated", (message) => {
  console.log(message);
});

socket.emit("message_in", JSON.stringify(messageObject));
```

### How to use the REST API

- The API runs at `http://localhost:3000` (or on the port defined in `API_PORT`).
- The `GET /api/health` endpoint returns a test response.

## 4. File flow

Read it from left to right. Solid lines are calls and dotted lines are the agents' instructions.

```mermaid
flowchart LR
    index["index.ts"] --> socket["SocketService.ts"] --> agent["AgentService.ts"]

    agent --> handoffs
    subgraph handoffs [Handoffs]
        orders["orders.handoff.ts"]
        users["users.handoff.ts"]
    end
    handoffs --> mcpClient["DefaultMCPClient.ts"]

    agent --> redisSvc["RedisService.ts"] --> redis[("Redis")]
    agent --> openai(["OpenAI"])

    prompts["agents.ts"] -.-> agent
    prompts -.-> handoffs
```

| File | Responsibility |
| --- | --- |
| `src/index.ts` | Entry point: connects the MCP and then starts the socket and the REST API. |
| `src/services/SocketService.ts` | Receives the client events and returns the responses. |
| `src/services/AgentService.ts` | Creates the main agent, connects to Redis and runs each message. |
| `src/services/RedisService.ts` | Reads, saves and deletes the history of each session. |
| `src/handoffs/orders.handoff.ts` | Defines the orders agent. |
| `src/handoffs/users.handoff.ts` | Defines the users agent. |
| `src/constants/agents.ts` | Instructions of the three agents. |
| `src/MCPs/DefaultMCPClient.ts` | MCP server client shared by the orders and users agents. |
