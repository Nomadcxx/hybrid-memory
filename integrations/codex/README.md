# Codex Integration

Install target:

- `~/.codex/skills/hybrid-memory-ops`

What this integration does:

- small startup recall when warranted
- targeted mid-session lookup
- distilled end-of-session harvest
- default to zero writes unless the session produced durable leverage

This is intentionally selective. It is not an “always recall, always store” workflow.

Typical MCP server block:

```json
{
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
```
