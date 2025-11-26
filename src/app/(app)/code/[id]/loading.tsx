import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function CodeLoading() {
  return (
    <>
      <PageHeader>
        <div className="container">
          {/* Breadcrumb Skeleton */}
          <Skeleton className="h-5 w-3/4 mb-4" />
          {/* Header Skeleton */}
          <div className="space-y-2">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
          </div>
        </div>
      </PageHeader>
      <main className="container py-6 space-y-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="border-b">
                <Skeleton className="h-12 w-full" />
              </div>
              <div className="border-b">
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-32" />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
