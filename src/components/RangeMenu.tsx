"use client";

import { useRouter } from "next/navigation";
import FlowingMenu, { type FlowingMenuItem } from "./reactbits/FlowingMenu/FlowingMenu";

/** Category rows with a flowing marquee + photo band on hover (React Bits FlowingMenu), in the store's black-on-white palette. */
export function RangeMenu({ items, label }: { items: FlowingMenuItem[]; label: string }) {
  const router = useRouter();
  return (
    <div className="a-range" style={{ height: Math.max(items.length, 3) * 150 }}>
      <FlowingMenu
        items={items}
        ariaLabel={label}
        bgColor="#ffffff"
        textColor="#000000"
        marqueeBgColor="#000000"
        marqueeTextColor="#ffffff"
        borderColor="#000000"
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
  );
}
