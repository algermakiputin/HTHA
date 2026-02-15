const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const DB_PATH = process.env.SQLITE_DB || path.join(DB_DIR, 'properties.sqlite');

const db = new sqlite3.Database(DB_PATH);

async function addProperty(prop) {
  const addressText = typeof prop.address === 'string' ? prop.address : JSON.stringify(prop.address || {});
  const addressJson = typeof prop.address === 'string' ? null : JSON.stringify(prop.address || {});
  const suburbFromAddress = typeof prop.address === 'string' ? null : (prop.address && prop.address.suburb ? prop.address.suburb : null);
  const suburb = prop.suburb ? prop.suburb : suburbFromAddress;
  const createdAt = new Date().toISOString();
    console.log('Adding property', { addressText, addressJson, suburb, salePrice: prop.salePrice, description: prop.description });
  const r = await run(
    `INSERT INTO properties (addressText, addressJson, suburb, salePrice, description, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
    [addressText, addressJson, suburb, prop.salePrice, prop.description || null, createdAt]
  );
  const id = r.lastID;
  const row = await get('SELECT * FROM properties WHERE id = ?', [id]);
  // normalize address
  const address = row.addressJson ? JSON.parse(row.addressJson) : row.addressText;
  return {
    id: row.id,
    address,
    salePrice: row.salePrice,
    description: row.description,
    createdAt: row.createdAt,
    suburb: row.suburb
  };
}

async function avgPriceForSuburb(suburb) {
  const row = await get('SELECT AVG(salePrice) as avg FROM properties WHERE LOWER(suburb) = LOWER(?)', [suburb]);
  if (!row || row.avg === null) return null;
  return Number(row.avg);
}

async function queryProperties({ suburb, limit = 20, offset = 0, sortBy = 'id', order = 'ASC' }) {
  const allowedSort = ['salePrice', 'createdAt', 'id'];
  if (!allowedSort.includes(sortBy)) sortBy = 'id';
  order = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  if (suburb) {
    const totalRow = await get('SELECT COUNT(*) as cnt FROM properties WHERE LOWER(suburb)=LOWER(?)', [suburb]);
    const total = totalRow ? totalRow.cnt : 0;
    const rows = await all(
      `SELECT * FROM properties WHERE LOWER(suburb)=LOWER(?) ORDER BY ${sortBy} ${order} LIMIT ? OFFSET ?`,
      [suburb, limit, offset]
    );
    return { rows, total };
  }

  const totalRow = await get('SELECT COUNT(*) as cnt FROM properties');
  const total = totalRow ? totalRow.cnt : 0;
  const rows = await all(
    `SELECT p.*, avg_by_suburb.avg as suburbAvg FROM properties p LEFT JOIN (SELECT suburb, AVG(salePrice) as avg FROM properties GROUP BY suburb) avg_by_suburb ON p.suburb = avg_by_suburb.suburb ORDER BY ${sortBy} ${order} LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  return { rows, total };
}

async function getPropertiesBySuburb(suburb) {
  const rows = await all('SELECT * FROM properties WHERE LOWER(suburb)=LOWER(?)', [suburb]);
  return rows.map(r => ({ id: r.id, address: r.addressJson ? JSON.parse(r.addressJson) : r.addressText, salePrice: r.salePrice, description: r.description, createdAt: r.createdAt }));
}

async function getAllProperties() {
  const rows = await all('SELECT * FROM properties');
  return rows.map(r => ({ id: r.id, address: r.addressJson ? JSON.parse(r.addressJson) : r.addressText, salePrice: r.salePrice, description: r.description, createdAt: r.createdAt }));
}

async function reset() {
  await run('DELETE FROM properties');
}

async function deleteProperty(id) {
  const row = await get('SELECT * FROM properties WHERE id = ?', [id]);
  if (!row) return null;
  await run('DELETE FROM properties WHERE id = ?', [id]);
  return { id: row.id, address: row.addressJson ? JSON.parse(row.addressJson) : row.addressText, salePrice: row.salePrice, description: row.description, createdAt: row.createdAt };
}

module.exports = { addProperty, getAllProperties, getPropertiesBySuburb, avgPriceForSuburb, queryProperties, reset, deleteProperty };

let ready = null;

async function init() {
  await new Promise((resolve, reject) => {
    db.run(
      `CREATE TABLE IF NOT EXISTS properties (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        addressText TEXT,
        addressJson TEXT,
        suburb TEXT,
        salePrice REAL,
        description TEXT,
        createdAt TEXT
      )`,
      err => (err ? reject(err) : resolve())
    );
  });
  await new Promise((resolve, reject) => {
    db.run('CREATE INDEX IF NOT EXISTS idx_suburb ON properties(suburb)', err => (err ? reject(err) : resolve()));
  });
}

ready = init().catch(err => {
  // eslint-disable-next-line no-console
  console.error('Failed initializing DB', err);
});

function run(sql, params = []) {
  return ready.then(() => new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  }));
}

function get(sql, params = []) {
  return ready.then(() => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  }));
}

function all(sql, params = []) {
  return ready.then(() => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  }));
}
