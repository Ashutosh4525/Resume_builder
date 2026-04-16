import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

const features = [
  {
    title: "Fast resume builder",
    text: "Create, edit, and preview resumes in one place without fighting the layout.",
  },
  {
    title: "Template system",
    text: "Choose built-in templates or upload a JSON reference to customize your own.",
  },
  {
    title: "AI assistance",
    text: "Generate drafts, improve bullets, and run ATS checks on demand.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7ed_0%,#f8fafc_35%,#eef2ff_100%)] text-slate-900">
      <SiteHeader ctaLabel="Login" ctaHref="/login" showAuthActions />

      <main>
        <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500 shadow-sm">
              Resume builder
            </span>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-6xl">
              A clean resume workspace that feels like a real product.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Build polished resumes, switch templates, upload your own design references, and keep your work organized with drafts and saved versions.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="btn">
                Continue with Google
              </Link>
              <Link href="/resume" className="btn-secondary">
                Open Resume Workspace
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-sm backdrop-blur">
                  <h2 className="text-base font-semibold text-slate-950">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-4xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/60">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Preview</p>
              <h2 className="mt-3 text-3xl font-semibold">Your resume, properly framed</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                The builder lives on its own route, so the homepage stays simple and the editor stays focused.
              </p>
              <div className="mt-8 grid gap-3">
                {[
                  "Home and Resume in the header",
                  "Editable templates",
                  "PDF and image reference uploads",
                  "Draft snapshots and autosave",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
