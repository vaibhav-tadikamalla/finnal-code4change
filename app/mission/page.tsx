export default function MissionPage() {
  return (
    <main className="min-h-screen bg-night-950 text-white px-8 py-16">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="space-y-4">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Mission</p>
          <h1 className="text-4xl font-semibold text-white">
            Safety over speed. Trust over assumptions.
          </h1>
          <p className="text-slate-300 leading-relaxed">
            NightLight is built to support women navigating Indian cities at night. Our mission is
            to prioritize safety, dignity, and informed choice by adding context that traditional
            navigation ignores.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Ethical responsibility</h2>
            <p className="mt-3 text-sm text-slate-300">
              NightLight does not sensationalize risk. We present reported data transparently,
              acknowledge underreporting, and avoid claims that cannot be supported. Our goal is
              to help women feel more informed, not more fearful.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Women-first design</h2>
            <p className="mt-3 text-sm text-slate-300">
              We prioritize routes with better lighting and higher activity, surface safer
              alternatives, and highlight why a route may be riskier after dark. Every design
              choice is grounded in lived realities, not generic assumptions.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-3">
          <h2 className="text-xl font-semibold text-white">Our commitment</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>Respect privacy and avoid exposing sensitive locations.</li>
            <li>Use verified sources for reported statistics and cite them clearly.</li>
            <li>Keep safety signals understandable and actionable.</li>
            <li>Design for trust, calmness, and clarity.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
