import Link from 'next/link'

const columns: { title: string; links: string[] }[] = [
  {
    title: 'News',
    links: [
      'Home Page',
      'World',
      'U.S.',
      'Politics',
      'Business',
      'Technology',
      'Science',
      'Sports',
      'Culture',
      'Opinion',
      'Video',
    ],
  },
  {
    title: 'Arts',
    links: ["Today's Arts", 'Art & Design', 'Books', 'Movies', 'Music', 'Television', 'Theater'],
  },
  {
    title: 'Living',
    links: ['Food', 'Travel', 'Real Estate', 'Style', 'Health', 'Weddings', 'Games'],
  },
  {
    title: 'More',
    links: [
      'Newsletters',
      'Podcasts',
      'Photography',
      'Reader Center',
      'Tools & Services',
      'Multimedia',
    ],
  },
]

const subscribeLinks = ['Home Delivery', 'Digital Subscription', 'Games', 'Food & Dining']

export function Footer() {
  return (
    <footer className="mt-12 border-t-[3px] border-rule-black bg-paper">
      <div className="mx-auto max-w-[1280px] px-4">
        <div className="flex items-center justify-between border-b border-rule py-4">
          <Link href="/" className="font-serif text-xl font-black tracking-tight text-ink">
            News Portal
          </Link>
          <a href="#" className="text-[12px] text-link hover:underline">
            Go to Home Page »
          </a>
        </div>

        <div className="grid grid-cols-2 gap-8 border-b border-rule py-6 md:grid-cols-3 lg:grid-cols-6">
          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="mb-2 border-b border-rule pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink">
                {column.title}
              </h4>
              <ul className="space-y-1.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-[12px] text-ink-muted transition-colors hover:text-ink hover:underline">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="mb-2 border-b border-rule pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink">
              Subscribe
            </h4>
            <ul className="space-y-2">
              {subscribeLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="text-[12px] font-bold text-ink transition-colors hover:text-link">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-rule bg-paper-alt">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-4">
          <span className="text-[11px] text-ink-muted">© {new Date().getFullYear()} News Portal</span>
          <nav aria-label="Legal" className="flex flex-wrap items-center">
            {[
              'Contact Us',
              'Accessibility',
              'Work with us',
              'Advertise',
              'Privacy Policy',
              'Terms of Service',
              'Site Map',
              'Help',
            ].map((item, i) => (
              <a
                key={item}
                href="#"
                className="border-r border-rule-dark px-2 text-[11px] text-ink-muted transition-colors last:border-r-0 first:pl-0 hover:text-ink hover:underline"
              >
                {item}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
