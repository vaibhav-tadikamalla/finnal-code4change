const sources = [
  {
    title: 'NCRB Crime in India 2021',
    detail: 'Reported rape cases: 31,677 (police-registered).',
    url: 'https://ncrb.gov.in/en/crime-india',
  },
  {
    title: 'NCRB Crime in India 2022',
    detail: 'Crimes against women: ≈445,256; harassment share ≈18.7%.',
    url: 'https://ncrb.gov.in/en/crime-india',
  },
  {
    title: 'NFHS-5 (National Family Health Survey)',
    detail: 'Documents social stigma, barriers to reporting, and gendered safety context.',
    url: 'http://rchiips.org/nfhs/NFHS-5Reports/NFHS-5_INDIA_REPORT.pdf',
  },
  {
    title: 'UN Women India resources',
    detail: 'Context on gender-based violence reporting and survivor support.',
    url: 'https://india.unwomen.org/en',
  },
];

export default function DataSourcesPage() {
  return (
    <main className="min-h-screen bg-night-950 text-white px-8 py-16">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="space-y-4">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Data sources</p>
          <h1 className="text-4xl font-semibold text-white">Transparency and methodology.</h1>
          <p className="text-slate-300 leading-relaxed">
            NightLight uses public datasets, peer-reviewed research, and official reporting to
            frame risk responsibly. All statistics shown in the product reflect reported incidents
            from police-registered data and published surveys. Underreporting is acknowledged as a
            critical limitation.
          </p>
        </header>

        <section className="space-y-6">
          {sources.map((source) => (
            <div
              key={source.title}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">{source.title}</h2>
                  <p className="mt-2 text-sm text-slate-300">{source.detail}</p>
                </div>
                <a
                  className="text-xs text-brand-300 hover:text-brand-200"
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open source
                </a>
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-3">
          <h2 className="text-xl font-semibold text-white">Methodology notes</h2>
          <p className="text-sm text-slate-300">
            Annual totals are converted to hourly averages using 365 days (8,760 hours). We round
            to one significant digit to avoid false precision. Reporting rates vary by region and
            incident type; we show ranges when multiple studies disagree.
          </p>
          <p className="text-xs text-slate-400">
            Figures reflect reported incidents, not true prevalence. NightLight does not estimate
            individual risk; it provides contextual signals to support safer navigation.
          </p>
        </section>
      </div>
    </main>
  );
}
