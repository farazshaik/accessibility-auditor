require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { scanUrl } = require('./scanner');

const app = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST']
}));
app.use(express.json());

// ── Helpers ───────────────────────────────────────────────────────────────────
function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Main audit endpoint
app.post('/api/audit', async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required.' });
  }

  const normalised = url.startsWith('http') ? url : `https://${url}`;

  if (!isValidUrl(normalised)) {
    return res.status(400).json({ error: 'Please provide a valid URL (e.g. https://example.com).' });
  }

  console.log(`[audit] Scanning: ${normalised}`);

  try {
    const result = await scanUrl(normalised);
    console.log(`[audit] Done. Found ${result.summary.total} violations.`);
    res.json(result);
  } catch (err) {
    console.error(`[audit] Error scanning ${normalised}:`, err.message);

    if (err.message.includes('timeout')) {
      return res.status(408).json({ error: 'The page took too long to load. Try a different URL.' });
    }
    if (err.message.includes('net::ERR')) {
      return res.status(422).json({ error: 'Could not reach that URL. Make sure it is publicly accessible.' });
    }

    res.status(500).json({ error: 'Scan failed. Please try again.' });
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Accessibility Auditor API running on port ${PORT}`);
});
