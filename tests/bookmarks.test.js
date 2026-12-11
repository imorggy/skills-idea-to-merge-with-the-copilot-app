import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBookmark,
  generateBookmarkSlug,
  loadBookmarks,
  normalizeBookmarkUrl,
} from '../src/lib/bookmarks.js';

test('normalizes a URL with or without https:// to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('https://www.example.com/article'),
    normalizeBookmarkUrl('www.example.com/article'),
  );
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const value of [
    null,
    '',
    '   ',
    '{corrupted',
    JSON.stringify({ url: 'https://example.com' }),
    JSON.stringify('https://example.com'),
    JSON.stringify(42),
    JSON.stringify(null),
  ]) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('loads only valid bookmark objects from stored data', () => {
  const stored = JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-1234' },
    { url: 'https://example.org', slug: 'invalid' },
    'https://legacy.example',
  ]);

  assert.deepEqual(loadBookmarks(stored), [
    { url: 'https://example.com', slug: 'mona-7fk2' },
  ]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('generates short base62 slugs with a mona- prefix and avoids existing slugs', () => {
  const firstSlug = generateBookmarkSlug();
  const nextSlug = generateBookmarkSlug(new Set([firstSlug]));

  assert.match(firstSlug, /^mona-[A-Za-z0-9]{4}$/);
  assert.match(nextSlug, /^mona-[A-Za-z0-9]{4}$/);
  assert.notEqual(nextSlug, firstSlug);
});
