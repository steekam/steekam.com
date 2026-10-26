import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const option = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
};

const curationFile = path.resolve(root, option('--input', 'data/lasso-curation.json'));
const approvedFile = path.resolve(root, 'public/data/lasso-approved.json');
const auditFile = path.resolve(root, 'data/lasso-approved-audit.json');
const reviewFile = path.resolve(root, 'public/data/lasso-review.json');

const curation = JSON.parse(await readFile(curationFile, 'utf8'));

if (curation.version !== 1 || !Array.isArray(curation.removedIds)) {
  throw new Error('Curation manifest must have version 1 and a removedIds array.');
}

const removedIds = new Set(curation.removedIds);

const approved = JSON.parse(await readFile(approvedFile, 'utf8'));
const audit = JSON.parse(await readFile(auditFile, 'utf8'));
const review = JSON.parse(await readFile(reviewFile, 'utf8'));
const knownIds = new Set(approved.quotes.map((quote) => quote.id));
const unknownIds = [...removedIds].filter((id) => !knownIds.has(id));

if (unknownIds.length) {
  throw new Error(`Curation manifest contains unknown quote IDs: ${unknownIds.join(', ')}`);
}

const keepQuote = (quote) => !removedIds.has(quote.id);
approved.quotes = approved.quotes.filter(keepQuote);
approved.quoteCount = approved.quotes.length;
approved.exportedAt = new Date().toISOString();
audit.quotes = audit.quotes.filter(keepQuote);
audit.quoteCount = audit.quotes.length;
audit.exportedAt = approved.exportedAt;

for (const candidate of review.candidates) {
  if (!removedIds.has(candidate.id)) continue;
  candidate.status = 'reject';
  candidate.reviewedAt = approved.exportedAt;
  candidate.reviewer = 'human-local';
  candidate.reason = 'Removed during local curation pass.';
}
review.reviewedAt = approved.exportedAt;
review.reviewer = 'human-local';
review.method = 'local second-pass curation';

await writeFile(approvedFile, `${JSON.stringify(approved, null, 2)}\n`);
await writeFile(auditFile, `${JSON.stringify(audit, null, 2)}\n`);
await writeFile(reviewFile, `${JSON.stringify(review, null, 2)}\n`);

console.log(`Removed ${removedIds.size} quote${removedIds.size === 1 ? '' : 's'}.`);
console.log(`Approved bundle now contains ${approved.quotes.length} quote${approved.quotes.length === 1 ? '' : 's'}.`);
