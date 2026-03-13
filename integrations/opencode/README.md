# OpenCode Integration

Install target:

- `~/.config/opencode/skills/hybrid-memory-ops`

What this integration does:

- small startup recall when warranted
- targeted lookup only when prior context could change the next action
- distilled harvest instead of checkpoint-heavy capture

This public integration is intentionally different from aggressive “always recall/store” OpenCode memory workflows.

Typical MCP block:

```json
{
  "mcp": {
    "hybrid-memory": {
      "type": "local",
      "command": ["node", "<install-dir>/repo/mcp/mcp-server.js"],
      "environment": {
        "HYBRID_MEMORY_DIR": "~/.local/share/hybrid-memory/data",
        "HYBRID_MEMORY_OLLAMA_HOST": "http://localhost:11434",
        "HYBRID_MEMORY_EMBED_MODEL": "mxbai-embed-large"
      }
    }
  }
}
```

Tool names can vary by host environment. Keep the selective policy even if your MCP namespace differs.
