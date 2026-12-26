import { useEffect, useState } from 'react';

export type FallbackKind =
  | 'yemekhane'
  | 'koridor'
  | 'oda_cam'
  | 'ayak_ucu'
  | 'sag_yan'
  | 'afsin_yemekhane'
  | 'afsin_koridor_sag'
  | 'afsin_kapi'
  | 'afsin_sag'
  | 'afsin_yukari'
  | 'afsin_on';

const failedUrls = new Set<string>();

interface SceneImageProps {
  src: string;
  alt: string;
  fallback: FallbackKind;
  className?: string;
  /** Optional grading classes applied only when a real photo loads */
  photoFilterClass?: string;
}

/**
 * Loads fixed public/ assets directly. If a photo or transparent PNG has not
 * been added to public/ yet, renders a dimly-lit atmospheric architectural
 * horror scene or eerie Afşin silhouette without double-darkening.
 */
export function SceneImage({
  src,
  alt,
  fallback,
  className = '',
  photoFilterClass = '',
}: SceneImageProps) {
  const [failed, setFailed] = useState<boolean>(() => failedUrls.has(src));

  useEffect(() => {
    setFailed(failedUrls.has(src));
  }, [src]);

  if (failed) {
    return <FallbackVisual kind={fallback} className={className} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => {
        failedUrls.add(src);
        setFailed(true);
      }}
      className={`${className} ${photoFilterClass}`.trim()}
    />
  );
}

function FallbackVisual({
  kind,
  className,
}: {
  kind: FallbackKind;
  className: string;
}) {
  if (kind.startsWith('afsin_')) {
    return <AfsinSilhouetteFallback kind={kind} className={className} />;
  }
  return <RoomFallback kind={kind} className={className} />;
}

function RoomFallback({
  kind,
  className,
}: {
  kind: FallbackKind;
  className: string;
}) {
  switch (kind) {
    case 'ayak_ucu':
      return (
        <div
          className={`relative overflow-hidden bg-[#0a0f18] ${className}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="ayakGlow" cx="42%" cy="46%" r="64%">
                <stop offset="0%" stopColor="#26354d" stopOpacity="0.78" />
                <stop offset="58%" stopColor="#101826" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#05080f" stopOpacity="1" />
              </radialGradient>
              <linearGradient id="yellowDoor" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#85651e" />
                <stop offset="55%" stopColor="#a88029" />
                <stop offset="100%" stopColor="#5e4714" />
              </linearGradient>
              <linearGradient id="hallCrack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1f2d42" />
                <stop offset="100%" stopColor="#06090f" />
              </linearGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#ayakGlow)" />
            {/* Ceiling & Floor Perspective */}
            <polygon points="0,0 1280,0 1030,150 250,150" fill="#0d1421" />
            <polygon points="0,720 1280,720 1030,575 250,575" fill="#090e17" />
            {/* Side Walls */}
            <polygon points="0,0 250,150 250,575 0,720" fill="#111a28" stroke="#1e2d42" strokeWidth="2" />
            <polygon points="1280,0 1030,150 1030,575 1280,720" fill="#111a28" stroke="#1e2d42" strokeWidth="2" />
            {/* Back Dorm Wall */}
            <rect x="250" y="150" width="780" height="425" fill="#141e2e" stroke="#25354d" strokeWidth="2" />
            {/* Door Frame & Dark Hallway Crack aligned with left:30%, top:33%, width:24%, height:28% */}
            <rect x="384" y="236" width="308" height="206" fill="url(#hallCrack)" stroke="#2f3f57" strokeWidth="3" />
            {/* Iconic Yellow Dormitory Door Slightly Ajar (opening from right edge) */}
            <polygon points="388,240 658,248 658,438 388,442" fill="url(#yellowDoor)" stroke="#cca343" strokeWidth="2.5" />
            <rect x="418" y="264" width="202" height="118" fill="none" stroke="#6c5116" strokeWidth="2" opacity="0.65" />
            <circle cx="634" cy="350" r="7" fill="#e5c872" stroke="#4d390e" strokeWidth="2" />
            {/* Metal Dorm Lockers on Right */}
            <rect x="750" y="205" width="235" height="370" fill="#101824" stroke="#2b3b52" strokeWidth="2.5" />
            <line x1="867" y1="205" x2="867" y2="575" stroke="#2b3b52" strokeWidth="2" />
            <rect x="774" y="232" width="66" height="10" fill="#060910" />
            <rect x="892" y="232" width="66" height="10" fill="#060910" />
            {/* Bunk Footboard Metal Rail */}
            <rect x="0" y="542" width="1280" height="24" fill="#111926" stroke="#2f4059" strokeWidth="2" />
            <rect x="120" y="566" width="20" height="154" fill="#0d1420" stroke="#25354b" strokeWidth="1.5" />
            <rect x="1140" y="566" width="20" height="154" fill="#0d1420" stroke="#25354b" strokeWidth="1.5" />
            {/* Bed Blanket Edge */}
            <path d="M0 640 Q 340 590, 680 634 T 1280 618 L 1280 720 L 0 720 Z" fill="#131c2c" opacity="0.95" />
          </svg>
        </div>
      );

    case 'sag_yan':
      return (
        <div
          className={`relative overflow-hidden bg-[#0a0f18] ${className}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="sagGlow" cx="52%" cy="44%" r="60%">
                <stop offset="0%" stopColor="#273952" stopOpacity="0.72" />
                <stop offset="65%" stopColor="#101825" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#05080f" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#sagGlow)" />
            {/* Narrow aisle back wall */}
            <rect x="420" y="110" width="420" height="470" fill="#121b29" stroke="#25354d" strokeWidth="2" />
            {/* Moonlit dormitory window */}
            <rect x="505" y="175" width="245" height="225" fill="#1b2d47" stroke="#3c5578" strokeWidth="3" />
            <line x1="627" y1="175" x2="627" y2="400" stroke="#2b3f5e" strokeWidth="4" />
            <line x1="505" y1="288" x2="750" y2="288" stroke="#2b3f5e" strokeWidth="4" />
            {/* Left bunk bed frame (player's bunk) */}
            <rect x="0" y="0" width="240" height="720" fill="#0b111c" stroke="#26364d" strokeWidth="3" />
            <rect x="212" y="0" width="28" height="720" fill="#1b2638" />
            {/* Right bunk bed across the narrow passage */}
            <rect x="840" y="40" width="440" height="680" fill="#0d1420" stroke="#2c3e58" strokeWidth="3" />
            <rect x="840" y="40" width="26" height="680" fill="#213047" />
            <rect x="866" y="210" width="414" height="48" fill="#1c2a3e" stroke="#344966" strokeWidth="1.5" />
            <rect x="866" y="490" width="414" height="56" fill="#192538" stroke="#344966" strokeWidth="1.5" />
            {/* Bunk ladder rungs */}
            <line x1="866" y1="300" x2="945" y2="300" stroke="#384e6e" strokeWidth="5" />
            <line x1="866" y1="380" x2="945" y2="380" stroke="#384e6e" strokeWidth="5" />
            <line x1="866" y1="455" x2="945" y2="455" stroke="#384e6e" strokeWidth="5" />
            {/* Aisle floor */}
            <polygon points="240,580 840,580 960,720 130,720" fill="#090e17" stroke="#223248" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'yemekhane':
      return (
        <div
          className={`relative overflow-hidden bg-[#0a1016] ${className}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <rect width="1280" height="720" fill="#0d151c" />
            <rect x="210" y="48" width="280" height="16" fill="#2e4d47" opacity="0.7" />
            <rect x="770" y="48" width="280" height="16" fill="#2e4d47" opacity="0.55" />
            {/* Cafeteria structural pillars */}
            <rect x="130" y="0" width="90" height="630" fill="#18242e" stroke="#2f4352" strokeWidth="2.5" />
            <rect x="920" y="0" width="94" height="630" fill="#16222b" stroke="#2f4352" strokeWidth="2.5" />
            {/* Serving counter */}
            <rect x="220" y="255" width="700" height="190" fill="#121c24" stroke="#273947" strokeWidth="2" />
            {/* Dining tables */}
            <polygon points="235,490 545,490 595,570 195,570" fill="#1b2934" stroke="#364f61" strokeWidth="2.5" />
            <polygon points="635,490 955,490 1015,570 595,570" fill="#1b2934" stroke="#364f61" strokeWidth="2.5" />
            <polygon points="315,388 565,388 590,435 290,435" fill="#15212a" stroke="#2c4150" strokeWidth="2" />
            <polygon points="655,388 895,388 925,435 635,435" fill="#15212a" stroke="#2c4150" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'koridor':
      return (
        <div
          className={`relative overflow-hidden bg-[#0a1016] ${className}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <rect width="1280" height="720" fill="#0d151d" />
            <polygon points="0,0 500,215 500,500 0,720" fill="#15202b" stroke="#2c3e50" strokeWidth="2.5" />
            <polygon points="1280,0 780,215 780,500 1280,720" fill="#15202b" stroke="#2c3e50" strokeWidth="2.5" />
            <polygon points="0,0 1280,0 780,215 500,215" fill="#0e161f" />
            <rect x="500" y="215" width="280" height="285" fill="#060a0f" stroke="#2a3c4d" strokeWidth="2" />
            {/* Faint fluorescent ceiling lights */}
            <rect x="595" y="132" width="90" height="12" fill="#4f7a6f" opacity="0.72" />
            <rect x="560" y="42" width="160" height="16" fill="#4f7a6f" opacity="0.6" />
            {/* Side yellow-brown dorm doors */}
            <polygon points="145,148 280,192 280,588 145,642" fill="#3a3019" stroke="#635128" strokeWidth="2" />
            <polygon points="1000,192 1135,148 1135,642 1000,588" fill="#3a3019" stroke="#635128" strokeWidth="2" />
            {/* Floor perspective lines */}
            <line x1="640" y1="500" x2="640" y2="720" stroke="#253646" strokeWidth="2" />
            <line x1="560" y1="500" x2="310" y2="720" stroke="#253646" strokeWidth="1.5" />
            <line x1="720" y1="500" x2="970" y2="720" stroke="#253646" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'oda_cam':
    default:
      return (
        <div
          className={`relative overflow-hidden bg-[#0a1019] ${className}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="odaGlow" cx="55%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#26384f" stopOpacity="0.65" />
                <stop offset="68%" stopColor="#101824" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#060a10" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#odaGlow)" />
            <polygon points="0,0 1280,0 1080,175 200,175" fill="#0d1521" />
            {/* Overhead Ceiling Vent Grate (Tavan Mazgalı) */}
            <g>
              <rect x="480" y="28" width="320" height="90" fill="#04070b" stroke="#47607a" strokeWidth="3.5" />
              <line x1="492" y1="48" x2="788" y2="48" stroke="#314459" strokeWidth="3.5" />
              <line x1="492" y1="66" x2="788" y2="66" stroke="#314459" strokeWidth="3.5" />
              <line x1="492" y1="84" x2="788" y2="84" stroke="#314459" strokeWidth="3.5" />
              <line x1="492" y1="102" x2="788" y2="102" stroke="#314459" strokeWidth="3.5" />
            </g>
            {/* Room wall & yellow door */}
            <rect x="200" y="175" width="880" height="395" fill="#131d2b" stroke="#293b52" strokeWidth="2.5" />
            <rect x="255" y="230" width="170" height="340" fill="#6e541c" stroke="#9e7b2e" strokeWidth="2.5" />
            <circle cx="404" cy="405" r="6" fill="#e5c872" />
            {/* Left & Right Bunks from CCTV angle */}
            <rect x="55" y="395" width="320" height="255" fill="#121b28" stroke="#2c3f57" strokeWidth="2.5" />
            <rect x="865" y="340" width="350" height="315" fill="#121b28" stroke="#2c3f57" strokeWidth="2.5" />
          </svg>
        </div>
      );
  }
}

function AfsinSilhouetteFallback({
  kind,
  className,
}: {
  kind: FallbackKind;
  className: string;
}) {
  const isLeaningRight = kind === 'afsin_sag' || kind === 'afsin_koridor_sag' || kind === 'afsin_kapi';
  const isUpsideDown = kind === 'afsin_yukari';

  const transformParts: string[] = [];
  if (isLeaningRight) transformParts.push('scaleX(-1)');
  if (isUpsideDown) transformParts.push('rotate(180deg)');

  return (
    <svg
      viewBox="0 0 320 440"
      className={className}
      aria-hidden="true"
      style={{
        transform: transformParts.length > 0 ? transformParts.join(' ') : undefined,
      }}
    >
      <defs>
        <radialGradient id="afsinHead" cx="50%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d14" />
        </radialGradient>
        <linearGradient id="afsinTorso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263245" />
          <stop offset="100%" stopColor="#0a0e16" />
        </linearGradient>
      </defs>
      {/* Head with faint eerie rim lighting */}
      <ellipse cx="160" cy="118" rx="58" ry="72" fill="url(#afsinHead)" stroke="#475569" strokeWidth="1.5" strokeOpacity="0.45" />
      {/* Shoulders & hoodie */}
      <path
        d="M46 440 L64 242 C72 194, 114 176, 160 176 C206 176, 248 194, 256 242 L274 440 Z"
        fill="url(#afsinTorso)"
        stroke="#334155"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      {/* Hollow eye sockets + pale pupils */}
      <ellipse cx="138" cy="112" rx="11" ry="7" fill="#04060a" />
      <ellipse cx="182" cy="112" rx="11" ry="7" fill="#04060a" />
      <circle cx="138" cy="112" r="3.4" fill="#e2e8f0" />
      <circle cx="182" cy="112" r="3.4" fill="#e2e8f0" />
      {/* Eerie dark mouth crease */}
      <path
        d="M134 152 Q160 164 186 152"
        stroke="#020305"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
