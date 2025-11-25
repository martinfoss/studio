'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Search, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function MainNav() {
  const pathname = usePathname();

  const menuItems = [
    {
      href: '/search',
      label: 'Search',
      icon: Search,
      isActive: pathname.startsWith('/search') || pathname.startsWith('/code'),
    },
    {
      href: '/ai-diagnosis',
      label: 'AI Diagnosis',
      icon: Sparkles,
      isActive: pathname.startsWith('/ai-diagnosis'),
    },
  ];

  return (
    <nav className="flex flex-col p-2">
      <SidebarMenu>
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={item.isActive}
              tooltip={{ children: item.label }}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </nav>
  );
}
