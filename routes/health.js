// What this copy of the app can do. The page hides anything that is not set up.
import { api } from '../lib/http.js';
import { spentToday } from '../lib/purse.js';
import { hasKey } from '../lib/sarvam.js';
import { canCall } from './live.js';

export default api(async () => {
  const today = await spentToday(); // first, because it brings in what the other copies have spent
  return {
    live: hasKey(),
    wind: hasKey() && Boolean(process.env.COWORK_AGENT_ID),
    call: hasKey() && canCall(),
    today,
  };
}, { needsKey: false });
