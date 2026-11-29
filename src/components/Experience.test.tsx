import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { scenes } from '@/data/scenes';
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
  render(<Experience scenes={scenes} />);
  fireEvent.click(screen.getByRole('button', { name: 'Begin the journey' }));
};

describe('Experience', () => {
  it('starts on the intro with the title and creator credit', () => {
    render(<Experience scenes={scenes} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Fragments of Glory',
    );
    expect(screen.getByRole('link', { name: 'Lamia Kajal' })).toBeInTheDocument();
  });

  it('shows the first scene after beginning', () => {
    begin();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'The Lantern Harbor',
    );
  });

  it('changes scene with the arrow keys', () => {
    begin();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'The Hall of Columns',
    );
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'The Lantern Harbor',
    );
  });

  it('changes scene from the chapter buttons', () => {
    begin();
    fireEvent.click(screen.getByRole('button', { name: 'Chapter Three' }));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'The Ember Skyline',
    );
  });

  it('opens a hotspot and closes it with Escape', () => {
    begin();
    fireEvent.click(screen.getByRole('button', { name: 'The lantern row' }));
    expect(screen.getByRole('region', { name: 'Scene detail' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('region', { name: 'Scene detail' }),
    ).not.toBeInTheDocument();
  });

  it('shows an error message when there are no scenes', () => {
    render(<Experience scenes={[]} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
