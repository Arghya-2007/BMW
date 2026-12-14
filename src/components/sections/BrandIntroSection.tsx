import Image from "next/image";
import { BRAND_INTRO_CONTENT } from "@/data/m4-content";
import { RevealContainer } from "@/components/motion/RevealContainer";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function BrandIntroSection() {
  return (
    <RevealContainer
      id="brand-introduction"
      ariaLabelledBy="brand-intro-heading"
      className="relative scroll-mt-16 border-t border-hairline bg-obsidian py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Editorial manifesto column */}
          <div className="lg:col-span-6 lg:pt-4">
            <SectionHeader
              id="brand-intro-heading"
              indexLabel={BRAND_INTRO_CONTENT.sectionIndex}
              lines={BRAND_INTRO_CONTENT.headline}
              lead={BRAND_INTRO_CONTENT.lead}
            />

            <p
              data-reveal
              className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base"
            >
              {BRAND_INTRO_CONTENT.body}
            </p>

            <dl
              data-reveal
              className="mt-10 divide-y divide-hairline border-t border-b border-hairline"
            >
              {BRAND_INTRO_CONTENT.highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline"
                >
                  <dt className="text-xs font-medium text-muted">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-warm">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Asymmetrical vertical automotive sculpture plate */}
          <div className="lg:col-span-5 lg:col-start-8">
            <figure data-reveal className="relative">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-graphite">
                <div data-parallax className="relative h-full w-full">
                  <Image
                    src="/images/m4-brand-stance.jpg"
                    alt="Three-quarter rear architectural studio view of the Frozen Dark Grey BMW M4 Competition showing wide flared rear haunches and carbon diffuser"
                    fill
                    loading="lazy"
                    quality={88}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20"
                />
              </div>

              <figcaption className="mt-3 flex items-center justify-between text-xs text-muted">
                <span>Study 01 · Flared quarter haunch</span>
                <span className="font-mono text-silver">G82 Coupé</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </RevealContainer>
  );
}
