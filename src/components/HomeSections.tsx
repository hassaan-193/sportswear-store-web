import Link from "next/link";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import { Arrow, ArrowUpRight } from "./Icons";

const TOOLS = [
  { key: "samples", href: "/samples", label: "Samples", pos: "12% 66.6667%", img: "workshop2" },
  { key: "sizes", href: "/size-charts", label: "Size charts", pos: "15% 33.3333%", img: "workshop2" },
  { key: "graphics", href: "/graphics-fonts", label: "Graphics & fonts", pos: "84% 0%", img: "workshop1" },
] as const;

/** "Resources." heading with four image tiles that link to the tool pages. */
export function ResourcesSection({ locale }: { locale: Locale }) {
  return (
    <section className="wrap section resources-home">
      <div className="explore-head reveal">
        <h2 className="h2">{t(locale, "resources")}</h2>
        <Link className="view-all" href={hrefFor(locale, "/contact-us#inquiry")}>
          {t(locale, "freeDesign")} <ArrowUpRight />
        </Link>
      </div>
      <div className="tool-grid">
        {TOOLS.map((x) => (
          <Link key={x.key} href={hrefFor(locale, x.href)} className="tool reveal">
            <span className="tool-bg" style={{ backgroundImage: `url(/img/home/${x.img}.webp)`, backgroundPosition: x.pos }} />
            <span className="tool-label">
              {x.label}
              <i className="tool-icon"><ArrowUpRight /></i>
            </span>
          </Link>
        ))}
        <Link href={hrefFor(locale, "/catalogue")} className="tool tool-cat reveal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/home/catalogue.jpg" alt="" loading="lazy" />
          <span className="tool-label">
            PDF · Catalogue
            <i className="tool-icon"><ArrowUpRight /></i>
          </span>
        </Link>
      </div>
    </section>
  );
}

/** "Manufacturing." text with View all / About us buttons beside a macro photo of the stitching. */
export function ManufacturingSection({ locale }: { locale: Locale }) {
  return (
    <section className="wrap section make-home">
      <div className="make-copy reveal">
        <h2 className="h2">{t(locale, "manufacturingHeading")}</h2>
        <p>{t(locale, "manufacturingText")}</p>
        <div className="make-actions">
          <Link className="btn" href={hrefFor(locale, "/manufacturing")}>
            {t(locale, "viewAll")} <Arrow />
          </Link>
          <Link className="view-all" href={hrefFor(locale, "/about-us")}>
            {t(locale, "about")} <ArrowUpRight />
          </Link>
        </div>
      </div>
      <div className="make-photo reveal">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/home/macro.webp" alt="" loading="lazy" />
      </div>
    </section>
  );
}
