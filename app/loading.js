export default function Loading() {
  return (
    <div className="fixed inset-0 z-9999 grid place-items-center bg-slate-950 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/20 border-t-violet-400" />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-300">Loading</p>
            <h2 className="mt-1 text-lg font-semibold">Preparing your workspace</h2>
            <p className="mt-1 text-sm text-slate-300">Please wait a moment...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
