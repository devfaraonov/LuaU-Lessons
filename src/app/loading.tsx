export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-5 py-12" role="status" aria-label="Загрузка">
      <div className="skeleton h-10 w-2/3" />
      <div className="skeleton h-5 w-1/2" />
      <div className="grid gap-4 pt-6 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-40" />)}</div>
    </div>
  );
}
