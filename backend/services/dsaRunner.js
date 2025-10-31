const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { makeTempFile, writeTemp, cleanup } = require('../utils/tempFS');
const { buildStdinHelpers, sanitizeStdout } = require('../utils/safe');

async function runDSA(code, inputStr = '', timeoutMs = 3000) {
  const helpers = buildStdinHelpers(inputStr);

  // Wrap user code safely
  const wrapped = `
"use strict";
${helpers}
// prevent accidental long timers
const setTimeout = undefined;
const setInterval = undefined;
const setImmediate = undefined;

${code}

`;

  // ✅ await required since makeTempFile is async
  const { filePath } = await makeTempFile('.js');
  writeTemp(filePath, wrapped);

  // ✅ Create a pseudo /dev/stdin for Windows/Linux support
  try {
    const tempDir = path.dirname(filePath);
    const devDir = path.join(tempDir, '..', 'dev');
    if (!fs.existsSync(devDir)) fs.mkdirSync(devDir, { recursive: true });
    fs.writeFileSync(path.join(devDir, 'stdin'), inputStr, 'utf8');
  } catch (err) {
    console.error('Error creating mock stdin:', err);
  }

  // ✅ Run user code safely in isolated Node process
  return await new Promise((resolve) => {
    const startedAt = Date.now();

    const child = spawn(process.execPath, [filePath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { NODE_OPTIONS: '--no-deprecation' },
      detached: false
    });

    let stdout = '';
    let stderr = '';
    let finished = false;

    const killTimer = setTimeout(() => {
      if (!finished) {
        finished = true;
        child.kill('SIGKILL');
        cleanup(filePath);
        resolve({
          ok: false,
          durationMs: Date.now() - startedAt,
          stdout: sanitizeStdout(stdout),
          stderr: 'Time limit exceeded.'
        });
      }
    }, timeoutMs);

    child.stdout.on('data', (d) => { stdout += String(d); });
    child.stderr.on('data', (d) => { stderr += String(d); });

    child.on('error', (err) => {
      clearTimeout(killTimer);
      if (finished) return;
      finished = true;
      cleanup(filePath);
      resolve({
        ok: false,
        durationMs: Date.now() - startedAt,
        stdout: sanitizeStdout(stdout),
        stderr: String(err)
      });
    });

    child.on('close', (code) => {
      clearTimeout(killTimer);
      if (finished) return;
      finished = true;
      cleanup(filePath);
      resolve({
        ok: code === 0,
        durationMs: Date.now() - startedAt,
        stdout: sanitizeStdout(stdout),
        stderr: sanitizeStdout(stderr)
      });
    });
  });
}

module.exports = { runDSA };
