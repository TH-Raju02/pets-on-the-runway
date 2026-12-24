import PageHero from '@/components/PageHero';
import BookingForm from '@/components/BookingForm';
import Photo from '@/components/Photo';

export const metadata = {
  title: 'Book Transportation',
  description: 'Request pet transportation by air with a flight nanny or by ground. Tell us about your pet and route and we will send a quote.',
};

export default function Book() {
  return (
    <>
      <PageHero eyebrow="Book transportation" title="Request a booking">
        <p>Tell us about your pet and journey. We review every request and send an individual quote before anything is finalized. Fields marked * are required.</p>
      </PageHero>
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container form-layout">
          <BookingForm />
          <aside className="side" aria-label="About booking">
            <Photo n={6} className="photo" sizes="320px" alt="A puppy resting in a pet carrier" />
            <div className="card tint">
              <h2 style={{ fontSize: '1.15rem' }}>What happens next</h2>
              <p style={{ marginBottom: 0 }}>We review your request, send a quote, and you pay the $250 deposit to confirm. You will see a reference number as soon as you submit.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
