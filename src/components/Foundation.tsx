import { scenes } from '@/data/scenes';
import { siteConfig } from '@/lib/siteConfig';

/**
 * Phase 1 landing view. It proves the data layer and metadata work.
 * The cinematic intro and scene viewer replace this in Phase 2.
 */
export function Foundation() {
  return (
    <main className="shell">
      <header>
        <h1>{siteConfig.name}</h1>
        <p className="lede">{siteConfig.description}</p>
      </header>

      <section aria-labelledby="chapters-heading">
        <h2 id="chapters-heading">Chapters</h2>
        <ol className="chapters">
          {scenes.map((scene) => (
            <li key={scene.id}>
              <span className="chapter-name">{scene.chapter}</span>
              <span className="chapter-title">{scene.title}</span>
            </li>
          ))}
        </ol>
        <p className="note">
          PLACEHOLDER — NOT FINAL MEDIA. The cinematic experience arrives in the next
          phase.
        </p>
      </section>

      <footer>
        <p>
          Created by{' '}
          <a href={siteConfig.creator.github} rel="noopener noreferrer">
            {siteConfig.creator.name}
          </a>
        </p>
      </footer>
    </main>
  );
}
