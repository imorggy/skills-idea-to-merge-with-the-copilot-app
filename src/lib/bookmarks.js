const SLUG_PATTERN = /^mona-[A-Za-z0-9]{4}$/;
const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeBookmarkUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('Enter a website address to save.');
  }

  const trimmed = value.trim();
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('Enter a valid website address.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http and https links can be saved.');
  }

  const normalized = url.href;
  return url.pathname === '/' && !url.search && !url.hash
    ? normalized.slice(0, -1)
    : normalized;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((entry) => {
    if (
      typeof entry !== 'object' ||
      entry === null ||
      Array.isArray(entry) ||
      typeof entry.url !== 'string' ||
      typeof entry.slug !== 'string' ||
      !SLUG_PATTERN.test(entry.slug)
    ) {
      return [];
    }

    try {
      return [{ url: normalizeBookmarkUrl(entry.url), slug: entry.slug }];
    } catch {
      return [];
    }
  });
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

function randomBase62(length) {
  const values = new Uint8Array(length);
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.getRandomValues) {
    cryptoApi.getRandomValues(values);
  } else {
    for (let index = 0; index < length; index += 1) {
      values[index] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(values, (value) => BASE62[value % BASE62.length]).join('');
}

export function generateBookmarkSlug(existingSlugs = new Set()) {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const slug = `mona-${randomBase62(4)}`;
    if (!existingSlugs.has(slug)) return slug;
  }

  throw new Error('Mona could not create a unique bookmark slug. Try again.');
}
