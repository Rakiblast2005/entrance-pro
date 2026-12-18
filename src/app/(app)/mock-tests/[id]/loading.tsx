export default function MockTestLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="h-24 animate-pulse rounded-xl border bg-muted/40" />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="h-96 animate-pulse rounded-xl border bg-muted/40" />
        <div className="h-64 animate-pulse rounded-xl border bg-muted/40" />
      </div>
    </div>
  );
}