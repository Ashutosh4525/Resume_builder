export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-violet-500" />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Loading</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">Opening Resume Workspace</p>
            <p className="mt-1 text-sm text-slate-500">Restoring drafts and templates...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
