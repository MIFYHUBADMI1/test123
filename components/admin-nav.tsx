'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/waitlists', label: 'Waitlists' },
  { href: '/admin/signups', label: 'Signups' },
  { href: '/admin/referrals', label: 'Referrals' },
  { href: '/admin/payments', label: 'Payments' },
  { href: '/admin/analytics', label: 'Analytics' },
  { href: '/admin/messages', label: 'Messages' },
  { href: '/admin/settings', label: 'Settings' },
  { href: '/admin/legal', label: 'Legal' },
  { href: '/admin/activity', label: 'Activity' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Owner console" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max items-center gap-1">
        {items.map((item) => {
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-ink text-paper shadow-card'
                    : 'text-ink-soft hover:bg-paper-sunk hover:text-ink'
                }`}
              >
                {active ? <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden /> : null}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
