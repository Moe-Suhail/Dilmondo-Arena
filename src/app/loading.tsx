export default function Loading() {
  return (
    <div className="space-y-4 pt-2" aria-busy="true" aria-label="جارٍ التحميل">
      <div className="card h-56 animate-pulse" />
      <div className="card h-80 animate-pulse" />
    </div>
  );
}
