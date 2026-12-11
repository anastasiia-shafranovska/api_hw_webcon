import path from 'node:path';
import fastify from 'fastify';
import fastifystatic from '@fastify/static';
import { createtoken } from './jwt/jwt.js';
import { createauthhook } from './hook/authhook.js';
import { fetchfromapi } from './gateway/gateway.js';

const requiredvars = ['PORT', 'AUTH_LOGIN', 'AUTH_PASSWORD', 'JWT_SECRET', 'API_URL'];

for (const name of requiredvars) {
  if (!process.env[name]) {
    console.error(`Missing ${name} in .env file`);
    process.exit(1);
  }
}

const port = Number(process.env.PORT);

const app = fastify({ logger: true });

app.register(fastifystatic, {
  root: path.join(import.meta.dirname, 'public'),
});

app.post('/auth', async (request, reply) => {
  const body = request.body ?? {};
  const login = body.login;
  const password = body.password;

  const correctlogin = login === process.env.AUTH_LOGIN;
  const correctpassword = password === process.env.AUTH_PASSWORD;

  if (!correctlogin || !correctpassword) {
    return reply.code(401).send({ error: 'Unauthorized', message: 'Invalid login or password' });
  }

  const now = Math.floor(Date.now() / 1000);
  const token = createtoken(login, process.env.JWT_SECRET, now);

  return { token: token };
});

app.register(async function apiroutes(api) {
  api.addHook('onRequest', createauthhook(process.env.JWT_SECRET));

  api.get('/products', async (request, reply) => {
    const result = await fetchfromapi(process.env.API_URL, '/api/products', request.query);
    return reply.code(result.statuscode).send(result.body);
  });

  api.all('/*', async (request, reply) => {
    return reply.code(404).send({ error: 'Not Found', message: 'No such API route' });
  });
}, { prefix: '/api' });

try {
  await app.listen({ port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}