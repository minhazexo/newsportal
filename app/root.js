import Image from 'next/image'
import Link from 'next/link'
import { useSession } from '../lib/auth'

export default function Root() {{
  const { session } = useSession()

  return (
    <div className="relative min-h-screen bg-gray-100">
      <header className="sticky top-0 z-10 bg-white shadow-md bg-opacity-90">
        <nav className="container mx-auto px-6 py-2 flex items-center justify-between
        text-base md:border-b-none md:pb-4 md:shadow-[0 2px 8px rgba(0 0 0 0.08)]">
          <div className="flex items-center space-x-4 w-1/3 max-h-[40px] overflow-hidden p-0 md:p-0 rounded-lg shadow-md">
            <div className="flex items-center space-y-2 w-full"><Link href="/\" className="text-gray-800 hover:text-gray-600 w-full py-2 px-5 rounded-lg hover:bg-gray-100 md:transition-colors">
              <div className="flex items-center space-x-2 rounded-lg shadow sm:shadow-lg md:rounded-none md:shadow-md hover:bg-transparent md:rounded-sm">
                <div className="flex items-center w-10 h-10 rounded-lg border-2 border-gray-200"></div>
                <span className="ml-3 text-lg font-medium md:text-xl text-gray-800 hover:text-gray-600">News Portal</span>
              </div>
            </Link></div>
          </div>
          <div className="hidden md:flex justify-center space-x-4 text-lg font-medium md:text-base"></div>
        </nav>
      </header>
      <main className="container mx-auto px-4 py-12 max-w-4xl mx-auto mb-10"></main>
      <footer className="absolute bottom-0 w-full text-white text-center py-8 bg-gray-200">
        <p className="text-sm md:text-base">© {new Date().getFullYear()} News Portal. All rights reserved.</p>
      </footer>
    </div>
  )
}

const { body } = next/dynamic({
  ssr: false,
  prefetch: true,
})
Static body
}