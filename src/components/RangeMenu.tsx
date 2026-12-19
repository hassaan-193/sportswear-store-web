"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FlowingMenu, { type FlowingMenuItem } from "./reactbits/FlowingMenu/FlowingMenu";
import { Photo } from "./Photo";

const ROW = 88;

/**
 * Category rows with a flowing marquee + photo band on hover (React Bits FlowingMenu), in the store's black-on-white palette.
 * A large photo beside the list follows whichever row is hovered or focused, so every range shows its picture at once.
 */
export function RangeMenu({ items, label }: { items: FlowingMenuItem[]; label: string }) {
  const router = useRouter();
  const [active, setActive] = useState(0);

  // FlowingMenu owns its markup, so find the row from the event instead of threading a callback through it.
  const follow = (e: React.SyntheticEvent) => {
    const row = (e.target as HTMLElement).closest(".flowing-menu__item");
    const list = row?.parentElement;
    if (!row || !list) return;
    const k = Array.prototype.indexOf.call(list.children, row);
    if (k >= 0 && k < items.length) setActive(k);
  };

  const cur = items[active] ?? items[0];
  return (
    <div className="a-range-wrap">
      <div className="a-range" style={{ height: Math.max(items.length, 3) * ROW }} onMouseOver={follow} onFocus={follow}>
        <FlowingMenu
          items={items}
          ariaLabel={label}
          bgColor="var(--paper)"
          textColor="var(--ink)"
          marqueeBgColor="var(--ink)"
          marqueeTextColor="var(--paper)"
          borderColor="var(--ink)"
          align="left"
          showIndex
          showArrow
          dimInactive
          imageShape="rounded"
          speed={50}
          onItemClick={(item, _i, e) => {
            // Keep client-side navigation; let modified clicks open in a new tab as usual.
            if (!item.link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            router.push(item.link);
          }}
        />
      </div>
      <aside className="a-range-preview" aria-hidden="true">
        {items.map((it, k) => (
          <div key={it.text} className={k === active ? "on" : ""}>
            <Photo src={it.image} alt="" sizes="(max-width: 900px) 100vw, 400px" label={it.text} />
          </div>
        ))}
        {cur && (
          <p>
            <b>{cur.text}</b>
            <span>{cur.meta}</span>
          </p>
        )}
      </aside>
    </div>
  );
}
