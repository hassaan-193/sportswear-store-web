import Link from "next/link";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import { Arrow, ArrowUpRight, Expand, Play } from "./Icons";
import { Crumbs } from "./CatalogView";

// Set this to your own company video.
const VIDEO_URL = "https://www.youtube.com/watch?v=BggmbSJceSs";

export function AboutPage({ locale }: { locale: Locale }) {
  return (
    <div className="wrap section inside">
      <Crumbs items={[{ href: hrefFor(locale), label: t(locale, "home") }, { label: t(locale, "aboutHeading") }]} />
      <section className="company">
        <div>
          <h1 className="kinetic">{t(locale, "aboutHeading")}<span className="dot">.</span></h1>
          <h2>{t(locale, "aboutLead")}</h2>
          <p>{t(locale, "aboutBody")}</p>
          <div className="loom-actions">
            <Link className="btn white" href={hrefFor(locale, "/manufacturing")}>
              {t(locale, "manufacturing")} <Arrow />
            </Link>
            <a className="video-link" href={VIDEO_URL} target="_blank" rel="noopener"><Play /> {t(locale, "youtube")}</a>
          </div>
        </div>
        <a href="/img/home/about.webp" target="_blank" rel="noopener" className="company-image" aria-label={t(locale, "zoomImage")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/home/about.webp" alt={t(locale, "manufacturing")} width={815} height={701} />
          <span className="round"><Expand /></span>
        </a>
      </section>
      <div className="nextaction">
        <h2>{t(locale, "aboutCta")}</h2>
        <Link className="btn white" href={hrefFor(locale, "/contact-us#inquiry")}>
          {t(locale, "freeDesign")} <ArrowUpRight />
        </Link>
      </div>
    </div>
  );
}
