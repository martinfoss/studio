import { Icons } from '@/components/icons';
import { MainNav } from '@/components/main-nav';
import Link from 'next/link';
import { LanguageProvider } from '@/context/language-context';
import { LanguageToggle } from '@/components/language-toggle';
import { CommandMenu } from '@/components/command-menu';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 w-full border-b bg-background">
          <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Icons.logo className="h-6 w-6" />
              <span className="font-bold">ICD-11 Explorer</span>
            </Link>
            <div className="flex flex-1 items-center justify-end space-x-4">
              <nav className="flex items-center space-x-1">
                <CommandMenu />
                <MainNav />
                <LanguageToggle />
              </nav>
            </div>
          </div>
        </header>
        <div className="flex-1">{children}</div>
      </div>
    </LanguageProvider>
  );
}
