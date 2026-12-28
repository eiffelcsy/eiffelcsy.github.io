// Everything under Projects and Publications. To add one, add an entry here; the home page, its own page,
// the gallery and the links between pages follow. Pictures go in public/work/<slug>/ and are optional.

export interface Shot {
  file: string // public/work/<slug>/<file>.webp
  dark?: boolean // there is also a <file>-dark.webp to show at night
  w: number
  h: number
  alt: string
  caption: string
}

export type Figure =
  | { type: 'lines'; title: string; steps: string[]; from: number; series: { name: string; values: number[] }[]; note: string }
  | { type: 'range'; title: string; low: string; high: string; rows: { name: string; metric: string; low: number; high: number }[]; note: string }
  | { type: 'film'; title: string; file: string; steps: number; panels: string[]; note: string }

export interface Work {
  slug: string
  kind: 'project' | 'publication'
  title: string
  fullTitle?: string
  line: string
  status?: string
  year: string
  ground?: [day: string, night: string] // the colour its pictures sit on
  about: string[]
  facts: [string, string][]
  links: { label: string; href: string }[]
  shots?: Shot[]
  shotsNote?: string
  figure?: Figure
}

const phone = { w: 720, h: 1558, dark: true }

export const works: Work[] = [
  {
    slug: 'maotravel',
    kind: 'project',
    title: 'MaoTravel',
    line: 'AI-native group trip planner with a travel agent cat you can talk to.',
    year: '2026',
    ground: ['#f0d9a4', '#332b1b'],
    about: [
      'Group trips end up scattered across chats, screenshots and spreadsheets. MaoTravel keeps the plan, ideas, map, tickets and budget in one place that everyone on the trip shares, and the plan and tickets open offline.',
      'You can tap your way through it, or just tell Mao, a calico cat, what you want in English, Chinese or a mix of both. Anything Mao changes can be undone.',
    ],
    facts: [['Platform', 'iPhone'], ['Built with', 'Swift, SwiftUI, Supabase, TypeScript']],
    links: [{ label: 'Code', href: 'https://github.com/eiffelcsy/mao-travel' }],
    shots: [
      { ...phone, file: 'today', alt: 'A day plan for Tokyo with the next stop, Shibuya Sky, highlighted in yellow', caption: 'Today shows the next stop, and when to leave for it.' },
      { ...phone, file: 'chat', alt: 'A chat with Mao in English and Chinese, with an undo button beside each change', caption: 'Tell Mao in any mix of languages.' },
      { ...phone, file: 'trips', alt: 'A list of trips with illustrated covers for Tokyo and Kyoto, and Lisbon', caption: 'Every trip, and who is coming.' },
      { ...phone, file: 'days', alt: 'The whole trip as a list of days with an icon for each stop', caption: 'The whole trip at a glance, with clashes marked.' },
      { ...phone, file: 'proposal', alt: 'Mao suggesting a restaurant near the hotel, with buttons for Another and Apply', caption: 'Bigger ideas arrive as a proposal to apply or pass on.' },
      { ...phone, file: 'money', alt: 'The trip budget with a cat marking how much has been spent', caption: 'A shared budget, with Mao keeping your place on the bar.' },
    ],
    shotsNote: 'Screen designs, with sample trips',
  },
  {
    slug: 'otty',
    kind: 'project',
    title: 'Otty',
    line: 'An otter-nomous AI assistant that performs agentic tasks and explains concepts in plain words.',
    year: '2026',
    ground: ['#bfd6d3', '#152a33'],
    about: [
      'Otty floats in a small pool on your screen. Highlight some text or snip part of the screen, and it explains what you are looking at. Open it wide and it becomes a place of its own: a cove whose light changes with the hour.',
      'It also helps with calendars, documents, slides and charts. It asks before changing anything outside itself, works sums out in code instead of guessing them, and keeps a log of what it did.',
    ],
    facts: [['Platform', 'macOS'], ['Built with', 'Electron, TypeScript, React, Swift']],
    links: [{ label: 'Code', href: 'https://github.com/eiffelcsy/otty-assistant-macos' }],
    shots: [
      { file: 'home', dark: true, w: 1280, h: 800, alt: 'Otty’s home: an otter floating in a painted lake, above a list of things that need attention', caption: 'Home follows the time of day. Switch this site to Night and see.' },
      { file: 'documents', dark: true, w: 898, h: 716, alt: 'A document with removed words struck through and new words highlighted', caption: 'Edits are shown in place, to keep or leave.' },
      { file: 'sums', dark: true, w: 416, h: 576, alt: 'A chat answer with a note that one of its sums did not add up', caption: 'It checks its own arithmetic, and says when it was wrong.' },
      { file: 'calendar', dark: true, w: 898, h: 716, alt: 'A week view calendar with a few events', caption: 'A calendar of its own, beside the ones you already use.' },
      { file: 'chart', dark: true, w: 416, h: 576, alt: 'A bar chart of monthly sales inside a chat', caption: 'Charts are worked out from your data, not guessed.' },
    ],
    shotsNote: 'Interface previews, with sample data',
  },
  {
    slug: 'holt',
    kind: 'project',
    title: 'Holt',
    line: 'A small autonomous software factory, run by coding agents and steered by you.',
    year: '2026',
    ground: ['#d8cab8', '#2b221a'],
    about: [
      'Holt takes an idea through research, planning, building and review using whichever coding agents and models you already have. Each piece of work happens in its own copy of the project, so nothing collides.',
      'It is meant to feel like an instrument, not a dashboard. Blue means a worker is running, amber means something is waiting for you, and everything else stays quiet.',
    ],
    facts: [['Platform', 'macOS'], ['Status', 'Preview'], ['Built with', 'Rust, Tauri, JavaScript']],
    links: [{ label: 'Code', href: 'https://github.com/eiffelcsy/holt-software-factory' }],
    shots: [
      { file: 'factory', w: 1920, h: 1200, alt: 'The factory view: one feature moving through blueprint, plan, build, check, review and shipped', caption: 'One feature on its way from blueprint to shipped.' },
      { file: 'routing', w: 1920, h: 1200, alt: 'A diagram routing the build stage to a first and second choice of model', caption: 'Each stage goes to the model you trust with it.' },
      { file: 'runs', w: 1920, h: 1200, alt: 'A board of runs in columns from scheduling to shipped', caption: 'What is running, what is queued, and what has shipped.' },
      { file: 'models', w: 1920, h: 1200, alt: 'Cards assigning models to planner, builder and reviewer roles', caption: 'Bring your own agents and give each one a role.' },
    ],
    shotsNote: 'The real interface, with sample data',
  },
  /* Hidden for now. To bring it back, uncomment this and move drafts/lucid-jepa to public/work/lucid-jepa.
  {
    slug: 'lucid-jepa',
    kind: 'publication',
    title: 'lucid-jepa',
    line: 'When should a world model adapt while it is being used, and can you still trust what it imagines afterwards?',
    status: 'Not published. In progress.',
    year: '2026',
    about: [
      'A world model plans by imagining what its actions will do. If it keeps learning while it works, it can adjust to the task in front of it. It can also talk itself into believing it has succeeded.',
      'Early experiments pointed to that risk: when the model was pushed to adapt too hard, it grew more satisfied with its plans while its picture of the world got worse. The current method adapts in proportion to surprise, meaning how badly the model predicted the result of its last action.',
      'The method is built and unit-tested. It has not been run through the official evaluation yet, so there are no results to report.',
    ],
    facts: [['Builds on', 'LeWorldModel, OpTTA'], ['Built with', 'Python, PyTorch']],
    links: [{ label: 'Code', href: 'https://github.com/eiffelcsy/lucid-jepa' }],
    figure: {
      type: 'film',
      title: 'Push the grey block onto the green mark',
      file: 'rollout',
      steps: 11,
      panels: ['Demonstration', 'No adaptation', 'Light adaptation', 'Adapted too hard'],
      note: 'One episode from an earlier phase, picked to show the difference. It is an illustration, not a result.',
    },
  },
  */
  {
    slug: 'perception-by-generation',
    kind: 'publication',
    title: 'Perception by Generation',
    fullTitle: 'Perception by Generation: Evaluating Emergent Robotic Understanding in Video World Models',
    line: 'Can a video model draw what it understands about a robot’s surroundings?',
    status: 'Not published. Midterm report.',
    year: '2026',
    about: [
      'Video models are being proposed as simulators for training robots, but a convincing clip can still get the scene wrong. This project asks a model to draw its understanding directly, as an outline, a depth map or a set of joints, then scores the drawing.',
      'In a pilot with Veo 3.1, 120 clips across 20 scenes, every score fell well short of the specialist models used as the reference. For robot joints, the best frame scored much higher than the final one. That frame is picked using the answer, so part of the gap is expected.',
      'With one model and 20 scenes, the pilot shows that the pipeline works. It does not support firm conclusions. Next comes a curated benchmark and more models.',
    ],
    facts: [['Report', 'October 2026'], ['Model tested', 'Veo 3.1']],
    links: [
      { label: 'Report', href: 'https://github.com/eiffelcsy/world-models-robotic-understanding/blob/main/EiffelChong_IS470_Midterm_Report.pdf' },
      { label: 'Code', href: 'https://github.com/eiffelcsy/world-models-robotic-understanding' },
    ],
    figure: {
      type: 'range',
      title: 'How close the drawings come to specialist models',
      low: 'Scored frame',
      high: 'Best frame in the clip',
      rows: [
        { name: 'Robot joints', metric: 'PCK', low: 0.264, high: 0.479 },
        { name: 'Depth', metric: 'δ1', low: 0.359, high: 0.4 },
        { name: 'Objects', metric: 'mean IoU', low: 0.114, high: 0.193 },
        { name: 'Object in use', metric: 'mean IoU', low: 0.088, high: 0.143 },
        { name: 'Gripper pose', metric: 'pose score', low: 0.057, high: 0.08 },
      ],
      note: 'A score of 1 would match the specialist. Each row has its own measure, so compare within a row. Preliminary, 17 to 20 scenes per row.',
    },
  },
  {
    slug: 'resonance',
    kind: 'publication',
    title: 'RESONANCE',
    fullTitle: 'RESONANCE: Frequency-Aware GRACE-fully Corrected Pixel Features for Robust AIGC Image Detection Under Real-World Transformations',
    line: 'Can a detector of AI-generated images survive compression, blur and resizing without being retrained?',
    status: 'Not published. Report for TikTok TechJam 2026.',
    year: '2026',
    about: [
      'Detectors of AI-generated images work well on clean files and fall apart on the ones people actually share, which have been compressed, blurred or resized. RESONANCE leaves the detector frozen and adds a small module that nudges its view of a damaged image back towards the clean one.',
      'A second branch rereads the image by frequency, recovering traces that resizing hides. On images it had never seen, the repaired detector held up better at every level of damage.',
      'It is not better everywhere. The frequency branch slightly hurts on heavy JPEG compression and noise, and damaged real photographs are still flagged as generated too often.',
    ],
    facts: [['Tested on', '13,841 held-out images'], ['Built with', 'Python, PyTorch, DINOv3']],
    links: [
      { label: 'Report', href: 'https://github.com/eiffelcsy/resonance-robust-aigc-detection/blob/main/report/Resonance_Tiktok_Techjam_2026.pdf' },
      { label: 'Code', href: 'https://github.com/eiffelcsy/resonance-robust-aigc-detection' },
    ],
    figure: {
      type: 'lines',
      title: 'Performance kept as images are damaged',
      steps: ['One edit', 'Two edits', 'Three to five'],
      from: 0.7,
      series: [
        { name: 'With RESONANCE', values: [0.961, 0.945, 0.886] },
        { name: 'Frozen detector', values: [0.908, 0.87, 0.751] },
      ],
      note: 'Share of each detector’s above-chance score (AUC) that survives. The scale starts at 70%.',
    },
  },
]

export const projects = works.filter((w) => w.kind === 'project')
export const publications = works.filter((w) => w.kind === 'publication')
