import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bottom-0 w-full bg-gray-800 text-white py-6 text-center">
      <div className="container mx-auto px-4 text-sm">
        <p>Copyright © {new Date().getFullYear()} News Portal. All rights reserved.</p>
        <div className="ml-auto text-gray-400 flex items-center space-x-4">
          <Link href="https://www.twitter.com" target="_blank" rel="noopener"
                className="text-gray-400 hover:text-gray-300">
            Twitter
          </Link>
          <Link href="https://www.facebook.com" target="_blank" rel="noopener"
                className="text-gray-400 hover:text-gray-300">
            Facebook
          </Link>
          <Link href="https://www.substack.com" target="_blank" rel="noopener"
                className="text-gray-400 hover:text-gray-300">
            Subscribe
          </Link>
        </div>
      </div>
    </footer>
  )
}