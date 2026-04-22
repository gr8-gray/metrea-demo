const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { scrapeAll } = require('./scrapers/index');

const CREDS_PATH = path.join(__dirname, 'data', 'credentials.json');

function loadCredentials() {
  try { return JSON.parse(fs.readFileSync(CREDS_PATH, 'utf8')); } catch { return {}; }
}

function saveCredentials(creds) {
  fs.writeFileSync(CREDS_PATH, JSON.stringify(creds, null, 2));
}

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/aircraft', (req, res) => {
  const data = require('./data/aircraft.json');
  res.json(data);
});

app.get('/api/credentials', (req, res) => {
  const creds = loadCredentials();
  // Mask passwords before sending to browser
  const masked = {};
  for (const [vendor, c] of Object.entries(creds)) {
    masked[vendor] = { email: c.email || '', hasPassword: !!(c.password) };
  }
  res.json(masked);
});

app.post('/api/credentials', (req, res) => {
  const incoming = req.body;
  const current = loadCredentials();
  for (const [vendor, c] of Object.entries(incoming)) {
    if (!current[vendor]) current[vendor] = {};
    if (c.email !== undefined) current[vendor].email = c.email;
    // Only update password if a non-empty value was sent
    if (c.password) current[vendor].password = c.password;
  }
  saveCredentials(current);
  res.json({ ok: true });
});

app.post('/api/scrape', async (req, res) => {
  const { partNumber } = req.body;
  if (!partNumber || !partNumber.trim()) {
    return res.status(400).json({ error: 'Part number required' });
  }

  try {
    const credentials = loadCredentials();
    const results = await scrapeAll(partNumber.trim().toUpperCase(), credentials);
    res.json({ partNumber: partNumber.trim().toUpperCase(), results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log('');
  console.log('  Metron Matrix — Metrea Demo');
  console.log('  ================================');
  console.log(`  Running at http://localhost:${PORT}`);
  console.log('');
  console.log('  Status Board  ->  http://localhost:3001/status-board.html');
  console.log('  Parts Lookup  ->  http://localhost:3001/scraper.html');
  console.log('');

  // Auto-open browser
  const { exec } = require('child_process');
  exec(`start http://localhost:${PORT}`);
});
