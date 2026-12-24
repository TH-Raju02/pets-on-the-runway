import Image from 'next/image';

// Portrait photo (3:4) in a sized wrapper: no layout shift.
export default function Photo({ n, alt, className = 'split-photo', sizes = '(min-width:860px) 45vw, 100vw', priority = false }) {
  return (
    <div className={className}>
      <Image src={`/images/photo-${String(n).padStart(2, '0')}.jpg`} alt={alt} fill sizes={sizes} priority={priority} />
    </div>
  );
}
