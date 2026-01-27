export default function SafetyInsightsPage() {
  return (
    <main className="min-h-screen bg-night-950 text-white px-8 py-16">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="space-y-4">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
            Safety insights
          </p>
          <h1 className="text-4xl font-semibold text-white">
            Women’s night safety in Indian cities: context, realities, and responsibility.
          </h1>
          <p className="text-slate-300 leading-relaxed">
            NightLight is designed for real-world conditions across Indian cities—conditions that
            include uneven lighting, inconsistent footfall, and long response times. This page
            summarizes the realities women face at night and how safety-first routing can reduce
            exposure to higher-risk environments.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Urban realities after dark</h2>
          <p className="text-slate-300 leading-relaxed">
            In many neighborhoods, women travel through narrow inner lanes, flyovers, canal roads,
            and rail-adjacent streets where lighting drops quickly. These corridors often have
            fewer shops open late, limited bystander presence, and slower access to help. The risks
            rise not because these streets are inherently unsafe, but because the environment
            reduces visibility and support.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Reported rape cases</p>
            <p className="mt-3 text-3xl font-semibold text-white">≈ 3–4 per hour</p>
            <p className="mt-3 text-xs text-slate-400">
              Based on NCRB Crime in India 2021–2022 annual totals (≈31–32k/year). These are
              police-registered reports.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Reported crimes against women</p>
            <p className="mt-3 text-3xl font-semibold text-white">≈ 51 per hour</p>
            <p className="mt-3 text-xs text-slate-400">
              NCRB 2022 reported ≈445,256 incidents across India.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Reported harassment incidents</p>
            <p className="mt-3 text-3xl font-semibold text-white">≈ 9–10 per hour</p>
            <p className="mt-3 text-xs text-slate-400">
              Based on NCRB “assault with intent to outrage modesty” share (≈18.7%).
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Estimated underreporting</p>
            <p className="mt-3 text-3xl font-semibold text-white">≈ 70%–90% unreported</p>
            <p className="mt-3 text-xs text-slate-400">
              Reporting varies by region and incident type. Multiple studies show large gaps.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Why underreporting persists</h2>
          <ul className="space-y-2 text-slate-300">
            <li>Fear of retaliation or social stigma.</li>
            <li>Distrust in police response or fear of not being believed.</li>
            <li>Family or social pressure to settle privately.</li>
            <li>Complex legal processes and slow case timelines.</li>
            <li>Lack of awareness about legal recourse or support services.</li>
          </ul>
          <p className="text-xs text-slate-400">
            These reasons are documented across NFHS-5, UN Women briefings, and academic reviews.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Safety-first design philosophy</h2>
          <p className="text-slate-300 leading-relaxed">
            NightLight prioritizes visibility, crowd presence, and recent reports over shortest
            distance. The aim is not to sensationalize risk, but to help women make informed
            choices with clearer context. Routes are presented with safety signals so users can
            decide what feels safest for them.
          </p>
        </section>
      </div>
    </main>
  );
}
