import { FlatCompat } from '@eslint/eslintrc';

// Next.js still ships its lint presets in the legacy format, so FlatCompat
// bridges them into ESLint's flat config.
const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default config;
