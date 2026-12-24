import Image from 'next/image'
import Link from 'next/link'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[#e8e2d9] bg-[#f7f5ef] text-[#171a3f]">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-14 sm:grid-cols-[1.2fr_0.8fr_1.5fr] sm:gap-10 sm:px-10 sm:py-16">
        <div className="max-w-xs">
          <Link
            aria-label="Ministry Reach home"
            className="inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f57900]"
            href="/"
          >
            <Image
              src="/WordMark.Logo.png"
              alt="Ministry Reach"
              width={2872}
              height={1302}
              sizes="200px"
              className="h-auto w-[200px]"
              style={{ height: 'auto' }}
            />
          </Link>
          <p className="mt-5 text-sm leading-6 text-[#55566a]">
            Connecting people through ministry, partnership, and prayer.
          </p>
        </div>

        <nav aria-label="Explore">
          <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#171a3f]">
            Explore
          </h2>
          <ul className="space-y-3 text-sm text-[#55566a]">
            <li>
              <Link className="transition-colors hover:text-[#d96900]" href="/about">
                About Us
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-[#d96900]" href="/partners">
                Partners
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-[#d96900]" href="/ministries">
                Ministries
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-[#d96900]" href="/partners#signup">
                Be a Partner
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Connect">
          <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#171a3f]">
            Connect
          </h2>
          <ul className="space-y-3 text-sm text-[#55566a]">
            <li>
              <Link
                className="group inline-flex items-center gap-3 transition-colors hover:text-[#d96900]"
                href="/subscriptions"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#f57900]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M3.75 6.75h16.5v10.5H3.75zM4.5 7.5 12 13l7.5-5.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
                Subscriptions
              </Link>
            </li>
            <li>
              <Link
                className="group inline-flex items-center gap-3 transition-colors hover:text-[#d96900]"
                href="/contact"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#f57900]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M20.25 11.5a7.75 7.75 0 0 1-8 7.5 8.6 8.6 0 0 1-3.7-.82L3.75 19.5l1.32-3.63A7.2 7.2 0 0 1 4.25 11.5 7.75 7.75 0 0 1 12.25 4a7.75 7.75 0 0 1 8 7.5Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
                Contact
              </Link>
            </li>
            <li>
              <Link
                className="group inline-flex items-center gap-3 transition-colors hover:text-[#d96900]"
                href="/partners#signup"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#f57900]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20m17 0v-1.5a4 4 0 0 0-3-3.87M14 4.13a4 4 0 0 1 0 7.75M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
                Be a pastor or volunteer partner
              </Link>
            </li>
            <li>
              <Link
                className="group inline-flex items-center gap-3 transition-colors hover:text-[#d96900]"
                href="/contact"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#f57900]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M3.75 20.25h16.5M5.25 20.25V9.75L12 4.5l6.75 5.25v10.5M9 20.25v-6h6v6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
                Host us at your church
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-[#e8e2d9]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-5 text-xs text-[#68697a] sm:flex-row sm:px-10">
          <p className="m-0 text-center sm:text-left">
            &copy; {year} Daniel &amp; Lily Peters. All rights reserved. Sent with BRFI.
          </p>
          <nav className="flex items-center gap-6" aria-label="Footer navigation">
            <Link className="transition-colors hover:text-[#d96900]" href="/admin">
              Designed by Jieb Galeno
            </Link>
            <Link className="transition-colors hover:text-[#d96900]" href="/">
              Home
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
