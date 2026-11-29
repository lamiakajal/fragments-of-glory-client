'use client';

import { useState } from 'react';
import type { Scene } from '@/lib/sceneSchema';

function PlaceholderArt({ scene }: { scene: Scene }) {
  const [top, mid, light] = scene.artwork.palette;
  const sky = `sky-${scene.id}`;
  const glow = `glow-${scene.id}`;

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={scene.artwork.alt}
      className="artwork"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.8" stopColor={mid} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={light} stopOpacity="0.9" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <circle cx="1100" cy="520" r="320" fill={`url(#${glow})`} />
      <circle cx="1100" cy="520" r="70" fill={light} />
      <path
        d="M0 640 L240 560 L520 620 L820 540 L1160 610 L1600 520 V900 H0Z"
        fill="#000"
        opacity="0.28"
      />
      <path
        d="M0 740 L300 690 L700 730 L1100 680 L1600 730 V900 H0Z"
        fill="#000"
        opacity="0.42"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={120 + i * 190}
          y={300 + (i % 3) * 40}
          width="44"
          height="420"
          fill="#000"
          opacity="0.3"
        />
      ))}
      <path d="M0 820 L400 790 L900 830 L1600 800 V900 H0Z" fill="#000" opacity="0.6" />
      <text
        x="1560"
        y="866"
        textAnchor="end"
        fontFamily="Georgia, serif"
        fontSize="22"
        fill="#fff"
        opacity="0.55"
      >
        PLACEHOLDER ARTWORK
      </text>
    </svg>
  );
}

/**
 * Shows final artwork when a scene has an image, otherwise generated
 * placeholder art. Image loading and failure are both handled visibly.
 */
export function Artwork({ scene }: { scene: Scene }) {
  const hasImage = scene.artwork.kind === 'image' && Boolean(scene.artwork.src);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    hasImage ? 'loading' : 'ready',
  );

  if (!hasImage || status === 'error') {
    return (
      <>
        <PlaceholderArt scene={scene} />
        {status === 'error' && (
          <p role="alert" className="artwork-message">
            This artwork could not be loaded. A placeholder is shown instead.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed artwork is animated, so a plain img keeps the camera maths simple */}
      <img
        src={scene.artwork.src}
        alt={scene.artwork.alt}
        className="artwork"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
      {status === 'loading' && (
        <p role="status" className="artwork-message">
          Loading artwork…
        </p>
      )}
    </>
  );
}
