---
name: hybrid-memory-ops
description: Use when starting, resuming, or ending non-trivial coding, debugging, RCA, incident analysis, or architecture/design work in Claude-compatible environments where prior failures, decisions, conventions, constraints, or durable preferences may matter across sessions and should be recalled from or stored to the MCP-backed hybrid-memory system
---

# Hybrid Memory Ops For Claude

## Overview

Use this integration when you want Claude-compatible environments to use `hybrid-memory` as a durable memory layer.

This integration is for curated long-term memory. It is not a replacement for activity-memory systems or AST/code-navigation tools.

## Workflow

1. decide whether startup recall is warranted
2. do one small recall pass if needed
3. use targeted lookup when repeated failures, RCA, prior decisions, or durable preferences may matter
4. run a harvest gate before the session ends
5. store only distilled durable leverage

## Use This When

- starting or resuming non-trivial coding, debugging, RCA, or architecture work
- recurring failures suggest prior context may matter
- a prior root cause, benchmark, or decision may change the next step
- a stable convention, constraint, or user preference should influence implementation
- ending a session that produced a durable finding worth preserving

## Best Fit

This is best for:

- root causes
- decisions with rationale
- durable conventions
- stable preferences
- benchmark results that should change future behavior

It is not best for:

- raw activity history
- event logs
- code intelligence or AST navigation

## Critical Rules

- keep recall small
- prefer staged retrieval over repeated broad searches
- default to zero writes unless a durable candidate clearly exists
- never store transcript-like notes or raw command output
- do not use `hybrid-memory` as a substitute for activity-memory or code-intelligence systems

## References

- `references/recall.md`
- `references/triggers.md`
- `references/harvest.md`
