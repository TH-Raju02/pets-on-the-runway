import Link from 'next/link';
import Image from 'next/image';
import { EMAIL } from '@/content/copy';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <Image src="/brand/logo.png" alt="Pets on the Runway logo" width={56} height={56} />
              <span>PETS ON THE RUNWAY</span>
            </div>
            <p>Personal pet transportation with a flight nanny, across the United States.</p>
            <p>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy-terms">Privacy Policy &amp; Terms</Link></li>
            </ul>
          </div>
          <div>
            <h2>Get started</h2>
            <ul>
              <li><Link href="/book-transportation">Book Transportation</Link></li>
              <li><Link href="/breeder-application">Breeder Application</Link></li>
              <li><Link href="/flight-nanny-application">Flight Nanny Application</Link></li>
            </ul>
          </div>
        </div>
        <p className="copyright">&copy; {new Date().getFullYear()} Pets on the Runway LLC. All rights reserved.</p>
      </div>
    </footer>
  );
}
