import Link from 'next/link';
import PageHero from '@/components/PageHero';
import FaqList from '@/components/FaqList';
import { visibleFaqs } from '@/content/faq';
import { getContent } from '@/lib/content';

export const revalidate = 60;

export const metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about how Pets on the Runway works: flight nannies, standby travel, deposits, payment, air and ground transportation.',
};

export default async function Faq() {
  const c = await getContent();
  const items = c && Array.isArray(c.faqs) && c.faqs.length ? c.faqs.map((f) => ({ q: f.question, a: f.answer })) : visibleFaqs;
  return (
    <>
      <PageHero eyebrow="FAQ" title="Frequently asked questions" />
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container narrow">
          <FaqList items={items} />
          <p style={{ marginTop: '2rem' }}>Still have a question? <Link href="/contact">Contact us</Link> or <Link href="/book-transportation">request a quote</Link>.</p>
        </div>
      </section>
    </>
  );
}
