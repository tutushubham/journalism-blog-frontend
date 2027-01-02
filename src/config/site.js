// Everything personal about the site lives here, so you can edit it in one place.
// Only facts you've shared publicly are filled in.

export const site = {
  brand: 'tutushubham',
  name: 'Shubham Bhattacharyya',
  nickname: 'Tutu',
  role: 'Senior Android engineer',
  tagline: 'Senior Android engineer, building with AI agents and LLMs.',
  intro:
    'Senior Android engineer who builds with AI agents and LLMs, and runs the shared Android platform behind the MakeMyTrip and Goibibo apps. Away from work: running, Himalayan treks, guitar and food photography.',
  // Used for links and the page footer. No phone number or date of birth on purpose.
  github: 'tutushubham',
  // One-page resume (PDF in /public). It has an email address but no phone number.
  resume: '/Shubham-Bhattacharyya-Resume.pdf',
  socials: [
    { label: 'GitHub', href: 'https://github.com/tutushubham' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tutushubham/' },
    { label: 'Instagram', href: 'https://www.instagram.com/tutushubham/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@tutushubham' },
  ],
};

// The main sections of the site. Each one is its own page with its own menu link.
// To add Instagram or YouTube later, add an entry here and a page for it.
export const sections = [
  { to: '/about', label: 'About', blurb: 'Who I am, where I work and what I do outside it.' },
  { to: '/projects', label: 'Projects', blurb: 'Apps, games and experiments, straight from GitHub.' },
  { to: '/play', label: 'Play', blurb: 'A few small apps and games you can try right here.' },
  { to: '/blog', label: 'Blog', blurb: 'Notes on Android, engineering and the things I learn.' },
  { to: '/life', label: 'Life', blurb: 'Running, treks, music and food, away from the keyboard.' },
];

export const about = {
  // Newest first. Taken from LinkedIn.
  work: [
    {
      place: 'MakeMyTrip',
      years: 'Jun 2021 to now',
      // Described in general terms only: no internal repo or tool names, no unannounced work,
      // and only numbers that are already on the public resume.
      roles: [
        {
          title: 'Senior Software Engineer II',
          years: 'Jan 2026 to now',
          highlights: [
            "Run the shared Android platform for the MakeMyTrip and Goibibo apps, including SDK 36 and readiness for Android's 16 KB page size.",
            'Added CI checks that block a pull request when the app or its React Native bundle grows past a set size.',
            'Added an AI assistant to the release dashboard that answers release questions from team docs (RAG).',
            'Top 3 in MakeMyTrip internal hackathons, three years running (2024 to 2026).',
          ],
        },
        {
          title: 'Senior Software Engineer I',
          years: 'Jan 2024 to Dec 2025',
          highlights: [
            'Split the Android app into 25+ shared libraries used by both MakeMyTrip and Goibibo.',
            'Built Gradle plugins and CI/CD that cut build time from over an hour to 10 minutes.',
            'Cut APK size from 70 MB to 55 MB and cold start from 4.5 s to 1.5 s with R8 and Baseline Profiles.',
            'Built a release management dashboard in Node.js, TypeScript and PostgreSQL.',
          ],
        },
        {
          title: 'Software Engineer',
          years: 'Jun 2021 to Dec 2023',
          highlights: [
            'Owned the MyBiz B2B Android app end to end, from corporate sign-up and SSO to approvals.',
            'Published app modules as libraries, making builds 85% faster.',
            'Built login flows and the home page for the Gulf markets.',
            'Led the Android Centre of Excellence pod in 2023.',
          ],
        },
      ],
    },
    { place: 'Goibibo', years: 'May 2020 to Aug 2020', roles: [{ title: 'Android developer intern, Flights team' }] },
    { place: 'Boozingo', years: 'May 2020 to Aug 2020', roles: [{ title: 'Android lead' }] },
    { place: 'Zoudiy', years: 'Mar 2020 to May 2020', roles: [{ title: 'Android lead' }] },
    { place: 'Vaidik Technologies', years: 'Jun 2019 to Oct 2019', roles: [{ title: 'Senior Android developer intern' }] },
    { place: 'Gravit InfoSystems', years: 'Sep 2018 to Nov 2018', roles: [{ title: 'Android developer intern' }] },
  ],
  community: [
    { title: 'Co-organizer', place: 'Google Developer Group Gwalior', years: '2019 to 2020' },
    { title: 'President', place: 'Innovation Cell, IIIT Gwalior', years: '2019' },
    { title: 'Vice president', place: 'Student Activity Council, IIIT Gwalior', years: '2019 to 2020' },
  ],
  education: [
    { title: 'ABV-IIITM Gwalior', detail: 'Integrated B.Tech and M.Tech, Information Technology', years: '2016 to 2021' },
    { title: 'The Army Public School', detail: 'Senior secondary, science', years: '2009 to 2016' },
  ],
  // Shown on Home, About and Projects, so the three always agree.
  yearsBuilding: 6,
  skills: [
    'AI agents',
    'LLMs and RAG',
    'MCP',
    'Claude Code',
    'Gemini and ADK',
    'Kotlin',
    'Jetpack Compose',
    'Kotlin Multiplatform',
    'React Native',
    'Coroutines and Flow',
    'Hilt',
    'Gradle',
    'CI/CD',
    'Modular architecture',
    'App performance',
    'Python',
    'TypeScript',
    'Java',
    'Firebase',
  ],
};

// Shown on Home and the Life page. Each block links to the channels where that part of your life lives.
// @todo.tutu stays private on Instagram, so it is not linked here.
const YT = {
  music: { label: 'Aquarius on YouTube', href: 'https://www.youtube.com/@tutushubham' },
  running: { label: 'TodoTutu on YouTube', href: 'https://www.youtube.com/@todotutu' },
  travel: { label: 'bongseekingbingo on YouTube', href: 'https://www.youtube.com/@bongseekingbingo' },
  tech: { label: 'Tech notes on YouTube', href: 'https://www.youtube.com/@shubhambhattacharyya4024' },
};
const IG = {
  music: { label: '@tutushubham on Instagram', href: 'https://www.instagram.com/tutushubham/' },
  travel: { label: '@bongseekingbingo on Instagram', href: 'https://www.instagram.com/bongseekingbingo/' },
  food: { label: '@photographerwithaspoon on Instagram', href: 'https://www.instagram.com/photographerwithaspoon/' },
};

export const life = [
  {
    section: 'running',
    title: 'Running',
    text: 'Road races and the long training weeks in between.',
    links: [YT.running],
  },
  {
    section: 'treks',
    title: 'Treks and travel',
    text: 'Himalayan trails like Kareri and Jispa, shot on an Insta360.',
    links: [IG.travel, YT.travel],
  },
  {
    section: 'music',
    title: 'Music',
    text: 'Guitar covers, originals and live sessions as Aquarius.',
    links: [YT.music, IG.music],
  },
  {
    section: 'food',
    title: 'Food photography',
    text: 'Good food, carefully framed.',
    links: [IG.food],
  },
  {
    section: 'videos',
    title: 'Videos',
    text: 'Four YouTube channels: music, running, travel and tech.',
    links: [YT.music, YT.running, YT.travel, YT.tech],
  },
];

// The Play shelf. Each app lives in its own GitHub repo and publishes itself to GitHub Pages, so a change there shows
// up here without touching this site. To add one, add an entry: `repo` is the repo's name, and `frame` is phone or arcade.
// Its character on the shelf is in src/play/Pals.jsx. An app with `soon` is only a picture, and needs no repo yet.
const appsHost = 'https://tutushubham.github.io';
export const appUrl = (app) => `${appsHost}/${app.repo}/`;

export const playApps = [
  {
    slug: 'calculator',
    repo: 'React-Native-Calculator',
    title: 'Calculator',
    stack: 'React Native',
    frame: 'phone',
    text: 'My React Native calculator from 2021, running as itself inside a phone.',
    controls: ['Tap the keys', 'Or click it and type the sum'],
    credit: 'React Native and Expo, drawn in the browser by React Native Web.',
  },
  {
    slug: 'paddle-pals',
    repo: 'JavaScript-Pong',
    title: 'Paddle Pals',
    stack: 'JavaScript canvas',
    frame: 'arcade',
    text: 'You against the computer, first to ten. Hit the ball near the end of your paddle to bend it.',
    controls: ['Move the mouse, or drag', '↑ ↓ or W S', 'Space pauses'],
    credit: "Plain JavaScript on a canvas. It began in 2019 as my project for Chris DeLeon's Udemy course, Code Your First Game.",
  },
  {
    slug: 'tic-tac-toe',
    repo: 'GameD-Tic-Tac-Toe',
    title: 'Tic-tac-toe',
    stack: 'Java, Android',
    frame: 'phone',
    text: 'An Android game where O is a basketball and X is a pair of bats. Play the computer, or share the screen with a friend.',
    controls: ['Tap a square', 'Or use the arrow keys and Enter'],
    credit:
      "First made with Chinmay Rane in 2018 for an IOSD hackathon. I built this version in 2019 and brought it up to date in 2027. The rules are the Android app's own Java, turned into JavaScript by TeaVM, and the screens are redrawn for the web.",
  },
  {
    slug: 'who-runs-next',
    repo: 'who-runs-next',
    title: 'Who runs next?',
    stack: 'Kotlin, Compose',
    frame: 'desk',
    text: 'Give the same jobs to a processor and to an AI server, and see who each one picks, one step at a time.',
    controls: ['Play, or ← → for one step', 'Change the rule', 'Add your own jobs'],
    credit: 'Kotlin and Compose Multiplatform, compiled to WebAssembly. It began in 2018 as an Android app that I never finished.',
  },
  {
    slug: 'heisenbugs',
    repo: 'Python-Alien-Invasion-game',
    title: 'Heisenbugs',
    stack: 'Python, pygame',
    frame: 'phone',
    text: 'Bugs march down a page of code. Some vanish when you line up right below them, so aim from memory.',
    controls: ['Drag, or ← →', 'Hold, or press space, to shoot'],
    credit: "Python and pygame in the browser, through Pyodide. I built it in 2019 by following the Alien Invasion project in Eric Matthes's book Python Crash Course.",
  },
  {
    slug: 'two-programs-talking',
    repo: 'Python-Socket-Programs',
    title: 'Two programs talking',
    stack: 'Python sockets',
    frame: 'desk',
    text: 'Two small Python programs send each other messages over a pretend network. The line that is running lights up on each side.',
    controls: ['Type and press Enter', 'Slow the cable down', 'Or cut it'],
    credit: 'Real Python in the browser, through Pyodide. I wrote the two programs in 2019. Chinmay Rane and Yash Naik helped tidy them in 2020.',
  },
  {
    slug: 'task-list',
    repo: 'Flask-CRUD-Task-App',
    title: 'Task list',
    stack: 'Python, Flask',
    frame: 'phone',
    text: 'A small to-do list. The whole Flask app, with its database, runs inside your browser, and your tasks stay there.',
    controls: ['Type a task and press Enter', 'Tick it off when it is done'],
    credit: 'Flask and SQLite in the browser, through Pyodide. I built it in 2019 by following the Task Master tutorial.',
  },
  { slug: 'maze', title: 'Maze', soon: 'Unity, coming soon' },
];

// Newest work, shown first on Home and Projects. These repos are public, so each card links to its code.
export const newestProjects = [
  {
    name: 'AI Android studio',
    repo: 'ai-factory',
    year: 2026,
    text: 'A multi-agent system on Claude Code that plans, builds, reviews and tests Android apps. A director agent hands work to architect, engineer, reviewer, QA, DevOps and UX agents, with human approval gates on a GitHub project board.',
    stack: ['AI agents', 'Claude Code', 'GitHub Projects', 'Jenkins'],
  },
  {
    name: 'Android shared libraries',
    repo: 'android-libs',
    year: 2026,
    text: 'A modular Kotlin library set (design system, preferences, Glance widgets, haptics, testing) with Gradle convention plugins and per-module versioning.',
    stack: ['Kotlin', 'Jetpack Compose', 'Gradle'],
  },
  {
    name: 'Phone Optimizer',
    repo: 'phone-optimizer',
    year: 2026,
    text: 'An offline device-care Android app built by the AI studio on the shared libraries: battery health, power-saving shortcuts, a cache helper, memory info and a home screen widget.',
    stack: ['Compose', 'Hilt', 'Navigation 3', 'Glance', 'WorkManager'],
  },
];

// Friendlier names and descriptions for public repos whose GitHub entry is bare.
export const repoNotes = {
  'ai-factory': {
    title: 'AI Android studio',
    description: 'A multi-agent studio on Claude Code that plans, builds, reviews and tests Android apps, with human approval gates.',
  },
  'android-libs': {
    title: 'Android shared libraries',
    description: 'Modular Kotlin and Compose libraries with Gradle convention plugins and per-module versioning.',
  },
  'phone-optimizer': {
    title: 'Phone Optimizer',
    description: 'An offline device-care Android app built on the shared libraries.',
  },
  'android-habit-tracker': {
    title: 'Habit Sheet',
    description:
      'An offline-first habit tracker for Android and iOS in Kotlin Multiplatform and Compose Multiplatform, with two-way Google Sheets sync and a home screen widget.',
  },
  'lifeos-ai-genai-hackathon': {
    title: 'LifeOS',
    description: 'A multi-agent personal assistant on Google ADK and Gemini, deployed on Cloud Run. Built for a GenAI hackathon in 2026.',
  },
};

// Repos shown first on the Projects page, in this order. The rest follow by most recent update.
export const featuredRepos = [
  'Android-Habit-Tracker',
  'LifeOS-AI-GenAI-Hackathon',
  'FocusFlow',
  'WorldOfWars',
  'Unity-AR-GPS-and-Navigation',
  'Android-Zaika-e-Gwalior',
];
