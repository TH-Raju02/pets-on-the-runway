import PageHero from '@/components/PageHero';
import NannyForm from '@/components/NannyForm';
import Photo from '@/components/Photo';

export const metadata = {
  title: 'Flight Nanny Application',
  description: 'Apply to become a Pets on the Runway flight nanny. Tell us about your travel availability, airline experience and pet-handling experience.',
};

export default function Nanny() {
  return (
    <>
      <PageHero eyebrow="Join our team" title="Flight nanny application">
        <p>Flight nannies accompany pets throughout their journey and hand them over safely at the destination. We review applications, travel experience, availability and relevant qualifications.</p>
      </PageHero>
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container form-layout">
          <NannyForm />
          <aside className="side" aria-label="Flight nanny photo">
            <Photo n={5} className="photo" sizes="320px" alt="A flight nanny at the airport with a pet" />
          </aside>
        </div>
      </section>
    </>
  );
}
