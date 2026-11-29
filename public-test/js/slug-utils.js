// ============================================================
//  slug-utils.js — Pure slug helpers (shared customer + admin)
//  No Firebase deps, no side effects. Safe to import anywhere.
// ============================================================

const BASE_URL = 'https://ghostshopza.web.app';

// ---- Lowercase, strip accents, & → "and", non-alnum → "-",
// ---- collapse dashes, trim leading/trailing dashes.
export function slugify(input) {
  if (input == null) return '';
  let s = String(input).toLowerCase().trim();

  // Replace & with " and " so "Cash & Carry" → "cash-and-carry"
  s = s.replace(/&/g, ' and ');

  // Strip accents (é → e, etc.)
  try {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  } catch (_) {
    // Older browsers without normalize — best effort, ignore
  }

  // Non-alphanumeric → dash
  s = s.replace(/[^a-z0-9]+/g, '-');

  // Collapse multiple dashes + trim
  s = s.replace(/-+/g, '-').replace(/^-+|-+$/g, '');

  return s;
}

// ---- Take everything before the first comma (e.g. "66 Wick Street")
export function extractFirstAddressLine(address) {
  if (!address) return '';
  const first = String(address).split(',')[0] || '';
  return first.trim();
}

// ---- Store slug: "golden-gate-super-cash-and-carry-66-wick-street"
export function generateStoreSlug(name, address) {
  const namePart = slugify(name || '');
  const addrPart = slugify(extractFirstAddressLine(address || ''));
  if (!namePart && !addrPart) return '';
  if (!addrPart) return namePart;
  if (!namePart) return addrPart;
  return `${namePart}-${addrPart}`;
}

// ---- Product slug: "clover-full-cream-milk-1lt"
export function generateProductSlug(name) {
  return slugify(name || '');
}

// ---- Ensure uniqueness within a set: base, base-2, base-3, ...
// ---- `existingSet` should be a Set (or array) of existing slugs.
export function uniqueSlug(base, existingSet) {
  const taken = existingSet instanceof Set
    ? existingSet
    : new Set(Array.isArray(existingSet) ? existingSet : []);
  const cleanBase = slugify(base || '');
  if (!cleanBase) return '';
  if (!taken.has(cleanBase)) return cleanBase;
  let n = 2;
  while (taken.has(`${cleanBase}-${n}`)) n++;
  return `${cleanBase}-${n}`;
}

// ---- Public URL builders
export function buildStoreUrl(slug) {
  if (!slug) return '';
  return `${BASE_URL}/store/${encodeURIComponent(slug)}`;
}

export function buildItemUrl(storeSlug, productSlug) {
  if (!storeSlug || !productSlug) return '';
  return `${BASE_URL}/store/${encodeURIComponent(storeSlug)}/${encodeURIComponent(productSlug)}`;
}

// ---- Parse location.pathname for /store/{storeSlug} or /store/{storeSlug}/{productSlug}
// ---- Also supports Firebase Hosting cleanUrls (no .html)
export function parseStorePath(pathname) {
  if (!pathname) return { storeSlug: null, productSlug: null };

  // Strip query/hash defensively
  const path = String(pathname).split('?')[0].split('#')[0];
  const parts = path.split('/').filter(Boolean);

  // Expect: ['store', 'some-slug', 'maybe-product-slug']
  if (parts[0] !== 'store') return { storeSlug: null, productSlug: null };

  const storeSlug = parts[1] || null;
  const productSlug = parts[2] || null;

  // Reject if these look like HTML files (e.g. /store/store.html from Live Server)
  if (storeSlug && storeSlug.endsWith('.html')) {
    return { storeSlug: null, productSlug: null };
  }
  if (productSlug && productSlug.endsWith('.html')) {
    return { storeSlug, productSlug: null };
  }

  return { storeSlug, productSlug };
}