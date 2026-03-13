# Harvest And Store

## Principle

Store only durable, distilled findings that would help a future session act better.

## Harvest Gate

Consider harvest only if the session produced one or more of:

- a validated root cause
- a durable decision with rationale
- a reusable pattern
- a durable project convention
- a user preference that changes future execution
- a benchmark or comparison result that should influence future work

If none of these happened, store nothing.

## Distill Before Store

Before calling `memory_store`:

1. produce compact candidate items
2. remove noise and transient detail
3. store only the final distilled candidates

If the environment supports delegated summarization, prefer a cheaper or lower-tier agent for the first-pass harvest distillation rather than using a premium model for routine memory cleanup.

Good candidate fields:

- `text`
- `category`
- `importance`
- `entity`
- `key`
- `area`
- `source`
- optional `suggested_action`

## Good Candidates

- "Longform low_memory failures terminate at reload_start during speaker-boundary transitions; late reloads degrade catastrophically."
- "For hot reloads, cold-start compile or warmup work should be treated as startup-only until proven otherwise."
- "Project X requires parser-safe `Speaker N:` labels for downstream tooling."

## Bad Candidates

- "Ran tests and looked at logs."
- "Spent time debugging memory issue."
- raw command output
- long narrative summaries with no durable lesson
- speculative fixes not yet validated

## Suggested Categories

- `error`
- `decision`
- `pattern`
- `preference`
- `context`

## Suggested Importance

- `permanent` for stable conventions or durable preferences
- `stable` for proven root causes, patterns, and design decisions
- `active` only when the context is likely relevant for a near-future continuation

## Store Discipline

- prefer one strong memory over several weak ones
- avoid duplicates by using stable `entity` + `key`
- treat `hybrid-memory` as durable leverage, not activity history
