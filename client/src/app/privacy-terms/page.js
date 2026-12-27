import PageHero from '@/components/PageHero';
import RichText from '@/components/RichText';
import { getContent } from '@/lib/content';
import { EMAIL, STANDBY_DISCLAIMER, PAYMENT_TERMS } from '@/content/copy';

export const metadata = {
  title: 'Privacy Policy & Terms',
  description: 'How Pets on the Runway handles your information, and the terms that apply to booking requests and transportation.',
};

// TEMPLATE LEGAL TEXT: first draft only, NOT reviewed by a lawyer. It must be reviewed
// by qualified legal counsel and confirmed by the client before launch.
export const revalidate = 60;

const fmt = (d) => { try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return ''; } };

export default async function PrivacyTerms() {
  const c = await getContent();
  const privacy = c && c.privacy;
  const terms = c && c.terms;
  const dates = [privacy, terms].filter(Boolean).map((x) => x.updatedAt).filter(Boolean).sort().reverse();
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy & Terms">
        {dates.length && !(!privacy || !terms) ? <p>Last updated: {fmt(dates[0])}.</p> : <p>Last updated: December 2026. This is a draft template pending legal review.</p>}
      </PageHero>
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container narrow legal">
          {privacy ? (
            <>
              <h2 id="privacy">{privacy.title || 'Privacy Policy'}</h2>
              <RichText body={privacy.body} />
            </>
          ) : (
            <>
          <h2 id="privacy">Privacy Policy</h2>
          <h3>Information we collect</h3>
          <p>When you submit a booking request, an application or a contact message, we collect the details you enter: your name, email address, phone number, information about your pet or pets, travel details, and any notes you add. For applications we also collect the business, experience and availability information you provide.</p>
          <h3>How we use it</h3>
          <p>We use your information to review and respond to your request, prepare quotes, coordinate transportation, and contact you about your booking or application. We may also use it to keep records of our business.</p>
          <h3>Sharing</h3>
          <p>We share information only as needed to arrange your transportation, for example with the flight nanny or driver assigned to your booking, or where required by law. We do not sell your personal information.</p>
          <h3>Payments</h3>
          <p>This website does not take online payments. Payment arrangements are explained in your quote and payment instructions.</p>
          <h3>Retention and your choices</h3>
          <p>We keep submissions for as long as needed to handle your request and for our records. To ask about, correct or delete your information, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          <h3>Security</h3>
          <p>We take reasonable steps to protect the information you send us, but no method of transmission over the internet is completely secure.</p>
            </>
          )}

          {terms ? (
            <>
              <h2 id="terms">{terms.title || 'Terms of Service'}</h2>
              <RichText body={terms.body} />
            </>
          ) : (
            <>
          <h2 id="terms">Terms of Service</h2>
          <h3>Booking requests</h3>
          <p>Submitting a booking request is not a confirmed booking. Your booking is finalized only after we send you a quote and payment instructions and the booking deposit is paid.</p>
          <h3>Standby travel and schedules</h3>
          <p>{STANDBY_DISCLAIMER}</p>
          <h3>Payment terms</h3>
          <p>{PAYMENT_TERMS}</p>
          <h3>Customer responsibilities</h3>
          <p>You agree to give accurate information about your pet, to use an airline-compliant carrier when required, and to have your veterinarian confirm any health records, certificates or vaccinations required for travel. Requirements depend on the pet, airline, destination and applicable regulations.</p>
          <h3>Availability</h3>
          <p>Air and ground transportation depend on route and scheduling, airline policies and pet eligibility. We may decline or reschedule a request where we cannot arrange safe transportation.</p>
          <h3>Contact</h3>
          <p>Questions about these terms: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
