const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());          // frontend vera port-la irundhaalum call panna allow
app.use(express.json());

// DATABASE_URL irundha Postgres (RDS) use pannum, illa na memory-la store pannum
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    })
  : null;

let memoryNotes = [];

async function init() {
  if (pool) {
    await pool.query(
      "CREATE TABLE IF NOT EXISTS notes (id SERIAL PRIMARY KEY, text TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now())"
    );
    console.log("Connected to Postgres");
  } else {
    console.log("No DATABASE_URL, using in-memory storage");
  }
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", storage: pool ? "postgres" : "memory" });
});

app.get("/api/notes", async (req, res) => {
  try {
    if (pool) {
      const { rows } = await pool.query("SELECT * FROM notes ORDER BY id DESC");
      return res.json(rows);
    }
    res.json([...memoryNotes].reverse());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/notes", async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ error: "text is required" });
  try {
    if (pool) {
      const { rows } = await pool.query(
        "INSERT INTO notes (text) VALUES ($1) RETURNING *", [text]
      );
      return res.status(201).json(rows[0]);
    }
    const note = { id: memoryNotes.length + 1, text, created_at: new Date().toISOString() };
    memoryNotes.push(note);
    res.status(201).json(note);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
init()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((e) => { console.error("Startup failed:", e.message); process.exit(1); });
