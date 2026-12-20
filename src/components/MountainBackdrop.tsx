import React from 'react';
import type { AtmosphereMood } from '../data/storyData';

interface MountainBackdropProps {
  mood: AtmosphereMood;
  paused: boolean;
}

interface MoodPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  glowColor: string;
  glowPosition: string;
  farMountain: string;
  midMountain: string;
  midHighlight: string;
  nearMountain: string;
  frontSlope: string;
  cloudTint: string;
  cloudOpacity: number;
  starsOpacity: number;
  moonOpacity: number;
}

const MOOD_PALETTES: Record<AtmosphereMood, MoodPalette> = {
  dawn: {
    skyTop: '#162536',
    skyMid: '#37526c',
    skyHorizon: '#8aa4b7',
    glowColor: 'rgba(218, 198, 182, 0.34)',
    glowPosition: '72% 58%',
    farMountain: '#4c657c',
    midMountain: '#2f4356',
    midHighlight: 'rgba(176, 200, 218, 0.22)',
    nearMountain: '#1e2e3d',
    frontSlope: '#121d28',
    cloudTint: '#dce8f0',
    cloudOpacity: 0.42,
    starsOpacity: 0.22,
    moonOpacity: 0.16,
  },
  mist: {
    skyTop: '#243642',
    skyMid: '#4c6876',
    skyHorizon: '#b1c3c9',
    glowColor: 'rgba(220, 232, 236, 0.36)',
    glowPosition: '36% 52%',
    farMountain: '#5f7782',
    midMountain: '#384c57',
    midHighlight: 'rgba(202, 218, 222, 0.26)',
    nearMountain: '#23333c',
    frontSlope: '#152026',
    cloudTint: '#e6eff2',
    cloudOpacity: 0.54,
    starsOpacity: 0,
    moonOpacity: 0,
  },
  slate: {
    skyTop: '#273440',
    skyMid: '#516371',
    skyHorizon: '#b5c2ca',
    glowColor: 'rgba(210, 222, 230, 0.28)',
    glowPosition: '58% 48%',
    farMountain: '#586c7a',
    midMountain: '#33424f',
    midHighlight: 'rgba(182, 200, 212, 0.22)',
    nearMountain: '#1f2b35',
    frontSlope: '#131b22',
    cloudTint: '#dde6ec',
    cloudOpacity: 0.48,
    starsOpacity: 0,
    moonOpacity: 0,
  },
  ridge: {
    skyTop: '#27435e',
    skyMid: '#5b82a1',
    skyHorizon: '#d9e5ee',
    glowColor: 'rgba(255, 250, 238, 0.42)',
    glowPosition: '64% 46%',
    farMountain: '#63809a',
    midMountain: '#38526a',
    midHighlight: 'rgba(226, 238, 248, 0.32)',
    nearMountain: '#213344',
    frontSlope: '#14212d',
    cloudTint: '#f2f7fa',
    cloudOpacity: 0.56,
    starsOpacity: 0,
    moonOpacity: 0,
  },
  golden: {
    skyTop: '#262e39',
    skyMid: '#595a63',
    skyHorizon: '#c89b6e',
    glowColor: 'rgba(235, 178, 108, 0.42)',
    glowPosition: '76% 62%',
    farMountain: '#5c5a63',
    midMountain: '#393942',
    midHighlight: 'rgba(228, 180, 120, 0.26)',
    nearMountain: '#23262e',
    frontSlope: '#15181f',
    cloudTint: '#ecd8c2',
    cloudOpacity: 0.46,
    starsOpacity: 0,
    moonOpacity: 0,
  },
  dusk: {
    skyTop: '#0e1626',
    skyMid: '#24314a',
    skyHorizon: '#8a6b6e',
    glowColor: 'rgba(218, 152, 130, 0.32)',
    glowPosition: '60% 66%',
    farMountain: '#2f3d57',
    midMountain: '#1d283d',
    midHighlight: 'rgba(196, 158, 152, 0.2)',
    nearMountain: '#121a29',
    frontSlope: '#0a101b',
    cloudTint: '#b8a8b2',
    cloudOpacity: 0.3,
    starsOpacity: 0.68,
    moonOpacity: 0.92,
  },
};

const STARS = [
  { x: 11, y: 12, r: 1.1, o: 0.7 },
  { x: 19, y: 21, r: 0.8, o: 0.45 },
  { x: 26, y: 9, r: 1.2, o: 0.8 },
  { x: 34, y: 18, r: 0.9, o: 0.5 },
  { x: 43, y: 11, r: 1.0, o: 0.65 },
  { x: 52, y: 7, r: 0.85, o: 0.55 },
  { x: 61, y: 15, r: 1.1, o: 0.72 },
  { x: 68, y: 8, r: 0.9, o: 0.5 },
  { x: 79, y: 14, r: 1.2, o: 0.78 },
  { x: 87, y: 10, r: 0.85, o: 0.6 },
  { x: 92, y: 22, r: 1.0, o: 0.5 },
  { x: 8, y: 28, r: 0.8, o: 0.4 },
  { x: 47, y: 24, r: 0.75, o: 0.35 },
  { x: 74, y: 25, r: 0.85, o: 0.42 },
];

/** Reusable seamless horizontal cloud band SVG tile */
const CloudBandSvg: React.FC<{
  color: string;
  variant: 'high' | 'mid' | 'valley' | 'low';
  idSuffix: string;
}> = ({ color, variant, idSuffix }) => {
  const filterId = `cloud-blur-${variant}-${idSuffix}`;

  if (variant === 'high') {
    return (
      <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
        <defs>
          <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`} fill={color}>
          <ellipse cx="180" cy="90" rx="170" ry="22" opacity="0.34" />
          <ellipse cx="260" cy="78" rx="110" ry="18" opacity="0.28" />
          <ellipse cx="590" cy="118" rx="220" ry="20" opacity="0.3" />
          <ellipse cx="690" cy="102" rx="120" ry="16" opacity="0.24" />
          <ellipse cx="1010" cy="72" rx="190" ry="22" opacity="0.32" />
        </g>
      </svg>
    );
  }

  if (variant === 'mid') {
    return (
      <svg viewBox="0 0 1200 260" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
        <defs>
          <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`} fill={color}>
          <ellipse cx="150" cy="150" rx="150" ry="42" opacity="0.48" />
          <ellipse cx="230" cy="126" rx="95" ry="36" opacity="0.44" />
          <ellipse cx="470" cy="166" rx="180" ry="38" opacity="0.4" />
          <ellipse cx="560" cy="136" rx="110" ry="34" opacity="0.36" />
          <ellipse cx="860" cy="144" rx="190" ry="46" opacity="0.46" />
          <ellipse cx="950" cy="118" rx="115" ry="32" opacity="0.4" />
          <ellipse cx="1110" cy="162" rx="125" ry="30" opacity="0.34" />
        </g>
      </svg>
    );
  }

  if (variant === 'valley') {
    return (
      <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
        <defs>
          <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`} fill={color}>
          <ellipse cx="200" cy="120" rx="230" ry="38" opacity="0.45" />
          <ellipse cx="540" cy="142" rx="210" ry="32" opacity="0.36" />
          <ellipse cx="900" cy="112" rx="260" ry="40" opacity="0.44" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 1200 180" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
      <defs>
        <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="20" />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`} fill={color}>
        <ellipse cx="140" cy="96" rx="240" ry="34" opacity="0.38" />
        <ellipse cx="640" cy="110" rx="280" ry="38" opacity="0.32" />
        <ellipse cx="1060" cy="90" rx="220" ry="32" opacity="0.36" />
      </g>
    </svg>
  );
};

export const MountainBackdrop: React.FC<MountainBackdropProps> = ({ mood, paused }) => {
  const palette = MOOD_PALETTES[mood];

  return (
    <div
      className={`fixed inset-0 z-0 overflow-hidden pointer-events-none select-none ${
        paused ? 'clouds-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* Atmospheric sky gradient */}
      <div
        className="absolute inset-0 transition-all duration-[1600ms] ease-out"
        style={{
          background: `linear-gradient(180deg, ${palette.skyTop} 0%, ${palette.skyMid} 46%, ${palette.skyHorizon} 82%, ${palette.midMountain} 100%)`,
        }}
      />

      {/* Soft sun/horizon glow */}
      <div
        className="absolute inset-0 transition-all duration-[1800ms] ease-out"
        style={{
          background: `radial-gradient(ellipse 60% 42% at ${palette.glowPosition}, ${palette.glowColor}, transparent 75%)`,
        }}
      />

      {/* Quiet stars layer (fades in softly at dawn & dusk) */}
      <svg
        viewBox="0 0 100 50"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 w-full h-1/2 transition-opacity duration-[1800ms]"
        style={{ opacity: palette.starsOpacity }}
      >
        {STARS.map((star, idx) => (
          <circle
            key={idx}
            cx={star.x}
            cy={star.y}
            r={star.r * 0.14}
            fill="#f5f3ee"
            opacity={star.o}
          />
        ))}
      </svg>

      {/* Subtle crescent moon */}
      <svg
        viewBox="0 0 80 80"
        className="absolute right-[13%] top-[9%] w-10 h-10 md:w-12 md:h-12 transition-opacity duration-[1800ms]"
        style={{ opacity: palette.moonOpacity }}
      >
        <defs>
          <mask id="crescent-mask">
            <rect width="80" height="80" fill="white" />
            <circle cx="48" cy="34" r="20" fill="black" />
          </mask>
        </defs>
        <circle cx="38" cy="40" r="20" fill="#f7efe2" mask="url(#crescent-mask)" />
      </svg>

      {/* Layer 1: High cirrus clouds */}
      <div
        className="absolute inset-x-0 top-[4%] h-[24vh] overflow-hidden transition-opacity duration-[1600ms]"
        style={{ opacity: palette.cloudOpacity * 0.72 }}
      >
        <div className="cloud-track-high flex w-[200%] h-full">
          <CloudBandSvg color={palette.cloudTint} variant="high" idSuffix="a" />
          <CloudBandSvg color={palette.cloudTint} variant="high" idSuffix="b" />
        </div>
      </div>

      {/* Layer 2: Distant mountain silhouette */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-[18vh] md:bottom-[20vh] w-full h-[38vh] transition-colors duration-[1600ms]"
      >
        <path
          d="M0,420 L0,258 L95,212 L182,238 L278,154 L366,196 L448,168 L542,226 L635,142 L718,176 L812,118 L904,178 L1002,134 L1106,192 L1202,148 L1312,216 L1388,184 L1440,210 L1440,420 Z"
          fill={palette.farMountain}
          className="transition-all duration-[1600ms]"
        />
      </svg>

      {/* Layer 3: Mid cumulus clouds drifting across distant peaks */}
      <div
        className="absolute inset-x-0 bottom-[26vh] md:bottom-[28vh] h-[28vh] overflow-hidden transition-opacity duration-[1600ms]"
        style={{ opacity: palette.cloudOpacity }}
      >
        <div className="cloud-track-mid flex w-[200%] h-full">
          <CloudBandSvg color={palette.cloudTint} variant="mid" idSuffix="a" />
          <CloudBandSvg color={palette.cloudTint} variant="mid" idSuffix="b" />
        </div>
      </div>

      {/* Layer 4: Midground granite ridge with subtle lit crest */}
      <svg
        viewBox="0 0 1440 400"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-[10vh] md:bottom-[11vh] w-full h-[34vh]"
      >
        <path
          d="M0,400 L0,248 L112,190 L214,226 L318,144 L402,192 L512,132 L614,202 L724,162 L836,222 L958,136 L1068,184 L1182,112 L1284,178 L1364,154 L1440,198 L1440,400 Z"
          fill={palette.midMountain}
          className="transition-all duration-[1600ms]"
        />
        <path
          d="M0,248 L112,190 L214,226 L318,144 L402,192 L512,132 L614,202 L724,162 L836,222 L958,136 L1068,184 L1182,112 L1284,178 L1364,154 L1440,198"
          fill="none"
          stroke={palette.midHighlight}
          strokeWidth="2"
          className="transition-all duration-[1600ms]"
        />
      </svg>

      {/* Layer 5: Drifting valley fog ribbon weaving between mid and foreground ridges */}
      <div
        className="absolute inset-x-0 bottom-[14vh] md:bottom-[16vh] h-[22vh] overflow-hidden transition-opacity duration-[1600ms]"
        style={{ opacity: palette.cloudOpacity * 0.85 }}
      >
        <div className="cloud-track-valley flex w-[200%] h-full">
          <CloudBandSvg color={palette.cloudTint} variant="valley" idSuffix="a" />
          <CloudBandSvg color={palette.cloudTint} variant="valley" idSuffix="b" />
        </div>
      </div>

      {/* Layer 6: Foreground alpine ridge silhouette */}
      <svg
        viewBox="0 0 1440 340"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 w-full h-[28vh]"
      >
        <path
          d="M0,340 L0,174 L126,118 L244,176 L378,132 L492,204 L628,162 L768,214 L912,158 L1042,208 L1176,126 L1308,168 L1440,118 L1440,340 Z"
          fill={palette.nearMountain}
          className="transition-all duration-[1600ms]"
        />
      </svg>

      {/* Layer 7: Subtle lower mist drifting over the foreground foothills */}
      <div
        className="absolute inset-x-0 bottom-[4vh] h-[16vh] overflow-hidden transition-opacity duration-[1600ms]"
        style={{ opacity: palette.cloudOpacity * 0.55 }}
      >
        <div className="cloud-track-low flex w-[200%] h-full">
          <CloudBandSvg color={palette.cloudTint} variant="low" idSuffix="a" />
          <CloudBandSvg color={palette.cloudTint} variant="low" idSuffix="b" />
        </div>
      </div>

      {/* Front deep anchor slope */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 w-full h-[12vh]"
      >
        <path
          d="M0,160 L0,92 L220,58 L460,104 L740,76 L1020,114 L1260,64 L1440,88 L1440,160 Z"
          fill={palette.frontSlope}
          className="transition-all duration-[1600ms]"
        />
      </svg>

      {/* Gentle atmospheric vignette to frame the central open book */}
      <div
        className="absolute inset-0 mist-layer-breathe"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 50%, transparent 45%, rgba(10, 16, 24, 0.34) 100%)',
        }}
      />
    </div>
  );
};
