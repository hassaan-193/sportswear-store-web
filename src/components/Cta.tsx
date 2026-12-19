import Link from "next/link";
import { Arrow, ArrowUpRight } from "./Icons";

/** Primary button: solid pill with an arrow chip. `light` is for use over photos, `ghost` is its outlined twin. */
export function Cta({ href, children, light = false, ghost = false }: { href: string; children: React.ReactNode; light?: boolean; ghost?: boolean }) {
  return (
    <Link className={`cta ${light ? "light" : ""} ${ghost ? "ghost" : ""}`} href={href}>
      <span>{children}</span>
      <i className="cta-arrow"><ArrowUpRight /></i>
    </Link>
  );
}

/** Secondary action: small caps text link with an arrow and a growing underline. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="tlink" href={href}>
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}
