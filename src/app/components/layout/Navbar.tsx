'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/partners', label: 'Partners' },
  { href: '/ministries', label: 'Ministries' },
  { href: '/subscriptions', label: 'Subscriptions' },
  { href: '/contact', label: 'Contact' },
  { href: '/partners#signup', label: 'Be a Partner' },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <header className="border-b border-[#e9e3d8] bg-[#f7f5ef]">
      <nav
        className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-4 px-6 py-5 md:flex-row lg:px-10"
        aria-label="Main navigation"
      >
        <Link
          className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4938]"
          href="/"
          aria-label="Ministry Reach home"
        >
          <Image
            src="/WordMark.Logo.png"
            alt="Ministry Reach"
            width={2872}
            height={1302}
            sizes="(max-width: 639px) 150px, 180px"
            priority
            className="h-auto w-[150px] sm:w-[180px]"
            style={{ height: 'auto' }}
          />
        </Link>

        <div className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 md:w-auto md:justify-end lg:gap-x-4">
          {navigation.map((item) => (
            <Link
              key={item.href}
              className={`rounded-full px-1 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4938] sm:text-xs ${
                item.href === '/partners#signup'
                  ? 'bg-[#f57900] px-4 text-white hover:bg-[#d96900]'
                  : pathname === item.href.split('#')[0]
                    ? 'text-[#1d4938]'
                    : 'text-[#d96900] hover:text-[#1d4938]'
              }`}
              href={item.href}
              aria-current={!item.href.includes('#') && pathname === item.href ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
