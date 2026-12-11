import { buildapp } from './app/app.js';

const requiredvars = ['PORT', 'AUTH_LOGIN', 'AUTH_PASSWORD', 'JWT_SECRET', 'API_URL'];

for (const name of requiredvars) {
  if (!process.env[name]) {
    console.error(`Missing ${name} in .env file`);
    process.exit(1);
  }
}

const app = buildapp({
  login: process.env.AUTH_LOGIN,
  password: process.env.AUTH_PASSWORD,
  secret: process.env.JWT_SECRET,
  apiurl: process.env.API_URL,
  logger: true,
});

const port = Number(process.env.PORT);

try {
  await app.listen({ port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}