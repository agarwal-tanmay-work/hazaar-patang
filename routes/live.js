// The hard version of the call: Sarvam Voice Agents, both sides talking at once.
// The browser asks here for a one-time link. The key and the agent's address stay on the server.
import { api, charge, say, UserError } from '../lib/http.js';
import { callLink } from '../lib/sarvam.js';

const COST = 7; // two minutes at ₹3.50 a minute, the most a live call can run

export function callIds() {
  const { VOICE_AGENT_ORG: org, VOICE_AGENT_WORKSPACE: workspace, VOICE_AGENT_APP: app } = process.env;
  return process.env.VOICE_AGENT_KEY && org && workspace && app ? { org, workspace, app } : null;
}

export default api(
  async (_, req) => {
    const ids = callIds();
    if (!ids) throw say(503, 'not_set_up');
    if (!['same-origin', undefined].includes(req.headers['sec-fetch-site'])) {
      throw new UserError(403, 'bad_request', 'Live calls only work from the app itself.');
    }
    charge(COST);
    const { url, reference_id } = await callLink(ids);
    return { url, reference_id };
  },
  { method: 'GET' },
);
