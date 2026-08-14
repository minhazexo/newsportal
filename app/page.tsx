import type { ReactNode } from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { gridStories } from '@/lib/demo'
import { NewsletterForm } from '@/components/NewsletterForm'

export const dynamic = 'force-dynamic'

/* ─── Data ─────────────────────────────────────────────────── */

type GridStory = {
  id: string
  title: string
  slug: string
  excerpt: string
  image: string
  category: string
  author: string
  date: string
}

async function getStories(): Promise<GridStory[]> {
  try {
    const articles = await prisma.article.findMany({
      take: 9,
      orderBy: { publishedAt: 'desc' },
      include: { author: true, category: true },
    })

    return articles.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt:
        article.content.length > 160
          ? `${article.content.slice(0, 160)}…`
          : article.content,
      image: article.featuredImage ?? '',
      category: article.category.name,
      author: article.author.name,
      date: article.publishedAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    }))
  } catch {
    return gridStories
  }
}

/* ─── Curated sections (editorial content until a CMS exists) ─ */

const opinion = [
  {
    name: 'Vera Lindqvist',
    role: 'Op-Ed Columnist',
    initials: 'VL',
    color: '#C8A96E',
    headline: 'The Case for Boring Policy, Made Exciting',
    summary:
      'Nothing about the recent budget deal was glamorous. That is precisely why it worked — and why we should pay attention.',
  },
  {
    name: 'Samuel Osei',
    role: 'Op-Ed Columnist',
    initials: 'SO',
    color: '#7B9E6B',
    headline: 'We Keep Designing Cities for the Last Century',
  },
  {
    name: 'Ruth Mwangi',
    role: 'Op-Ed Columnist',
    initials: 'RM',
    color: '#6B7B9E',
    headline: 'On Climate, the Tipping Point Is a Choice',
  },
  {
    name: 'Jun Tanaka',
    role: 'Contributing Opinion',
    initials: 'JT',
    color: '#9E6B6B',
    headline: 'The Quiet Power of a Well-Run Library',
  },
]

const arts = [
  {
    category: 'Theater',
    emoji: '🎭',
    headline: 'A New Musical Reinvents the Jukebox Genre',
    author: 'L. Fontaine',
  },
  {
    category: 'Music',
    emoji: '🎵',
    headline: 'Symphony Orchestras Are Streaming — and It’s Working',
    author: 'P. Delacroix',
  },
  {
    category: 'Film',
    emoji: '🎬',
    headline: 'The Slow-Cinema Renaissance Is a Rebellion Against the Feed',
    author: 'C. Whitmore',
  },
]

const science = [
  {
    category: 'Space',
    emoji: '🚀',
    headline: "The Moon's New Economy: Mining, Tourism and Real Estate",
    author: 'H. Okada',
  },
  {
    category: 'Health',
    emoji: '🧬',
    headline: 'Sleep Researchers Just Rewrote the Snooze Button Playbook',
    author: 'A. Novak',
  },
  {
    category: 'A.I.',
    emoji: '🤖',
    headline: "The Model's Blind Spot: Where AI Still Fails at Reasoning",
    author: 'B. Castro',
  },
  {
    category: 'Climate',
    emoji: '🌡️',
    headline: 'Ocean Currents Are Slowing. The Consequences Are Global.',
    author: 'S. Osei',
  },
]

const world = {
  lead: {
    category: 'Middle East',
    emoji: '🗺️',
    headline: 'Ceasefire Talks Resume as Regional Mediators Push a New Framework',
    summary:
      'Intensive negotiations resumed this week, with both sides indicating a deal could be closer than at any point in the past year.',
    authors: 'F. Haddad and K. Boulanger',
  },
  side: [
    {
      category: 'Europe',
      emoji: '🇬🇧',
      headline: "Landslide Election Reshapes the Continent's Political Map",
      author: 'I. Novak',
    },
    {
      category: 'Asia',
      emoji: '🇨🇳',
      headline: 'Beijing Unveils Its Largest Stimulus Package in a Decade',
      author: 'L. Zhang',
    },
    {
      category: 'Africa',
      emoji: '🌍',
      headline: 'Aid Groups Warn of a Worsening Humanitarian Crisis',
      author: 'T. Diallo',
    },
  ],
}

const popular = [
  'Why Everyone Is Suddenly Talking About Fermented Foods',
  'The 15-Minute City Explained — and Why It’s Controversial',
  'What a Decade of Fitness Trackers Taught Us About Ourselves',
  'The Great Office Comeback Has a New Dress Code',
  'A Neuroscientist Explains What Screens Do to a Child’s Sleep',
  'Opinion: Your To-Do List Is Gaslighting You',
  'The Tiny Island With a Very Big Data Center Debate',
  'How to Actually Read a Nutrition Label',
  'The Rise of the Secondhand Economy',
  'A Night at the Observatory: Stargazing Gets Social',
]

const picks = [
  { emoji: '🍴', headline: 'The Best Street Food in Lisbon, According to the People Who Cook It', author: 'M. Costa' },
  { emoji: '🚇', headline: '36 Hours in a City That Never Sleeps: Seoul After Dark', author: 'J. Park' },
  { emoji: '📚', headline: 'The 10 Books Our Critics Can’t Stop Talking About', author: 'S. Hale' },
]

const lifestyle = [
  { category: 'Food', emoji: '🥗', headline: 'Sheet-Pan Season: One Pan, Endless Dinners', author: 'R. Bloom' },
  { category: 'Well', emoji: '🧘', headline: 'The Case for the Afternoon Walk (and the Science Behind It)', author: 'K. Ito' },
  { category: 'Real Estate', emoji: '🏠', headline: 'The Suburban Revival Looks Nothing Like the 1990s', author: 'M. Alvarez' },
  { category: 'Travel', emoji: '✈️', headline: '52 Places to Go This Year', author: 'The Newsroom' },
  { category: 'Style', emoji: '👗', headline: 'The Quiet-Luxury Trend Is Now Loud', author: 'N. Delaney' },
]

/* ─── Shared UI ────────────────────────────────────────────── */

function StoryImage({ story, className }: { story: GridStory; className: string }) {
  if (!story.image) {
    return <div className={`${className} bg-gradient-to-br from-paper-section to-rule`} />
  }
  // eslint-disable-next-line @next/next/no-img-element -- remote demo images
  return <img src={story.image} alt={story.title} className={className} />
}

function SectionTag({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted transition-colors hover:text-ink">
      {children}
    </span>
  )
}

function Byline({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[11px] text-ink-muted">{children}</p>
}

function AdDivider() {
  return (
    <div className="my-8 border-y border-rule py-3">
      <div className="flex flex-col items-center justify-center gap-1 text-center">
        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-faint">
          Advertisement
        </span>
        <span className="text-[11px] text-ink-muted">
          Support independent journalism — subscribe today.
        </span>
      </div>
    </div>
  )
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-baseline justify-between border-t-[3px] border-rule-black pt-2.5">
      <h2 className="font-serif text-[22px] font-black tracking-tight text-ink">{title}</h2>
      <a href="#" className="text-[12px] font-bold uppercase tracking-wide text-link hover:underline">
        More »
      </a>
    </div>
  )
}

/* ─── Homepage ─────────────────────────────────────────────── */

export default async function HomePage() {
  const stories = await getStories()
  const [hero, second, third, ...rest] = stories
  const col2 = [second, third].filter(Boolean) as GridStory[]
  const col3 = rest.slice(0, 2)
  const more = rest.slice(2, 6)

  return (
    <div className="bg-paper">
      <div className="mx-auto max-w-[1280px] px-4">
        {/* Breaking banner */}
        <div className="bg-accent text-white">
          <div className="flex items-baseline gap-3 py-2">
            <span className="shrink-0 bg-white px-1.5 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] text-accent">
              Breaking
            </span>
            <p className="truncate font-serif text-[14px] italic">
              Markets rally worldwide as central banks signal a coordinated easing cycle — updates
              throughout the day.
            </p>
          </div>
        </div>

        {/* Top stories */}
        <section className="mt-8 grid grid-cols-12 gap-8" aria-label="Top Stories">
          {hero && (
            <Link href={`/article/${hero.slug}`} className="group col-span-12 block lg:col-span-6">
              <StoryImage
                story={hero}
                className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
              />
              <div className="mt-4">
                <SectionTag>{hero.category}</SectionTag>
                <h1 className="font-serif text-[30px] font-black leading-tight tracking-tight text-ink group-hover:underline md:text-[40px]">
                  {hero.title}
                </h1>
                <p className="mt-2.5 font-serif text-[16px] leading-relaxed text-ink-muted">
                  {hero.excerpt}
                </p>
                <Byline>
                  By <span className="font-semibold text-ink">{hero.author}</span> · {hero.date}
                </Byline>
              </div>
            </Link>
          )}

          <div className="col-span-12 border-t border-rule pt-4 sm:col-span-6 lg:col-span-3 lg:border-t-0 lg:pt-0">
            {col2.map((story, i) => (
              <div key={story.id} className={i > 0 ? 'border-t border-rule pt-5' : ''}>
                <Link href={`/article/${story.slug}`} className="group mt-4 block first:mt-0">
                  <StoryImage story={story} className="aspect-[16/9] w-full object-cover" />
                  <div className="mt-3">
                    <SectionTag>{story.category}</SectionTag>
                    <h2 className="font-serif text-[19px] font-bold leading-snug text-ink group-hover:underline">
                      {story.title}
                    </h2>
                    <Byline>
                      By <span className="font-semibold text-ink">{story.author}</span> · {story.date}
                    </Byline>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="col-span-12 border-t border-rule pt-4 sm:col-span-6 lg:col-span-3 lg:border-t-0 lg:pt-0">
            {col3.map((story, i) => (
              <div key={story.id} className={i > 0 ? 'border-t border-rule pt-5' : ''}>
                <Link href={`/article/${story.slug}`} className="group mt-4 block first:mt-0">
                  {i === 0 && <StoryImage story={story} className="aspect-[16/9] w-full object-cover" />}
                  <div className="mt-3">
                    <SectionTag>{story.category}</SectionTag>
                    <h2 className="font-serif text-[19px] font-bold leading-snug text-ink group-hover:underline">
                      {story.title}
                    </h2>
                    <Byline>
                      By <span className="font-semibold text-ink">{story.author}</span> · {story.date}
                    </Byline>
                  </div>
                </Link>
              </div>
            ))}
            <div className="mt-6 border border-rule bg-paper-section p-4">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink">
                  The Morning Briefing
                </span>
              </div>
              <p className="mt-2 font-serif text-[14px] leading-relaxed text-ink-muted">
                A concise digest of the stories that matter, written by our newsroom.
              </p>
              <a
                href="#newsletter"
                className="mt-3 inline-block bg-link px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-link-dark"
              >
                Sign Up
              </a>
            </div>
          </div>
        </section>

        <AdDivider />

        {/* Content row: main well + sidebar */}
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-12 lg:col-span-8">
            {/* More top stories */}
            <section aria-label="More Top Stories">
              <SectionHeader title="More Top Stories" />
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                {more.map((story) => (
                  <Link key={story.id} href={`/article/${story.slug}`} className="group block">
                    <StoryImage story={story} className="aspect-[16/9] w-full object-cover" />
                    <div className="mt-3">
                      <SectionTag>{story.category}</SectionTag>
                      <h3 className="font-serif text-[19px] font-bold leading-snug text-ink group-hover:underline">
                        {story.title}
                      </h3>
                      <Byline>
                        By <span className="font-semibold text-ink">{story.author}</span> · {story.date}
                      </Byline>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Opinion */}
            <section className="mt-12 border-t border-rule pt-6" aria-label="Opinion">
              <SectionHeader title="Opinion" />
              <div className="grid gap-8 sm:grid-cols-2">
                {opinion.map((item) => (
                  <div key={item.name} className={item.summary ? 'sm:col-span-2' : ''}>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center font-serif text-[12px] font-bold text-white"
                        style={{ background: item.color }}
                      >
                        {item.initials}
                      </span>
                      <div>
                        <p className="text-[13px] font-bold text-ink">{item.name}</p>
                        <p className="text-[10px] uppercase tracking-wide text-ink-muted">{item.role}</p>
                      </div>
                    </div>
                    <a href="#" className="group mt-2.5 block">
                      <h3
                        className={`font-serif font-bold leading-snug text-ink group-hover:underline ${
                          item.summary ? 'text-[22px]' : 'text-[17px]'
                        }`}
                      >
                        {item.headline}
                      </h3>
                      {item.summary && (
                        <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink-muted">
                          {item.summary}
                        </p>
                      )}
                    </a>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-rule pt-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  The Editorial Board
                </span>
                <a href="#" className="group mt-1.5 block">
                  <h3 className="font-serif text-[20px] font-bold leading-snug text-ink group-hover:underline">
                    A Global Air-Traffic Standard Is Decades Overdue
                  </h3>
                </a>
                <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink-muted">
                  The recurring near-misses in crowded skies are destructive — and entirely
                  avoidable.
                </p>
              </div>
            </section>

            {/* Arts */}
            <section className="mt-12 border-t border-rule pt-6" aria-label="Arts">
              <SectionHeader title="Arts & Culture" />
              <div className="grid gap-8 sm:grid-cols-3">
                {arts.map((item, i) => (
                  <a key={item.headline} href="#" className="group block">
                    <div
                      className={`flex items-center justify-center bg-paper-section ${
                        i === 0 ? 'aspect-[16/10]' : 'aspect-[16/9]'
                      }`}
                    >
                      <span className="text-[2rem] opacity-60">{item.emoji}</span>
                    </div>
                    <div className="mt-3">
                      <SectionTag>{item.category}</SectionTag>
                      <h3 className="font-serif text-[17px] font-bold leading-snug text-ink group-hover:underline">
                        {item.headline}
                      </h3>
                      <Byline>{item.author}</Byline>
                    </div>
                  </a>
                ))}
              </div>
            </section>

            {/* Science & Technology */}
            <section className="mt-12 border-t border-rule pt-6" aria-label="Science & Technology">
              <SectionHeader title="Science & Technology" />
              <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
                {science.map((item) => (
                  <a key={item.headline} href="#" className="group block">
                    <div className="flex aspect-[4/3] items-center justify-center bg-paper-section">
                      <span className="text-[1.8rem] opacity-60">{item.emoji}</span>
                    </div>
                    <div className="mt-3">
                      <SectionTag>{item.category}</SectionTag>
                      <h3 className="font-serif text-[16px] font-bold leading-snug text-ink group-hover:underline">
                        {item.headline}
                      </h3>
                      <Byline>{item.author}</Byline>
                    </div>
                  </a>
                ))}
              </div>
            </section>

            {/* World */}
            <section className="mt-12 border-t border-rule pt-6" aria-label="World">
              <SectionHeader title="World" />
              <div className="grid gap-8 lg:grid-cols-3">
                <a href="#" className="group block lg:col-span-2">
                  <div className="flex aspect-[16/9] items-center justify-center bg-paper-section">
                    <span className="text-[2.5rem] opacity-60">{world.lead.emoji}</span>
                  </div>
                  <div className="mt-3">
                    <SectionTag>{world.lead.category}</SectionTag>
                    <h3 className="font-serif text-[22px] font-bold leading-snug text-ink group-hover:underline">
                      {world.lead.headline}
                    </h3>
                    <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink-muted">
                      {world.lead.summary}
                    </p>
                    <Byline>{world.lead.authors}</Byline>
                  </div>
                </a>
                <div className="space-y-5">
                  {world.side.map((item) => (
                    <a
                      key={item.headline}
                      href="#"
                      className="group block border-b border-rule pb-5 last:border-b-0 last:pb-0"
                    >
                      <SectionTag>{item.category}</SectionTag>
                      <h3 className="font-serif text-[17px] font-bold leading-snug text-ink group-hover:underline">
                        {item.headline}
                      </h3>
                      <Byline>{item.author}</Byline>
                    </a>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-4" aria-label="Sidebar">
            <div className="border-t-[3px] border-rule-black pt-4 lg:border-t-0 lg:border-l lg:border-rule lg:pl-8">
              {/* Most popular */}
              <div className="border-b-2 border-rule-black pb-5">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
                  Most Popular
                </h3>
              </div>
              <ol className="mt-2">
                {popular.map((headline, i) => (
                  <li key={headline} className="border-b border-rule py-3 first:pt-3">
                    <a href="#" className="group flex items-start gap-3">
                      <span className="font-serif text-[14px] font-bold text-ink-muted">{i + 1}</span>
                      <span className="font-serif text-[14px] font-bold leading-snug text-ink group-hover:underline">
                        {headline}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>

              {/* Ad */}
              <div className="my-6 border border-rule bg-paper-alt p-4 text-center">
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                  Advertisement
                </span>
                <p className="mt-2 font-serif text-[14px] italic text-ink-muted">
                  Unlimited access, no paywall. Join the readership.
                </p>
                <a
                  href="/auth/signup"
                  className="mt-3 inline-block bg-link px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-link-dark"
                >
                  Subscribe Now
                </a>
              </div>

              {/* Editors' picks */}
              <div className="border-b-2 border-rule-black pb-3">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
                  Editors&rsquo; Picks
                </h3>
              </div>
              <div>
                {picks.map((pick) => (
                  <a
                    key={pick.headline}
                    href="#"
                    className="group flex items-start gap-3 border-b border-rule py-4"
                  >
                    <span className="flex h-[65px] w-[65px] shrink-0 items-center justify-center bg-paper-section text-[1.4rem]">
                      {pick.emoji}
                    </span>
                    <div>
                      <h4 className="font-serif text-[14px] font-bold leading-snug text-ink group-hover:underline">
                        {pick.headline}
                      </h4>
                      <Byline>{pick.author}</Byline>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Lifestyle */}
        <section className="mt-14" aria-label="Lifestyle">
          <SectionHeader title="Well & Lifestyle" />
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {lifestyle.map((item) => (
              <a key={item.headline} href="#" className="group block">
                <div className="flex aspect-[4/3] items-center justify-center bg-paper-section">
                  <span className="text-[1.8rem] opacity-60">{item.emoji}</span>
                </div>
                <div className="mt-3">
                  <SectionTag>{item.category}</SectionTag>
                  <h3 className="font-serif text-[16px] font-bold leading-snug text-ink group-hover:underline">
                    {item.headline}
                  </h3>
                  <Byline>{item.author}</Byline>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Newsletter */}
        <section id="newsletter" className="my-14 scroll-mt-20 bg-ink px-6 py-10 text-center md:px-12">
          <h2 className="font-serif text-3xl font-black text-paper">
            The Daily Briefing, in your inbox
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-serif text-[16px] text-paper/70">
            A concise digest of the stories that matter, written by our newsroom and delivered
            every morning.
          </p>
          <NewsletterForm />
        </section>
      </div>
    </div>
  )
}
