import fs from 'fs';
import path from 'path';

export const exportMarkdown = async (entry, outputDir) => {
  if (!entry?.fields) throw new Error('Invalid entry format');
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const frontmatter = [
    '---',
    `model: homepageHero`,
    `contentful_id: ${entry.sys?.id || 'mock-id'}`,
    'intent: rewrite',
    'status: pending',
    '---',
    ''
  ].join('\n').replace(/\\n/g, '\n'); // ensure real newlines

  const body = [
    `### Kicker\n${entry.fields.kicker || ''}`,
    `\n\n### Heading\n${entry.fields.heading || ''}`,
    `\n\n### Subhead\n${entry.fields.subhead || ''}`,
    `\n\n### Text\n${entry.fields.text || ''}`
  ].join('\n').replace(/\\n/g, '\n'); // ensure real newlines

  const filePath = path.join(outputDir, 'content.md');
  fs.writeFileSync(filePath, frontmatter + body, 'utf8');
  return filePath;
};