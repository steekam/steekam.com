import cv from './cv.json';

export type Focus = 'full-stack' | 'backend' | 'mobile' | 'ai';
export type ClaimId = keyof typeof cv.claims;
export type RoleId = keyof typeof cv.roles;

export interface Receipt { text: string; label: string; claim: ClaimId }
export interface Reveal { text: string; focus: Focus[]; more: Array<string | Receipt>; posts?: string[]; tryOffline?: boolean }
export type Paragraph = Array<string | Reveal>;

export const focuses: Array<{ slug: Focus; phrase: string; short: string }> = [
  { slug: 'full-stack', phrase: 'full-stack products', short: 'Full-stack' },
  { slug: 'backend', phrase: 'backends that keep data consistent', short: 'Backend' },
  { slug: 'mobile', phrase: 'React Native apps that work offline', short: 'Mobile' },
  { slug: 'ai', phrase: 'AI features people review', short: 'AI' },
];

const r = (text: string, label: string, claim: ClaimId): Receipt => ({ text, label, claim });

export const story: Paragraph[] = [
  [
    "I'm Stephen (Kamau) Wanyee, a product engineer in Nairobi with ",
    {
      text: 'six years',
      focus: [],
      more: ['Since January 2020, at Patrium Health, Kinetic Education, Identigate and Slash Dot Labs. Mostly TypeScript and Python, with React, React Native, Vue, Node.js, Django and Laravel along the way.'],
    },
    ' of web, mobile, backend and AI work, often from customer discovery to production.',
  ],
  [
    'Patrium Health lets home health clinicians record visits instead of writing them up from memory later. I own ',
    {
      text: 'the mobile app they record with',
      focus: ['mobile', 'full-stack'],
      more: [
        'I take features in the ', r('React Native codebase', 'Ownership', 'pat-mobile-fullstack'),
        ' from customer discovery to release. I ', r('cut cold boot', 'Startup', 'pat-cold-boot'),
        ' from about 30 seconds to under two, and added an ', r('MMKV cache', 'Offline data', 'pat-offline-persistence'),
        ' so visit data loads without a connection.',
      ],
      posts: ['react-query-is-not-your-offline-database'],
      tryOffline: true,
    },
    ' and build ',
    {
      text: 'the services that turn recordings into notes a clinician reviews',
      focus: ['ai', 'backend', 'full-stack'],
      more: [
        r('FastAPI pipelines', 'AI pipeline', 'pat-ai-pipeline'), ' turn recordings and referral documents into structured notes. The clinician can ',
        r('review, correct or regenerate', 'Human review', 'pat-ai-review-loop'), ' each one and keeps control of the final record. I rebuilt visit processing on ',
        r('Temporal', 'Orchestration', 'pat-llm-orchestration'), ' to spread the load across model providers, give each agency a fair share and cut provider errors from about 30% of requests.',
      ],
    },
    '.',
  ],
  [
    'When recordings went missing on some phones, I ',
    {
      text: 'traced the losses',
      focus: ['mobile'],
      more: [
        r('Telemetry', 'Tracing', 'pat-recording-recovery'), ' across the app, native recorder, device memory and uploads made each lost session traceable. Earlier, I had forked the LiveKit client and written ',
        r('Kotlin and Swift', 'Native audio', 'pat-native-audio'), ' audio sinks, so one microphone feeds both a live stream and a local recording.',
      ],
    },
    ', and my fixes stopped the customer reports. Later I ',
    {
      text: 'rebuilt capture so an interrupted recording can be repaired',
      focus: ['mobile', 'backend'],
      more: [
        'The new recorder saves durable segments. On the server, ', r('audio repair', 'Media repair', 'pat-media-repair'),
        ' rebuilds the missing metadata of an interrupted file from a healthy sibling segment and validates it before merging.',
      ],
      posts: ['recording-is-a-distributed-system'],
    },
    '.',
  ],
  [
    'I also built ',
    {
      text: 'health record submission',
      focus: ['backend'],
      more: [
        'An ', r('offline work queue', 'Durable queue', 'pat-durable-queue'),
        ' checkpoints each step, so it resumes after a lost connection, a restart or a killed app. A completion check stops finished work from running again. ',
        'Submission ', r('keeps the work on the phone until the record system confirms it', 'EMR', 'pat-ehr'), ' and prevents duplicate records. In the ',
        r('NestJS and GraphQL', 'Batching', 'pat-graphql-batching'), ' services, related reads from one request are batched into a single query.',
      ],
      posts: ['offline-queues-that-dont-lie', 'batching-graphql-field-resolvers-with-one-microtask'],
    },
    ' that sends each finished visit once, even if the connection drops, and ',
    {
      text: 'an evaluation loop for prompt and model changes',
      focus: ['ai'],
      more: [
        'The loop ', r('compares each change', 'Evals', 'pat-eval-loop'),
        ' on quality and cost per visit before release, and flagged production notes become new test cases. In production, model calls ',
        r('return structured results', 'Reliability', 'pat-llm-reliability'), ' and retry when the output comes back truncated.',
      ],
    },
    '.',
  ],
  [
    'Hospice physicians needed to file certifications in a health record system with no API for them. Instead of a three-month integration, I ',
    {
      text: 'built a Chrome side panel in two weeks',
      focus: ['full-stack'],
      more: [
        'The team chose a side panel next to the record and decided to ', r("reuse the dashboard's shared modules", 'Extension', 'pat-extension-fast'),
        ' instead of starting over. One notes component was too tied to the dashboard to move, so I shipped a simpler version first, untangled the shared parts, then released the full one on web and in the extension.',
      ],
    },
    '.',
  ],
  [
    'Before that, I led a three-person team at Kinetic Education that took ',
    {
      text: 'an unfinished ed-tech prototype to launch in two months',
      focus: ['full-stack'],
      more: [
        'Work had gone about three weeks at a time with nothing to show, so I introduced ', r('two-week cycles', 'Cadence', 'kin-cadence'),
        ' that each ended in a demo. I also set up ', r('shared abstractions, conventions and faster CI', 'Launch', 'kin-launch'),
        ' in the Django and React codebase. At school workshops I ', r('watched students use it', 'Field feedback', 'kin-replay'),
        ' and fixed what got in their way. ', r('Two cohorts', 'Outcome', 'kin-cohorts'), ' completed their programs on it.',
      ],
    },
    '. At Identigate, I ',
    {
      text: 'built every module of AssetFix',
      focus: ['full-stack', 'backend'],
      more: [
        r('The MVP', 'Full-stack MVP', 'ide-assetfix-mvp'), ' ran on Laravel, Vue and Inertia.js, and its sales demos helped close clients. I worked ',
        r('test-first with Pest', 'Testing', 'ide-tdd'), ' and added ', r('barcode tagging', 'Barcodes', 'ide-barcodes'),
        ' so staff scan an asset to track where it moves.',
      ],
    },
    ', an asset management product.',
  ],
];

export const services: Array<{ title: string; text: string; focus: Focus[] }> = [
  {
    title: 'Ship a feature across the stack',
    text: 'From customer discovery through the API, the web or mobile client and the release, behind feature flags and a phased rollout.',
    focus: ['full-stack'],
  },
  {
    title: 'Make background work reliable',
    text: 'Job queues and health record integrations that resume after a crash or a lost connection, and never write the same record twice.',
    focus: ['backend'],
  },
  {
    title: 'Own a React Native app',
    text: 'Startup time, offline data, native audio modules in Kotlin and Swift, Expo builds and over-the-air updates.',
    focus: ['mobile'],
  },
  {
    title: 'Put LLM features into production',
    text: 'Pipelines that turn recordings and documents into structured records, review tools that leave the final say with a person, and evaluations that test each prompt or model change on quality and cost.',
    focus: ['ai'],
  },
  {
    title: 'Help founders make technical calls',
    text: 'Decide what to build now and what can wait, find a faster route than a long integration, and set up the delivery cycle, conventions and CI a small team ships with.',
    focus: ['full-stack'],
  },
];

export const jobs: Array<{ role: RoleId; name: string; years: string; focus: Focus[] }> = [
  { role: 'patrium', name: 'Patrium Health', years: 'Oct 2023 to now', focus: ['full-stack', 'backend', 'mobile', 'ai'] },
  { role: 'kinetic', name: 'Kinetic Education', years: '2022 to 2023', focus: ['full-stack'] },
  { role: 'identigate', name: 'Identigate', years: '2021 to 2022', focus: ['full-stack', 'backend'] },
  { role: 'slashdot', name: 'Slash Dot Labs', years: '2020', focus: ['backend'] },
];

export const patriumGroups: Array<{ label: string; focus: Focus[]; claims: ClaimId[] }> = [
  { label: 'Mobile', focus: ['mobile', 'full-stack'], claims: ['pat-mobile-fullstack', 'pat-recording-recovery', 'pat-memory', 'pat-dense-documents', 'pat-expo-release'] },
  { label: 'Backend and AI', focus: ['backend', 'ai'], claims: ['pat-node-services', 'pat-ai-review-loop', 'pat-llm-reliability', 'pat-support-rag', 'pat-graphql-batching'] },
  { label: 'Web and browser extension', focus: ['full-stack'], claims: ['pat-extension-fast', 'pat-react-tools', 'pat-directus', 'pat-agency-config'] },
  { label: 'Shipping and operations', focus: ['full-stack', 'backend', 'mobile', 'ai'], claims: ['pat-release-flags', 'pat-telemetry', 'pat-e2e-tests', 'pat-aws-ops', 'pat-coding-agents'] },
];

// Shorter CV variants that combine claims already on the page.
export const mergedClaims: ClaimId[] = ['pat-mobile-agents', 'pat-ai-records', 'pat-offline-sync'];

export const email = 'kamauwanyee@gmail.com';

export const intro =
  'Stephen (Kamau) Wanyee is a product engineer in Nairobi with six years of web, mobile, backend and applied AI work. ' +
  'He owns the React Native app home health clinicians record visits with, and builds the services that turn each recording into notes a clinician reviews. ' +
  'He also built a Chrome extension in two weeks in place of a three-month integration. Open to remote full-time, contract, part-time and advisory work. https://steekam.me/work/';

export function claimsFor(role: RoleId) {
  return Object.entries(cv.claims).filter(([, c]) => c.role === role).map(([id, c]) => ({ id: id as ClaimId, text: c.text }));
}

// CV wording this page leaves out.
const omitted: Partial<Record<ClaimId, string>> = {
  'pat-extension-fast': '; physician users then grew from 5 to about 100',
};

export function claimText(id: ClaimId) {
  const text = cv.claims[id].text;
  const cut = omitted[id];
  if (cut && !text.includes(cut)) throw new Error(`CV claim ${id} no longer contains "${cut}"`);
  return cut ? text.replace(cut, '') : text;
}

export const roles = cv.roles;
