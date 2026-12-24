import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Pets on the Runway | Pet transportation with a flight nanny', template: '%s | Pets on the Runway' },
  description: 'Nationwide pet transportation with a personal flight nanny, by air or ground.',
  icons: { icon: '/brand/logo.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0F2A43' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
