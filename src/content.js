// ─────────────────────────────────────────────────────────────
//  All site copy lives here. Sources: LinkedIn profile export and
//  public GitHub repositories (github.com/hanwaa).
//  Writing rule: no em dashes (or en dashes) in visible copy.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Nazihan Wafi Musyafa',
  brand: 'hanwa', // nazi-HAN + WA-fi
  initials: 'NWM',
  role: 'Software Engineer & Web Developer',
  location: 'Jakarta, Indonesia',
  timezone: 'Asia/Jakarta',
  email: 'nazihanf132@gmail.com',
  availability: 'Open to collaboration',
  portrait: '/saya.jpeg', // file lives in /public

  // Search engines and link previews (used by vite.config.js at build time).
  url: 'https://www.hanwa.my.id',
  seo: {
    title: 'Hanwa · Nazihan Wafi Musyafa | Software Engineer & Web Developer',
    description:
      'Nazihan Wafi Musyafa (hanwa): software engineer and web developer from Jakarta, building with Next.js, React and TypeScript.',
    image: '/og.png', // 1200 × 630
    imageAlt: 'Nazihan Wafi Musyafa (hanwa), Software Engineer & Web Developer',
  },

  nav: [
    { label: 'Projects', href: '#work' },
    { label: 'Focus', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    lines: ['Software engineer', 'and web developer', 'from Jakarta.'],
    // **text** is highlighted.
    lead: 'I’m **Nazihan**, a **software engineer and web developer** and a student at **SMA Negeri 68 Jakarta**, building websites and software focused on innovation, transparency and user experience.',
    leadLabel: 'About me',
    // Numbers animate as counters; text values are shown as-is.
    stats: [
      { value: '2022', label: 'Building for the web since' },
      { value: 6, suffix: '', label: 'projects deployed' },
    ],
  },

  // Opening spread: silhouette from public/silhouette.webp + giant word.
  statement: {
    // The giant word cycles through these while the opening spread is scrolled.
    words: ['SOFTWARE ENGINEER', 'WEB DEVELOPER', 'NAZIHAN WAFI MUSYAFA', 'HANWA'],
    list: ['Software engineering', 'Web development', 'Sound engineering', 'Cybersecurity', 'Leadership'],
  },

  // Closing signature: the word scrambles, then resolves (with its real SHA-256).
  signature: 'hanwa',
  dotCaption: 'Code × curiosity',

  stack: [
    'React.js',
    'Next.js',
    'TypeScript',
    'JavaScript',
    'Tailwind CSS',
    'PostgreSQL',
    'Firebase',
    'Vite',
    'Vercel',
    'Cybersecurity',
    'Accessibility',
  ],

  sections: {
    work: {
      kicker: '(01) Projects',
      title: 'Things I’ve built.',
      lead: 'Real projects, from my school’s official website to a platform that helps people fight misinformation.',
    },
    services: {
      kicker: '(02) Focus',
      title: 'What I work on.',
      lead: 'Where I spend my time: building software and websites, plus a few things outside of code.',
      cta: 'Work with me',
    },
    about: {
      kicker: '(03) About',
      timeline: 'Experience',
    },
    contact: { kicker: '(04) Contact' },
  },

  work: [
    {
      title: 'StageCue',
      category: 'Desktop app · Electron',
      year: '2026',
      summary:
        'Show control for theatre. A Windows app that runs a show’s audio and video from a prepared cue list, fired with a GO button, the keyboard or OSC over the network, with a built-in mixer and a locked Live mode.',
      url: 'https://github.com/hanwaa/stagecue',
      cta: 'View code',
      colors: ['#B45309', '#FCD34D'],
      // Screenshot from the repo README (docs/images/stagecue-main.png).
      visual: { type: 'browser', src: '/work/stagecue.webp', host: 'StageCue v0.3.6' },
    },
    {
      title: 'SMAN 68 Jakarta',
      category: 'School website · Next.js',
      year: '2026',
      summary:
        'Official school website with database-driven content, a three-role dashboard for students and staff, and an accessibility mode that really changes the interface.',
      url: 'https://sman68-jkt.my.id',
      cta: 'Visit site',
      colors: ['#1E3A8A', '#60A5FA'],
      // Routes listed in the repo README.
      visual: {
        type: 'tree',
        title: 'sman68-website',
        lines: [
          'app/',
          '├ tentang/profil',
          '├ kehidupan/ekskul',
          '├ berita/[slug]',
          '├ ppdb',
          '├ prestasi',
          '├ komunitas/alumni',
          '├ aksesibilitas',
          '└ dashboard  · 3 roles',
        ],
        note: 'Next.js 16 · React 19 · PostgreSQL',
      },
    },
    {
      title: 'Jakarta Check!',
      category: 'Digital literacy · Next.js',
      year: '2026',
      summary:
        'A digital-literacy platform against hoaxes: learn, take tests, fact-check claims and spot AI-generated content and deepfakes.',
      url: 'https://jakarta-check.vercel.app',
      cta: 'Visit site',
      colors: ['#DC2626', '#FCA5A5'],
      visual: { type: 'browser', src: '/work/jakarta-check.webp', host: 'jakarta-check.vercel.app' },
    },
    {
      title: 'ClearDine',
      category: 'Menu kiosk · React',
      year: '2026',
      summary: 'A digital menu kiosk for a restaurant, built with React, Vite and React Router.',
      url: 'https://cleardine.vercel.app',
      cta: 'Visit site',
      colors: ['#15803D', '#86EFAC'],
      visual: { type: 'kiosk', src: '/work/cleardine.webp', host: 'cleardine.vercel.app' },
    },
    {
      title: 'Realtime Chat',
      category: 'Web app · Firebase',
      year: '2022',
      summary: 'A simple real-time chat app built on Firebase.',
      url: 'https://github.com/hanwaa/Simpel-Realtime-ChatApp-With-Firebase',
      cta: 'View code',
      colors: ['#EA580C', '#FDBA74'],
      visual: {
        type: 'terminal',
        title: 'Simpel-Realtime-ChatApp-With-Firebase',
        lines: ['$ git clone github.com/hanwaa/Simpel-Realtime-ChatApp-With-Firebase', '# JavaScript · HTML · Firebase', '# 2022'],
      },
    },
    {
      title: 'To-do List',
      category: 'Web app · React',
      year: '2022',
      summary: 'A simple to-do list, one of my first React projects.',
      url: 'https://github.com/hanwaa/simpel-todolist-react',
      cta: 'View code',
      colors: ['#7C3AED', '#C4B5FD'],
      visual: {
        type: 'terminal',
        title: 'simpel-todolist-react',
        lines: ['$ git clone github.com/hanwaa/simpel-todolist-react', '# React · JavaScript', '# 2022'],
      },
    },
  ],

  // Terminal interlude. Outputs reuse facts already on the page.
  console: {
    prompt: 'hanwa@jakarta:~$',
    // {name} {brand} {role} {email} are filled in from above.
    lines: [
      { cmd: 'whoami', out: '{name} ({brand})' },
      { cmd: 'cat role.txt', out: '{role}' },
      { cmd: 'cat school.txt', out: 'SMA Negeri 68 Jakarta · Mathematics & Computer Science' },
      { cmd: 'ls focus/', out: 'software-engineering  web-development' },
      { cmd: 'cat awards.txt', out: '1st place · UI/UX competition · T8chnofest 2026 (SMAN 8 Jakarta)' },
      { cmd: 'ls activities/', out: 'leadership  cybersecurity  sound-engineering' },
      { cmd: 'mail {email}', out: 'open mail app ↗', href: 'mailto:{email}' },
    ],
  },

  // Main focus (the branding).
  services: [
    {
      title: 'Software engineering',
      text: 'Designing and shipping complete applications, from the data model to the release: a desktop show-control app for theatre, and my school’s full-stack website.',
      // Concrete proof, from the StageCue and sman68-website READMEs.
      points: [
        'StageCue: cue sequencer, audio mixer and OSC control on a tested core kept apart from the UI, shipped as a Windows installer with autosave and crash recovery',
        'SMAN 68 website: PostgreSQL data, Cloudflare R2 storage and a three-role dashboard',
      ],
      tags: ['JavaScript', 'TypeScript', 'Electron', 'Next.js', 'PostgreSQL', 'Testing', 'Git'],
    },
    {
      title: 'Web development',
      text: 'Modern, fast websites and web apps with React and Next.js, from school platforms with dashboards to small tools people use every day.',
      tags: ['React.js', 'Next.js', 'Tailwind CSS', 'Accessibility'],
    },
  ],

  // What I’m also doing right now.
  activities: {
    label: 'Also active in',
    items: [
      {
        title: 'Leadership',
        text: 'As Chairperson of TOSLA, I coordinate members, develop programs, manage events and encourage collaboration and creativity.',
        tags: ['TOSLA 68', 'Team coordination', 'Event management'],
      },
      {
        title: 'Cybersecurity',
        text: 'Learning how systems are attacked and protected, and applying it to build safer software and help people stay safe online.',
        tags: ['Introduction to Cybersecurity (certified)', 'Digital literacy'],
      },
      {
        title: 'Sound engineering',
        text: 'I run front-of-house (FOH) sound at events as a field technician, and help with mixing and making songs.',
        tags: ['FOH', 'Live sound', 'Mixing', 'Music production'],
      },
    ],
  },

  about: {
    title: 'A student who builds real things for real people.',
    paragraphs: [
      'I’m a student at SMA Negeri 68 Jakarta, studying Mathematics and Computer Science, with experience in organizational leadership, web and software development, and creative projects.',
      'I focus on software engineering and web development, building digital solutions around innovation, transparency and user experience, like my school’s official website and Jakarta Check!, a platform for fighting misinformation. I also compete in web development and software engineering competitions, and won 1st place in the UI/UX competition at T8chnofest 2026. Outside of code I’m into leadership, cybersecurity and sound engineering.',
      'I use AI as much as I can in how I build, from planning and writing code to testing, so I can make more and make it properly.',
    ],
    // to: 'now' marks something still running.
    experience: [
      { from: '2026', to: 'now', org: 'StageCue', role: 'Software engineer, theatre show control' },
      { from: '2026', to: 'now', org: 'TOSLA 68', role: 'Chairperson (leadership)' },
      { from: '2025', to: 'now', org: 'SMA Negeri 68 Jakarta', role: 'Mathematics & Computer Science, student' },
      { from: '2026', org: 'SMAN 68 Jakarta website', role: 'Full-stack developer' },
      { from: '2026', org: 'T8chnofest · SMAN 8 Jakarta', role: '1st place, UI/UX competition' },
      { from: 'ongoing', org: 'Competitions', role: 'Web development & software engineering' },
    ],
    disciplines: [
      'Software engineering',
      'Web development',
      'AI-assisted development',
      'UI/UX design',
      'Cybersecurity',
      'Sound engineering',
      'Leadership',
    ],
    tools: [
      { group: 'Build', items: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'Electron', 'Tailwind CSS', 'Vite'] },
      { group: 'Data & ship', items: ['PostgreSQL', 'Firebase', 'Cloudflare R2', 'Vercel', 'Git', 'GitHub'] },
      { group: 'AI', items: ['Claude Code'] },
      { group: 'Sound', items: ['Ableton Live'] },
    ],
  },

  // Add a real quote here when you have one; null hides the section.
  testimonial: null,

  contact: {
    lines: ['Let’s build', 'something together.'],
    cta: 'Say hello',
    // The message form opens the visitor's own mail app (no server involved).
    topics: ['Website', 'Software', 'Collaboration', 'Something else'],
    send: 'Open in mail app',
    note: 'Opens your email app with this message filled in.',
  },

  socials: [
    { label: 'LinkedIn', code: 'IN', handle: 'Nazihan Wafi Musyafa', url: 'https://www.linkedin.com/in/nazihan-wafi-musyafa' },
    { label: 'GitHub', code: 'GH', handle: 'hanwaa', url: 'https://github.com/hanwaa' },
  ],
};
