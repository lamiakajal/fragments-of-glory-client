'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="intro">
      <h1>Something went wrong</h1>
      <p role="alert">The experience could not be displayed. Try loading it again.</p>
      <button type="button" className="primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
