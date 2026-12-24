import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { EMAIL } from '@/content/copy';

export const metadata = {
  title: 'Contact',
  description: 'Contact Pets on the Runway by email or through our contact form.',
};

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch">
        <p>Questions about a route, a booking or becoming a partner? Send us a message or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      </PageHero>
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container narrow"><ContactForm /></div>
      </section>
    </>
  );
}
