# hybrid-memory

`hybrid-memory` is a local MCP-backed memory system for coding agents.

It is built for durable, actionable memory: decisions, root causes, conventions, constraints, preferences, and benchmarks that should survive across sessions. It is not a transcript archive, and it is not a code-intelligence tool.

The core idea is simple:

- recall a small amount of relevant memory at the start
- retrieve in stages when a real trigger appears
- store only distilled, reusable outcomes

## Why This Exists

Most memory systems optimize for one of two things:

- automatic activity capture
- large, generalized memory platforms

`hybrid-memory` takes a narrower approach. It combines:

- structured records for durable facts and decisions
- keyword search for exact retrieval
- semantic search for conceptual retrieval
- lightweight integration policies for different agents

That makes it useful when the question is not "what happened last session?" but "what should future me remember?"

## Architecture

```mermaid
flowchart TD
    A[Codex] --> P[Integration Policy]
    B[OpenCode] --> P
    C[Claude] --> P

    P --> R[Small Startup Recall]
    P --> S[Targeted Mid-Session Lookup]
    P --> H[Distilled Harvest Gate]

    R --> M[hybrid-memory MCP]
    S --> M
    H --> M

    M --> F[SQLite Structured Records]
    M --> T[SQLite FTS5 Search]
    M --> L[LanceDB Semantic Index]

    F --> O[Durable Decisions and Facts]
    T --> O
    L --> O
```

This stays efficient because it avoids two common failure modes:

- broad recall dumps at session start
- raw event logging into long-term memory

The backend stays simple. The integration policy decides when memory use is actually justified.

## Quick Install

Prerequisites:

- `git`
- `Node 18+` and `npm`
- an embedding endpoint compatible with the default Ollama-style `/api/embeddings` flow
- the ability to build native Node modules if your platform requires it for `better-sqlite3`

The default configuration expects:

- `OLLAMA_HOST` or `HYBRID_MEMORY_OLLAMA_HOST`
- an embedding model such as `mxbai-embed-large`

The public configuration surface is:

- `HYBRID_MEMORY_DIR`
- `HYBRID_MEMORY_OLLAMA_HOST`
- `HYBRID_MEMORY_EMBED_MODEL`

Legacy `OPENCODE_MEMORY_DIR`, `OLLAMA_HOST`, and `OLLAMA_EMBED_MODEL` are still accepted by the backend for compatibility.

The first release is designed around a one-line bootstrap installer.

```bash
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh
```

By default the installer should:

- install the MCP backend locally
- optionally install one or more integration packs
- detect likely config locations
- print the exact config snippet you need to add

Supported integration targets:

- `codex`
- `opencode`
- `claude`

Expected non-interactive usage:

```bash
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh -s -- --codex
curl -fsSL https://raw.githubusercontent.com/Nomadcxx/hybrid-memory/main/scripts/install.sh | sh -s -- --opencode --claude
```

For the first release, the installer is intentionally conservative:

- it installs files
- it does not silently rewrite your existing config

## What Gets Installed

The repo is split into three layers:

- `mcp/`
  - the reusable local memory backend
- `integrations/codex/`
  - selective Codex workflow
- `integrations/opencode/`
  - selective OpenCode workflow
- `integrations/claude/`
  - generalized Claude-compatible workflow

The backend is agent-agnostic. The integrations are policy wrappers.

## How The Memory Model Works

The MCP backend combines:

- SQLite for structured memory records
- SQLite FTS5 for exact and keyword search
- LanceDB for semantic search

Each memory can carry metadata such as:

- category
- entity
- key
- importance
- area
- source
- suggested action

This supports two different retrieval styles:

- exact recall for known terms, project names, paths, and conventions
- semantic recall for conceptually related decisions and patterns

The policy layer is where the discipline lives:

- start with small recall
- do targeted lookup only when a real trigger appears
- harvest only distilled durable outcomes
- default to zero writes unless the session produced reusable leverage

## Integrations

### Codex

The Codex integration is built around a selective `hybrid-memory-ops` workflow:

- small startup recall when warranted
- targeted lookup during non-trivial debugging, RCA, or design work
- distilled end-of-session harvest
- no automatic memory spam

### OpenCode

The OpenCode integration follows the same selective philosophy, but is packaged for OpenCode’s skill layout and MCP naming variability.

It is intentionally different from aggressive "always recall/store" policies.

The public OpenCode pack defaults to selective, low-noise memory rather than checkpoint-heavy capture.

### Claude

The Claude integration is a generalized durable-memory workflow, not a replacement for activity-memory or AST/code-navigation systems.

It is designed to complement them.

## Comparison

| Tool | Primary purpose | Population model | Retrieval model | Retention model | Code intelligence | Automation level | Local-first | Best fit |
|---|---|---|---|---|---|---|---|---|
| `hybrid-memory` | Curated durable memory | Manual or policy-guided store | FTS + semantic search | Importance and TTL-based durable records | No | Low to medium | Yes | Decisions, root causes, conventions, preferences |
| `claude-mem` | Activity memory and code intelligence | Automatic background observation | Filtered activity search plus AST-aware tools | Session and activity history | Yes | High | Usually local | "What happened?" and "Where is the code?" |
| `SimpleMem` | Compressed lifelong memory | Automated memory construction and synthesis | Intent-aware retrieval over compressed memory | Long-lived synthesized memory | No | High | Can be local, but depends on model/runtime setup | Research-heavy memory optimization |
| `Mem0` | General-purpose agent memory platform | SDK and platform-driven memory capture | API-driven retrieval across user/session/agent memory | Platform-managed memory layers | No | High | Self-hosted or hosted | Broad agent personalization and platform use |
| `OpenMemory` | Rich local memory engine | System-managed memory types and recall | Local memory retrieval with richer cognitive framing | Long-lived local memory store | No | Medium to high | Yes | Users who want a broader memory engine |

## Where It Is Not The Best Fit

`hybrid-memory` is not the right default if you primarily want:

- raw activity history with minimal curation
- AST-aware code search and symbol navigation
- a hosted agent-memory platform
- aggressive automatic ingestion of every event, tool call, or transcript fragment

## Philosophical Differences

The main difference is not just storage technology. It is the population policy.

`hybrid-memory` is designed around the idea that durable memory should be:

- selective
- explicit or policy-guided
- distilled before it is stored

That is different from systems that optimize for:

- automatic activity capture
- aggressive memory synthesis/compression
- broader memory-platform behavior

The tradeoff is deliberate:

- less automatic coverage
- lower noise
- easier-to-reason-about long-term memory

## Related Tools

`Mnemosyne` is worth looking at if you want a broader project-aware semantic memory and orchestration system. It is closer to a richer memory runtime than to the narrower durable-memory layer `hybrid-memory` is trying to be.

## Local Data And Privacy

`hybrid-memory` is designed to run locally.

In a typical setup:

- the MCP server runs on your machine
- the memory store lives on your machine
- the integrations talk to that local backend

That said, your exact privacy profile depends on your embedding/runtime choices. If you point embeddings or supporting services at remote infrastructure, that changes the data boundary.

“Fully local” therefore assumes you also run the embedding service locally.

## What `hybrid-memory` Is Not

`hybrid-memory` is not:

- a full replacement for session-activity memory
- a code intelligence engine
- a transcript logger
- a universal hosted memory platform

It is a durable memory layer for the things that should still matter after the current task is forgotten.
