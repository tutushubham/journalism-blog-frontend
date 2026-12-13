// Local API server for `npm run dev:api`. Reads variables from a local .env file if present.
import { readFileSync, existsSync } from 'node:fs';
import { createApp } from './app.js';

if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !(match[1] in process.env)) process.env[match[1]] = match[2];
  }
}

const port = Number(process.env.PORT) || 5000;
createApp().listen(port, () => console.log(`API ready on http://localhost:${port}/api`));
