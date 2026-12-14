import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const HighwayDrive: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const time = frame / fps;

  const mountainOffset = (frame * 1.5) % 1920;
  const cityOffset = (frame * 4) % 1920;
  const lampOffset = (frame * 18) % 640;
  const roadLineOffset = (frame * 28) % 240;

  const carBounce = Math.sin(frame * 0.45) * 2.5;
  const carPitch = Math.sin(frame * 0.25) * 0.4;
  const wheelRotation = (frame * 22) % 360;

  const carX = interpolate(Math.sin(time * 0.8), [-1, 1], [340, 420]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <svg
        viewBox="0 0 1920 1080"
        width={width}
        height={height}
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="45%" stopColor="#312e81" />
            <stop offset="75%" stopColor="#be185d" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0a0f1d" />
          </linearGradient>

          <linearGradient id="headlightBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>

          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Langit & Matahari */}
        <rect width="1920" height="640" fill="url(#skyGrad)" />
        <circle cx="960" cy="460" r="140" fill="url(#sunGrad)" filter="url(#glow)" />

        {/* Pegunungan */}
        <g transform={`translate(${-mountainOffset}, 0)`}>
          <path
            d="M 0,540 Q 240,410 480,540 T 960,540 T 1440,540 T 1920,540 T 2400,540 T 2880,540 T 3360,540 T 3840,540 L 3840,640 L 0,640 Z"
            fill="#1e1b4b"
            opacity="0.85"
          />
        </g>

        {/* Gedung Kota */}
        <g transform={`translate(${-cityOffset}, 0)`}>
          {Array.from({ length: 40 }).map((_, i) => (
            <rect
              key={i}
              x={i * 100}
              y={580 - (70 + ((i * 37) % 110))}
              width={75}
              height={120}
              fill="#13182b"
              opacity="0.95"
            />
          ))}
        </g>

        {/* Aspal */}
        <rect x="0" y="580" width="1920" height="500" fill="url(#roadGrad)" />
        <line x1="0" y1="620" x2="1920" y2="620" stroke="#eab308" strokeWidth="6" opacity="0.8" />
        <line x1="0" y1="920" x2="1920" y2="920" stroke="#f8fafc" strokeWidth="6" opacity="0.7" />

        {/* Marka Jalan */}
        <g transform={`translate(${-roadLineOffset}, 0)`}>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect
              key={i}
              x={i * 240}
              y="760"
              width="130"
              height="10"
              fill="#ffffff"
              opacity="0.85"
              rx="4"
            />
          ))}
        </g>

        {/* Lampu Jalan */}
        <g transform={`translate(${-lampOffset}, 0)`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={i} transform={`translate(${i * 640}, 0)`}>
              <line x1="600" y1="600" x2="600" y2="380" stroke="#64748b" strokeWidth="7" />
              <path d="M 600,380 Q 600,340 640,340 L 680,340" fill="none" stroke="#64748b" strokeWidth="6" />
              <circle cx="680" cy="344" r="8" fill="#fef08a" filter="url(#glow)" />
            </g>
          ))}
        </g>

        {/* Mobil */}
        <g transform={`translate(${carX}, ${630 + carBounce}) rotate(${carPitch}, 180, 70)`}>
          <polygon points="340,75 340,95 860,190 860,0" fill="url(#headlightBeam)" />
          <ellipse cx="170" cy="115" rx="190" ry="16" fill="#000000" opacity="0.65" />
          <path d="M 10,95 L 30,65 L 85,55 L 140,20 L 250,20 L 295,55 L 340,65 L 345,95 Z" fill="#e11d48" />
          <path d="M 145,25 L 245,25 L 280,55 L 105,55 Z" fill="#0f172a" />
          <path d="M 160,28 L 220,28 L 205,52 L 145,52 Z" fill="#38bdf8" opacity="0.4" />
          <rect x="0" y="45" width="25" height="6" fill="#be123c" rx="2" />
          <line x1="12" y1="51" x2="12" y2="65" stroke="#be123c" strokeWidth="4" />
          <line x1="25" y1="75" x2="335" y2="75" stroke="#be123c" strokeWidth="3" />
          <rect x="8" y="70" width="8" height="12" fill="#ef4444" rx="2" filter="url(#glow)" />
          <polygon points="338,70 345,72 345,84 338,82" fill="#fef08a" filter="url(#glow)" />

          {/* Roda Belakang */}
          <g transform="translate(75, 95)">
            <circle cx="0" cy="0" r="26" fill="#0f172a" stroke="#334155" strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill="#94a3b8" />
            <g transform={`rotate(${wheelRotation})`}>
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#0f172a" strokeWidth="3" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#0f172a" strokeWidth="3" />
            </g>
          </g>

          {/* Roda Depan */}
          <g transform="translate(275, 95)">
            <circle cx="0" cy="0" r="26" fill="#0f172a" stroke="#334155" strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill="#94a3b8" />
            <g transform={`rotate(${wheelRotation})`}>
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#0f172a" strokeWidth="3" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#0f172a" strokeWidth="3" />
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export default HighwayDrive;