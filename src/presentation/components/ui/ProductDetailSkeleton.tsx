import { Skeleton } from "@/presentation/components/ui/Skeleton";

export function ProductDetailSkeleton() {
  return (
    <section className="bg-white pb-12 pt-24" aria-busy="true" aria-label="Chargement du produit">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-center justify-between">
          <Skeleton className="h-10 w-24 rounded-md" />
          <Skeleton className="h-4 w-28 rounded-sm" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-14">
          <div className="space-y-4">
            <Skeleton className="aspect-[4/3] w-full rounded-sm sm:aspect-[5/4] lg:aspect-[4/5]" />
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="aspect-[4/3] w-full rounded-sm" />)}
            </div>
          </div>
          <div className="space-y-5 py-1">
            <Skeleton className="h-3 w-24 rounded-sm" />
            <Skeleton className="h-10 w-4/5 rounded-sm" />
            <Skeleton className="h-8 w-40 rounded-sm" />
            <Skeleton className="h-px w-full rounded-sm" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full rounded-sm" />
              <Skeleton className="h-4 w-full rounded-sm" />
              <Skeleton className="h-4 w-3/4 rounded-sm" />
            </div>
            <Skeleton className="h-4 w-36 rounded-sm" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-12 w-32 rounded-md" />
              <Skeleton className="h-12 flex-1 rounded-md" />
            </div>
            <Skeleton className="mt-5 h-20 w-full rounded-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}
