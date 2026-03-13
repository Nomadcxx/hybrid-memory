---
name: hybrid-memory-ops
description: Use when starting, resuming, or ending non-trivial coding, debugging, RCA, incident analysis, or architecture/design work in OpenCode where prior failures, decisions, conventions, constraints, or durable user or team preferences may matter across sessions and should be recalled from or stored to the MCP-backed hybrid-memory system
---

# Hybrid Memory Ops For OpenCode

## Overview

Use this skill to operate `hybrid-memory` selectively inside OpenCode.

The goal is durable, low-noise memory. This is intentionally different from aggressive "always recall/store" workflows.

## Workflow

1. decide whether startup recall is warranted
2. if warranted, do one small recall pass
3. use targeted lookup only when a real trigger appears
4. run a harvest gate at the end of a substantial session
5. store only new or materially better durable findings

## Use This When

- resuming non-trivial debugging, RCA, or architecture work
- recurring failures suggest prior context may exist
- project conventions or durable preferences may affect the approach
- the session produced a root cause, durable decision, reusable pattern, or stable constraint

## Do Not Use This To

- dump raw session notes
- store every failure automatically
- run broad memory recall continuously
- treat `hybrid-memory` as a task log

## Tooling Notes

OpenCode environments vary. MCP tools may appear as:

- `hybrid-memory_memory_*`
- a bridged namespace such as `mcp__hybrid_memory__*`
- another MCP wrapper depending on the host

Use the available tool names in your environment, but keep the same selective workflow.

## Installation Notes

Typical install location:

- `~/.config/opencode/skills/hybrid-memory-ops`

Some setups may instead prefer a project-local skill directory.

## References

- `references/recall.md`
- `references/triggers.md`
- `references/harvest.md`
