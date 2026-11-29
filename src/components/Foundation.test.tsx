import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { scenes } from '@/data/scenes';
import { Foundation } from './Foundation';

describe('Foundation', () => {
  it('renders the title, every chapter, and the creator credit', () => {
    render(<Foundation />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Fragments of Glory',
    );
    for (const scene of scenes) {
      expect(screen.getByText(scene.title)).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Lamia Kajal' })).toBeInTheDocument();
  });

  it('labels placeholder media clearly', () => {
    render(<Foundation />);
    expect(screen.getByText(/PLACEHOLDER — NOT FINAL MEDIA/)).toBeInTheDocument();
  });
});
