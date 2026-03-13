#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${HYBRID_MEMORY_REPO_URL:-https://github.com/Nomadcxx/hybrid-memory.git}"
INSTALL_ROOT="${HYBRID_MEMORY_INSTALL_DIR:-$HOME/.local/share/hybrid-memory}"
BACKEND_DIR="$INSTALL_ROOT/repo/mcp"
REPO_DIR="$INSTALL_ROOT/repo"
SELECTIONS=()

usage() {
  cat <<'EOF'
hybrid-memory installer

Usage:
  install.sh [--codex] [--opencode] [--claude] [--all] [--install-dir DIR] [--help]

By default the installer prompts for which integrations to install.
The installer copies files and prints suggested config snippets.
It does not edit your existing configs automatically.
EOF
}

log() {
  printf '%s\n' "$*"
}

die() {
  printf 'error: %s\n' "$*" >&2
  exit 1
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "missing required command: $1"
}

add_selection() {
  local name="$1"
  for item in "${SELECTIONS[@]:-}"; do
    [[ "$item" == "$name" ]] && return 0
  done
  SELECTIONS+=("$name")
}

prompt_integrations() {
  printf 'Install Codex integration? [y/N] '
  read -r ans || true
  [[ "${ans:-}" =~ ^[Yy]$ ]] && add_selection codex

  printf 'Install OpenCode integration? [y/N] '
  read -r ans || true
  [[ "${ans:-}" =~ ^[Yy]$ ]] && add_selection opencode

  printf 'Install Claude integration? [y/N] '
  read -r ans || true
  [[ "${ans:-}" =~ ^[Yy]$ ]] && add_selection claude
}

copy_tree() {
  local src="$1"
  local dest="$2"
  mkdir -p "$(dirname "$dest")"
  if [[ -e "$dest" ]]; then
    local backup="${dest}.bak.$(date +%Y%m%d-%H%M%S)"
    mv "$dest" "$backup"
    log "Existing directory backed up to $backup"
  fi
  cp -R "$src" "$dest"
}

print_codex_instructions() {
  cat <<EOF

Codex integration installed to:
  $HOME/.codex/skills/hybrid-memory-ops

Suggested follow-up:
  - Ensure your Codex environment can access the hybrid-memory MCP server.
  - Example MCP server entry:
      "hybrid-memory": {
        "type": "stdio",
        "command": "node",
        "args": ["$BACKEND_DIR/mcp-server.js"],
        "env": {
          "HYBRID_MEMORY_DIR": "$HOME/.local/share/hybrid-memory/data",
          "HYBRID_MEMORY_OLLAMA_HOST": "http://localhost:11434",
          "HYBRID_MEMORY_EMBED_MODEL": "mxbai-embed-large"
        }
      }
  - Recommended environment variables:
      HYBRID_MEMORY_DIR=$HOME/.local/share/hybrid-memory/data
      HYBRID_MEMORY_OLLAMA_HOST=http://localhost:11434
      HYBRID_MEMORY_EMBED_MODEL=mxbai-embed-large
EOF
}

print_opencode_instructions() {
  cat <<EOF

OpenCode integration installed to:
  $HOME/.config/opencode/skills/hybrid-memory-ops

Suggested follow-up:
  - Example OpenCode MCP block:
      "mcp": {
        "hybrid-memory": {
          "type": "local",
          "command": ["node", "$BACKEND_DIR/mcp-server.js"],
          "environment": {
            "HYBRID_MEMORY_DIR": "$HOME/.local/share/hybrid-memory/data",
            "HYBRID_MEMORY_OLLAMA_HOST": "http://localhost:11434",
            "HYBRID_MEMORY_EMBED_MODEL": "mxbai-embed-large"
          }
        }
      }
  - Depending on your OpenCode build, tool names may appear as:
      hybrid-memory_memory_*
    or through your MCP bridge namespace.
  - Recommended environment variables:
      HYBRID_MEMORY_DIR=$HOME/.local/share/hybrid-memory/data
      HYBRID_MEMORY_OLLAMA_HOST=http://localhost:11434
      HYBRID_MEMORY_EMBED_MODEL=mxbai-embed-large
EOF
}

print_claude_instructions() {
  cat <<EOF

Claude integration installed to:
  $HOME/.claude/skills/hybrid-memory-ops

Suggested follow-up:
  - Example Claude MCP block:
      "mcpServers": {
        "hybrid-memory": {
          "type": "stdio",
          "command": "node",
          "args": ["$BACKEND_DIR/mcp-server.js"],
          "env": {
            "HYBRID_MEMORY_DIR": "$HOME/.local/share/hybrid-memory/data",
            "HYBRID_MEMORY_OLLAMA_HOST": "http://localhost:11434",
            "HYBRID_MEMORY_EMBED_MODEL": "mxbai-embed-large"
          }
        }
      }
  - Recommended environment variables:
      HYBRID_MEMORY_DIR=$HOME/.local/share/hybrid-memory/data
      HYBRID_MEMORY_OLLAMA_HOST=http://localhost:11434
      HYBRID_MEMORY_EMBED_MODEL=mxbai-embed-large
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --codex)
      add_selection codex
      shift
      ;;
    --opencode)
      add_selection opencode
      shift
      ;;
    --claude)
      add_selection claude
      shift
      ;;
    --all)
      add_selection codex
      add_selection opencode
      add_selection claude
      shift
      ;;
    --install-dir)
      [[ $# -ge 2 ]] || die "--install-dir requires a value"
      INSTALL_ROOT="$2"
      BACKEND_DIR="$INSTALL_ROOT/repo/mcp"
      REPO_DIR="$INSTALL_ROOT/repo"
      shift 2
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      die "unknown argument: $1"
      ;;
  esac
done

require_cmd git
require_cmd node
require_cmd npm

if [[ ${#SELECTIONS[@]} -eq 0 ]]; then
  prompt_integrations
fi

mkdir -p "$INSTALL_ROOT"

if [[ -d "$REPO_DIR/.git" ]]; then
  log "Updating existing install in $REPO_DIR"
  git -C "$REPO_DIR" pull --ff-only
else
  log "Cloning hybrid-memory into $REPO_DIR"
  git clone "$REPO_URL" "$REPO_DIR"
fi

mkdir -p "$HOME/.local/share/hybrid-memory/data"

log "Installing MCP backend dependencies"
npm --prefix "$BACKEND_DIR" install

for selection in "${SELECTIONS[@]:-}"; do
  case "$selection" in
    codex)
      copy_tree "$REPO_DIR/integrations/codex/hybrid-memory-ops" "$HOME/.codex/skills/hybrid-memory-ops"
      print_codex_instructions
      ;;
    opencode)
      copy_tree "$REPO_DIR/integrations/opencode/hybrid-memory-ops" "$HOME/.config/opencode/skills/hybrid-memory-ops"
      print_opencode_instructions
      ;;
    claude)
      copy_tree "$REPO_DIR/integrations/claude/hybrid-memory-ops" "$HOME/.claude/skills/hybrid-memory-ops"
      print_claude_instructions
      ;;
  esac
done

cat <<EOF

Backend installed in:
  $REPO_DIR

Data directory:
  $HOME/.local/share/hybrid-memory/data

Start command for MCP clients:
  node $BACKEND_DIR/mcp-server.js
EOF
