// Everything personal about the site lives here, so you can edit it in one place.
// Only facts you've shared publicly are filled in. Lines marked TODO are yours to write.

export const site = {
  // TODO: swap in the name you pick for the site.
  brand: 'tutushubham',
  name: 'Shubham Bhattacharyya',
  nickname: 'Tutu',
  role: 'Android engineer',
  tagline: 'Techie, runner, trekker and guitarist.',
  intro:
    'I build Android apps for a living, and spend the rest of my time running, trekking in the Himalayas, playing guitar and photographing food.',
  // Used for links and the page footer. No phone number or date of birth on purpose.
  github: 'tutushubham',
  socials: [
    { label: 'GitHub', href: 'https://github.com/tutushubham' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tutushubham/' },
    { label: 'Instagram', href: 'https://www.instagram.com/tutushubham/' },
    { label: 'YouTube', href: 'https://www.youtube.com/user/tutushubham' },
  ],
};

// The main sections of the site. Each one is its own page with its own menu link.
// To add Instagram or YouTube later, add an entry here and a page for it.
export const sections = [
  { to: '/about', label: 'About', blurb: 'Who I am, where I work and what I do outside it.' },
  { to: '/projects', label: 'Projects', blurb: 'Apps, games and experiments, straight from GitHub.' },
  { to: '/blog', label: 'Blog', blurb: 'Notes on Android, engineering and the things I learn.' },
  { to: '/life', label: 'Life', blurb: 'Running, treks, music and food, away from the keyboard.' },
];

export const about = {
  now: [
    { title: 'Android engineer', place: 'MakeMyTrip' },
    // TODO: add earlier roles here, newest first, e.g. { title: '...', place: '...', years: '2021 to 2023' }.
  ],
  education: [{ title: 'IIIT Gwalior', detail: '' /* TODO: degree and years */ }],
  skills: ['Android', 'Kotlin', 'Java', 'React Native', 'React', 'Unity'],
};

// Shown on the Life page. Each block links to where that part of your life already lives.
export const life = [
  {
    title: 'Running',
    text: 'Road races and the long training weeks in between.',
    links: [{ label: 'Running highlights on Instagram', href: 'https://www.instagram.com/tutushubham/' }],
  },
  {
    title: 'Treks and travel',
    text: 'Himalayan trails like Kareri and Jispa, shot on an Insta360.',
    links: [{ label: '@bongseekingbingo', href: 'https://www.instagram.com/bongseekingbingo/' }],
  },
  {
    title: 'Music',
    text: 'A few guitars and a lot of practice.',
    links: [{ label: '@tutushubham', href: 'https://www.instagram.com/tutushubham/' }],
  },
  {
    title: 'Food photography',
    text: 'Good food, carefully framed.',
    links: [{ label: '@photographerwithaspoon', href: 'https://www.instagram.com/photographerwithaspoon/' }],
  },
  {
    title: 'Videos',
    text: 'Videos on YouTube.',
    links: [{ label: 'YouTube', href: 'https://www.youtube.com/user/tutushubham' }],
  },
];

// Repos shown first on the Projects page, in this order. The rest follow by most recent update.
export const featuredRepos = [
  'Android-Habit-Tracker',
  'FocusFlow',
  'LifeOS-AI-GenAI-Hackathon',
  'WorldOfWars',
  'Unity-AR-GPS-and-Navigation',
  'Android-Zaika-e-Gwalior',
];
