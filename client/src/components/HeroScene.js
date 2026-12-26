'use client';
import Tilt from './Tilt';
import Photo from './Photo';

// Hero photo floating in 3D space with a flight path, a drifting plane and layered badges.
export default function HeroScene() {
  return (
    <div className="scene">
      <svg className="flight-path" viewBox="0 0 400 300" aria-hidden="true">
        <path d="M10 270 C 120 250, 140 90, 390 30" fill="none" stroke="#2E9BDA" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
      </svg>
      <svg className="plane" viewBox="0 0 64 64" aria-hidden="true">
        <path fill="#0F2A43" d="M58 6 6 28c-2 1-2 3 0 4l14 5 5 15c1 2 3 2 4 0l5-9 12 9c2 1 4 0 4-2z" />
        <path fill="#2E9BDA" d="m20 37 30-26-24 32z" />
      </svg>
      <Tilt max={9} className="scene-tilt">
        <Photo n={2} className="hero-photo" priority sizes="(min-width:860px) 40vw, 100vw" alt="A smiling flight nanny holding a fluffy white kitten in an airport terminal" />
        <div className="chip chip-a" aria-hidden="true"><span>✈</span> Flight nanny on board</div>
        <div className="chip chip-b" aria-hidden="true"><span>🐾</span> Door-to-door care</div>
        <div className="chip chip-c" aria-hidden="true"><b>POR-7K3Q9X</b><small>Booking reference</small></div>
      </Tilt>
    </div>
  );
}
