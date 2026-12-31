// Shared image data-URL validation (pet photos and review photos).
export const MAX_PHOTO_BYTES = 600 * 1024; // the website/admin shrink photos before sending

// Returns { contentType, data } or null. Reports problems on the Validator `v` under `path`.
export function parsePhoto(v, raw, path) {
  if (raw === undefined || raw === null || raw === '') return null;
  const m = typeof raw === 'string' && /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(raw);
  if (!m) { v.fail(path, 'Photo must be a JPEG, PNG or WebP image'); return null; }
  const data = Buffer.from(m[2], 'base64');
  if (!data.length || data.length > MAX_PHOTO_BYTES) { v.fail(path, 'Photo is too large (max 600 KB after resizing)'); return null; }
  // Check the real file signature, not just the declared type.
  const sig = data.subarray(0, 12);
  const ok = (m[1] === 'image/jpeg' && sig[0] === 0xff && sig[1] === 0xd8)
    || (m[1] === 'image/png' && sig.subarray(1, 4).toString() === 'PNG')
    || (m[1] === 'image/webp' && sig.subarray(0, 4).toString() === 'RIFF' && sig.subarray(8, 12).toString() === 'WEBP');
  if (!ok) { v.fail(path, 'Photo file is not a valid image'); return null; }
  return { contentType: m[1], data };
}

// Send stored image bytes with safe headers.
export function sendImage(res, contentType, data, cache) {
  res.set('Content-Type', contentType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', cache);
  res.send(data);
}
