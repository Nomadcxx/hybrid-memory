# Claude Integration

Install target:

- `~/.claude/skills/hybrid-memory-ops`

What this integration does:

- uses `hybrid-memory` as a durable memory layer
- keeps recall small
- uses targeted lookup for RCA, repeated failures, prior decisions, and durable preferences
- stores only distilled long-term value

This is complementary to activity-memory and code-intelligence systems. It is not meant to replace them.

Typical MCP block:

```json
{
  "mcpServers": {
    "hybrid-memory": {
      "type": "stdio",
      "command": "node",
      "args": ["<install-dir>/repo/mcp/mcp-server.js"],
      "env": {
        "HYBRID_MEMORY_DIR": "~/.local/share/hybrid-memory/data",
        "HYBRID_MEMORY_OLLAMA_HOST": "http://localhost:11434",
        "HYBRID_MEMORY_EMBED_MODEL": "mxbai-embed-large"
      }
    }
  }
}
```
