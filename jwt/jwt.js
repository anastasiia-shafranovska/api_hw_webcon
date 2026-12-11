import crypto from 'node:crypto';

export const tokenlifetime = 15 * 60;


function tobase64url(text) {
  return Buffer.from(text).toString('base64url');
}

function frombase64url(text) {
  return Buffer.from(text, 'base64url').toString();
}

function createsignature(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

function safeequal(first, second) {
  const firstbuffer = Buffer.from(first);
  const secondbuffer = Buffer.from(second);

  if (firstbuffer.length !== secondbuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(firstbuffer, secondbuffer);
}


export function signtoken(payload, secret) {
  const header = { alg: 'HS256', typ: 'JWT' };

  const encodedheader = tobase64url(JSON.stringify(header));
  const encodedpayload = tobase64url(JSON.stringify(payload));
  const signature = createsignature(`${encodedheader}.${encodedpayload}`, secret);

  return `${encodedheader}.${encodedpayload}.${signature}`;
}

export function createtoken(login, secret, nowinseconds) {
  const payload = {
    login: login,
    iat: nowinseconds,
    exp: nowinseconds + tokenlifetime,
  };

  return signtoken(payload, secret);
}

export function verifytoken(token, secret, nowinseconds) {
  if (typeof token !== 'string') {
    return { valid: false, error: 'Malformed token' };
  }

  const parts = token.split('.');

  if (parts.length !== 3) {
    return { valid: false, error: 'Malformed token' };
  }

  const [encodedheader, encodedpayload, signature] = parts;

  let header;
  let payload;

  try {
    header = JSON.parse(frombase64url(encodedheader));
    payload = JSON.parse(frombase64url(encodedpayload));
  } catch {
    return { valid: false, error: 'Malformed token' };
  }

  if (!header || header.alg !== 'HS256') {
    return { valid: false, error: 'Malformed token' };
  }

  const expectedsignature = createsignature(`${encodedheader}.${encodedpayload}`, secret);

  if (!safeequal(signature, expectedsignature)) {
    return { valid: false, error: 'Invalid signature' };
  }

  if (!payload || typeof payload.exp !== 'number') {
    return { valid: false, error: 'Malformed token' };
  }

  if (payload.exp <= nowinseconds) {
    return { valid: false, error: 'Token expired' };
  }

  return { valid: true, payload: payload };
}