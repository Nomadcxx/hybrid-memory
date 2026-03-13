#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import Database from "better-sqlite3";
import * as lancedb from "@lancedb/lancedb";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOME_DIR = process.env.HOME || process.env.USERPROFILE || __dirname;
const DATA_DIR =
  process.env.HYBRID_MEMORY_DIR ||
  process.env.OPENCODE_MEMORY_DIR ||
  path.join(HOME_DIR, ".local", "share", "hybrid-memory", "data");
const SQLITE_PATH = path.join(DATA_DIR, "memory.db");
const LANCEDB_PATH = path.join(DATA_DIR, "lancedb");
const OLLAMA_HOST =
  process.env.HYBRID_MEMORY_OLLAMA_HOST ||
  process.env.OLLAMA_HOST ||
  "http://localhost:11434";
const EMBED_MODEL =
  process.env.HYBRID_MEMORY_EMBED_MODEL ||
  process.env.OLLAMA_EMBED_MODEL ||
  "mxbai-embed-large";

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(LANCEDB_PATH, { recursive: true });

const db = new Database(SQLITE_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS memories (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    category TEXT DEFAULT 'general',
    entity TEXT,
    key TEXT,
    value TEXT,
    importance TEXT DEFAULT 'active',
    ttl_days INTEGER DEFAULT 14,
    status TEXT DEFAULT 'active',
    area TEXT,
    source TEXT,
    suggested_action TEXT,
    first_seen TEXT DEFAULT (datetime('now')),
    last_seen TEXT DEFAULT (datetime('now')),
    recurrence_count INTEGER DEFAULT 1,
    see_also TEXT,
    confidence REAL DEFAULT 1.0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE VIRTUAL TABLE IF NOT EXISTS memories_fts USING fts5(
    text, category, entity, key, value, area, source, suggested_action,
    content='memories',
    content_rowid='rowid'
  );

  CREATE TRIGGER IF NOT EXISTS memories_ai AFTER INSERT ON memories BEGIN
    INSERT INTO memories_fts(rowid, text, category, entity, key, value, area, source, suggested_action)
    VALUES (NEW.rowid, NEW.text, NEW.category, NEW.entity, NEW.key, NEW.value, NEW.area, NEW.source, NEW.suggested_action);
  END;

  CREATE TRIGGER IF NOT EXISTS memories_ad AFTER DELETE ON memories BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, text, category, entity, key, value, area, source, suggested_action)
    VALUES ('delete', OLD.rowid, OLD.text, OLD.category, OLD.entity, OLD.key, OLD.value, OLD.area, OLD.source, OLD.suggested_action);
  END;

  CREATE TRIGGER IF NOT EXISTS memories_au AFTER UPDATE ON memories BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, text, category, entity, key, value, area, source, suggested_action)
    VALUES ('delete', OLD.rowid, OLD.text, OLD.category, OLD.entity, OLD.key, OLD.value, OLD.area, OLD.source, OLD.suggested_action);
    INSERT INTO memories_fts(rowid, text, category, entity, key, value, area, source, suggested_action)
    VALUES (NEW.rowid, NEW.text, NEW.category, NEW.entity, NEW.key, NEW.value, NEW.area, NEW.source, NEW.suggested_action);
  END;

  CREATE INDEX IF NOT EXISTS idx_memories_category ON memories(category);
  CREATE INDEX IF NOT EXISTS idx_memories_entity_key ON memories(entity, key);
  CREATE INDEX IF NOT EXISTS idx_memories_importance ON memories(importance);
  CREATE INDEX IF NOT EXISTS idx_memories_status ON memories(status);
`);

let lanceDb = null;
let vectorTable = null;

async function initLanceDB() {
  if (!lanceDb) {
    lanceDb = await lancedb.connect(LANCEDB_PATH);
    const tables = await lanceDb.tableNames();
    if (!tables.includes("memories")) {
      const dummy = await getEmbedding("initialization placeholder");
      vectorTable = await lanceDb.createTable("memories", [
        { id: "__init__", text: "initialization", vector: dummy }
      ]);
    } else {
      vectorTable = await lanceDb.openTable("memories");
    }
  }
  return vectorTable;
}

async function getEmbedding(text) {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBED_MODEL, prompt: text })
    });
    if (!response.ok) {
      throw new Error(`Embedding endpoint returned ${response.status}`);
    }
    const data = await response.json();
    return data.embedding;
  } catch (error) {
    console.error(`Embedding error: ${error.message}`);
    console.error(
      "Semantic retrieval is degraded: falling back to a zero vector because no embedding was produced."
    );
    return new Array(1024).fill(0);
  }
}

function generateId(prefix = "MEM") {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${date}-${random}`;
}

const TTL_MAP = {
  permanent: -1,
  stable: 90,
  active: 14,
  session: 1,
  checkpoint: 0.17
};

async function storeMemory(text, metadata = {}) {
  const id = generateId(metadata.prefix || "MEM");
  const importance = metadata.importance || "active";
  const ttl = TTL_MAP[importance] ?? 14;

  if (metadata.entity && metadata.key) {
    const existing = db
      .prepare("SELECT id, recurrence_count FROM memories WHERE entity = ? AND key = ?")
      .get(metadata.entity, metadata.key);

    if (existing) {
      db.prepare(`
        UPDATE memories
        SET text = ?,
            last_seen = datetime('now'),
            recurrence_count = recurrence_count + 1,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(text, existing.id);

      const table = await initLanceDB();
      const vector = await getEmbedding(text);
      await table.update({ vector }, `id = '${existing.id}'`);

      return {
        id: existing.id,
        action: "updated",
        recurrence: existing.recurrence_count + 1
      };
    }
  }

  db.prepare(`
    INSERT INTO memories (id, text, category, entity, key, value, importance, ttl_days, status, area, source, suggested_action, confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    text,
    metadata.category || "general",
    metadata.entity || null,
    metadata.key || null,
    metadata.value || null,
    importance,
    ttl,
    metadata.status || "active",
    metadata.area || null,
    metadata.source || null,
    metadata.suggested_action || null,
    metadata.confidence || 1.0
  );

  const table = await initLanceDB();
  const vector = await getEmbedding(text);
  await table.add([{ id, text, vector }]);

  return { id, action: "created" };
}

function searchFTS(query, limit = 10) {
  return db
    .prepare(`
      SELECT m.*, bm25(memories_fts) AS score
      FROM memories m
      JOIN memories_fts ON m.rowid = memories_fts.rowid
      WHERE memories_fts MATCH ?
      ORDER BY score
      LIMIT ?
    `)
    .all(query, limit);
}

async function searchSemantic(query, limit = 10) {
  const table = await initLanceDB();
  const vector = await getEmbedding(query);
  const results = await table.search(vector).limit(limit).toArray();
  return results
    .map((result) => {
      const metadata = db.prepare("SELECT * FROM memories WHERE id = ?").get(result.id);
      return { ...metadata, distance: result._distance };
    })
    .filter((result) => result && result.id !== "__init__");
}

function getStats() {
  const total = db.prepare("SELECT COUNT(*) AS count FROM memories").get();
  const byImportance = db
    .prepare("SELECT importance, COUNT(*) AS count FROM memories GROUP BY importance")
    .all();
  const byCategory = db
    .prepare("SELECT category, COUNT(*) AS count FROM memories GROUP BY category ORDER BY count DESC LIMIT 10")
    .all();
  const byStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM memories GROUP BY status")
    .all();
  return { total: total.count, byImportance, byCategory, byStatus };
}

function cleanup(dryRun = false) {
  const expired = db
    .prepare(`
      SELECT id, text, importance, ttl_days, created_at
      FROM memories
      WHERE ttl_days > 0
        AND datetime(created_at, '+' || ttl_days || ' days') < datetime('now')
    `)
    .all();

  if (!dryRun && expired.length > 0) {
    const ids = expired.map((item) => item.id);
    db.prepare(`DELETE FROM memories WHERE id IN (${ids.map(() => "?").join(",")})`).run(...ids);
  }

  return {
    count: expired.length,
    dryRun,
    items: expired.slice(0, 10)
  };
}

const server = new McpServer({
  name: "hybrid-memory",
  version: "1.0.0"
});

server.tool(
  "memory_store",
  "Store a durable memory with optional metadata.",
  {
    text: z.string().describe("The memory text to store"),
    category: z.string().optional().describe("Category such as decision, pattern, preference, context, or general"),
    importance: z.string().optional().describe("Importance such as permanent, stable, active, session, or checkpoint"),
    entity: z.string().optional().describe("Entity this relates to"),
    key: z.string().optional().describe("Unique key for deduplication"),
    area: z.string().optional().describe("Area or domain"),
    source: z.string().optional().describe("Where this memory came from"),
    suggested_action: z.string().optional().describe("Recommended next action")
  },
  async ({ text, category, importance, entity, key, area, source, suggested_action }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await storeMemory(text, { category, importance, entity, key, area, source, suggested_action }),
          null,
          2
        )
      }
    ]
  })
);

server.tool(
  "memory_search",
  "Search stored memories with SQLite FTS5.",
  {
    query: z.string().describe("Search query"),
    limit: z.number().optional().default(10).describe("Maximum number of results")
  },
  async ({ query, limit }) => ({
    content: [{ type: "text", text: JSON.stringify(searchFTS(query, limit), null, 2) }]
  })
);

server.tool(
  "memory_semantic",
  "Search stored memories with semantic vector similarity.",
  {
    query: z.string().describe("Natural language query"),
    limit: z.number().optional().default(10).describe("Maximum number of results")
  },
  async ({ query, limit }) => ({
    content: [{ type: "text", text: JSON.stringify(await searchSemantic(query, limit), null, 2) }]
  })
);

server.tool(
  "memory_stats",
  "Get summary statistics for the memory store.",
  {},
  async () => ({
    content: [{ type: "text", text: JSON.stringify(getStats(), null, 2) }]
  })
);

server.tool(
  "memory_cleanup",
  "Remove expired memories based on TTL.",
  {
    dry_run: z.boolean().optional().default(true).describe("If true, only report what would be removed")
  },
  async ({ dry_run }) => ({
    content: [{ type: "text", text: JSON.stringify(cleanup(dry_run), null, 2) }]
  })
);

server.tool(
  "memory_get",
  "Get a specific memory by ID.",
  {
    id: z.string().describe("Memory ID")
  },
  async ({ id }) => ({
    content: [{ type: "text", text: JSON.stringify(db.prepare("SELECT * FROM memories WHERE id = ?").get(id), null, 2) }]
  })
);

server.tool(
  "memory_delete",
  "Delete a memory by ID.",
  {
    id: z.string().describe("Memory ID to delete")
  },
  async ({ id }) => {
    const result = db.prepare("DELETE FROM memories WHERE id = ?").run(id);
    return {
      content: [{ type: "text", text: JSON.stringify({ deleted: result.changes > 0, id }, null, 2) }]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("hybrid-memory MCP server started");
