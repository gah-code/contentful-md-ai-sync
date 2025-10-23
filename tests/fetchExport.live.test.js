import {
  describe,
  test,
  it,
  expect,
  beforeAll,
  afterEach,
  jest,
} from '@jest/globals';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import contentful from 'contentful';
import { exportMarkdown } from '../src/fetch/exportMarkdown.js';

// --- Config helpers ---
const LOCALE = process.env.CONTENTFUL_LOCALE || 'en-US';
const USE_PREVIEW =
  String(process.env.CONTENTFUL_USE_PREVIEW || 'false').toLowerCase() ===
  'true';

// Optional: pin a specific entry ID to avoid “no items found” flakiness.
// Set in .env as CONTENTFUL_HOMEPAGE_HERO_ID=<entry-id>
const PINNED_ENTRY_ID = process.env.CONTENTFUL_HOMEPAGE_HERO_ID || null;

// Resolve a localized field value to plain string
const resolveLocale = (value) => {
  if (value && typeof value === 'object' && value !== null && LOCALE in value) {
    return value[LOCALE];
  }
  return value;
};

// Normalize homepageHero to the flat shape our exporter expects
const normalizeHomepageHero = (entry) => {
  const { fields, sys } = entry || {};
  if (!fields) throw new Error('Contentful entry missing fields');
  const kicker = resolveLocale(fields.kicker);
  const heading = resolveLocale(fields.heading);
  const subhead = resolveLocale(fields.subhead);
  const text = resolveLocale(fields.text);

  // Image: URL if expanded, else placeholder
  let imageUrl = '';
  const image = fields.image;
  if (image?.fields?.file) {
    const f = resolveLocale(image.fields.file);
    imageUrl = f?.url ? `https:${f.url}` : '';
  } else if (image?.sys?.id) {
    imageUrl = `[asset:${image.sys.id}]`;
  }

  // Links: minimally map to { title, url } if available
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

// Build a Delivery or Preview client based on env
const getClient = () => {
  const base = {
    space: process.env.CONTENTFUL_SPACE_ID,
    environment: process.env.CONTENTFUL_ENVIRONMENT || 'master',
  };
  if (!base.space) throw new Error('Missing CONTENTFUL_SPACE_ID');
  if (!base.environment) throw new Error('Missing CONTENTFUL_ENVIRONMENT');

  if (USE_PREVIEW) {
    const token = process.env.CONTENTFUL_PREVIEW_TOKEN;
    if (!token)
      throw new Error('Missing CONTENTFUL_PREVIEW_TOKEN for preview host');
    return contentful.createClient({
      ...base,
      accessToken: token,
      host: 'preview.contentful.com',
    });
  }

  const token = process.env.CONTENTFUL_DELIVERY_TOKEN;
  if (!token)
    throw new Error('Missing CONTENTFUL_DELIVERY_TOKEN for delivery host');
  return contentful.createClient({
    ...base,
    accessToken: token,
  });
};

describe('LIVE: Contentful → Markdown Export (homepageHero)', () => {
  const outputDir = path.join(process.cwd(), 'contentful-sync/homepageHero');
  const outputFile = path.join(outputDir, 'content.md');

  // Always define at least one test so Jest doesn't error.
  // If LIVE_TEST !== '1', we run a trivial “skipped” test.
  if (process.env.LIVE_TEST !== '1') {
    test('live tests skipped (set LIVE_TEST=1 to enable)', () => {
      expect(true).toBe(true);
    });
    return;
  }

  jest.setTimeout(20000);

  beforeAll(() => {
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
  });

  it('fetches a real homepageHero and exports content.md', async () => {
    const client = getClient();

    // Prefer a pinned entry ID if provided, otherwise query by content type
    let entry;
    if (PINNED_ENTRY_ID) {
      entry = await client.getEntry(PINNED_ENTRY_ID, {
        locale: LOCALE,
        include: 2,
      });
    } else {
      const res = await client.getEntries({
        content_type: 'homepageHero',
        limit: 1,
        include: 2,
        locale: LOCALE,
      });
      if (!res.items.length) {
        throw new Error(
          `No entries found for content_type="homepageHero" (locale=${LOCALE}). ` +
            `Ensure an entry is ${
              USE_PREVIEW ? 'created' : 'published'
            } in Contentful, or set CONTENTFUL_HOMEPAGE_HERO_ID in .env.`
        );
      }
      entry = res.items[0];
    }

    // Normalize and assert required field(s)
    const normalized = normalizeHomepageHero(entry);
    expect(normalized.fields.heading).toBeTruthy();

    // Export using the same exporter used by the unit test
    await exportMarkdown(
      {
        sys: { id: normalized.sys.id },
        fields: {
          kicker: normalized.fields.kicker,
          heading: normalized.fields.heading,
          subhead: normalized.fields.subhead,
          text: normalized.fields.text,
        },
      },
      outputDir
    );

    // Validate the file and important sections
    expect(fs.existsSync(outputFile)).toBe(true);
    const md = fs.readFileSync(outputFile, 'utf8');
    expect(md).toMatch(/---/);
    expect(md).toMatch(/model:\s*homepageHero/);
    expect(md).toMatch(/### Heading/);
    expect(md).toContain(normalized.fields.heading);
  });
});
