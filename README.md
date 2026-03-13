# hybrid-memory

Local MCP memory for coding agents.

Built for durable decisions, root causes, conventions, and preferences rather than raw session exhaust.

## Why

`hybrid-memory` is narrower than most memory tools:

- local MCP backend
- SQLite + FTS5 + LanceDB retrieval
- selective integrations for Codex, OpenCode, and Claude
- low-noise memory policy

## Install

Requirements:

- Node 18+
- npm
- git
- an embedding endpoint compatible with the Ollama-style `/api/embeddings` API

```bash
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh
```

Non-interactive examples:

```bash
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh -s -- --codex
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh -s -- --opencode --claude
```

The installer:

- installs the backend
- optionally installs one or more integrations
- prints MCP config snippets
- does not rewrite your config automatically

## How It Works

```mermaid
flowchart LR
    A[Agent] --> B[Integration Policy]
    B -->|small recall| C[FTS or semantic search]
    B -->|targeted lookup| C
    B -->|distilled harvest| D[memory_store]

    C --> E[hybrid-memory MCP]
    D --> E

    E --> F[SQLite records + FTS5]
    E --> G[LanceDB semantic index]
```

The important part is the policy layer:

- do not dump broad recall at startup
- do not store raw activity exhaust
- store only distilled, reusable outcomes

## Integrations

- [Codex](./integrations/codex/README.md)
- [OpenCode](./integrations/opencode/README.md)
- [Claude](./integrations/claude/README.md)

## Comparison

| Tool | Optimized for | Population | Code intelligence | Best fit |
|---|---|---|---|---|
| `hybrid-memory` | Curated durable memory | Manual or policy-guided | No | Decisions, root causes, conventions, preferences |
| `claude-mem` | Activity memory + code navigation | Automatic observation | Yes | “What happened?” and “Where is the code?” |
| `SimpleMem` | Compressed lifelong memory | Automated synthesis | No | Research-heavy long-term memory |
| `Mem0` | Agent memory platform | SDK/platform driven | No | Broad personalization and agent apps |
| `OpenMemory` | Rich local memory engine | System-managed | No | Broader local memory runtime |

`Mnemosyne` is also worth looking at if you want a broader project-aware semantic memory and orchestration layer.

## Local Data

`hybrid-memory` is local-first, but “fully local” depends on your embedding setup. If your embedding endpoint is remote, semantic recall is not fully local.

## What It Is Not

`hybrid-memory` is not:

- a transcript logger
- a code-intelligence engine
- a replacement for activity history
- a hosted memory platform
