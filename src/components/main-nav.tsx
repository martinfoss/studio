'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/language-context';

export function MainNav() {
  const pathname = usePathname();
  const { language } = useLanguage();

  const translations = {
    en: {
      search: 'Search',
      aiDiagnosis: 'AI Diagnosis',
    },
    no: {
      search: 'Søk',
      aiDiagnosis: 'AI-diagnose',
    },
  };

  const menuItems = [
    {
      href: '/search',
      label: translations[language].search,
      isActive: pathname.startsWith('/search') || pathname.startsWith('/code'),
    },
    {
      href: '/ai-diagnosis',
      label: translations[language].aiDiagnosis,
      isActive: pathname.startsWith('/ai-diagnosis'),
    },
  ];

  return (
    <nav className="flex items-center space-x-6 text-sm font-medium">
      {menuItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'transition-colors hover:text-foreground/80',
            item.isActive ? 'text-foreground' : 'text-foreground/60'
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
