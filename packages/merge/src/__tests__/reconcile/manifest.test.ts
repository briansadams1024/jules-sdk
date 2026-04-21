import { describe, it, expect, vi } from 'vitest';
import path from 'path';
import { enforceSafeManifestPath } from '../../reconcile/manifest.js';

describe('enforceSafeManifestPath', () => {
  it('allows paths within the current working directory', () => {
    const cwd = process.cwd();
    const safePath = path.join(cwd, '.jules', 'merge', 'manifest.json');
    expect(enforceSafeManifestPath(safePath)).toBe(safePath);
  });

  it('allows the current working directory itself', () => {
    const cwd = process.cwd();
    expect(enforceSafeManifestPath(cwd)).toBe(cwd);
  });

  it('throws an error for paths outside the current working directory', () => {
    const unsafePath = '../../etc/passwd';
    expect(() => enforceSafeManifestPath(unsafePath)).toThrow(
      /Path traversal detected/,
    );
  });

  it('throws an error for absolute paths outside the current working directory', () => {
    const unsafePath = '/etc/passwd';
    expect(() => enforceSafeManifestPath(unsafePath)).toThrow(
      /Path traversal detected/,
    );
  });
});
