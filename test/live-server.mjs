// Runs the app in live mode against the stand-in Sarvam, for browser tests. Not part of the product.
import { startFake } from './fake-sarvam.mjs';
const fake = await startFake();
Object.assign(process.env, {
  SARVAM_BASE_URL: fake.url,
  SARVAM_API_KEY: 'test-key',
  DAILY_CREDITS: '5000',
  COWORK_AGENT_ID: 'agent1',
  VOICE_AGENT_KEY: 'voice-key',
  VOICE_AGENT_ORG: 'o1',
  VOICE_AGENT_WORKSPACE: 'w1',
  VOICE_AGENT_APP: 'a1',
});
const { server } = await import('../server.mjs');
server.on('request', (req, res) => {
  if (req.url === '/__problems') {
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({ problems: fake.problems, calls: fake.seen.map((s) => s.path), call: fake.call }),
    );
  }
});
server.listen(4528, () => console.log('live test on 4528'));
