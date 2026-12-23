import cv from './cv.json';

export type RoleId = keyof typeof cv.roles;
export type ClaimId = keyof typeof cv.claims;

export type Focus = 'full-stack' | 'backend' | 'mobile' | 'ai';
const all: Focus[] = ['full-stack', 'backend', 'mobile', 'ai'];

export const focuses: Array<{ slug: Focus; phrase: string; short: string }> = [
  { slug: 'full-stack', phrase: 'full-stack products', short: 'Full-stack' },
  { slug: 'backend', phrase: 'backends that keep data consistent', short: 'Backend' },
  { slug: 'mobile', phrase: 'React Native apps that work offline', short: 'Mobile' },
  { slug: 'ai', phrase: 'AI features people review', short: 'AI' },
];

export const headline = `I build ${focuses.slice(0, -1).map((focus) => focus.phrase).join(', ')} and ${focuses.at(-1)!.phrase}.`;

export interface Receipt { text: string; label: string; claim: ClaimId }
export interface Reveal { text: string; focus: Focus[]; more: Array<string | Receipt> }
export type Paragraph = Array<string | Reveal>;

const r = (text: string, label: string, claim: ClaimId): Receipt => ({ text, label, claim });

export const story: Paragraph[] = [
  [
    "I'm Stephen Wanyee, a product engineer in Nairobi with ",
    {
      text: 'six years',
      focus: [],
      more: ['Since January 2020, at Patrium Health, Kinetic Education, Identigate and Slash Dot Labs. Mostly TypeScript and Python, with React, React Native, Vue, Node.js and Laravel along the way.'],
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
    },
    ' and build ',
    {
      text: 'the services that turn recordings into notes a clinician reviews',
      focus: ['ai', 'backend', 'full-stack'],
      more: [
        r('FastAPI pipelines', 'AI pipeline', 'pat-ai-pipeline'), ' turn recordings and referral documents into structured notes. The clinician can ',
        r('review, correct or regenerate', 'Human review', 'pat-ai-review-loop'), ' each one and keeps control of the final record. I rebuilt visit processing on ',
        r('Temporal', 'Orchestration', 'pat-llm-orchestration'), ' with batching by token size, a fair share for each agency and failover between providers, which took failed model requests from about 30% to none.',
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
    ', and the fixes that followed stopped the customer reports. Later I ',
    {
      text: 'rebuilt capture so an interrupted recording can be repaired',
      focus: ['mobile', 'backend'],
      more: [
        'The new recorder saves durable segments. On the server, ', r('audio repair', 'Media repair', 'pat-media-repair'),
        ' rebuilds the missing metadata of an interrupted file from a healthy sibling segment and validates it before merging.',
      ],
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
    "Hospice physicians needed to file certifications in a health record system with no API for them. Working from the customer's requirements and what our web platform already did, I ",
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
        '. At school workshops I ', r('watched students use it', 'Field feedback', 'kin-replay'),
        ' and fixed what got in their way. ', r('Two cohorts', 'Outcome', 'kin-cohorts'), ' completed their programs on it.',
      ],
    },
    '. At Identigate, I ',
    {
      text: 'built the first modules of AssetFix',
      focus: ['full-stack', 'backend'],
      more: [
        r('The first modules', 'Asset management', 'ide-assetfix-mvp'), " were shaped around the first customer's needs, ran on Laravel, Vue and Inertia.js, and helped close that customer. I worked ",
        r('test-first with Pest', 'Testing', 'ide-tdd'), ' and added ', r('barcode tagging', 'Barcodes', 'ide-barcodes'),
        ' so staff scan an asset to track where it moves.',
      ],
    },
    ', an asset management product.',
  ],
];

export const services: Array<{ group: string; note?: string; offers: Array<{ problem: string; focus: Focus[]; text: string }> }> = [
  {
    group: 'Fix what you have',
    note: 'We start with a call where you walk me through the product and the codebase. After a 48-hour audit you get the findings, what to fix first and a proposed way to work together.',
    offers: [
      {
        problem: 'Your prototype works, and now real users are coming',
        focus: ['full-stack', 'mobile'],
        text: 'However it was built, AI tools included, I find what will break, such as slow screens, missing checks and untested code, and fix it without throwing the work away.',
      },
      {
        problem: 'Every change is slow or risky',
        focus: ['full-stack'],
        text: 'I take over the codebase, including one your developer left behind, and fix it in stages while you keep shipping.',
      },
      {
        problem: 'Your app or API is slow',
        focus: ['mobile', 'backend'],
        text: 'I measure first, then fix slow startup, heavy screens, slow endpoints and slow queries.',
      },
      {
        problem: 'Your cloud bill keeps growing',
        focus: ['backend'],
        text: 'I map your architecture on AWS or GCP, find what is over-provisioned, size it properly and tighten permissions along the way.',
      },
    ],
  },
  {
    group: 'Catch problems early',
    offers: [
      {
        problem: 'Every release brings new bugs, and users find them first',
        focus: ['full-stack', 'backend', 'mobile'],
        text: 'I add error tracking, tracing, metrics and alerts so you see failures early and can trace them to a cause. Feature flags and rollbacks keep a bad release small.',
      },
      {
        problem: 'Your team is buried in repeat work',
        focus: ['backend', 'ai'],
        text: 'Those alerts, bug reports and support emails can get a first pass from an agent before a person reviews them. Routine steps run as automations.',
      },
    ],
  },
  {
    group: 'Build what is missing',
    offers: [
      {
        problem: 'You want AI doing a real job',
        focus: ['ai'],
        text: 'Workflows that turn audio and documents into data, or assistants that answer from your own content and act through your API. I also fix AI features that fail or cost too much.',
      },
      {
        problem: 'Your product needs something new',
        focus: ['full-stack', 'mobile'],
        text: 'Payments, voice recording or offline support, shipped into the product you already have.',
      },
      {
        problem: 'Two systems need to talk, and one was not built for it',
        focus: ['backend'],
        text: 'I integrate through the API where there is one. Where there is none, I use automation or a browser extension.',
      },
      {
        problem: 'You are starting from an idea',
        focus: ['full-stack', 'mobile'],
        text: 'A prototype in front of real users first, then the web or mobile app through to release.',
      },
    ],
  },
];

export const projects: Array<{ shot: 'patrium' | 'assetfix' | 'kwetupride' | 'sauti'; name: string; url: string; tags: string[]; text: string }> = [
  { shot: 'patrium', name: 'Patrium Health', url: 'https://patriumhealth.com/', tags: ['Employer', 'Mobile'], text: 'AI-powered clinical platform for home health and hospice.' },
  { shot: 'assetfix', name: 'AssetFix', url: 'https://assetfix.co/', tags: ['Employer', 'SaaS'], text: 'Asset and maintenance management, from registers to work orders.' },
  { shot: 'kwetupride', name: 'KwetuPride', url: 'https://kwetupride.com/', tags: ['Client', 'Platform'], text: 'Mentorship and workplace reviews for LGBTQ+ professionals across Africa.' },
  { shot: 'sauti', name: 'Sauti Sessions', url: 'https://sautisessions.com/', tags: ['Client', 'Website'], text: 'Civic storytelling and dialogue network, with live shows and documentaries.' },
];

export const skills: Array<{ group: string; items: Array<[string, string]> }> = [
  { group: 'Understand the problem', items: [
    ['Requirements gathering', 'Turning a vague ask into what must be true when it is done.'],
    ['Customer discovery', 'Talking to the people who use the product, and watching them use it.'],
    ['Mental models', "First principles, second-order effects, inversion, trade-offs and Chesterton's fence. I pick the one that fits the problem, not the one I know best."],
    ['Process mapping and automation', 'Mapping how work flows today, then automating the repetitive, error-prone steps.'],
  ] },
  { group: 'Design the system', items: [
    ['System design and architecture', 'Choosing boundaries, data flow and trade-offs that fit the product now and where it is heading.'],
    ['Domain modelling', 'Naming things the way the business does, keeping separate models apart, and keeping the rules that must always hold in one place.'],
    ['Integration design', 'Connecting systems through their APIs, or around them when there are none, translating at the edge.'],
    ['Cloud computing', 'Servers, networking, access, cost and deployment on AWS, GCP, Cloudflare and Railway.'],
  ] },
  { group: 'Keep it running', items: [
    ['Designing for failure', 'Timeouts, retries and isolation, on the assumption that every dependency will eventually be slow or down.'],
    ['Performance engineering', 'Measuring first, then fixing the real bottleneck.'],
    ['Observability', 'Logs, metrics, traces and alerts, so I hear about problems before customers do.'],
    ['Testing and release', 'Tests, pipelines, flags and rollbacks that make shipping routine.'],
    ['Evaluating AI', 'Measuring the quality and cost of model output instead of trusting a demo.'],
  ] },
  { group: 'Work with people', items: [
    ['Planning and project management', 'Scoping, slicing work into steps that can be demoed, and keeping risk and stakeholders in view.'],
    ['Technical leadership', 'Setting direction, conventions and review standards for a team.'],
    ['Communication', 'Writing documentation, explaining trade-offs to non-engineers, presenting finished work.'],
    ['Using AI tools well', 'Coding agents as a multiplier, with design and review decisions kept with me.'],
  ] },
];

export const stack = [
  { label: 'Web and mobile', items: ['TypeScript', 'React', 'React Native', 'Expo', 'Vue', 'Inertia.js', 'Tailwind CSS'] },
  { label: 'Backend', items: ['Node.js', 'NestJS', 'Python', 'FastAPI', 'Laravel', 'GraphQL', 'PostgreSQL', 'Redis'] },
  { label: 'AI', items: ['LiteLLM', 'AWS Bedrock', 'Weaviate', 'Langfuse', 'Temporal', 'LiveKit'] },
  { label: 'Cloud and tooling', items: ['AWS', 'GCP', 'Cloudflare', 'Railway', 'GitLab CI/CD', 'Sentry', 'Windmill', 'Playwright', 'Maestro'] },
];

export const jobs: Array<{ role: RoleId; name: string; years: string; focus: Focus[]; overview: string }> = [
  { role: 'patrium', name: 'Patrium Health', years: '2023 to now', focus: all, overview: 'Mobile, backend, AI, integrations, web, reliability and cloud work on a home health product, where I own the React Native app.' },
  { role: 'kinetic', name: 'Kinetic Education', years: '2022 to 2023', focus: ['full-stack'], overview: 'Led a three-person team from prototype to launch, and advised client projects on performance and legacy code.' },
  { role: 'identigate', name: 'Identigate', years: '2021 to 2022', focus: ['full-stack', 'backend'], overview: "Built the first modules of an asset management product around its first customer's needs." },
  { role: 'slashdot', name: 'Slash Dot Labs', years: '2020', focus: ['backend'], overview: 'Payments, production web apps and continuous integration.' },
];

export const patriumGroups: Array<{ label: string; focus: Focus[]; claims: ClaimId[] }> = [
  { label: 'Mobile', focus: ['mobile', 'full-stack'], claims: ['pat-mobile-fullstack', 'pat-expo-release', 'pat-cold-boot', 'pat-memory', 'pat-durable-queue', 'pat-offline-persistence', 'pat-native-audio'] },
  { label: 'Backend', focus: ['backend'], claims: ['pat-node-services', 'pat-graphql-batching'] },
  { label: 'AI', focus: ['ai'], claims: ['pat-ai-pipeline', 'pat-ai-review-loop', 'pat-llm-orchestration', 'pat-llm-reliability', 'pat-eval-loop', 'pat-support-rag'] },
  { label: 'Integrations', focus: ['backend'], claims: ['pat-integrations', 'pat-ehr'] },
  { label: 'Web and browser extension', focus: ['full-stack'], claims: ['pat-extension-fast', 'pat-react-tools', 'pat-directus', 'pat-agency-config', 'pat-dense-documents'] },
  { label: 'Reliability', focus: all, claims: ['pat-telemetry', 'pat-release-flags', 'pat-recording-recovery', 'pat-media-repair', 'pat-e2e-tests'] },
  { label: 'Cloud and tooling', focus: all, claims: ['pat-aws-ops', 'pat-windmill', 'pat-coding-agents'] },
];

// Shorter CV variants that combine claims already on the page.
export const mergedClaims: ClaimId[] = ['pat-mobile-agents', 'pat-ai-records', 'pat-offline-sync', 'pat-mobile-boot'];

export function claimsFor(role: RoleId) {
  return Object.entries(cv.claims).filter(([, c]) => c.role === role).map(([id]) => id as ClaimId);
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

// For people introducing me for a job.
export const intro = [
  "Hi, I'd like to introduce you to Stephen Wanyee, in case you're hiring.",
  'A product engineer who starts with the problem: who has it, and whether a new feature is even the answer. A rough goal is enough to get going: ask questions, test the idea, ship a first version, learn from what happens and fix it. What counts is whether things got better for the people using it.',
  'T-shaped: goes deep on hard technical problems like performance and reliability, and covers the whole job around them, from talking to customers to architecture, releases and triage, across web, mobile, backend and AI. AI takes on the routine work, so that range goes further.',
  'Based in Nairobi and open to remote work.',
  [
    'Email: kamauwanyee@gmail.com',
    'Website: https://steekam.me/work/',
    'LinkedIn: https://linkedin.com/in/swanyee',
  ].join('\n'),
].join('\n\n');

export const email = 'kamauwanyee@gmail.com';

export const roles = cv.roles;

// One label per story paragraph after the opening one.
export const chapters = ['Mobile and AI', 'Reliability', 'Delivery and evals', 'Integration', 'Before that'];
