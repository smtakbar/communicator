import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

const txtAsTextPlugin = {
  name: 'txt-as-text',
  enforce: 'pre' as const,
  load(id: string) {
    if (id.endsWith('.txt')) {
      return `export default ${JSON.stringify(readFileSync(id, 'utf8'))};`;
    }
  },
};

export default defineConfig({
  plugins: [preact(), txtAsTextPlugin],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
  },
});
