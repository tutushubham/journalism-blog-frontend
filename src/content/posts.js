// Posts that live in the site's code instead of the database, such as writing first published
// elsewhere. They show on the Blog page and on Home next to the posts from the database.
export const staticPosts = [
  {
    id: 'static-goibibo-internship',
    slug: 'sde-internship-experience-goibibo-tech',
    title: 'SDE Internship Experience Goibibo Tech',
    excerpt: "My ride with Goibibo has been one worthwhile journey. (Justifies why they're the best in their field)",
    tags: ['android', 'internship', 'goibibo', 'makemytrip', 'work-from-home'],
    publishedAt: '2020-07-30T12:00:00+05:30',
    published: true,
    coverUrl: null,
    original: {
      source: 'Medium',
      url: 'https://medium.com/@tutushubham/sde-internship-experience-goibibo-tech-b8628e22bdac',
    },
    // Text as it appeared on Medium on 30 July 2020. Its opening line is the excerpt above.
    body: "It all started on the 2nd of December 2019 when I got a call from our HR, **Isha Monga** stating that my referral had been accepted and I had been shortlisted for an Interview on the 4th of December. My heart stopped, not because I had an interview scheduled right in the middle of my end semester exams but because I've been given an opportunity to prove myself to one of the leading tech organizations in India.\n\nWithin 2 days, I studied and prepared all I could, and then one after another I cleared 2 telephonic interviews followed by a discussion with my HR. The process completed on 11th December 2019 by me receiving a summer internship offer as an **Android Developer for 3 months at Goibibo** Gurgaon! It was one of the most rewarding and exciting feelings I've ever experienced.\n\nJump to May, I had done more than enough googling and StackOverflow surfing to ensure that my development skills had been refined and I was in form. Here\u2019s a glimpse of what all I've learned so far being a part of the Flights Team.\n\n## Knowledge!\n\nHaving decent knowledge in **Java, Kotlin, MVVM, and Android Jetpack**, I was all set to become a go-tripper intern on May 26th, 2020. With a smooth and easy onboarding process hosted by **Bhavesh Sir,** **Sakshi ma\u2019am,** and then connected to my HRBP **Amrita ma\u2019am**.\n\nI am grateful to my team members including **Damanpreet Sir, Kshitij Sir, Srihari Sir, and Abhishek Sir & the entire Flights team** who helped me and guided me throughout the internship.\n\nMy first task was to ensure that I acquired sufficient knowledge to contribute to the repo. I increased my skillset tenfold by completing multiple assigned courses on Advanced Android Architechtures.\n\nI continued to study various fascinating topics in-depth such as Android Jetpack, MVVM, Kotlin, DI, Dagger, Room, Modularization, Material UI, Navigation component, Notification manager, Work manager, etc. Over a span of 3 weeks, I completed over 4 courses, alongside worked on several small projects applying the new concepts I just learned. I was mentored and further trained to understand the main app repo.\n\n## An Apple a day!\n\nWith a slight setback of using a windows based workstation, I wasn\u2019t able to configure the repository on my system. The amazing support of **Avinash sir** and **Damanpreet sir**, knowing that I was blocked, they understood my situation and in order to utilize my time well, I was allocated with multiple modular tasks.\n\nSoon after, a Macbook was issued to me by our Director of Engineering Avinash Sir, and with his good wishes, I was all set to start contributing! Whohoo!\n\n## The Project!\n\nThe goal was to make the **Flight review a more seamless and smoother process** for users in low network areas. Been given daily tasks to improve the **UI, create loaders, utility components, and modules** to create, to make the UX much more friendly and refined. It was time, the time to put my skills to use! Working with Kotlin extension functions, overloading core android components to customize them for the app, creating modules I had always used libraries for, applying simple OOPS concepts at an industrial level, writing clean code so as to make the app bugfree and scalable, I had learned and executed it all.\n\nThe feeling of getting that **first Pull Request Merged** into the Development Branch was heavenly! The satisfaction and exhilarating feeling motivated/inspired me to work more and keep contributing to the repo as much as I could! Task after task, Bug after Bug, I gave my best in even the tiniest thing I was told to do, simply because I enjoyed it.\n\nBeing a part of the Team, I gained confidence and strengthened my skills being mentored by the bests in the field. I attended meetings, shared my views, and worked to progress. I had open conversations with everyone and felt more than just an intern. My knowledge was respected and my perspectives were valued. I was at ease while sharing my doubts and views with anyone I conversed with.\n\n## An Interesting Discovery!\n\nMy Team\u2019s Senior Tech Lead, Damanpreet sir had taken my interview. Along with being an absolute genius and having fun and a jolly personality, I was surprised to discover that he was **one of the main developers of the Arogya Setu App** which is being used to track hundreds and thousands of COVID-19 cases all across India. When I shared this news with my parents, they had an expression of pride in their faces as I was working under the same engineers who have been the best in their field.\n\nAny simple conversation with him had always been insightful and knowledgable. After knowing about his achievements, my motivation to learn and work harder got an adrenaline rush!\n\n## The future!\n\nWith 3+ weeks left for my intern to finish, I don\u2019t want this journey to come to an end. The summer of 2020, with a pandemic going on and the country being under lockdown, has brought many challenges. However, being part of the Goibibo Team has presented itself as a wonderful opportunity for me to help create and remain productive.\n\nMy time spent interning here has proven to be one of the best summers of my life. Not only did I gain practical and technical skills, but I also made really great friends and grew much more as a developer. I enjoy every bit of it, so much that I vow to keep working and give my best to the team. The atmosphere here is always welcoming which made me feel right at home. Summer was well spent, Autumn here I come!",
  },
].filter((p) => p.body.trim());

export function findStaticPost(slug) {
  return staticPosts.find((p) => p.slug === slug) || null;
}

const byNewest = (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);

// Adds the static posts to one page of posts from the server. They join the first page only,
// so a post never shows twice when you move between pages.
export function withStaticPosts(data, { tag = null, page = 1 } = {}) {
  const base = { posts: [], tags: [], page, pages: 1, total: 0, ...data };
  const matching = staticPosts.filter((p) => !tag || p.tags.includes(tag));
  const posts = page === 1 ? [...base.posts, ...matching].sort(byNewest) : base.posts;

  const counts = new Map(base.tags.map((t) => [t.tag, t.count]));
  for (const p of staticPosts) for (const t of p.tags) counts.set(t, (counts.get(t) || 0) + 1);
  const tags = [...counts].map(([t, count]) => ({ tag: t, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return { ...base, posts, tags, total: base.total + matching.length };
}
