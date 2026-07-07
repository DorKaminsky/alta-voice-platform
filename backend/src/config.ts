import dotenv from 'dotenv';
dotenv.config();

// ponytail: fail-fast pattern — crash at startup rather than at first API call
function required(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  anthropicApiKey: required('ANTHROPIC_API_KEY'),
  vapiPrivateKey: process.env.VAPI_PRIVATE_KEY ?? '',
  dbPath: process.env.DB_PATH ?? './alta.sqlite',
} as const;
