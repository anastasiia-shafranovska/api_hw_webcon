import path from 'node:path';
import fastify from 'fastify';
import fastifystatic from '@fastify/static';

const port = 3000;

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