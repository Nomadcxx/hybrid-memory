---
name: hybrid-memory-ops
description: Use when starting, resuming, or ending non-trivial coding, debugging, RCA, incident analysis, or architecture and design work where prior failures, decisions, conventions, constraints, or durable user or team preferences may matter across sessions and should be recalled from or stored to a hybrid-memory MCP backend
---

# Hybrid Memory Ops

## Overview

Use this skill to operate a `hybrid-memory` backend well in a Claude-style skill workflow.

The operating rule is simple: recall small, retrieve in stages, and store only distilled durable leverage.

## When to Use

Use this skill when:

- starting or resuming non-trivial coding, debugging, RCA, incident triage, or architecture work
- recurring bugs, repeated dead ends, or "we've seen this before" signals suggest prior debugging may matter
- a root cause, failed experiment, benchmark, mitigation, or rejected approach should be checked before repeating work
- making, revisiting, documenting, or explaining an architecture or design decision, trade-off, or prior rationale
- stable user or team preferences, conventions, constraints, or operating habits are shaping implementation choices
- ending a session that produced durable causes, decisions, benchmarks, conventions, constraints, or preferences worth preserving

Do not use this skill to:

- dump raw session notes into long-term memory
- treat `hybrid-memory` like a transcript archive
- use durable memory as a substitute for code intelligence or activity history

## Required Workflow

Invoking this skill does not automatically require touching the memory backend.
If the startup gate is not met, skip recall.
If no durable outcome emerged, skip store.

1. decide whether startup recall is warranted
2. if warranted, do one small startup recall
3. do targeted mid-session lookup when recurring failures appear, an RCA question arises, an architecture or design choice is being revisited, or a durable preference or constraint may change the approach
4. run a brief harvest gate and distill candidate memory items
5. store only candidates that are durable, specific, and materially useful in a future session

## Relationship To Activity And Code-Intelligence Systems

This workflow is for durable memory.

It does not replace:

- activity memory systems that answer what happened last session
- AST or code-intelligence tools that answer where code lives or how a file is structured

If those systems exist in the environment, use them as complementary layers rather than folding everything into `hybrid-memory`.

## Critical Rules

- never store raw command output or transcript-like notes
- never write memory just because a session happened
- default to zero memory writes unless a concrete durable item is identified
- prefer a single focused recall or lookup burst
- do not store overlaps unless they materially update, correct, or replace prior memory

## References

- `references/recall.md`
- `references/triggers.md`
- `references/harvest.md`

## Target Backend

The intended backend is a `hybrid-memory` MCP server exposing tools such as:

- `memory_search`
- `memory_semantic`
- `memory_store`
- `memory_get`

## Bottom Line

`hybrid-memory` should hold distilled future leverage, not session exhaust.
