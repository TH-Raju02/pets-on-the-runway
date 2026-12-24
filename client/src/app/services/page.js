import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Photo from '@/components/Photo';
import PaymentExplainer from '@/components/PaymentExplainer';
import {
  STEPS, AIR_TEXT, GROUND_TEXT, AVAILABILITY_TEXT, STANDBY_TEXT, CONFIRMED_TEXT, STANDBY_DISCLAIMER, NANNY_EXPERIENCE,
} from '@/content/copy';

export const metadata = {
  title: 'Services',
  description: 'Air transportation with a flight nanny or ground transportation by vehicle. How pickup and delivery works, flight options, payment terms and how to prepare your pet.',
};

// First-draft copy for client review.
export default function Services() {
  return (
    <>
      <PageHero eyebrow="Services" title="Pet transportation, air or ground">
        <p>Whether you are a breeder or a family arranging a journey, we handle the planning and your pet travels with a person who looks after them.</p>
      </PageHero>

      <section className="section">
        <div className="container grid c2">
          <div className="card tint">
            <h2>Air transportation</h2>
            <p>{AIR_TEXT.replace('Air Transportation: ', '')[0].toUpperCase() + AIR_TEXT.replace('Air Transportation: ', '').slice(1)}</p>
            <p>{AVAILABILITY_TEXT}</p>
          </div>
          <div className="card warm">
            <h2>Ground transportation</h2>
            <p>{GROUND_TEXT.replace('Ground Transportation: ', '')[0].toUpperCase() + GROUND_TEXT.replace('Ground Transportation: ', '').slice(1)}</p>
            <p>{AVAILABILITY_TEXT}</p>
          </div>
        </div>
      </section>

      <section className="section sky">
        <div className="container">
          <h2>Flight options for air transportation</h2>
          <div className="grid c2">
            <div className="card"><h3>Standby</h3><p>{STANDBY_TEXT.replace('Standby: ', '')[0].toUpperCase() + STANDBY_TEXT.replace('Standby: ', '').slice(1)}</p></div>
            <div className="card"><h3>Confirmed Ticket</h3><p>{CONFIRMED_TEXT.replace('Confirmed Ticket: ', '')[0].toUpperCase() + CONFIRMED_TEXT.replace('Confirmed Ticket: ', '').slice(1)}</p></div>
          </div>
          <div className="notice"><strong>Please note.</strong> {STANDBY_DISCLAIMER}</div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <h2>How pickup and delivery works</h2>
            <ol className="steps">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
          <Photo n={3} alt="A pet being handed over at an airport" />
        </div>
      </section>

      <section className="section cream">
        <div className="container split flip">
          <Photo n={9} alt="A pet inside an airline-compliant carrier" />
          <div>
            <h2>Preparing your pet for travel</h2>
            <ul className="checklist">
              <li>An airline-compliant carrier</li>
              <li>Accurate pet information</li>
              <li>Vet-confirmed health records</li>
              <li>Vaccinations and certificates where required</li>
              <li>Feeding and exercise before travel</li>
              <li>A carrier labeled with your contact details</li>
            </ul>
            <p>Our team will explain the requirements for your journey before transportation.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <h2>Payment</h2>
          <PaymentExplainer />
        </div>
      </section>

      <section className="section sky">
        <div className="container narrow center">
          <h2>Your flight nanny</h2>
          <p>{NANNY_EXPERIENCE} Credential details available on request.</p>
          <div className="cta-row" style={{ justifyContent: 'center' }}>
            <Link href="/book-transportation" className="btn btn-accent">Book Transportation</Link>
            <Link href="/faq" className="btn btn-outline">Read the FAQ</Link>
          </div>
        </div>
      </section>
    </>
  );
}
