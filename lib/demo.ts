// Editorial demo content used by the homepage and article pages.
// The app shows this content until a database is connected and seeded;
// once Prisma returns real articles, the homepage uses those instead.

export type Story = {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  image: string
  category: string
  author: string
  date: string
  readTime: number
  tags: string[]
  subscriberOnly?: boolean
}

export const gridStories: Story[] = [
  {
    id: 'demo-1',
    title: 'The Great Reconnection: How Cities Are Rewiring Themselves for a Warmer World',
    slug: 'cities-rewiring-warmer-world',
    excerpt:
      'From 15-minute districts to repurposed parking garages, urban planners are sketching the next decade of city life — and the heat maps are driving the design.',
    content:
      'The heat wave that gripped the region last summer was not a one-off; it was a preview. In response, a quiet revolution in urban design is underway, one that treats shade, water and wind as civic infrastructure on par with sewers and subway lines.\n\n"Every surface is a decision," said the chief planner of one of the world\u2019s most scrutinized cities. "We are finally starting to design for the summers our children will inherit, not the winters our grandparents remember."\n\nThe shift is visible in small ways: bus stops that double as cooling stations, schoolyards paved with permeable stone, and office towers whose lower floors are open-air plazas. Critics note that the changes are expensive and unevenly distributed, but proponents argue the cost of inaction is far higher.',
    image: 'https://picsum.photos/seed/citygrid/1200/675',
    category: 'World',
    author: 'Elena Voss',
    date: 'August 13, 2026',
    readTime: 6,
    tags: ['Cities', 'Climate'],
  },
  {
    id: 'demo-2',
    title: 'Inside the Lab Where Fusion Finally Got Interesting',
    slug: 'fusion-finally-got-interesting',
    excerpt:
      'A decade of quiet engineering has produced the most convincing case yet that commercial fusion is a question of when, not if.',
    content:
      'For decades, fusion energy was perpetually thirty years away. Then the machines got faster, the magnets got stronger, and the funding stopped laughing.\n\nInside a nondescript building outside the capital, engineers recently sustained a reaction long enough to heat a city block — a record that would have been unimaginable a few years ago. The team is careful with promises, but the tone in the control room has changed. "We are no longer asking whether it works," one researcher said. "We are asking how quickly we can build the next one."',
    image: 'https://picsum.photos/seed/fusionlab/1200/675',
    category: 'Science',
    author: 'A. Reyes',
    date: 'August 13, 2026',
    readTime: 5,
    tags: ['Energy', 'Science'],
  },
  {
    id: 'demo-3',
    title: 'A Steady Hand: Central Banks Navigate the Soft Landing',
    slug: 'central-banks-soft-landing',
    excerpt:
      'Inflation is cooling without the recession everyone feared — and policymakers are carefully taking credit without tempting fate.',
    content:
      'Two years of aggressive rate increases were supposed to break something. Instead, labor markets held, consumers adapted, and the feared downturn never quite arrived.\n\nThe result is a soft landing — the rare outcome economists describe the way pilots describe a good landing: you only notice it because you weren\u2019t terrified.\n\nStill, central bankers are wary of celebration. Wage growth, energy prices and a stubborn housing market all remain watch items, and the next meeting\u2019s minutes will be scrutinized for any hint of a victory lap.',
    image: 'https://picsum.photos/seed/centralbanks/1200/675',
    category: 'Business',
    author: 'M. Okonkwo',
    date: 'August 12, 2026',
    readTime: 4,
    tags: ['Economy', 'Markets'],
  },
  {
    id: 'demo-4',
    title: 'The Vanishing Ticket Booth and the Soul of the Movie Theater',
    slug: 'vanishing-ticket-booth',
    excerpt:
      'As cinemas digitize everything, a small but vocal movement is fighting to keep the rituals of going to the movies alive.',
    content:
      'The ticket booth was the first thing to go, replaced by a kiosk. Then the concession stand got a loyalty app, and the usher with the flashlight became a QR code on a velvet rope.\n\nSomewhere in that transition, argue a growing group of programmers, exhibitors and devotees, the theater lost something that cannot be measured in attendance figures: the ceremony.\n\nA handful of independent houses are now leaning into the old ways — hand-stamped tickets, live pre-show announcements, intermission bells — and their audiences are rewarding them with the one currency that matters: they keep coming back.',
    image: 'https://picsum.photos/seed/ticketbooth/1200/675',
    category: 'Culture',
    author: 'T. Lindqvist',
    date: 'August 12, 2026',
    readTime: 5,
    tags: ['Film', 'Culture'],
  },
  {
    id: 'demo-5',
    title: 'Midnight in the Grid: How Engineers Keep the Lights On',
    slug: 'midnight-in-the-grid',
    excerpt:
      'A short tour of the overnight shift where the electricity you barely think about is kept alive, one alarm at a time.',
    content:
      'At 2 a.m., the control room hums with the sound of a hundred small screens. An engineer in a faded hoodie watches a map of the region the way a conductor watches an orchestra.\n\nTonight is quiet — which is exactly the point. The grid\u2019s operators spend their shifts preparing for the moments nobody sees coming: a transformer failing in the rain, a solar farm dipping behind a cloud bank, a storm rearranging the forecast.\n\n"The public only notices us when something flickers," the engineer said. "That\u2019s the job — to make the extraordinary feel ordinary."',
    image: 'https://picsum.photos/seed/grid/1200/675',
    category: 'Technology',
    author: 'D. Alvarez',
    date: 'August 11, 2026',
    readTime: 4,
    tags: ['Technology', 'Energy'],
  },
  {
    id: 'demo-6',
    title: 'Judges, Not Just Laws: The New Frontier of Digital Privacy',
    slug: 'digital-privacy-frontier',
    excerpt:
      'With statutes lagging behind technology, courts are becoming the de facto architects of digital privacy policy.',
    content:
      'When the data protection law was written, the smartphone was two years old. Today, judges are increasingly being asked to decide questions the legislature never anticipated.\n\nRecent rulings have treated location histories, health-app readings and even keystroke patterns as constitutionally protected data — decisions that privacy advocates call overdue and tech companies call unpredictable.\n\nFor now, the courts are moving faster than the lawmakers, and everyone involved agrees that is not a sustainable way to write policy.',
    image: 'https://picsum.photos/seed/privacy/1200/675',
    category: 'Politics',
    author: 'N. Almeida',
    date: 'August 11, 2026',
    readTime: 6,
    tags: ['Privacy', 'Law'],
    subscriberOnly: true,
  },
  {
    id: 'demo-7',
    title: 'The Last Great Wilderness: A Dispatch From the Arctic Frontier',
    slug: 'arctic-frontier-dispatch',
    excerpt:
      'Shipping lanes are opening, towns are moving, and the top of the world is becoming a stage for the future of geopolitics.',
    content:
      'The ice is not gone, but it is no longer permanent. Where ancient routes once stood frozen, container ships now pass in summer, and the maps of the region are being redrawn every season.\n\nThe communities of the far north are adapting faster than the bureaucracies that govern them. New ports, new runways, new disputes over who owns the shipping lanes that did not exist a generation ago.\n\nWhat happens at the top of the world in the next decade, diplomats say, will shape the rest of the century — and almost everyone is still learning to think about it.',
    image: 'https://picsum.photos/seed/arctic/1200/675',
    category: 'World',
    author: 'Elena Voss',
    date: 'August 10, 2026',
    readTime: 7,
    tags: ['Arctic', 'Climate'],
  },
  {
    id: 'demo-8',
    title: 'Why the Next Space Race Is About Water, Not Rockets',
    slug: 'space-race-water',
    excerpt:
      'Every new outpost beyond Earth\u2019s orbit will be built where the water is. That simple fact is quietly redrawing the map of the moon.',
    content:
      'The great engineering challenge of the next decade is not getting off the ground — it is staying alive once you land. And that, scientists keep reminding mission planners, comes down to one substance.\n\nWater ice, locked in permanently shadowed craters, is the difference between a supply mission and a settlement. It is drinking water, breathing air, and rocket fuel, all in one.\n\nA new generation of robotic prospectors is already mapping the deposits, and the agencies and companies with the best maps are being treated the way the great cartographers were treated in the age of exploration.',
    image: 'https://picsum.photos/seed/spacewater/1200/675',
    category: 'Science',
    author: 'H. Okada',
    date: 'August 10, 2026',
    readTime: 5,
    tags: ['Space'],
  },
  {
    id: 'demo-9',
    title: 'The Underdogs of the Premier League Are Having Their Moment',
    slug: 'premier-league-underdogs',
    excerpt:
      'A promoted club with a shoestring budget is confounding pundits and rekindling the romance at the heart of the sport.',
    content:
      'Nobody expected the promotion. Fewer still expected what has followed: a run of results that has left the league\u2019s biggest clubs checking their calendars.\n\nThe manager, a former youth coach with a notebook and a philosophy, insists the secret is unremarkable — better fitness, sharper set pieces, and a group of players with something to prove.\n\nWhatever the formula, it is working. And for a sport increasingly run on spreadsheets, the story is a reminder that the game still belongs, occasionally, to the dreamers.',
    image: 'https://picsum.photos/seed/underdogs/1200/675',
    category: 'Sports',
    author: 'C. Brooks',
    date: 'August 9, 2026',
    readTime: 4,
    tags: ['Sports', 'Football'],
  },
]

export function getDemoStory(slug: string): Story | null {
  return gridStories.find((story) => story.slug === slug) ?? null
}

export function getDemoRelated(slug: string, limit = 3): Story[] {
  const current = getDemoStory(slug)
  if (!current) return []
  return gridStories
    .filter((story) => story.slug !== slug && story.category === current.category)
    .slice(0, limit)
}

export function searchDemoStories(query: string, limit = 10): Story[] {
  const q = query.toLowerCase()
  return gridStories
    .filter((story) =>
      [story.title, story.excerpt, story.category, story.author, ...story.tags]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
    .slice(0, limit)
}

export type LiveDemoUpdate = {
  id: string
  content: string
  time: string
  author: string
  category: string
  categorySlug: string
  pinned?: boolean
}

export const demoLiveUpdates: LiveDemoUpdate[] = [
  {
    id: 'live-1',
    content:
      'Markets open higher as the central bank signals patience on rates, keeping the soft-landing narrative intact for another session.',
    time: '2:04 PM',
    author: 'M. Okonkwo',
    category: 'Business',
    categorySlug: 'business',
    pinned: true,
  },
  {
    id: 'live-2',
    content:
      'The prime minister will address the nation tonight after a day of closed-door talks with coalition partners over the budget package.',
    time: '1:47 PM',
    author: 'N. Almeida',
    category: 'Politics',
    categorySlug: 'politics',
    pinned: true,
  },
  {
    id: 'live-3',
    content:
      'A magnitude 5.8 quake struck off the northern coast; no injuries reported and tsunami advisories have been lifted.',
    time: '1:22 PM',
    author: 'Elena Voss',
    category: 'World',
    categorySlug: 'world',
  },
  {
    id: 'live-4',
    content:
      'The fusion lab team confirmed a second sustained burn overnight, matching last week\u2019s record and shortening the next build timeline.',
    time: '12:58 PM',
    author: 'A. Reyes',
    category: 'Science',
    categorySlug: 'science',
  },
  {
    id: 'live-5',
    content:
      'Grid operators report demand peaking above forecasts as the heat advisory extends; rolling conservation notices issued for the afternoon.',
    time: '12:31 PM',
    author: 'D. Alvarez',
    category: 'Technology',
    categorySlug: 'technology',
  },
  {
    id: 'live-6',
    content:
      'The league\u2019s promoted club unveiled a record signing on a shoestring budget, doubling down on the run that has stunned pundits.',
    time: '11:44 AM',
    author: 'C. Brooks',
    category: 'Sports',
    categorySlug: 'sports',
  },
]
