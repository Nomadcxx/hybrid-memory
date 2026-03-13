---
name: hybrid-memory-ops
description: Use when starting, resuming, or ending non-trivial coding, debugging, RCA, incident analysis, or architecture/design work where prior failures, decisions, conventions, constraints, or durable user/team preferences may matter across sessions and should be recalled from or stored to a hybrid-memory MCP backend
---

# Hybrid Memory Ops

## Overview

Use this skill to operate a `hybrid-memory` MCP backend well.

The core rule is simple: recall small, retrieve in stages, and store only distilled durable leverage.

## When to Use

Use this skill when:

- starting or resuming non-trivial coding, debugging, RCA, incident triage, or architecture/design work
- recurring bugs, repeated dead ends, or "we've seen this before" signals suggest prior debugging may matter
- a root cause, failed experiment, benchmark, mitigation, or rejected approach should be checked before repeating work
- making, revisiting, documenting, or explaining an architecture/design decision, tradeoff, or prior rationale
- stable user or team preferences, conventions, constraints, or operating habits are shaping implementation choices
- ending a session that produced durable causes, decisions, benchmarks, conventions, constraints, or preferences worth preserving

Do not use this skill to:

- treat small mechanical tasks as memory-worthy by default
- dump raw session notes into long-term memory
- treat `hybrid-memory` like a transcript archive
- run broad memory searches continuously

## Required Workflow

Always follow these stages:

Invoking this skill does not automatically require touching the memory backend.
If the startup gate is not met, skip recall.
If no durable outcome emerged, skip store.

1. decide whether startup recall is warranted
2. if warranted, do one small startup recall
3. do targeted mid-session lookup when recurring failures appear, an RCA question arises, an architecture/design choice is being revisited, or a durable preference/constraint may change the approach
4. run a brief harvest gate; a candidate passes only if all are true: it will likely help in a future session, it is specific enough to change behavior, it remains true beyond the current task or run, and it can be distilled into a short reusable statement
5. store only candidates that passed the gate and are new, corrective, or materially better than existing memory; valid categories include root causes, decision rationales, rejected options, benchmarks, durable constraints, established conventions, and stable preferences

## Critical Rules

- Never confuse `hybrid-memory` with local markdown memory files
- Never store raw command output or transcript-like notes
- Never write memory just because a session happened
- Never do broad recall when a small shortlist will do
- Never skip the distillation step before `memory_store`
- Default to zero memory writes unless a concrete durable item is identified
- Prefer a single focused recall or lookup burst; do not keep reformulating searches unless new evidence appears
- Most sessions should produce zero memory writes
- Do not store task status, to-dos, implementation inventories, temporary workarounds, one-off environment facts, or current-file specifics unless they become durable rules
- Do not treat a single request as a stable preference; store preferences only when they are repeated, explicit, or clearly enduring
- Do not store a candidate that overlaps existing memory unless it materially updates, corrects, or replaces it
- Prefer one precise memory over several overlapping ones
- Before `memory_store`, ask: will this still help after the current ticket is forgotten? If not, skip it

## References

Read the reference files as needed:

- `references/recall.md`
  Read first when deciding what to recall at session start
- `references/triggers.md`
  Read when deciding whether mid-session memory lookup is warranted
- `references/harvest.md`
  Read before storing any durable memory candidate

## Target Backend

The intended backend is a `hybrid-memory` MCP server configured in the local agent environment.

Use the existing MCP tools such as:

- `memory_search`
- `memory_semantic`
- `memory_store`
- `memory_get`

## Bottom Line

`hybrid-memory` should hold distilled future leverage, not session exhaust.
