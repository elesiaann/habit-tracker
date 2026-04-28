const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

let db;

function getDb(dbPath) {
  if (db) return db;
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const adapter = new FileSync(dbPath);
  db = low(adapter);
  db.defaults({ habits: [] }).write();
  return db;
}

module.exports = { getDb };
