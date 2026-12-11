import path from 'node:path';
import fastify from 'fastify';
import fastifystatic from '@fastify/static';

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

try {
  await app.listen({ port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}