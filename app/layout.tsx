import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import { BRAND, siteUrl } from '@/lib/config';
import { currentUser } from '@/lib/auth';
import { Logo } from '@/components/ui';
import CookieBanner from '@/components/cookie-banner';
import MobileMenu from '@/components/mobile-menu';

// Every page reads the session cookie, so nothing is prerendered at build time.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${BRAND} — waitlists, referrals and early access`,
    template: `%s · ${BRAND}`,
  },
  description:
    'Create a launch-ready waitlist in minutes, grow it with built-in referral links, and grant early access with one click.',
  applicationName: BRAND,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: BRAND,
    title: `${BRAND} — waitlists, referrals and early access`,
    description:
      'Create a launch-ready waitlist in minutes, grow it with built-in referral links, and grant early access with one click.',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND} — waitlists, referrals and early access`,
    description:
      'Create a launch-ready waitlist in minutes, grow it with built-in referral links, and grant early access with one click.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#FBFAF7',
  width: 'device-width',
  initialScale: 1,
};

const nav = [
  { href: '/pricing', label: 'Pricing' },
  { href: '/explore', label: 'Explore' },
  { href: '/contact', label: 'Contact' },
];

const mobileNav = [
  ...nav,
  { href: '/waitlists/new', label: 'Create waitlist' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/account', label: 'Account' },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const verification = process.env.GOOGLE_SITE_VERIFICATION;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl()}/#organization`,
        name: BRAND,
        url: siteUrl(),
        description:
          'Waitlist and pre-launch platform for building an audience, running referrals and managing early access.',
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl()}/#website`,
        url: siteUrl(),
        name: BRAND,
        publisher: { '@id': `${siteUrl()}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl()}/explore?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion')}}catch(e){}",
          }}
        />
        {verification ? <meta name="google-site-verification" content={verification} /> : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-paper-line bg-paper/85 backdrop-blur">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-ink focus:px-3 focus:py-1.5 focus:text-xs focus:text-paper"
          >
            Skip to content
          </a>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ember/40 to-transparent" />
          <div className="shell flex h-16 items-center justify-between gap-4">
            <Link href="/" aria-label={`${BRAND} home`}>
              <Logo />
            </Link>
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative text-sm font-medium text-ink-soft transition hover:text-ink"
                >
                  {item.label}
                  <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-ember transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <MobileMenu items={mobileNav} />
              {user ? (
                <>
                  <Link href="/dashboard" className="btn-quiet hidden sm:inline-flex">
                    Dashboard
                  </Link>
                  {user.role === 'admin' ? (
                    <Link href="/admin" className="btn-quiet hidden sm:inline-flex">
                      Admin
                    </Link>
                  ) : null}
                  <Link href="/account" className="btn-ghost">
                    {user.name.split(' ')[0] || 'Account'}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-quiet hidden sm:inline-flex">
                    Sign in
                  </Link>
                  <Link href="/signup" className="btn-primary">
                    Start a waitlist
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="mt-16 border-t border-paper-line bg-paper-sunk/60">
          <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo />
              <p className="mt-3 max-w-xs text-sm leading-6 text-ink-mute">
                Build the audience before launch day. Waitlists, referrals and early access in one
                place.
              </p>
            </div>
            <div>
              <p className="eyebrow">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                <li>
                  <Link href="/pricing" className="hover:text-ink hover:underline">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/explore" className="hover:text-ink hover:underline">
                    Explore waitlists
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-ink hover:underline">
                    Create a waitlist
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow">Company</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                <li>
                  <Link href="/contact" className="hover:text-ink hover:underline">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-ink hover:underline">
                    Owner console
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow">Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                <li>
                  <Link href="/terms" className="hover:text-ink hover:underline">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-ink hover:underline">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-paper-line">
            <div className="shell flex flex-col gap-2 py-5 text-xs text-ink-mute sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} {BRAND}. All rights reserved.
              </p>
              <p>Payments, email and analytics run on the Atai runtime.</p>
            </div>
          </div>
        </footer>
        <CookieBanner />
      </body>
    </html>
  );
}
