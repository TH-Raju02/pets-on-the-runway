const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const TIMEOUT_MS = 80000;

// POSTs JSON to the API. Returns { ok, data, fieldErrors, message }.
export async function postJson(path, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === 'AbortError') {
      return {
        ok: false,
        timeout: true,
        message:
          'This is taking longer than expected, and your request may still have been received. Please check your email or contact us at petsontherunway@yahoo.com before submitting again, so we do not get a duplicate.',
      };
    }
    return {
      ok: false,
      network: true,
      message:
        'We could not reach our server. Please check your connection and try again in a moment, or email petsontherunway@yahoo.com.',
    };
  }
  clearTimeout(timer);
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (res.ok) return { ok: true, data: data || {} };
  let message = (data && data.message) || 'Something went wrong. Please try again.';
  if (res.status === 429) message = 'Too many submissions from your connection. Please wait a few minutes and try again.';
  return { ok: false, status: res.status, message, fieldErrors: (data && data.errors) || {} };
}
