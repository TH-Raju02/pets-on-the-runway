import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomReference(prefix) {
  let code = '';
  for (let i = 0; i < 6; i++) code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return `${prefix}-${code}`;
}

// Creates a document, retrying with a new reference if the unique index rejects it.
export async function createWithReference(Model, prefix, data) {
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      return await Model.create({ ...data, reference: randomReference(prefix) });
    } catch (err) {
      const dupRef = err?.code === 11000 && err.keyPattern?.reference;
      if (!dupRef) throw err;
    }
  }
  throw new Error('Could not generate a unique reference');
}

// Fake success response for spam bots (honeypot), same shape as the real one.
export const fakeReference = (prefix) => () => ({ message: prefix === 'POR' ? 'Booking request received' : 'Application received', reference: randomReference(prefix) });
