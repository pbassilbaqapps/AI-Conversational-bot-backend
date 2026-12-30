# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Codex, Cursor, Copilot and others) when working with code in this repository.

## Git workflow and project rules (mandatory)

Read and follow [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) before changing anything. In short: never commit or push to `main`, do every change on a new branch, and open a PR to `main` only when the developer in charge authorizes it.

## Project

Node + TypeScript backend for a store chatbot (orders, shipping, users) built on `@openai/agents`, served over Socket.IO, with conversation history in Redis. Code comments, log messages and agent prompts are in Spanish; follow that. The README is in English. Commit messages can be written in either English or Spanish.

## Commands

```bash
npm install
npm run docker:compose   # Redis on 6379
npm run dev              # tsx watch src/index.ts
npm start                # same, without watch
npm run debug            # with --inspect (also a VS Code config in .vscode/launch.json)
npm run build            # tsc -> dist/
npm run start:compiled
npx tsc --noEmit         # type-check only
```

There is no test suite or linter (`npm test` is a stub that exits 1), so the type-check is the only automated verification.

Node version is pinned in `.nvmrc`. Copy `.env.example` to `.env`; only `OPENAI_API_KEY` is required.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before changing code: it covers running end to end (including the MCP server dependency), the message flow, the socket contract, agents, prompts and memory. Keep it up to date when any of that changes.

`README.md` documents the environment variables, socket events and file-flow diagram; update it when changing any of them.
