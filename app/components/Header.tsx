import Link from 'next/link'

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <span className="font-bold text-xl">News Portal</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/" className="text-gray-600 hover:text-gray-900">Home</Link>
          <Link href="/categories" className="text-gray-600 hover:text-gray-900">Categories</Link>
          <Link href="/search" className="text-gray-600 hover:text-gray-900">Search</Link>
          <Link href="/about" className="text-gray-600 hover:text-gray-900">About</Link>
        </nav>

        <div className="flex items-center space-x-4">
          <Link href="/auth/signin" className="text-gray-600 hover:text-gray-900">
            Sign In
          </Link>
          <Link href="/auth/signup" className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800">
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  )
}