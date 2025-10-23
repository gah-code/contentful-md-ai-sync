import { env } from '../config/env.js';

// Pull the value for the active locale if Contentful returned a localized map
export const resolveLocale = (value) => {
  if (value && typeof value === 'object' && env.LOCALE in value) {
    return value[env.LOCALE];
  }
  return value;
};

// Minimal normalizer for the homepageHero entry
export const normalizeHomepageHero = (entry) => {
  const { fields, sys } = entry || {};
  if (!fields) throw new Error('Contentful entry missing fields');

  const kicker = resolveLocale(fields.kicker);
  const heading = resolveLocale(fields.heading);
  const subhead = resolveLocale(fields.subhead);
  const text = resolveLocale(fields.text);

  // image: if not expanded, keep a placeholder tag; if expanded, prefer the URL
  let imageUrl = '';
  const image = fields.image;
  if (image?.fields?.file) {
    const f = resolveLocale(image.fields.file);
    imageUrl = f?.url ? `https:${f.url}` : '';
  } else if (image?.sys?.id) {
    imageUrl = `[asset:${image.sys.id}]`;
  }

  // links: you can enrich later (resolve linked entries)
  const links = Array.isArray(fields.links)
    ? fields.links.map((l) => {
        if (l?.fields) {
          const title = resolveLocale(l.fields.title) || 'Untitled';
          const url = resolveLocale(l.fields.url) || '#';
          return { title, url };
        }
        return { title: 'Untitled', url: '#' };
      })
    : [];

  return {
    sys: { id: sys?.id },
    fields: { kicker, heading, subhead, text, imageUrl, links },
  };
};
