import Link from 'next/link';
import Image from 'next/image';
import PageHero from '@/components/PageHero';
import Photo from '@/components/Photo';
import { NANNY_EXPERIENCE } from '@/content/copy';

export const metadata = {
  title: 'About Us',
  description: 'Pets on the Runway is a pet transportation service that connects pets with their new families through experienced flight nanny transportation.',
};

// First-draft copy written for review by the client. No statistics, awards or reviews are claimed.
export default function About() {
  return (
    <>
      <PageHero eyebrow="About us" title="Getting pets home, with care">
        <p>Pets on the Runway is a pet transportation service that connects pets with their new families through experienced flight nanny transportation.</p>
      </PageHero>
      <section className="section">
        <div className="container split">
          <div>
            <h2>Why we exist</h2>
            <p>Moving a pet from one city to another can feel stressful, whether you are a breeder sending a puppy to a new family or a family waiting for a new arrival. Pets should not have to travel alone, and the people who love them should not have to worry.</p>
            <p>Our goal is to make pet travel convenient, personal and stress-free. Instead of treating a pet as cargo, we arrange for a flight nanny to accompany the pet and hand it over in person at the destination airport.</p>
            <h2>What we do</h2>
            <p>We review each booking request, provide a quote, coordinate the transportation arrangements and work with a flight nanny to plan the journey. Pets can travel by air with a flight nanny, or by ground with an assigned pet transportation driver, depending on route and scheduling.</p>
          </div>
          <Photo n={1} alt="A Pets on the Runway flight nanny with a pet at the airport" />
        </div>
      </section>
      <section className="section sky">
        <div className="container split flip">
          <Photo n={8} alt="A pet travelling comfortably in its carrier" />
          <div>
            <h2>Our flight nanny</h2>
            <p>{NANNY_EXPERIENCE}</p>
            <p>Your pet is accompanied by a flight nanny who is responsible for supervising and caring for the pet throughout the arranged journey. Credential details available on request.</p>
            <h2>Honest about how we travel</h2>
            <p>Our flight nannies may travel using airline standby benefits, which means schedules can change. We explain this clearly before you book, and we keep you informed if plans shift.</p>
            <div className="cta-row">
              <Link href="/services" className="btn btn-primary">Our services</Link>
              <Link href="/contact" className="btn btn-outline">Contact us</Link>
            </div>
            {/* Secondary logo (client request, Dec 24): the dog and cat mark. */}
            <Image src="/brand/logo-option-b.png" alt="Pets on the Runway dog and cat logo" width={120} height={120} style={{ marginTop: 24, borderRadius: 16 }} />
          </div>
        </div>
      </section>
    </>
  );
}
