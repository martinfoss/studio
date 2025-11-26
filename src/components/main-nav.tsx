'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SheetClose } from './ui/sheet';

export function MainNav() {
  const pathname = usePathname();

  const menuItems = [
    {
      href: '/search',
      label: 'Search',
      isActive: pathname.startsWith('/search'),
    },
    {
      href: '/ai-diagnosis',
      label: 'AI Diagnosis',
      isActive: pathname.startsWith('/ai-diagnosis'),
    },
  ];

  return (
    <nav className="flex flex-col md:flex-row items-start md:items-center space-y-2 md:space-y-0 md:space-x-6 text-base md:text-sm font-medium px-6 md:px-0">
      {menuItems.map((item) => {
        const linkContent = (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'w-full md:w-auto transition-colors hover:text-foreground/80 py-2 md:py-0',
              item.isActive ? 'text-foreground' : 'text-foreground/60'
            )}
          >
            {item.label}
          </Link>
        );
        
        // On mobile, wrap with SheetClose to close the drawer on navigation
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          return <SheetClose asChild key={item.href}>{linkContent}</SheetClose>;
        }

        return linkContent;
      })}
    </nav>
  );
}
