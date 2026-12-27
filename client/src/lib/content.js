const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const API_BASE = API;

// Fetches site content overrides from the API (server side). Returns null on any failure
// so every page can fall back to its built-in text.
export async function getContent() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch(`${API}/content`, { next: { revalidate: 60 }, signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
