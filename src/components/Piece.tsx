/* Transparent cut-outs: the jersey is its own file, the rest are quarters of one 2x2 sprite. */
const SPRITE: Record<string, string> = { "casual-wear": "0 0", "team-packs": "100% 0", gloves: "0 100%", bags: "100% 100%" };

export function Piece({ slug, alt }: { slug: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (slug === "sportswear") return <img className="piece-img" src="/img/hero/jersey.webp" alt={alt} draggable={false} />;
  return <div className="piece-img sprite" role="img" aria-label={alt} style={{ backgroundPosition: SPRITE[slug] ?? "0 0" }} />;
}
