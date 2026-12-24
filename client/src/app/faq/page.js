import Link from 'next/link';
import PageHero from '@/components/PageHero';
import FaqList from '@/components/FaqList';
import { visibleFaqs } from '@/content/faq';

export const metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about how Pets on the Runway works: flight nannies, standby travel, deposits, payment, air and ground transportation.',
};

export default function Faq() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Frequently asked questions" />
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container narrow">
          <FaqList items={visibleFaqs} />
          <p style={{ marginTop: '2rem' }}>Still have a question? <Link href="/contact">Contact us</Link> or <Link href="/book-transportation">request a quote</Link>.</p>
        </div>
      </section>
    </>
  );
}
