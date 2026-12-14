/**
 * netlify/functions/verify-pin.js
 *
 * Server-side host dashboard PIN verification.
 *
 * The expected PIN is read exclusively from the HOST_DASHBOARD_PIN
 * environment variable (set in Netlify: Site settings -> Build &
 * deploy -> Environment variables). It is NEVER bundled into the
 * browser code, so it cannot be leaked by viewing page source.
 *
 * Deploy with Netlify Functions. Endpoint:
 *   POST /.netlify/functions/verify-pin   { "pin": "..." }
 *
 * Success (200): sets an HttpOnly session cookie and returns { ok: true }.
 * Failure (401): returns { error, attemptsRemaining, locked }.
 * Lockout (429): returned after MAX_FAILURES failures within LOCKOUT_WINDOW.
 */

const crypto = require('crypto');

const MAX_FAILURES = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// In-memory attempt tracker (resets on function cold start).
// Defense in depth; works alongside client-side lockout.
const attempts = new Map(); // ip -> { count, firstFailureAt }

function clientIp(event) {
  return (
    event.headers['x-nf-client-connection-ip'] ||
    event.headers['x-forwarded-for'] ||
    event.headers['x-real-ip'] ||
    'unknown'
  );
}

function recordFailure(ip) {
  const now = Date.now();
  let entry = attempts.get(ip);
  if (!entry || now - entry.firstFailureAt > LOCKOUT_WINDOW_MS) {
    entry = { count: 1, firstFailureAt: now };
  } else {
    entry.count += 1;
  }
  attempts.set(ip, entry);
  return entry;
}

function isLocked(ip) {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (entry.count >= MAX_FAILURES) {
    if (Date.now() - entry.firstFailureAt < LOCKOUT_WINDOW_MS) return true;
    attempts.delete(ip);
    return false;
  }
  return false;
}

function clearSessionCookie() {
  return 'host_dashboard_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax';
}

function setSessionCookie(token) {
  return `host_dashboard_session=${token}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

function sha256Buffer(str) {
  return crypto.createHash('sha256').update(str).digest();
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const ip = clientIp(event);
  if (isLocked(ip)) {
    return {
      statusCode: 429,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Too many failed attempts. Please try again later.',
        locked: true,
      }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (_err) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid request body' }),
    };
  }

  const pin = String(body.pin || '').trim();
  const expectedPin = process.env.HOST_DASHBOARD_PIN;

  if (!expectedPin) {
    // Misconfiguration: fail closed. Never reveal that no PIN is set.
    console.error('HOST_DASHBOARD_PIN environment variable is not configured');
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Dashboard is not configured on the server' }),
    };
  }

  // Constant-time comparison of SHA-256 digests to avoid timing leaks.
  const providedHash = sha256Buffer(pin);
  const expectedHash = sha256Buffer(expectedPin);
  const match = crypto.timingSafeEqual(providedHash, expectedHash);

  if (!match) {
    const entry = recordFailure(ip);
    const remaining = Math.max(0, MAX_FAILURES - entry.count);
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Incorrect PIN. Please try again.',
        attemptsRemaining: remaining,
        locked: entry.count >= MAX_FAILURES,
      }),
    };
  }

  // Success: clear failure record and issue an HttpOnly session cookie.
  attempts.delete(ip);
  const token = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': setSessionCookie(token),
    },
    body: JSON.stringify({ ok: true, message: 'Dashboard unlocked' }),
  };
};
