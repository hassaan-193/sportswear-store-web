import Link from "next/link";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import { Arrow, ArrowUpRight, Caret, Play } from "./Icons";
import { Process } from "./Process";

// Set this to your own channel.
const SHORTS_URL = "https://www.youtube.com/@mreurobiz/shorts";

export function ManufacturingPage({ locale, steps }: { locale: Locale; steps: { key: string; label: string }[] }) {
  return (
    <div className="wrap plant">
      <section className="loom">
        <div>
          <h1 className="kinetic">{t(locale, "manufacturing")}<span className="dot">.</span></h1>
          <p><strong>{t(locale, "mfgQuote")}</strong></p>
          <p>{t(locale, "manufacturingText")}</p>
          <div className="loom-actions">
            <a className="btn white" href="#process">{t(locale, "viewAll")} <Caret /></a>
            <a className="video-link" href={SHORTS_URL} target="_blank" rel="noopener"><Play /> {t(locale, "youtubeShorts")}</a>
          </div>
        </div>
      </section>
      <Process steps={steps} />
      <div className="nextaction">
        <h2>{t(locale, "tagline")}</h2>
        <Link className="btn white" href={hrefFor(locale, "/contact-us#inquiry")}>
          {t(locale, "freeDesign")} <ArrowUpRight />
        </Link>
      </div>
    </div>
  );
}
