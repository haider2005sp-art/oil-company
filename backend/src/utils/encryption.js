// ============================================================
// AES-256-GCM encryption for sensitive secrets (e.g. AI API Key)
// The key never leaves the backend and is never sent to the frontend.
// ============================================================
const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';

// APP_SECRET_KEY must be a 32-byte (64 hex chars) secret set in .env
// Generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
function getKey() {
  const secret = process.env.APP_SECRET_KEY;
  if (!secret || secret.length !== 64) {
    throw new Error('APP_SECRET_KEY must be set in .env as a 64-char hex string (32 bytes).');
  }
  return Buffer.from(secret, 'hex');
}

function encrypt(plainText) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // store as iv:authTag:ciphertext (all hex)
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decrypt(payload) {
  const [ivHex, authTagHex, dataHex] = payload.split(':');
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

// Returns a masked version for display in the admin UI, e.g. sk-ant-****************xyz9
function mask(plainText) {
  if (!plainText || plainText.length < 8) return '••••••••';
  return `${plainText.slice(0, 6)}${'•'.repeat(10)}${plainText.slice(-4)}`;
}

module.exports = { encrypt, decrypt, mask };
