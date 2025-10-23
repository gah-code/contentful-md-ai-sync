// // Placeholder fetcher for homepageHero
// import fs from 'fs';
// import path from 'path';

// export const fetchEntry = async (model = 'homepageHero') => {
//   if (process.env.MOCK_CONTENTFUL === 'true') {
//     const mockPath = path.resolve('tests/mocks/homepageHero.json');
//     return JSON.parse(fs.readFileSync(mockPath, 'utf8'));
//   }

//   // TODO: implement real Contentful API call later
//   return {};
// };

import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';
import { getDeliveryClient } from '../config/contentful.js';
import { normalizeHomepageHero } from '../utils/normalize.js';

export const fetchEntry = async (model = 'homepageHero') => {
  // Keep mock mode for fast tests and offline dev
  if (env.MOCK) {
    const mockPath = path.resolve('tests/mocks/homepageHero.json');
    return JSON.parse(fs.readFileSync(mockPath, 'utf8'));
  }

  // Live mode: use Delivery API (published content)
  const client = getDeliveryClient();

  // If you have a specific entry ID, you can call client.getEntry(id).
  // Otherwise, query by content_type and pick the first (or your preferred filter).
  const res = await client.getEntries({
    content_type: model,
    limit: 1,
    include: 2, // expand assets/links if available
    locale: env.LOCALE,
  });

  if (!res.items.length) {
    throw new Error(
      `No published entries found for content_type="${model}" (locale=${env.LOCALE})`
    );
  }

  // Normalize to the flat shape your exporter expects
  const normalized = normalizeHomepageHero(res.items[0]);

  // exportMarkdown expects "entry.fields.heading" (plain string), so return in that shape:
  return {
    sys: { id: normalized.sys.id },
    fields: {
      kicker: normalized.fields.kicker,
      heading: normalized.fields.heading,
      subhead: normalized.fields.subhead,
      text: normalized.fields.text,
      // keep image/links for future work if you want to serialize them to markdown
      imageUrl: normalized.fields.imageUrl,
      links: normalized.fields.links,
    },
  };
};
