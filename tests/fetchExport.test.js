import fs from 'fs';
import path from 'path';
import { fetchEntry } from '../src/fetch/fetchEntry.js';
import { exportMarkdown } from '../src/fetch/exportMarkdown.js';

describe('Contentful → Markdown Export', () => {
  const outputDir = path.join(process.cwd(), 'contentful-sync/homepageHero');
  const outputFile = path.join(outputDir, 'content.md');

  beforeEach(() => {
    // Ensure mock mode and a clean slate
    process.env.MOCK_CONTENTFUL = 'true';
    if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
  });

  it('should fetch homepageHero entry and export it as content.md', async () => {
    const entry = await fetchEntry('homepageHero');
    expect(entry).toHaveProperty('fields.heading');
    expect(entry.fields.heading).not.toBe('');

    await exportMarkdown(entry, outputDir);
    expect(fs.existsSync(outputFile)).toBe(true);

    const md = fs.readFileSync(outputFile, 'utf8');
    expect(md).toMatch(/---/);
    expect(md).toMatch(/### Heading/);
    expect(md).toContain(entry.fields.heading);
    expect(md).toMatch(/model:\s*homepageHero/); // this is within a JS regex literal; backslash-s is correct here
  });
});