import { Icons } from '@/components/icons';
import { MainNav } from '@/components/main-nav';
import { Button } from '@/components/ui/button';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar
        variant="sidebar"
        collapsible="icon"
        className="border-sidebar-border"
      >
        <SidebarHeader>
          <Button
            variant="ghost"
            className="h-auto w-full justify-start gap-2 px-2 text-base font-semibold"
            asChild
          >
            <Link href="/search">
              <Icons.logo className="size-6 shrink-0" />
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold text-sidebar-foreground">
                  ICD-11 Explorer
                </span>
              </div>
            </Link>
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <MainNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 md:hidden">
          <SidebarTrigger />
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Icons.logo className="h-6 w-6" />
            <span>ICD-11 Explorer</span>
          </Link>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
