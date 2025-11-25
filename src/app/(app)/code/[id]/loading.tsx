import { Skeleton } from "@/components/ui/skeleton";

export default function CodeLoading() {
  return (
    <div className="flex-1 container p-4 md:p-6 space-y-8">
      {/* Breadcrumb Skeleton */}
      <Skeleton className="h-5 w-3/4" />

      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/4" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
      </div>

      {/* Accordion Skeleton */}
      <div className="space-y-4">
        <div className="border-b">
          <Skeleton className="h-12 w-full" />
        </div>
        <div className="border-b">
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
