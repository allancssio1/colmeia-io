import { defineConfig } from 'drizzle-kit'
import { env } from './src/env/index'

if (!env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required')
}

export default defineConfig({
  dialect: 'postgresql',
  dbCredentials: {
    url: env.DATABASE_URL,
  },
  out: './drizzle',
  schema: './src/database/schema.ts',
})
