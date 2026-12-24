import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BreederForm from '@/components/BreederForm';
import Photo from '@/components/Photo';

export const metadata = {
  title: 'Breeder Application',
  description: 'Breeders: apply to partner with Pets on the Runway for dependable flight nanny and ground transportation for your puppies and kittens.',
};

export default function Breeder() {
  return (
    <>
      <PageHero eyebrow="For breeders" title="Breeder application">
        <p>We welcome breeder partnerships and work with breeders who need dependable transportation arrangements for their customers. Tell us about your business and how often you ship.</p>
        <div className="notice blue">Already a partner? <Link href="/book-transportation">Submit another transportation request</Link>.</div>
      </PageHero>
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container form-layout">
          <BreederForm />
          <aside className="side" aria-label="About breeder partnerships">
            <Photo n={4} className="photo" sizes="320px" alt="A flight nanny handing over a pet at the airport" />
            <div className="card tint">
              <p style={{ marginBottom: 0 }}>A $250 nonrefundable booking deposit applies per breeder booking, regardless of the number of pets included.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
