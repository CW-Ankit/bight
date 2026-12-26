import { Skeleton } from '@/components/layouts/loading-skeleton'

export default function EditorLoading() {
  return (
    <div className="h-screen w-full overflow-hidden bg-bg-shell-deep flex flex-col">
      <div className="h-16 shrink-0 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-5 w-28 rounded-md" />
        </div>
        <Skeleton className="h-10 w-full max-w-md rounded-2xl" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>
      <div className="flex-1 flex gap-3 px-3.5 pb-3.5 min-h-0">
        <div className="hidden lg:block w-[264px] shrink-0 space-y-2 pt-2">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-8 w-full rounded-xl" />
          <Skeleton className="h-8 w-full rounded-xl" />
          <Skeleton className="h-8 w-full rounded-xl" />
        </div>
        <div className="flex-1 rounded-3xl bg-bg-base p-6 sm:p-8 space-y-6">
          <Skeleton className="h-7 w-40 rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
