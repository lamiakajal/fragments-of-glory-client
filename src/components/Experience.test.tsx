import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pendingChapters, scenes } from '@/data/scenes';
import { Experience } from './Experience';

beforeEach(() => {
  // Reduced motion makes every transition instant, so tests do not wait on animation.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: true,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

const begin = () => {
  render(<Experience scenes={scenes} pending={pendingChapters} />);
  fireEvent.click(screen.getByRole('button', { name: 'Begin the journey' }));
};

const sceneTitle = () => screen.getByRole('heading', { level: 2 });

describe('Experience', () => {
  it('starts on the intro with the title and creator credit', () => {
    render(<Experience scenes={scenes} pending={pendingChapters} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Fragments of Glory',
    );
    expect(screen.getByRole('link', { name: 'Lamia Kajal' })).toBeInTheDocument();
    expect(screen.queryByText(/still in preparation/)).not.toBeInTheDocument();
  });

  it('shows the first scene after beginning', () => {
    begin();
    expect(sceneTitle()).toHaveTextContent('The River City');
    expect(screen.getByRole('img', { name: /river quay/ })).toBeInTheDocument();
  });

  it('changes scene with the arrow keys', () => {
    begin();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(sceneTitle()).toHaveTextContent('The Court of Hammurabi');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(sceneTitle()).toHaveTextContent('The River City');
  });

  it('advances the cinematic sequence with a mouse wheel scroll', () => {
    begin();
    fireEvent.wheel(document.querySelector('.viewer')!, { deltaY: 160 });
    expect(sceneTitle()).toHaveTextContent('The Court of Hammurabi');
  });

  it('can reach every ready scene from the chapter buttons', () => {
    begin();
    for (const scene of scenes) {
      fireEvent.click(
        screen.getByRole('button', { name: `${scene.chapter}: ${scene.title}` }),
      );
      expect(sceneTitle()).toHaveTextContent(scene.title);
    }
  });

  it('stops at the last ready scene instead of opening a pending chapter', () => {
    begin();
    fireEvent.click(screen.getByRole('button', { name: /Chapter Nine/ }));
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(sceneTitle()).toHaveTextContent('Ruins, Memory, and Legacy');
    expect(screen.getByRole('button', { name: 'Next scene' })).toBeDisabled();
  });

  it('shows all nine chapters as available artwork', () => {
    begin();
    expect(pendingChapters).toEqual([]);
    expect(
      screen.getByRole('button', {
        name: /Chapter Eight: Political Transition and Fall/,
      }),
    ).toBeEnabled();
  });

  it('opens a hotspot and closes it with Escape', () => {
    begin();
    fireEvent.click(screen.getByRole('button', { name: 'The skyline tower' }));
    expect(screen.getByRole('region', { name: 'Scene detail' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('region', { name: 'Scene detail' }),
    ).not.toBeInTheDocument();
  });

  it('shows a clear message and a placeholder when an image fails to load', () => {
    begin();
    fireEvent.error(screen.getByRole('img', { name: /river quay/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('could not be loaded');
  });

  it('hides the guided tour when the visitor prefers reduced motion', () => {
    begin();
    expect(
      screen.queryByRole('button', { name: /guided tour/i }),
    ).not.toBeInTheDocument();
  });

  it('shows an error message when there are no scenes', () => {
    render(<Experience scenes={[]} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
