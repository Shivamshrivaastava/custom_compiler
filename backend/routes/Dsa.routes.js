const express = require('express');
const router = express.Router();
const Run = require('../models/Run');
const { runDSA } = require('../services/dsaRunner');

/**
 * POST /api/dsa/run
 * Body: { code: string, input?: string, timeoutMs?: number }
 * Returns: { stdout, stderr, ok, durationMs }
 */
router.post('/run', async (req, res) => {
  const code = String(req.body.code || '');
  const input = String(req.body.input || '');
  const timeoutMs = Math.max(500, Math.min(Number(req.body.timeoutMs || 3000), 10000));

  if (!code) return res.status(400).json({ error: 'code is required' });

  const t0 = Date.now();
  try {
    const result = await runDSA(code, input, timeoutMs);

    const doc = await Run.create({
      mode: 'dsa-run',
      code,
      input,
      output: result.stdout,
      error: result.stderr,
      durationMs: result.durationMs
    });

    res.json({
      id: doc._id,
      ok: result.ok,
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs: result.durationMs
    });
  } catch (err) {
    const doc = await Run.create({
      mode: 'dsa-run',
      code,
      input,
      error: String(err),
      durationMs: Date.now() - t0
    });
    res.status(500).json({ id: doc._id, error: String(err) });
  }
});

/**
 * GET /api/dsa/history?limit=20
 * Returns recent DSA runs (most recent first)
 */
router.get('/history', async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 20), 100);
  const rows = await Run.find({ mode: 'dsa-run' }).sort({ createdAt: -1 }).limit(limit).lean();
  res.json(rows);
});

module.exports = router;
