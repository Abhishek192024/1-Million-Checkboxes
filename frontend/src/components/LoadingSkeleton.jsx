export default function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-12 gap-2 p-3">
      {Array.from({ length: 144 }).map((_, index) => (
        <div key={index} className="h-5 w-5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      ))}
    </div>
  );
}
