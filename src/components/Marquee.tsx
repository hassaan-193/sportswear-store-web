import Link from "next/link";
import { Spark } from "./Icons";

/** Category names sliding past, each a link to its category. The row is repeated so the loop is seamless. */
export function Marquee({ items }: { items: { name: string; href: string }[] }) {
  const row = (key: string) => (
    <div className="marquee-item" key={key} aria-hidden={key !== "a"}>
      {items.map((x) => (
        <span key={x.href} style={{ display: "contents" }}>
          <Link href={x.href} tabIndex={key === "a" ? undefined : -1}>{x.name}</Link>
          <Spark />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee">
      <div className="marquee-track">
        {row("a")}
        {row("b")}
        {row("c")}
        {row("d")}
      </div>
    </div>
  );
}
