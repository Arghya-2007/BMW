import { NAV_LINKS, SITE_META } from "@/data/m4-content";
import { AudioAnchor } from "@/components/audio/AudioAnchor";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-obsidian text-silver">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs text-m-blue-bright">
              {SITE_META.brand} · {SITE_META.campaignTitle}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-warm sm:text-4xl">
              {SITE_META.series}
            </h2>
          </div>

          <p className="font-mono text-xs text-muted tabular-nums">
            {SITE_META.chassisCode} · 530 PS · 650 Nm
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-xs font-medium text-muted">Chapters</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link, idx) => (
                <li key={link.href}>
                  <AudioAnchor
                    href={link.href}
                    className="inline-flex items-baseline gap-3 text-sm text-silver transition-colors hover:text-warm"
                  >
                    <span className="font-mono text-xs text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{link.label}</span>
                  </AudioAnchor>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-medium text-muted">
              Technical reference
            </p>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-hairline pb-2">
                <dt className="text-muted">Engine</dt>
                <dd className="font-mono text-warm">3.0L Inline-6 S58</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-hairline pb-2">
                <dt className="text-muted">Transmission</dt>
                <dd className="font-mono text-warm">8-spd M Steptronic</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-hairline pb-2">
                <dt className="text-muted">Drivetrain</dt>
                <dd className="font-mono text-warm">M xDrive / 2WD mode</dd>
              </div>
              <div className="flex justify-between gap-4 pb-1">
                <dt className="text-muted">Curb weight (EU)</dt>
                <dd className="font-mono text-warm tabular-nums">1,850 kg</dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-medium text-muted">Editorial note</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {SITE_META.disclaimer}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-hairline pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <p>© 2026 BMW — The Art of Motion Concept Study</p>
          <p>Next.js App Router · Tailwind CSS · GSAP</p>
        </div>
      </div>
    </footer>
  );
}
