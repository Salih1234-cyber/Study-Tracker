const requiredVars = ['MONGODB_URI'];
const missing = requiredVars.filter((key) => !process.env[key] || !String(process.env[key]).trim());

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const parsedPort = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(parsedPort) || parsedPort <= 0) {
  console.error('Invalid PORT value: must be a positive integer');
  process.exit(1);
}

const config = Object.freeze({
  mongodbUri: process.env.MONGODB_URI.trim(),
  port: parsedPort,
  nodeEnv: (process.env.NODE_ENV ?? 'development').trim(),
});

export default config;