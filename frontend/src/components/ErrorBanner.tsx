export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-rose-100">
      <p className="font-semibold">Weather lookup failed</p>
      <p className="mt-1 text-sm text-rose-100/85">{message}</p>
    </div>
  );
}
