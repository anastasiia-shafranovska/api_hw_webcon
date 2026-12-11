import path from 'node:path';
import fastify from 'fastify';
import fastifystatic from '@fastify/static';
import { createtoken } from '../jwt/jwt.js';
import { createauthhook } from '../hook/authhook.js';
import { fetchfromapi } from '../gateway/gateway.js';

export function buildapp(config) {
  const app = fastify({ logger: config.logger });

  app.register(fastifystatic, {
    root: path.join(import.meta.dirname, '..', 'public'),
  });

  app.post('/auth', async (request, reply) => {
    const body = request.body ?? {};
    const login = body.login;
    const password = body.password;

    const correctlogin = login === config.login;
    const correctpassword = password === config.password;

    if (!correctlogin || !correctpassword) {
      return reply.code(401).send({ error: 'Unauthorized', message: 'Invalid login or password' });
    }

    const now = Math.floor(Date.now() / 1000);
    const token = createtoken(login, config.secret, now);

    return { token: token };
  });

  app.register(async function apiroutes(api) {
    api.addHook('onRequest', createauthhook(config.secret));

    api.get('/products', async (request, reply) => {
      const result = await fetchfromapi(config.apiurl, '/api/products', request.query);
      return reply.code(result.statuscode).send(result.body);
    });

    api.all('/*', async (request, reply) => {
      return reply.code(404).send({ error: 'Not Found', message: 'No such API route' });
    });
  }, { prefix: '/api' });

  return app;
}