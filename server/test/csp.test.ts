import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { inlineScriptHashes } from '../src/app.js';

describe('inlineScriptHashes', () => {
  it('hashes executable inline scripts only', () => {
    const body = "\n      document.documentElement.classList.add('x');\n    ";
    const html = `<head><script>${body}</script><script type="module" src="/a.js"></script><script type="application/ld+json">{"a":1}</script></head>`;
    const expected = `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
    expect(inlineScriptHashes(html)).toEqual([expected]);
  });
});
