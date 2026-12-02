import express from "express";
import pg from "pg";

const port = Number(process.env.PORT || 8080);

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Tugboat caps an app at 2 connections, and a rolling update runs two pods.
  max: 1,
  connectionTimeoutMillis: 3000,
});
// Without a listener, an idle connection dropped by the database emits an error that crashes the process.
pool.on("error", () => {});

let schemaReady = false;

async function ensureSchema() {
  if (schemaReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id serial PRIMARY KEY,
      text text NOT NULL,
      created_at timestamptz DEFAULT now()
    )
  `);
  schemaReady = true;
}

const app = express();
app.use(express.json());

app.get("/api/health", async (req, res) => {
  let db = "ok";
  try {
    await pool.query("SELECT 1");
  } catch {
    db = "down";
  }
  res.json({ status: "ok", db });
});

app.get("/api/notes", async (req, res) => {
  await ensureSchema();
  const { rows } = await pool.query(
    "SELECT id, text, created_at FROM notes ORDER BY id DESC",
  );
  res.json(rows);
});

app.post("/api/notes", async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    res.status(400).json({ error: "text is required" });
    return;
  }
  await ensureSchema();
  const { rows } = await pool.query(
    "INSERT INTO notes (text) VALUES ($1) RETURNING id, text, created_at",
    [text],
  );
  res.status(201).json(rows[0]);
});

app.use((err, req, res, next) => {
  res.status(503).json({ error: "database unavailable" });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`backend listening on ${port}`);
});
