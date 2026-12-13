// Everything personal about the site lives here, so you can edit it in one place.
// Only facts you've shared publicly are filled in. Lines marked TODO are yours to write.

export const site = {
  brand: 'tutushubham',
  name: 'Shubham Bhattacharyya',
  nickname: 'Tutu',
  role: 'Senior Android engineer',
  tagline: 'Techie, runner, trekker and guitarist.',
  intro:
    'I build Android apps at MakeMyTrip, mostly in Kotlin, Jetpack Compose and Gradle. The rest of my time goes to running, trekking in the Himalayas, playing guitar and photographing food.',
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
  // Newest first. Taken from LinkedIn.
  work: [
    {
      place: 'MakeMyTrip',
      years: 'Jun 2021 to now',
      roles: [
        { title: 'Senior Software Engineer II', years: 'Jan 2026 to now' },
        { title: 'Senior Software Engineer I', years: 'Jan 2024 to Dec 2025' },
        { title: 'Software Engineer', years: 'Jun 2021 to Dec 2023' },
      ],
      highlights: [
        'Published app modules as libraries, cutting build time by 85%.',
        'Split the app into feature and utility modules.',
        'Ran the MyBiz Android app, the B2B side of MakeMyTrip, on my own.',
        'Designed the MakeMyTrip home page for the Gulf countries.',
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
  skills: ['Android', 'Kotlin', 'Jetpack Compose', 'Gradle', 'Java', 'Firebase', 'React Native', 'Unity', 'AR/VR'],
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
