import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { API_BASE } from '@/lib/content';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Passport verification',
  robots: { index: false, follow: false },
};

async function lookup(token) {
  try {
    const res = await fetch(`${API_BASE}/passports/${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (res.status === 404) return { missing: true };
    if (!res.ok) return { error: true };
    return { data: await res.json() };
  } catch {
    return { error: true };
  }
}

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default async function Verify({ params }) {
  const { token } = await params;
  const { data, missing, error } = await lookup(token);
  return (
    <>
      <PageHero eyebrow="Pet Traveler Passport" title="Passport verification" />
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container narrow">
          {error && <div className="card" role="alert" style={{ borderColor: "#b3261e", color: "#b3261e" }}>We could not check this passport right now. Please try again in a minute.</div>}
          {missing && (
            <div className="card" role="alert" style={{ borderColor: "#b3261e", color: "#b3261e" }}>
              <strong>Passport not found.</strong> This code does not match any passport issued by Pets on the Runway.
            </div>
          )}
          {data && (
            <div className="card" style={{ padding: '1.5rem' }}>
              <p style={{ fontWeight: 800, fontSize: '1.2rem', color: data.valid ? '#17724B' : '#b3261e', margin: 0 }}>
                {data.valid ? '✓ Verified passport' : data.bookingStatus === 'Cancelled' ? '✕ This booking was cancelled' : '✕ Not valid'}
              </p>
              <dl className="kv" style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: 'max-content minmax(0,1fr)', gap: '.5rem 1.2rem', overflowWrap: 'anywhere' }}>
                <dt>Passport no.</dt><dd><strong>{data.passportNumber}</strong></dd>
                <dt>Booking status</dt><dd><strong>{data.bookingStatus}</strong></dd>
                <dt>Pet</dt><dd>{data.petName} ({data.animalType})</dd>
                <dt>Route</dt><dd>{data.route.from} → {data.route.to}</dd>
                <dt>Travel date</dt><dd>{fmt(data.travelDate)}</dd>
                <dt>Transportation</dt><dd>{data.transportMethod}</dd>
                {data.issuedAt && (<><dt>Issued</dt><dd>{fmt(data.issuedAt)}</dd></>)}
              </dl>
              <p style={{ fontSize: '.85rem', marginTop: '1.2rem', opacity: 0.8 }}>
                This is a company-issued pet travel record from Pets on the Runway LLC. It is not an official government document or an airline ticket, and it does not replace official travel or veterinary documents.
              </p>
            </div>
          )}
          <p style={{ marginTop: '1.5rem' }}><Link href="/contact">Questions? Contact us</Link></p>
        </div>
      </section>
    </>
  );
}
