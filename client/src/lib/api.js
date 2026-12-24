const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// POSTs JSON to the API. Returns { ok, data, fieldErrors, message }.
export async function postJson(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return {
      ok: false,
      network: true,
      message:
        'We could not reach our server. Please check your connection and try again in a moment, or email petontherunway@yahoo.com.',
    };
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (res.ok) return { ok: true, data: data || {} };
  let message = (data && data.message) || 'Something went wrong. Please try again.';
  if (res.status === 429) message = 'Too many submissions from your connection. Please wait a few minutes and try again.';
  return { ok: false, status: res.status, message, fieldErrors: (data && data.errors) || {} };
}
