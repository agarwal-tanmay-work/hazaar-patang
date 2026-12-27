export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export async function post(name, body, { timeout = 90_000 } = {}) {
  let r;
  try {
    r = await fetch(`/api/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
  } catch (e) {
    throw new ApiError(e.name === 'TimeoutError' ? 'busy' : 'offline', '');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(j.error?.code || 'failed', j.error?.message || '');
  return j;
}

/** What this copy of the app is set up for. With no key, or offline, it is the sample only. */
export async function abilities() {
  const none = { live: false, wind: false, call: false };
  try {
    return { ...none, ...await (await fetch('/api/health')).json() };
  } catch {
    return none;
  }
}
