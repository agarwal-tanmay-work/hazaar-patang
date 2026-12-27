// Creates the wind agent on your Sarvam account and writes its id to .env. Run it once: npm run setup:cowork
import { readFileSync, writeFileSync } from 'node:fs';
import { createAgent, hasKey } from '../lib/sarvam.js';
import * as wind from '../agents/wind.js';

const file = new URL('../.env', import.meta.url);
try {
  process.loadEnvFile(file);
} catch {
  /* the check below explains what to do */
}

if (!hasKey()) {
  console.error('No SARVAM_API_KEY yet. Copy .env.example to .env and put your key in it.');
  process.exit(1);
}
if (process.env.COWORK_AGENT_ID && !process.argv.includes('--new')) {
  console.log(`Already set up: ${process.env.COWORK_AGENT_ID}. Add --new to make another one.`);
  process.exit(0);
}

const id = await createAgent(wind);
const old = readFileSync(file, 'utf8');
const line = `COWORK_AGENT_ID=${id}`;
writeFileSync(
  file,
  /^COWORK_AGENT_ID=.*$/m.test(old)
    ? old.replace(/^COWORK_AGENT_ID=.*$/m, line)
    : `${old.trimEnd()}\n${line}\n`,
);
console.log(`The wind agent is live: ${id}\nSaved to .env. Restart the server to use it.`);
