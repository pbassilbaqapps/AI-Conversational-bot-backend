# Git workflow

Mandatory rules for developing in this project. They apply to **every AI agent** that writes code here (Claude, Codex, Cursor, Copilot or any other) and to the people working with them.

## Rules

1. **Nobody commits or pushes directly to `main`.**
2. **`main` is never touched.** No commits, local merges, rebases, resets or force pushes on `main`. The only way it changes is through an approved PR, and a person merges it, never an AI agent.
3. **Every change goes on a new branch.** Features, improvements, fixes, documentation or anything else: create the branch first and do all the work there.
4. **A PR to `main` is opened only if the developer in charge authorizes it.** When the work is done, the agent says so, asks whether it may open the PR and waits for the answer. The authorization is valid for that PR only.

## Project rules

- **Credentials:** never leave a credential exposed in the project: not in the code, not in the documentation, not in the git history. Values go in `.env`, which is not committed; `.env.example` lists only the variable names. API keys such as `OPENAI_API_KEY` are used only on the server and are never sent to the client or written to logs.
- **Only the necessary calls:** do not create an endpoint, socket event or MCP tool for every table or entity. Each one exists because the application needs it, and no data is exposed if no necessary call uses it.
- **Pull requests:** the description follows the structure of [the PR template](../.github/pull_request_template.md), with every section filled in (if one does not apply, write "No aplica"). The title uses `FEAT: <title>`, `MOD: <title>` or `FIX: <title>` to match the branch prefix, and `<title>` is short and in Spanish.
- **No technical hints for the end user:** it is strictly forbidden for anything the user sees (chat replies, notices, errors) to reveal how the app is configured or which external services it uses: configuration files such as `.env`, OpenAI, Redis, MCP, agents and delegation, commands or keys. An unknown error gets a general message ("Hubo un error, intenta más tarde."). This applies to what the user sees, including what the agents answer, not to developer documentation (`README.md`, `AGENTS.md`) or server logs.

## Steps for every change

### 1. Create the branch from an up-to-date `main`

```bash
git switch main
git pull
git switch -c feat/short-name
```

The branch prefix depends on the type of change:

| Prefix | When to use it | PR title |
| --- | --- | --- |
| `feat/` | Something new | `FEAT: <title>` |
| `mod/` | A change to something that already exists | `MOD: <title>` |
| `fix/` | A bug fix | `FIX: <title>` |

After the prefix comes a short lowercase description separated by hyphens, for example `fix/error-messages`.

### 2. Make the changes on the branch

Commit messages can be written in either English or Spanish, and commits are made only on the branch. Before every commit or push, check which branch you are on:

```bash
git branch --show-current
```

If you already modified files while on `main` and have not committed yet, create the branch at that point. The changes move with it:

```bash
git switch -c feat/short-name
```

If you already committed on `main`, stop and tell the developer before trying to fix it.

### 3. Verify

```bash
npx tsc --noEmit
```

The project has no automated tests, so also try the change locally (see the [README](../README.md)).

### 4. Ask for authorization and open the PR

1. Tell the developer the branch is ready and summarize the changes.
2. Ask whether they authorize a PR to `main`.
3. Only after a yes, push the branch and open the PR using the [template](../.github/pull_request_template.md):

```bash
git push -u origin feat/short-name
gh pr create --base main
```

Without authorization there is no PR. The branch stays as it is until the developer decides.
