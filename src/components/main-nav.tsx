'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SheetClose } from './ui/sheet';

export function MainNav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();

  const menuItems = [
    {
      href: '/search',
      label: 'Search',
      isActive: pathname === '/search',
    },
    {
      href: '/browse',
      label: 'Browse',
      isActive: pathname.startsWith('/browse'),
    },
    {
      href: '/ai-diagnosis',
      label: 'AI Diagnosis',
      isActive: pathname.startsWith('/ai-diagnosis'),
    },
  ];

  const NavLinks = () => (
    <>
      {menuItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'w-full md:w-auto transition-colors hover:text-foreground/80 py-2 md:py-0',
            item.isActive ? 'text-foreground font-semibold' : 'text-foreground/60'
          )}
        >
          {item.label}
        </Link>
      ))}
    </>
  );

  if (isMobile) {
    return (
      <nav className="flex flex-col items-start space-y-2 px-6">
        {menuItems.map((item) => (
          <SheetClose asChild key={item.href}>
            <Link
              href={item.href}
              className={cn(
                'w-full transition-colors hover:text-foreground/80 py-2 text-lg',
                item.isActive ? 'text-primary font-semibold' : 'text-foreground/70'
              )}
            >
              {item.label}
            </Link>
          </SheetClose>
        ))}
      </nav>
    );
  }

  return (
    <nav className="flex flex-row items-center space-x-6 text-sm font-medium">
      <NavLinks />
    </nav>
  );
}
