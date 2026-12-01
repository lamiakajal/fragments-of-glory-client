'use client';

import NextImage from 'next/image';
import gsap from 'gsap';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { bestSource, smallestSource } from '@/lib/artwork';
import {
  cameraFor,
  coverSize,
  hotspotVisible,
  overviewFor,
  viewRectFor,
  type ViewRect,
} from '@/lib/camera';
import { initNav, navReducer } from '@/lib/navigation';
import type { PendingChapter, Scene } from '@/lib/sceneSchema';
import { siteConfig } from '@/lib/siteConfig';
import { detectSwipe } from '@/lib/swipe';
import { Artwork } from './Artwork';

const FULL_VIEW: ViewRect = { left: 0, top: 0, width: 1, height: 1 };

// The parallax layer is always a little larger than the screen, so it can move without showing edges.
const PARALLAX_SCALE = 1.03;

// Floating dust specks. Built from fixed numbers, never random, so the page renders the same every time.
const DUST = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: 2 + (i % 3),
  delay: `${-((i * 53) % 24)}s`,
  duration: `${16 + ((i * 7) % 14)}s`,
  drift: `${((i % 5) - 2) * 22}px`,
}));

interface ExperienceProps {
  scenes: Scene[];
  /** Chapters without final artwork. They are shown as clearly marked, disabled items. */
  pending?: PendingChapter[];
}

export function Experience({ scenes, pending = [] }: ExperienceProps) {
  const [nav, dispatch] = useReducer(navReducer, scenes.length, initNav);
  const reduced = usePrefersReducedMotion();
  const [view, setView] = useState<ViewRect>(FULL_VIEW);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  const introRef = useRef<HTMLDivElement>(null);
  const beginRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ x: number; y: number; worldX: number; worldY: number } | null>(
    null,
  );
  const wheelAccumulatorRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const lastCameraRef = useRef<{ sceneId: string; w: number; h: number } | null>(null);

  const scene = scenes[nav.sceneIndex];
  const introArtwork = scenes[0]?.artwork;
  const hotspot = scene?.hotspots.find((item) => item.id === nav.hotspotId) ?? null;

  // Intro: a single slow reveal. Skipped entirely for reduced motion.
  useEffect(() => {
    if (nav.started) return;
    beginRef.current?.focus({ preventScroll: true });
    const intro = introRef.current;
    if (reduced || !intro) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 18,
        duration: 1.4,
        stagger: 0.25,
        ease: 'power2.out',
      });
    }, intro);
    return () => ctx.revert();
  }, [nav.started, reduced]);

  // Measure the screen. Everything about cropping and zoom depends on its size.
  useEffect(() => {
    const stage = stageRef.current;
    if (!nav.started || !stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      setSize((prev) =>
        prev && prev.w === rect.width && prev.h === rect.height
          ? prev
          : { w: rect.width, h: rect.height },
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [nav.started]);

  // Scene entrance: fade up from black and reveal the caption line by line.
  // A layout effect runs before the browser paints, so the new scene never flashes.
  useLayoutEffect(() => {
    if (!nav.started) return;
    const veil = veilRef.current;
    const caption = captionRef.current;
    const layer = parallaxRef.current;
    if (!veil || !caption || !layer || reduced) return;

    const ctx = gsap.context(() => {
      // The new scene starts too close and slightly blurred, then the camera
      // pulls back and focuses, which reads as flying into the painting.
      gsap.fromTo(
        layer,
        { scale: 1.22, filter: 'blur(10px)' },
        { scale: PARALLAX_SCALE, filter: 'blur(0px)', duration: 2.8, ease: 'power3.out' },
      );
      gsap
        .timeline()
        .set(veil, { opacity: 1 })
        .to(veil, { opacity: 0, duration: 1.4, ease: 'power2.out' })
        .from(
          caption.children,
          { opacity: 0, y: 24, duration: 0.9, stagger: 0.12, ease: 'power3.out' },
          0.5,
        );
    });
    return () => ctx.revert();
  }, [nav.started, nav.sceneIndex, reduced]);

  // Camera: glide to the focused hotspot, or sit at the resting position.
  // Scene changes and screen resizes snap instantly instead of gliding.
  useEffect(() => {
    const world = worldRef.current;
    if (!nav.started || !world || !size || size.w <= 0 || size.h <= 0 || !scene) return;
    const { w, h } = size;

    const target = hotspot
      ? cameraFor(hotspot.x, hotspot.y, hotspot.zoom, w, h)
      : overviewFor(w, h, scene.focus);
    setView(viewRectFor(target, w, h));

    const last = lastCameraRef.current;
    const snap =
      reduced || !last || last.sceneId !== scene.id || last.w !== w || last.h !== h;
    lastCameraRef.current = { sceneId: scene.id, w, h };

    // The CSS variable lets hotspot buttons cancel the zoom and keep their size.
    if (snap) {
      gsap.set(world, { x: target.x, y: target.y, scale: target.scale });
      world.style.setProperty('--zoom', String(target.scale));
      return;
    }

    const tween = gsap.to(world, {
      x: target.x,
      y: target.y,
      scale: target.scale,
      duration: 1.6,
      ease: 'power3.inOut',
      overwrite: 'auto',
      onUpdate: () => {
        world.style.setProperty('--zoom', String(gsap.getProperty(world, 'scale')));
      },
    });

    // A short blur while the camera travels gives the move some weight.
    const blur = hotspot
      ? gsap.fromTo(
          world,
          { filter: 'blur(5px)' },
          { filter: 'blur(0px)', duration: 1.2, ease: 'power2.out' },
        )
      : undefined;

    return () => {
      tween.kill();
      blur?.kill();
    };
  }, [nav.started, scene, hotspot, reduced, size]);

  // Slow ambient drift, so the painting is never perfectly still.
  // It scales up a little first, so the moving edges never show empty space.
  useEffect(() => {
    const el = driftRef.current;
    if (!nav.started || reduced || !el) return;
    const tween = gsap.fromTo(
      el,
      { scale: 1.03, xPercent: 0.7, yPercent: 0.4 },
      {
        scale: 1.07,
        xPercent: -0.7,
        yPercent: -0.4,
        duration: 26,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      },
    );
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [nav.started, nav.sceneIndex, reduced]);

  // Gentle parallax: the artwork follows the mouse a little. Mouse only.
  useEffect(() => {
    const stage = stageRef.current;
    const layer = parallaxRef.current;
    if (!nav.started || reduced || !stage || !layer) return;
    const moveX = gsap.quickTo(layer, 'x', { duration: 1.2, ease: 'power3.out' });
    const moveY = gsap.quickTo(layer, 'y', { duration: 1.2, ease: 'power3.out' });
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      moveX(-nx * rect.width * 0.014);
      moveY(-ny * rect.height * 0.014);
    };
    stage.addEventListener('pointermove', onMove);
    return () => {
      stage.removeEventListener('pointermove', onMove);
      gsap.to(layer, { x: 0, y: 0, duration: 0.6 });
    };
  }, [nav.started, reduced]);

  // Guided tour: the camera visits each point of interest by itself.
  // Any action from the visitor stops it (see navReducer).
  useEffect(() => {
    if (!nav.touring || !scene) return;
    const spots = scene.hotspots;
    const index = nav.hotspotId
      ? spots.findIndex((item) => item.id === nav.hotspotId)
      : -1;

    let delay: number;
    let action: () => void;
    if (index === -1) {
      // Resting wide view at the start of a scene.
      const first = spots[0];
      delay = 3800;
      action = first
        ? () => dispatch({ type: 'tourFocus', id: first.id })
        : () => dispatch({ type: 'tourNext' });
    } else {
      const following = spots[index + 1];
      delay = 6500;
      action = following
        ? () => dispatch({ type: 'tourFocus', id: following.id })
        : () => dispatch({ type: 'tourNext' });
    }

    const timer = window.setTimeout(action, delay);
    return () => window.clearTimeout(timer);
  }, [nav.touring, nav.sceneIndex, nav.hotspotId, scene]);

  // Warm the cache with the neighbouring scenes so changing scene feels instant.
  useEffect(() => {
    if (!nav.started || !size) return;
    const dpr = window.devicePixelRatio || 1;
    const needed = coverSize(size.w, size.h).worldW * dpr;
    for (const index of [nav.sceneIndex + 1, nav.sceneIndex - 1]) {
      const neighbour = scenes[index];
      const src = neighbour && bestSource(neighbour.artwork, needed);
      if (src) new Image().src = src;
    }
  }, [nav.started, nav.sceneIndex, scenes, size]);

  // Keep keyboard focus sensible when the detail panel opens and closes.
  // The tour opens hotspots too, but must not steal focus, so only visitor-opened ones count.
  useEffect(() => {
    if (nav.hotspotId) {
      if (lastTriggerRef.current) panelHeadingRef.current?.focus({ preventScroll: true });
    } else if (lastTriggerRef.current) {
      lastTriggerRef.current.focus({ preventScroll: true });
      lastTriggerRef.current = null;
    }
  }, [nav.hotspotId]);

  // Keyboard: arrows change scene, Escape zooms back out.
  useEffect(() => {
    if (!nav.started) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') dispatch({ type: 'next' });
      else if (event.key === 'ArrowLeft') dispatch({ type: 'prev' });
      else if (event.key === 'Escape') dispatch({ type: 'clearFocus' });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nav.started]);

  if (!scene) {
    return (
      <main className="intro">
        <p role="alert">No scenes are available right now. Please try again later.</p>
      </main>
    );
  }

  const begin = () => {
    const intro = introRef.current;
    if (reduced || !intro) {
      dispatch({ type: 'begin' });
      return;
    }
    gsap.to(intro, {
      opacity: 0,
      duration: 0.9,
      ease: 'power2.inOut',
      onComplete: () => {
        dispatch({ type: 'begin' });
        window.setTimeout(() => dispatch({ type: 'startTour' }), 650);
      },
    });
  };

  if (!nav.started) {
    return (
      // The key forces React to build a fresh element. Without it React would reuse
      // this node for the stage and keep the opacity: 0 that GSAP left behind.
      <main key="intro" className="intro" ref={introRef}>
        {introArtwork?.kind === 'image' && introArtwork.src && (
          <div className="intro-gallery" aria-hidden="true">
            <NextImage src={introArtwork.src} alt="" fill priority sizes="100vw" />
            <span className="intro-gallery-glass" />
          </div>
        )}
        <div className="intro-clouds" aria-hidden="true" />
        <div className="intro-copy">
          <h1 data-reveal>{siteConfig.name}</h1>
          <p data-reveal className="lede">
            {siteConfig.description}
          </p>
          <button
            data-reveal
            ref={beginRef}
            type="button"
            className="primary"
            onClick={begin}
          >
            Begin the journey
          </button>
          {pending.length > 0 && (
            <p data-reveal className="credit">
              {pending.map((item) => item.chapter).join(' and ')}{' '}
              {pending.length === 1 ? 'is' : 'are'} still in preparation.
            </p>
          )}
          <p data-reveal className="credit">
            Historical-inspired original artwork, not an exact reconstruction. Created by{' '}
            <a href={siteConfig.creator.github} rel="noopener noreferrer">
              {siteConfig.creator.name}
            </a>
          </p>
        </div>
      </main>
    );
  }

  // World = the artwork layer, sized like "object-fit: cover" so it is never stretched.
  const gradient = `linear-gradient(160deg, ${scene.artwork.palette[0]}, ${scene.artwork.palette[1]})`;
  const world = size && size.w > 0 && size.h > 0 ? coverSize(size.w, size.h) : null;
  const worldStyle = world
    ? { width: world.worldW, height: world.worldH, background: gradient }
    : { background: gradient };

  // On screens narrower than 16:9 some hotspots sit off-screen, so offer a list as well.
  const showPoi =
    size !== null &&
    size.w > 0 &&
    size.h > 0 &&
    scene.hotspots.some(
      (item) =>
        !hotspotVisible(item, size.w, size.h, overviewFor(size.w, size.h, scene.focus)),
    );

  // Ready and pending chapters in story order. Pending ones cannot be opened.
  const chapterButtons = [
    ...scenes.map((item, index) => ({
      kind: 'scene' as const,
      order: item.chapterNumber,
      scene: item,
      index,
    })),
    ...pending.map((item) => ({
      kind: 'pending' as const,
      order: item.chapterNumber,
      chapter: item,
    })),
  ].sort((a, b) => a.order - b.order);

  const minimapImage = smallestSource(scene.artwork);

  const openHotspot = (id: string, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    dispatch({ type: 'focusHotspot', id });
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    swipeStartRef.current = { x: event.clientX, y: event.clientY };
    if (event.pointerType !== 'touch' && !hotspot && worldRef.current) {
      const transform = getComputedStyle(worldRef.current).transform;
      const matrix = transform !== 'none' ? new DOMMatrix(transform) : new DOMMatrix();
      dragRef.current = {
        x: event.clientX,
        y: event.clientY,
        worldX: matrix.e,
        worldY: matrix.f,
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    const drag = dragRef.current;
    const world = worldRef.current;
    if (!drag || !world || !size || hotspot) return;
    const bounds = coverSize(size.w, size.h);
    const scale = Number(gsap.getProperty(world, 'scale')) || 1;
    const nextX = Math.min(
      0,
      Math.max(size.w - bounds.worldW * scale, drag.worldX + event.clientX - drag.x),
    );
    const nextY = Math.min(
      0,
      Math.max(size.h - bounds.worldH * scale, drag.worldY + event.clientY - drag.y),
    );
    gsap.set(world, { x: nextX, y: nextY });
    world.style.setProperty('--zoom', String(scale));
    setView(viewRectFor({ x: nextX, y: nextY, scale }, size.w, size.h));
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    dragRef.current = null;
    if (!start) return;
    const direction = detectSwipe(event.clientX - start.x, event.clientY - start.y);
    if (direction === 'left') dispatch({ type: 'next' });
    if (direction === 'right') dispatch({ type: 'prev' });
  };
  const onWheel = (event: ReactWheelEvent) => {
    const world = worldRef.current;
    if (!world || !size) return;
    event.preventDefault();

    // Normal wheel/trackpad scrolling is the story scrubber: one deliberate
    // scroll gesture advances or reverses one complete cinematic scene.
    // Ctrl/Cmd + wheel remains available for precise camera zoom.
    if (!event.ctrlKey && !event.metaKey) {
      wheelAccumulatorRef.current += event.deltaY || event.deltaX;
      if (Math.abs(wheelAccumulatorRef.current) >= 70) {
        const direction = wheelAccumulatorRef.current > 0 ? 'next' : 'prev';
        wheelAccumulatorRef.current = 0;
        dispatch({ type: direction });
      }
      if (wheelResetTimerRef.current !== null)
        window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumulatorRef.current = 0;
        wheelResetTimerRef.current = null;
      }, 260);
      return;
    }

    if (hotspot) return;
    const current = Number(gsap.getProperty(world, 'scale')) || 1;
    const nextScale = Math.min(2.8, Math.max(1, current - event.deltaY * 0.001));
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;
    const currentX = Number(gsap.getProperty(world, 'x')) || 0;
    const currentY = Number(gsap.getProperty(world, 'y')) || 0;
    const factor = nextScale / current;
    const bounds = coverSize(size.w, size.h);
    const nextX = Math.min(
      0,
      Math.max(
        size.w - bounds.worldW * nextScale,
        pointerX - (pointerX - currentX) * factor,
      ),
    );
    const nextY = Math.min(
      0,
      Math.max(
        size.h - bounds.worldH * nextScale,
        pointerY - (pointerY - currentY) * factor,
      ),
    );
    gsap.to(world, {
      x: nextX,
      y: nextY,
      scale: nextScale,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: true,
    });
    world.style.setProperty('--zoom', String(nextScale));
    setView(viewRectFor({ x: nextX, y: nextY, scale: nextScale }, size.w, size.h));
  };
  const onPanelKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'Escape') dispatch({ type: 'clearFocus' });
  };

  return (
    <main
      key="stage"
      className="stage"
      ref={stageRef}
      data-hotspot={hotspot ? 'open' : 'none'}
      data-poi={showPoi ? 'on' : 'off'}
    >
      <h1 className="sr-only">{siteConfig.name}</h1>
      <p className="sr-only" aria-live="polite">
        {scene.chapter}: {scene.title}
      </p>

      <div
        className="viewer"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipeStartRef.current = null;
          dragRef.current = null;
        }}
        onWheel={onWheel}
      >
        <div className="parallax" ref={parallaxRef}>
          <div className="drift" ref={driftRef}>
            <div className="world" ref={worldRef} style={worldStyle}>
              <Artwork key={scene.id} scene={scene} />
              {scene.hotspots.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="hotspot"
                  style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}
                  aria-label={item.label}
                  aria-expanded={nav.hotspotId === item.id}
                  onClick={(event) => openHotspot(item.id, event.currentTarget)}
                >
                  <span className="hotspot-dot" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
        {!reduced && (
          <div className="dust" aria-hidden="true">
            {DUST.map((speck) => (
              <span
                key={speck.id}
                style={
                  {
                    left: speck.left,
                    '--s': `${speck.size}px`,
                    '--delay': speck.delay,
                    '--d': speck.duration,
                    '--dx': speck.drift,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
        <div className="shade" aria-hidden="true" />
        <div className="frame" aria-hidden="true" />
        <div className="veil" ref={veilRef} aria-hidden="true" />
      </div>

      {!reduced && (
        <button
          type="button"
          className="tour-button"
          aria-pressed={nav.touring}
          onClick={() => dispatch({ type: nav.touring ? 'stopTour' : 'startTour' })}
        >
          {nav.touring ? '❚❚ Pause journey' : '▶ Continue journey'}
        </button>
      )}

      <div
        className="minimap"
        aria-hidden="true"
        style={
          minimapImage
            ? { backgroundImage: `url(${minimapImage})` }
            : { background: gradient }
        }
      >
        <div
          className="minimap-view"
          style={{
            left: `${view.left * 100}%`,
            top: `${view.top * 100}%`,
            width: `${view.width * 100}%`,
            height: `${view.height * 100}%`,
          }}
        />
      </div>

      <div className="caption" ref={captionRef}>
        <p className="chapter-label">{scene.chapter}</p>
        <h2>{scene.title}</h2>
        <p>{scene.summary}</p>
      </div>

      {hotspot && (
        <section className="panel" aria-label="Scene detail" onKeyDown={onPanelKeyDown}>
          <h3 tabIndex={-1} ref={panelHeadingRef}>
            {hotspot.label}
          </h3>
          <p>{hotspot.description}</p>
          <button type="button" onClick={() => dispatch({ type: 'clearFocus' })}>
            Zoom out
          </button>
        </section>
      )}

      {showPoi && (
        <ul className="poi" aria-label="Points of interest">
          {scene.hotspots.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={nav.hotspotId === item.id}
                onClick={(event) => openHotspot(item.id, event.currentTarget)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      <nav className="chapters-nav" aria-label="Chapters">
        <button
          type="button"
          className="step"
          onClick={() => dispatch({ type: 'prev' })}
          disabled={nav.sceneIndex === 0}
          aria-label="Previous scene"
        >
          ‹
        </button>
        {chapterButtons.map((entry) =>
          entry.kind === 'scene' ? (
            <button
              key={entry.scene.id}
              type="button"
              aria-label={`${entry.scene.chapter}: ${entry.scene.title}`}
              title={`${entry.scene.chapter}: ${entry.scene.title}`}
              aria-current={entry.index === nav.sceneIndex ? 'true' : undefined}
              onClick={() => dispatch({ type: 'goTo', index: entry.index })}
            >
              <span
                className="chapter-thumb"
                style={{ backgroundImage: `url(${smallestSource(entry.scene.artwork)})` }}
                aria-hidden="true"
              />
              <span className="chapter-number">{entry.scene.chapterNumber}</span>
            </button>
          ) : (
            <button
              key={entry.chapter.id}
              type="button"
              className="pending"
              disabled
              aria-label={`${entry.chapter.chapter}: ${entry.chapter.title} (artwork pending)`}
              title={`${entry.chapter.chapter}: ${entry.chapter.title} — artwork pending`}
            >
              {entry.chapter.chapterNumber}
            </button>
          ),
        )}
        <button
          type="button"
          className="step"
          onClick={() => dispatch({ type: 'next' })}
          disabled={nav.sceneIndex === scenes.length - 1}
          aria-label="Next scene"
        >
          ›
        </button>
      </nav>

      <p className="credit credit-corner">
        Historical-inspired artwork by{' '}
        <a href={siteConfig.creator.github} rel="noopener noreferrer">
          {siteConfig.creator.name}
        </a>
      </p>
    </main>
  );
}
