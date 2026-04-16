export default function Loading() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e0e7ff_0%,#f8fafc_38%,#eef2ff_100%)] p-6">
      <div className="mx-auto grid min-h-[70vh] max-w-2xl place-items-center">
        <div className="w-full rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-violet-500" />
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Loading</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">Preparing sign-in</p>
              <p className="mt-1 text-sm text-slate-500">One moment...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
