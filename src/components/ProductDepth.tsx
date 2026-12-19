"use client";

import Link from "next/link";
import { useState } from "react";
import DepthCarousel from "./reactbits/DepthCarousel/DepthCarousel";
import { Arrow } from "./Icons";

type Slide = { image: string; name: string; category: string; href: string };

/** Featured products in a 3D depth carousel (React Bits). The active product's name and link sit underneath. */
export function ProductDepth({ slides, cta }: { slides: Slide[]; cta: string }) {
  const [i, setI] = useState(0);
  const cur = slides[i] ?? slides[0];
  return (
    <div className="a-depth">
      <div className="a-depth-stage">
        <DepthCarousel
          items={slides.map((s) => ({ image: s.image, alt: s.name }))}
          cardWidth={340}
          cardHeight={440}
          radius={0}
          tint="#ffffff"
          depth={260}
          spread={110}
          tilt={18}
          visibleCards={4}
          blur={4}
          autoplay
          autoplayDelay={4200}
          onChange={(index) => setI(index)}
        />
      </div>
      <div className="a-depth-cap" aria-live="polite">
        <p>{cur.category}</p>
        <h3>{cur.name}</h3>
        <Link className="tlink" href={cur.href}>
          <span>{cta}</span>
          <Arrow />
        </Link>
      </div>
    </div>
  );
}
