import { verifytoken } from '../jwt/jwt.js';

function unauthorized(reply, message) {
  return reply.code(401).send({ error: 'Unauthorized', message: message });
}

export function createauthhook(secret) {
  return async function authhook(request, reply) {
    const header = request.headers.authorization;

    if (!header) {
      return unauthorized(reply, 'Missing Authorization header');
    }

    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return unauthorized(reply, 'Authorization header must be: Bearer <token>');
    }

    const now = Math.floor(Date.now() / 1000);
    const result = verifytoken(token, secret, now);

    if (!result.valid) {
      return unauthorized(reply, result.error);
    }
  };
}