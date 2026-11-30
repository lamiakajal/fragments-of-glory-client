'use client';

import gsap from 'gsap';
import { useEffect, useReducer, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cameraFor, OVERVIEW, viewRectFor, type ViewRect } from '@/lib/camera';
import { initNav, navReducer } from '@/lib/navigation';
import type { Scene } from '@/lib/sceneSchema';
import { siteConfig } from '@/lib/siteConfig';
import { detectSwipe } from '@/lib/swipe';
import { Artwork } from './Artwork';

const FULL_VIEW: ViewRect = { left: 0, top: 0, width: 1, height: 1 };

export function Experience({ scenes }: { scenes: Scene[] }) {
  const [nav, dispatch] = useReducer(navReducer, scenes.length, initNav);
  const reduced = usePrefersReducedMotion();
  const [view, setView] = useState<ViewRect>(FULL_VIEW);

  const introRef = useRef<HTMLDivElement>(null);
  const beginRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const scene = scenes[nav.sceneIndex];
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

  // Scene entrance: fade up from black and reveal the caption line by line.
  useEffect(() => {
    if (!nav.started) return;
    const world = worldRef.current;
    const veil = veilRef.current;
    const caption = captionRef.current;
    if (!world || !veil || !caption) return;

    const ctx = gsap.context(() => {
      gsap.set(world, { x: OVERVIEW.x, y: OVERVIEW.y, scale: OVERVIEW.scale });
      world.style.setProperty('--zoom', '1');
      if (reduced) return;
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

  // Camera: move toward the focused hotspot, or back to the overview.
  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!nav.started || !stage || !world) return;

    const targetFor = () => {
      const { width, height } = stage.getBoundingClientRect();
      const target = hotspot
        ? cameraFor(hotspot.x, hotspot.y, hotspot.zoom, width, height)
        : OVERVIEW;
      return { target, width, height };
    };

    const { target, width, height } = targetFor();
    setView(viewRectFor(target, width, height));

    const tween = gsap.to(world, {
      x: target.x,
      y: target.y,
      scale: target.scale,
      duration: reduced ? 0 : 1.6,
      ease: 'power3.inOut',
      overwrite: 'auto',
      // The CSS variable lets hotspot buttons cancel the zoom and keep their size.
      onUpdate: () => {
        world.style.setProperty('--zoom', String(gsap.getProperty(world, 'scale')));
      },
    });

    // A short blur while the camera travels gives the move some weight.
    let blur: gsap.core.Tween | undefined;
    if (!reduced && hotspot) {
      blur = gsap.fromTo(
        world,
        { filter: 'blur(5px)' },
        { filter: 'blur(0px)', duration: 1.2, ease: 'power2.out' },
      );
    }

    // After a resize the old pixel values are wrong, so snap to the new ones.
    const onResize = () => {
      const next = targetFor();
      gsap.set(world, { x: next.target.x, y: next.target.y, scale: next.target.scale });
      world.style.setProperty('--zoom', String(next.target.scale));
      setView(viewRectFor(next.target, next.width, next.height));
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      tween.kill();
      blur?.kill();
    };
  }, [nav.started, nav.sceneIndex, hotspot, reduced]);

  // Keep keyboard focus sensible when the detail panel opens and closes.
  useEffect(() => {
    if (nav.hotspotId) {
      panelHeadingRef.current?.focus({ preventScroll: true });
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
      onComplete: () => dispatch({ type: 'begin' }),
    });
  };

  if (!nav.started) {
    return (
      // The key forces React to build a fresh element. Without it React would reuse
      // this node for the stage and keep the opacity: 0 that GSAP left behind.
      <main key="intro" className="intro" ref={introRef}>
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
        <p data-reveal className="credit">
          Created by{' '}
          <a href={siteConfig.creator.github} rel="noopener noreferrer">
            {siteConfig.creator.name}
          </a>
        </p>
      </main>
    );
  }

  const onPointerDown = (event: ReactPointerEvent) => {
    swipeStartRef.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const direction = detectSwipe(event.clientX - start.x, event.clientY - start.y);
    if (direction === 'left') dispatch({ type: 'next' });
    if (direction === 'right') dispatch({ type: 'prev' });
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
    >
      <h1 className="sr-only">{siteConfig.name}</h1>
      <p className="sr-only" aria-live="polite">
        {scene.chapter}: {scene.title}
      </p>

      <div
        className="viewer"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStartRef.current = null)}
      >
        <div className="world" ref={worldRef}>
          <Artwork key={scene.id} scene={scene} />
          {scene.hotspots.map((item) => (
            <button
              key={item.id}
              type="button"
              className="hotspot"
              style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}
              aria-label={item.label}
              aria-expanded={nav.hotspotId === item.id}
              onClick={(event) => {
                lastTriggerRef.current = event.currentTarget;
                dispatch({ type: 'focusHotspot', id: item.id });
              }}
            >
              <span className="hotspot-dot" aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="shade" aria-hidden="true" />
        <div className="frame" aria-hidden="true" />
        <div className="veil" ref={veilRef} aria-hidden="true" />
      </div>

      <div className="minimap" aria-hidden="true">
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

      <nav className="chapters-nav" aria-label="Chapters">
        <button
          type="button"
          onClick={() => dispatch({ type: 'prev' })}
          disabled={nav.sceneIndex === 0}
          aria-label="Previous scene"
        >
          ‹
        </button>
        {scenes.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-current={index === nav.sceneIndex ? 'true' : undefined}
            onClick={() => dispatch({ type: 'goTo', index })}
          >
            {item.chapter}
          </button>
        ))}
        <button
          type="button"
          onClick={() => dispatch({ type: 'next' })}
          disabled={nav.sceneIndex === scenes.length - 1}
          aria-label="Next scene"
        >
          ›
        </button>
      </nav>

      <p className="credit credit-corner">
        Created by{' '}
        <a href={siteConfig.creator.github} rel="noopener noreferrer">
          {siteConfig.creator.name}
        </a>
      </p>
    </main>
  );
}
