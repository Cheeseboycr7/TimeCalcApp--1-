// Uses the legacy synchronous expo-sqlite API (openDatabase)
// Compatible with expo-sqlite ~11.x / ~12.x (Expo SDK 48–50)
import * as SQLite from 'expo-sqlite';

// ── Open & initialise ─────────────────────────────────────────

const db = SQLite.openDatabase('timecalc.db');

// Promisify a single transaction
const tx = (sql, args = []) =>
  new Promise((resolve, reject) => {
    db.transaction(
      (t) => {
        t.executeSql(
          sql,
          args,
          (_, result) => resolve(result),
          (_, err) => { reject(err); return true; }
        );
      },
      (err) => reject(err)
    );
  });

// Run multiple SQL statements in one transaction
const txBatch = (statements) =>
  new Promise((resolve, reject) => {
    db.transaction(
      (t) => {
        statements.forEach(({ sql, args = [] }) => {
          t.executeSql(sql, args, () => {}, (_, err) => { reject(err); return true; });
        });
      },
      (err) => reject(err),
      () => resolve()
    );
  });

export const initDatabase = () =>
  txBatch([
    {
      sql: `CREATE TABLE IF NOT EXISTS calculations (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        type       TEXT NOT NULL,
        input1     TEXT NOT NULL,
        input2     TEXT,
        operation  TEXT,
        result     TEXT NOT NULL,
        label      TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS saved_times (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        label      TEXT NOT NULL,
        time_value TEXT NOT NULL,
        category   TEXT DEFAULT 'general',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
    },
  ]);

// ── Calculations ──────────────────────────────────────────────

export const saveCalculation = async ({ type, input1, input2, operation, result, label }) => {
  await tx(
    `INSERT INTO calculations (type, input1, input2, operation, result, label)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      type,
      String(input1),
      input2 ? String(input2) : null,
      operation || null,
      String(result),
      label || null,
    ]
  );
};

export const getCalculationHistory = async (limit = 50) => {
  const result = await tx(
    `SELECT * FROM calculations ORDER BY created_at DESC LIMIT ?`,
    [limit]
  );
  // Convert SQLResultSetRowList to a plain array
  const rows = [];
  for (let i = 0; i < result.rows.length; i++) {
    rows.push(result.rows.item(i));
  }
  return rows;
};

export const deleteCalculation = async (id) => {
  await tx(`DELETE FROM calculations WHERE id = ?`, [id]);
};

export const clearAllCalculations = async () => {
  await tx(`DELETE FROM calculations`);
};

// ── Saved Times ───────────────────────────────────────────────

export const saveTime = async ({ label, time_value, category }) => {
  await tx(
    `INSERT INTO saved_times (label, time_value, category) VALUES (?, ?, ?)`,
    [label, time_value, category || 'general']
  );
};

export const getSavedTimes = async () => {
  const result = await tx(`SELECT * FROM saved_times ORDER BY created_at DESC`);
  const rows = [];
  for (let i = 0; i < result.rows.length; i++) {
    rows.push(result.rows.item(i));
  }
  return rows;
};

export const deleteSavedTime = async (id) => {
  await tx(`DELETE FROM saved_times WHERE id = ?`, [id]);
};
