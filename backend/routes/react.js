const express = require('express');
const router = express.Router();
const Run = require('../models/Run');
const { compileOnly, renderToHTML } = require('../services/reactRunner');

/**
 * POST /api/react/compile
 * Body: { code: string }
 * Returns: { compiled, map }
 */
router.post('/compile', async (req, res) => {
  const code = String(req.body.code || '');
  if (!code) return res.status(400).json({ error: 'code is required' });

  const t0 = Date.now();
  try {
    const compiled = await compileOnly(code);

    const doc = await Run.create({
      mode: 'react-compile',
      code,
      transform: { type: 'babel', presets: ['env', 'react'] },
      output: compiled.code,
      durationMs: Date.now() - t0
    });

    res.json({
      id: doc._id,
      compiled: compiled.code,
      map: compiled.map,
      durationMs: doc.durationMs
    });
  } catch (err) {
    const doc = await Run.create({
      mode: 'react-compile',
      code,
      error: String(err),
      durationMs: Date.now() - t0
    });
    res.status(400).json({ id: doc._id, error: String(err) });
  }
});

/**
 * POST /api/react/ssr
 * Body: { code: string, props?: object }
 * Returns: { html, compiled }
 */
router.post('/ssr', async (req, res) => {
  const code = String(req.body.code || '');
  const props = req.body.props || {};
  if (!code) return res.status(400).json({ error: 'code is required' });

  const t0 = Date.now();
  try {
    const { html, compiled } = await renderToHTML(code, props);
    const doc = await Run.create({
      mode: 'react-ssr',
      code,
      transform: { type: 'babel+vm+react-dom/server' },
      output: html,
      durationMs: Date.now() - t0
    });
    res.json({ id: doc._id, html, compiled, durationMs: doc.durationMs });
  } catch (err) {
    const doc = await Run.create({
      mode: 'react-ssr',
      code,
      error: String(err),
      durationMs: Date.now() - t0
    });
    res.status(400).json({ id: doc._id, error: String(err) });
  }
});

module.exports = router;
