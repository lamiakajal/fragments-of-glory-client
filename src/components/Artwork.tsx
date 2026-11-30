'use client';

import { useEffect, useRef, useState } from 'react';
import { buildSrcSet } from '@/lib/artwork';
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
        d="M0 740 L300 690 L700 730 L1100 680 L1600 730 V900 H0Z"
        fill="#000"
        opacity="0.42"
      />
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
 * Shows the scene image with a loading indicator and a clear fallback.
 * The spinner is plain CSS, not an image.
 */
export function Artwork({ scene }: { scene: Scene }) {
  const art = scene.artwork;
  const hasImage = art.kind === 'image' && Boolean(art.src);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    hasImage ? 'loading' : 'ready',
  );
  const imgRef = useRef<HTMLImageElement>(null);

  // A cached image can finish loading before React attaches onLoad, so check once.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) setStatus('ready');
  }, []);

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
      {/* eslint-disable-next-line @next/next/no-img-element -- the camera animates this element, so a plain img with srcset is simpler than next/image */}
      <img
        ref={imgRef}
        src={art.src}
        srcSet={buildSrcSet(art)}
        // The artwork is scaled to cover the screen, so it can be wider than the viewport.
        sizes="max(100vw, 177.78vh)"
        alt={art.alt}
        className="artwork"
        data-ready={status === 'ready'}
        decoding="async"
        draggable={false}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
      {status === 'loading' && (
        <div role="status" className="artwork-message artwork-loading">
          <span className="spinner" aria-hidden="true" />
          <span>Loading artwork…</span>
        </div>
      )}
    </>
  );
}
