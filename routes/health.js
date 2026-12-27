// What this copy of the app can do. The page hides anything that is not set up.
import { api } from '../lib/http.js';
import { spentToday } from '../lib/purse.js';
import { hasKey } from '../lib/sarvam.js';
import { callIds } from './live.js';

export default api(async () => ({
    live: hasKey(),
    wind: hasKey() && Boolean(process.env.COWORK_AGENT_ID),
    call: hasKey() && Boolean(callIds()),
    today: await spentToday(),
  }), { needsKey: false });
