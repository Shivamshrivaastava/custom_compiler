const fs = require('fs');
const path = require('path');

const TMP_ROOT = path.join(__dirname, '..', '.tmp');

async function getUUID() {
  const { v4: uuidv4 } = await import('uuid');
  return uuidv4();
}

function ensureTmpRoot() {
  if (!fs.existsSync(TMP_ROOT)) fs.mkdirSync(TMP_ROOT);
}

async function makeTempFile(ext = '.js') {
  ensureTmpRoot();
  const id = await getUUID();
  const filePath = path.join(TMP_ROOT, `${id}${ext}`);
  return { id, filePath };
}

function writeTemp(filePath, content) {
  fs.writeFileSync(filePath, content, 'utf8');
}

function cleanup(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {}
}

module.exports = { makeTempFile, writeTemp, cleanup };
