import Link from 'next/link';
import Photo from '@/components/Photo';
import HeroScene from '@/components/HeroScene';
import Tilt from '@/components/Tilt';
import Reveal from '@/components/Reveal';
import { getContent, API_BASE } from '@/lib/content';
import { STEPS, NANNY_EXPERIENCE } from '@/content/copy';

export const metadata = {
  title: 'Pets on the Runway | Pet transportation with a flight nanny',
  description: 'Personal pet transportation across the United States. Your pet travels with a flight nanny, by air or ground, and is handed over at the destination airport.',
};

export const revalidate = 60;

export default async function Home() {
  const c = await getContent();
  const reviews = c && Array.isArray(c.reviews) ? c.reviews : [];
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Nationwide pet transportation</span>
            <h1>Your pet travels with someone who cares, every step of the way.</h1>
            <p className="lead">
              Pets on the Runway connects pets with their new families through experienced flight nanny transportation.
              Convenient, personal and stress-free for breeders and customers.
            </p>
            <div className="cta-row">
              <Link href="/book-transportation" className="btn btn-accent">Book Transportation</Link>
              <Link href="/services" className="btn btn-outline">How it works</Link>
            </div>
          </div>
          <HeroScene />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center narrow" style={{ margin: '0 auto 2rem' }}>
            <span className="eyebrow">How it works</span>
            <h2>Simple pickup and delivery, explained</h2>
          </div>
          <Reveal><ol className="steps cols">
            {STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol></Reveal>
          <p className="center" style={{ marginTop: '1.5rem' }}><Link href="/services">Read more about our services</Link></p>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section cream" aria-labelledby="reviews-h">
          <div className="container">
            <div className="center narrow" style={{ margin: '0 auto 2rem' }}>
              <span className="eyebrow">Reviews</span>
              <h2 id="reviews-h">What our customers say</h2>
            </div>
            <div className="review-grid">
              {reviews.map((r) => (
                <article className="review-card" key={r.id}>
                  {r.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${API_BASE}${r.photoUrl}`} alt={`${r.petName || 'A pet'}, delivered by Pets on the Runway`} width="400" height="300" loading="lazy" />
                  )}
                  <div className="body">
                    <blockquote>{r.text}</blockquote>
                    <p className="who">{r.firstName}{r.petName ? ` and ${r.petName}` : ''}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section sky">
        <div className="container split">
          <Photo n={6} alt="A red-gold puppy resting comfortably inside an airline-style pet carrier" />
          <div>
            <span className="eyebrow">Air or ground</span>
            <h2>Choose the journey that fits your pet</h2>
            <p>For air transportation, your pet travels in the aircraft cabin accompanied by a designated flight nanny. For ground transportation, your pet travels by vehicle with an assigned pet transportation driver.</p>
            <p>Availability depends on route and scheduling. Tell us where your pet needs to go and we will confirm what is possible.</p>
            <Link href="/book-transportation" className="btn btn-primary">Request a quote</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid c3">
            <Tilt max={6} className="card">
              <h3>Experienced flight nanny</h3>
              <p>{NANNY_EXPERIENCE} Credential details available on request.</p>
            </Tilt>
            <Tilt max={6} className="card">
              <h3>Personal attention</h3>
              <p>A flight nanny supervises and cares for your pet throughout the arranged journey, and we aim to share updates along the way.</p>
            </Tilt>
            <Tilt max={6} className="card">
              <h3>Clear payment terms</h3>
              <p>A $250 nonrefundable booking deposit confirms your booking. The remaining balance is paid to the flight nanny at the destination.</p>
            </Tilt>
          </div>
        </div>
      </section>

      <section className="section cream">
        <div className="container">
          <Reveal><h2 className="center">Handovers at the airport</h2></Reveal>
          <div className="photo-strip" style={{ marginTop: '1.5rem' }}>
            <Photo n={1} className="ph" sizes="(min-width:800px) 25vw, 50vw" alt="A flight nanny at the airport with a pet during a handover" />
            <Photo n={8} className="ph" sizes="(min-width:800px) 25vw, 50vw" alt="A pet resting in a travel carrier" />
            <Photo n={3} className="ph" sizes="(min-width:800px) 25vw, 50vw" alt="A pet handover at the airport" />
            <Photo n={9} className="ph" sizes="(min-width:800px) 25vw, 50vw" alt="A pet settled in a carrier before its flight" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid c2">
          <div className="card tint">
            <h2>Breeders, partner with us</h2>
            <p>Need dependable transportation for the families you work with? Apply to become a partner breeder.</p>
            <Link href="/breeder-application" className="btn btn-primary">Breeder application</Link>
            <p style={{ marginTop: '1rem', marginBottom: 0 }}>Already a partner? <Link href="/book-transportation">Submit another transportation request</Link>.</p>
          </div>
          <div className="card warm">
            <h2>Become a flight nanny</h2>
            <p>Travel often and love animals? Tell us about your experience and availability.</p>
            <Link href="/flight-nanny-application" className="btn btn-outline">Flight nanny application</Link>
          </div>
        </div>
      </section>
    </>
  );
}
