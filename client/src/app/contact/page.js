import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { EMAIL } from '@/content/copy';
import { getContent } from '@/lib/content';

export const revalidate = 60;

export const metadata = {
  title: 'Contact',
  description: 'Contact Pets on the Runway by email or through our contact form.',
};

export default async function Contact() {
  const c = await getContent();
  const ct = (c && c.contact) || {};
  const email = ct.email || EMAIL;
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch">
        <p>Questions about a route, a booking or becoming a partner? Send us a message or email <a href={`mailto:${email}`}>{email}</a>.</p>
        {(ct.phone || ct.address || ct.hours) && (
          <ul className="contact-details">
            {ct.phone && <li>Phone: <a href={`tel:${String(ct.phone).replace(/[^+\d]/g, '')}`}>{ct.phone}</a></li>}
            {ct.address && <li>Address: {ct.address}</li>}
            {ct.hours && <li>Hours: {ct.hours}</li>}
          </ul>
        )}
      </PageHero>
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container narrow"><ContactForm /></div>
      </section>
    </>
  );
}
