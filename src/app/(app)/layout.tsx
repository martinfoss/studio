import { Icons } from '@/components/icons';
import { MainNav } from '@/components/main-nav';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background">
        <div className="container flex h-16 items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden mr-4"
              >
                <Icons.menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 pt-6 w-[250px]">
              <div className='pl-6 pb-4'>
                 <Link href="/" className="flex items-center gap-2 font-semibold">
                    <Icons.logo className="h-6 w-6" />
                    <span className="font-bold">ICD-11 Explorer</span>
                  </Link>
              </div>
              <MainNav isMobile={true} />
            </SheetContent>
          </Sheet>

          <div className="hidden md:flex">
             <Link href="/" className="flex items-center gap-2 font-semibold">
              <Icons.logo className="h-6 w-6" />
              <span className="font-bold">ICD-11 Explorer</span>
            </Link>
          </div>
          
          <div className="flex flex-1 items-center justify-end space-x-4">
            <div className="hidden md:flex">
              <MainNav />
            </div>
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        This tool is for informational purposes only.
      </footer>
    </div>
  );
}
